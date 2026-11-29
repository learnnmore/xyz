import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { motion } from "framer-motion";
import SidebarLayout from "../layout/SidebarLayout";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import { useSelector } from "react-redux";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";
import axiosInstanceManager from "../../components/ui/reusable/axiosInstanceManager";

const ManagerCalendar = () => {
  const [events, setEvents] = useState([]);
  const [leaveSummary, setLeaveSummary] = useState([]);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  const companyId = useSelector((state) => state.manager.profile)?.companyId
    ?._id;
  const employees = useSelector((state) => state.manager.employees);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getFormattedTime = (hoursDecimal) => {
    const totalMinutes = Math.round(hoursDecimal * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}:${minutes}`;
  };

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

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        const weekendEvents = generateWeekendEvents(firstDay, lastDay);

        const companyRes = await axiosInstance.get(
          `/events/company/${companyId}`
        );
        if (!companyRes.data || companyRes.data.length === 0) {
          notifySuccess("No company events found for this month.");
          return;
        }

        const companyEvents = companyRes?.data?.map((e) => ({
          ...e,
          start: new Date(e.start),
          end: new Date(e.end),
          allDay: true,
        }));

        if (!selectedEmployeeId) {
          // Show only company + weekend events
          setEvents([...companyEvents, ...weekendEvents]);
          return;
        }

        // If employee selected, fetch personal events too
        const [attendanceRes, leaveRes] = await Promise.all([
          axiosInstanceManager.get(
            `attendance/all-attendance/${selectedEmployeeId}`,
            { withCredentials: true }
          ),
          axiosInstanceManager.get(
            `leave/all-leaves/${selectedEmployeeId}/${companyId}`,
            { withCredentials: true }
          ),
        ]);

        setLeaveSummary(leaveRes?.data?.leaves || []);

        if (!attendanceRes.data || !leaveRes.data) {
          // notifyError("Failed to fetch attendance or leave data.");
          return;
        }

        const attendanceEvents = attendanceRes?.data?.attendanceHistory?.map(
          (a) => ({
            id: `att-${a.date}`,
            title: `${
              a.workingHours > 4 ? "present" : "absent"
            }, ${getFormattedTime(a.workingHours)}`,
            start: new Date(a.date),
            end: new Date(a.date),
            allDay: true,
            type: "attendance",
          })
        );

        const leaveEvents = leaveRes?.data?.leaves?.map((l) => ({
          id: `leave-${l._id}`,
          title: l.leaveType || "Leave",
          start: new Date(l.fromDate),
          end: new Date(l.toDate),
          allDay: true,
          type: "leave",
        }));

        setEvents([
          ...companyEvents,
          ...attendanceEvents,
          ...leaveEvents,
          ...weekendEvents,
        ]);
      } catch (err) {
        // console.error("Failed to fetch events", err);
      }
    };

    fetchEvents();
  }, [selectedEmployeeId]);

  return (
    <SidebarLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="px-1 py-2 sm:p-4 md:p-6 bg-gradient-to-br from-[#1f2937] via-[#111827] to-[#1f2937] rounded-2xl shadow-2xl border border-gray-700 text-white w-full overflow-x-auto"
      >
        <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-blue-400 tracking-wide">
          📅 HR View
        </h2>

        <div className="mb-4">
          <label className="block text-white font-medium mb-2">
            Select Employee:
          </label>
          <select
            className="bg-gray-800 text-white p-2 rounded w-full sm:w-72"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
          >
            <option value="">Company Calendar</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mb-4 text-sm text-gray-300 flex-wrap">
          <LegendDot color="bg-green-500" label="Attendance" />
          <LegendDot color="bg-yellow-400" label="Leave" />
          <LegendDot color="bg-red-500" label="Holiday" />
          <LegendDot color="bg-blue-500" label="Working" />
        </div>

        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next",
            center: "title",
            right: isMobile
              ? "dayGridMonth"
              : "dayGridMonth,timeGridWeek,timeGridDay",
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
                    className={`absolute top-0 right-2 text-[18px] font-semibold ${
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
        />

        {selectedEmployeeId && leaveSummary.length > 0 && (
          <div className="mt-8 bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-md">
            <h3 className="text-lg font-semibold text-yellow-400 mb-3">
              {" "}
              Leave Summary
            </h3>
            <ul className="space-y-2">
              {leaveSummary.map((leave) => (
                <li key={leave._id} className="text-sm text-gray-200">
                  🗓{" "}
                  <span className="font-medium text-white">
                    {leave.leaveType}
                  </span>
                  : {new Date(leave.fromDate).toLocaleDateString()} →{" "}
                  {new Date(leave.toDate).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    </SidebarLayout>
  );
};

const LegendDot = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <span className={`inline-block w-3 h-3 rounded-full ${color}`}></span>
    {label}
  </div>
);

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

export default ManagerCalendar;
