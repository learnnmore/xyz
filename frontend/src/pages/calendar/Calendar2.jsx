import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { motion } from "framer-motion";
import SidebarLayoutEmployee from "../layout/SidebarLayoutEmployee";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import { useParams } from "react-router-dom";
import { notifyError } from "../../components/ui/reusable/toast";
import { useSelector } from "react-redux";

const Calendar2 = () => {
  const [events, setEvents] = useState([]);
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(true);
  const companyId = useSelector((state) => state.employee.profile)?.companyId;
  

  // Resize handling for mobile view
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Debugging: log the events
  useEffect(() => {
    console.log(" ");
  }, [events]);

  // Date formatting helper
  const getFormattedTime = (hoursDecimal) => {
    const totalMinutes = Math.round(hoursDecimal * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}:${minutes}`;
  };

  // Function to generate weekend events
  const generateWeekendEvents = (startDate, endDate) => {
    const events = [];
    const date = new Date(startDate);
    while (date <= endDate) {
      const day = date.getDay();
      if (day === 0 || day === 6) {
        events.push({
          id: `weekend-${date.toISOString().slice(0, 10)}`,
          title: "Weekend",
          start: new Date(date),
          end: new Date(date),
          allDay: true,
          type: "holiday",
        });
      }
      date.setDate(date.getDate() + 1);
    }
    return events;
  };

  // Fetching all events (company events, attendance, weekend)
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [companyRes, attendanceRes] = await Promise.all([
          axiosInstance.get(`/events/company/${companyId}`),
          axiosInstance.get(`/attendance/all-attendance`, { withCredentials: true }),
        ]);
        if (!companyRes?.data || !attendanceRes?.data) {
        // notifyError("Failed to fetch events", "No data received from server");
        }

        const companyEvents = companyRes?.data?.map((e) => ({
          ...e,
          start: new Date(e.start),
          end: new Date(e.end),
          allDay: true,
        }));

        const attendanceEvents = attendanceRes?.data?.attendanceHistory?.map((a) => ({
          id: `att-${a.date}`,
          title: `${a.workingHours > 4 ? "present" : "absent"}, ${getFormattedTime(a.workingHours)}`,
          start: new Date(a.date),
          end: new Date(a.date),
          allDay: true,
          type: "attendance",
        }));

        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const weekendEvents = generateWeekendEvents(firstDay, lastDay);

        setEvents([...companyEvents, ...attendanceEvents, ...weekendEvents]);
      } catch (error) {
        // notifyError("Calendar2 fetch error", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Add shimmer effect for skeleton loader
  const shimmerStyle = `
    .shimmer {
      position: relative;
      overflow: hidden;
    }
    .shimmer::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(90deg, rgba(55,65,81,0) 0%, rgba(255,255,255,0.13) 50%, rgba(55,65,81,0) 100%);
      animation: shimmer-move 1.2s infinite;
    }
    @keyframes shimmer-move {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
  `;

  // Skeleton loader for calendar
  const CalendarSkeleton = () => (
    <div className="px-1 py-2 sm:p-4 md:p-6 bg-gradient-to-br from-[#1f2937] via-[#111827] to-[#1f2937] rounded-2xl shadow-2xl border border-gray-700 text-white w-full overflow-x-auto animate-pulse">
      <div className="h-8 w-48 bg-gray-700 shimmer mb-6 rounded" />
      <div className="min-w-[320px] h-[420px] sm:h-[520px] bg-gray-800 shimmer rounded-2xl mb-8" />
      <div className="mt-6">
        <div className="h-6 w-40 bg-gray-700 shimmer mb-4 rounded" />
        <div className="h-4 w-32 bg-gray-700 shimmer mb-2 rounded" />
        <div className="h-4 w-48 bg-gray-700 shimmer mb-2 rounded" />
        <div className="h-4 w-40 bg-gray-700 shimmer mb-2 rounded" />
        <div className="h-4 w-36 bg-gray-700 shimmer mb-6 rounded" />
        <div className="h-6 w-56 bg-gray-700 shimmer mb-4 rounded" />
        <div className="h-4 w-32 bg-gray-700 shimmer mb-2 rounded" />
        <div className="h-4 w-48 bg-gray-700 shimmer mb-2 rounded" />
        <div className="h-4 w-40 bg-gray-700 shimmer mb-2 rounded" />
      </div>
    </div>
  );

  return (
    <SidebarLayoutEmployee>
      <style>{shimmerStyle}</style>
      {loading ? (
        <CalendarSkeleton />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="px-1 py-2 sm:p-4 md:p-6 bg-gradient-to-br from-[#1f2937] via-[#111827] to-[#1f2937] rounded-2xl shadow-2xl border border-gray-700 text-white w-full overflow-x-auto"
        >
          <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-blue-400 tracking-wide">
            📅 My Calendar
          </h2>

          <div className="min-w-[320px]">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next",
                center: "title",
                right: isMobile ? "dayGridMonth" : "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              events={events}
              eventContent={(arg) => {
                const type = arg.event.extendedProps.type;
                const title = arg.event.title || "";

                if (type === "attendance") {
                  const [status, time] = title.split(",").map((s) => s.trim());

                  return (
                    <div className="relative w-full h-full px-1 py-1">
                      <div
                        className={`absolute top-0 left-2 text-[18px] font-semibold ${
                          status.toLowerCase() === "present"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {time}
                      </div>
                    </div>
                  );
                }

                // Default rendering for holidays/festivals/etc.
                return (
                  <div className="text-md font-semibold absolute left-0 -bottom-2">
                    <span
                      className={`inline-block ${
                        arg.event.title === "Weekend" ? "w-0 h-0" : "w-2 h-2"
                      } rounded-full mr-2 ${getColorClass(type)}`}
                    ></span>
                    <span className="font-bold text-slate-300">
                      {arg.event.title === "Weekend" ? "" : arg.event.title}
                    </span>
                  </div>
                );
              }}
              height="auto"
              dayMaxEventRows={3}
              aspectRatio={isMobile ? 0.85 : 1.6}
              eventBackgroundColor="transparent"
              eventBorderColor="transparent"
              dayCellContent={(arg) => (
                <div className="bg-[#1f2937] text-white">{arg.dayNumberText}</div>
              )}
              dayCellClassNames={(arg) => {
                const date = arg.date;
                const classes = [];

                const today = new Date();
                if (
                  date.getDate() === today.getDate() &&
                  date.getMonth() === today.getMonth() &&
                  date.getFullYear() === today.getFullYear()
                ) {
                  classes.push("bg-blue-600", "text-white");
                }

                const day = date.getDay();
                if (day === 0 || day === 6) {
                  classes.push("weekend-day");
                }

                return classes;
              }}
              slotLabelFormat={{
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }}
              slotDuration={{ hours: 1, minutes: 0 }}
              eventDidMount={(info) => {
                if (info.event.start !== info.event.end) {
                  info.el.classList.add("multiday-event");
                }
              }}
            />
          </div>

          <div className="mt-6 text-white">
            <h3 className="text-lg font-semibold mb-2 text-blue-400">🗓️ Monthly Summary</h3>

          
            <div className="mb-4">
              <h4 className="text-md font-semibold text-yellow-400 mb-1">Leaves</h4>
              <ul className="text-sm list-disc list-inside space-y-1">
                {events.filter((e) => e.type === "leave").map((e) => (
                  <li key={e.id}>
                 {e.title}:   {new Date(e.start).toLocaleDateString()}-{new Date(e.end).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>

            {/* Holiday/Festival List */}
            <div>
              <h4 className="text-md font-semibold text-red-400 mb-1">Holidays/Festivals</h4>
              <ul className="text-sm list-disc list-inside space-y-1">
                {events
                  .filter((e) => e.type === "holiday" && e.title !== "Weekend")
                  .map((e) => (
                    <li key={e.id}>
                       {e.title}:  {new Date(e.start).toLocaleDateString()}-  {new Date(e.start).toLocaleDateString()}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </SidebarLayoutEmployee>
  );
};

const getColorClass = (type) => {
  switch (type) {
    case "attendance":
      return "bg-green-500";
    case "leave":
      return "bg-yellow-400";
    case "holiday":
      return "bg-red-500";
    case "working":
      return "bg-blue-500";
    default:
      return "bg-gray-600";
  }
};

export default Calendar2;
