import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { motion } from "framer-motion";
import SidbarForCompany from "../layout/SidbarForCompany";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import { notifyError } from "../../components/ui/reusable/toast";

const CompanyCalendar = ({ companyId }) => {
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    id: null,
    title: "",
    start: "",
    end: "",
    type: "attendance",
  });
  

  


  useEffect(() => {
    if (!companyId) return;
    setLoading(true);
    axiosInstance
      .get(`events/company/${companyId}`)
      .then((res) => {
        const events = res?.data?.map((event) => ({
          ...event,
          start: new Date(event.start),  // expecting backend to send start/end or from/to (normalize here)
          end: new Date(event.end),
          allDay: true,
        }));
        setAllEvents(events);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [companyId]);

  const handleDateClick = (info) => {
    console.log("clicked date:", info.dateStr);
    setFormData({
      id: null,
      title: "",
      start: info.dateStr,
      end: info.dateStr,
      type: "attendance",
    });
    setModalOpen(true);
  };

  const handleEventClick = (info) => {
    const event = info.event;
  
    setFormData({
      id: event.extendedProps._id || event.id,
      title: event.title,
      start: event.startStr.slice(0, 10), // only date part
      end: event.endStr ? event.endStr.slice(0, 10) : event.startStr.slice(0, 10),
      type: event.extendedProps.type || "attendance",
    });
    setModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveEvent = async () => {
    const { id, title, start, end, type } = formData;

    if (!title || !start || !end || !type) {
      alert("Please fill all required fields");
      return;
    }

    if (new Date(end) < new Date(start)) {
      alert("'End' date cannot be before 'Start' date");
      return;
    }

    try {
      setLoading(true);
      if (id) {
        const res = await axiosInstance.put(`events/update/${id}`, {
          title,
          start,
          end,
          type,
          allDay: true,
        });
        setAllEvents((prev) =>
          prev.map((ev) =>
            ev.id === id
              ? {
                  ...res.data,
                  start: new Date(res.data.start),
                  end: new Date(res.data.end),
                  allDay: true,
                }
              : ev
          )
        );
      } else {
        const res = await axiosInstance.post(`events/create`, {
          title,
          start,
          end,
          type,
          allDay: true,
          companyId,
        });
        setAllEvents((prev) => [
          ...prev,
          {
            ...res.data,
            start: new Date(res.data.start),
            end: new Date(res.data.end),
            allDay: true,
          },
        ]);
      }
      setModalOpen(false);
    } catch (error) {
      console.error(error);
      notifyError("Error saving event");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!formData.id) return;
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      setLoading(true);
      await axiosInstance.delete(`/events/delete/${formData.id}`);
      setAllEvents((prev) => prev.filter((ev) => ev.id !== formData.id));
      setModalOpen(false);
    } catch (error) {
      console.error(error);
      notifyError("Error deleting event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidbarForCompany>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="px-3 py-4 sm:p-6 bg-gradient-to-br max-w-6xl from-[#1f2937] via-[#111827] to-[#1f2937] rounded-2xl shadow-2xl border border-gray-700 text-white"
      >
        <h2 className="text-xl sm:text-2xl font-bold text-pink-400 mb-4">
          🏢 Company Calendar
        </h2>

        

        <FullCalendar

         dayCellClassNames={(arg) => {
    const day = arg.date.getDay();
    if (day === 0 || day === 6) {
      return ['weekend-day']; // add your CSS class for weekends
    }
    return [];
  }}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={allEvents}
          eventContent={(arg) => (
            <div className="text-xs h-full font-medium flex justify-center items-center">
              <span
                className={`inline-block p-1 mx-2 my-2 w-fit h-full rounded-full  ${getColorClass(
                  arg.event.extendedProps.type
                )}`}
              ></span>
              {arg.event.title}
            </div>
          )}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          editable={true}
        />

        {modalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
            <div className="bg-gray-900 p-6 rounded-lg max-w-md w-full text-white">
              <h3 className="text-lg font-semibold mb-4">
                {formData.id ? "Edit Event" : "Create Event"}
              </h3>

              <label className="block mb-2 text-sm">Title:</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full mb-4 p-2 rounded bg-[#2d2d2d] border border-gray-600 text-white"
              />

              <label className="block mb-2 text-sm">Start:</label>
              <input
                type="date"
                name="start"
                value={formData.start}
                onChange={handleInputChange}
                className="w-full mb-4 p-2 rounded bg-[#2d2d2d] border border-gray-600 text-white"
              />

              <label className="block mb-2 text-sm">End:</label>
              <input
                type="date"
                name="end"
                value={formData.end}
                onChange={handleInputChange}
                className="w-full mb-4 p-2 rounded bg-[#2d2d2d] border border-gray-600 text-white"
              />

              <label className="block mb-2 text-sm">Type:</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full mb-4 p-2 rounded bg-[#2d2d2d] border border-gray-600 text-white"
              >
              
                <option value="leave">Leave</option>
                <option value="holiday">Holiday</option>
                <option value="working">Work Day</option>
              </select>

              <div className="flex justify-between">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>

                <div className="flex gap-2">
                  {formData.id && (
                    <button
                      onClick={handleDeleteEvent}
                      className="px-4 py-2 bg-red-600 rounded hover:bg-red-500"
                    >
                      Delete
                    </button>
                  )}

                  <button
                    onClick={handleSaveEvent}
                    className="px-4 py-2 bg-pink-500 rounded hover:bg-pink-400"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </SidbarForCompany>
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
      return "bg-gray-500";
  }
};

export default CompanyCalendar;
