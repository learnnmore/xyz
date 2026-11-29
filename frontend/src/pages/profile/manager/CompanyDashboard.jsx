import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  CalendarCheck,
  Wallet,
  Clock,
  LogIn,
  LogOut,
  CalendarCheck2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import SidebarLayout from "@layout/SidebarLayout";
import {
  notifySuccess,
  notifyError,
} from "../../../components/ui/reusable/toast";
import { useSelector } from "react-redux";
import DashboardLayout from "../../events/DashBoardLayout";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import axios from "axios";

const TimeBlock = ({ value }) => (
  <div
    style={{ perspective: 600 }} // Enables 3D space for inner element
    className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] text-[#2793c2] text-2xl sm:text-3xl md:text-5xl font-bold px-1 py-1 sm:px-6 sm:py-6 rounded-2xl shadow-lg shadow-slate-700/30 w-[70px] sm:w-[90px] md:w-[100px] h-[80px] sm:h-[100px] md:h-[110px] flex items-center justify-center overflow-hidden"
  >
    <AnimatePresence mode="sync">
      <motion.div
        key={value} // triggers animation when value changes
        initial={{
          rotateX: 90,
          opacity: 0,
          scale: 0.95,
          transformOrigin: "bottom",
        }}
        animate={{ rotateX: 0, opacity: 1, scale: 1 }}
        exit={{ rotateX: -90, opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="absolute"
        style={{ transformStyle: "preserve-3d" }}
      >
        {value.toString().padStart(2, "0")}
      </motion.div>
    </AnimatePresence>
  </div>
);

const TimeDisplay = ({ totalWorked }) => {
  return (
    <div className="flex items-center justify-center space-x-2 md:space-x-6 mt-6 flex-wrap">
      <TimeBlock value={totalWorked.hours} />
      <div className="text-3xl md:text-6xl text-slate-400 font-bold">:</div>
      <TimeBlock value={totalWorked.minutes} />
      <div className="text-3xl md:text-6xl text-slate-400 font-bold">:</div>
      <TimeBlock value={totalWorked.seconds} />
    </div>
  );
};

export default function CompanyDashboard() {
  const employees = useSelector((state) => state.manager.employees);

  const [summary, setSummary] = useState({
    totalEmployees: employees?.length || 0,
    pendingLeaveRequests: 0,
    checkedIn: 0,
    checkedOut: 0,
  });

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingAttendence, setLoadingAttendence] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [show, setShow] = useState(false);
  const [attendance, setAttendance] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState(null);

  const openModal = (att) => {
    setSelectedAttendance(att);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedAttendance(null);
  };

  const fetchAttendance = async () => {
    try {
      setLoadingAttendence(true);
      const response = await axiosInstanceManager.get("/managerAttendence/me", {
        withCredentials: true, // include cookies if you're using tokens in cookies
      });

      setAttendance(response.data.attendanceHistory);
    } catch (error) {
      console.error(
        "Error fetching attendance:",
        error.response?.data || error.message
      );
    } finally {
      setLoadingAttendence(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const employeeData = useSelector((state) => state.employee.profile);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const res = await axiosInstanceManager.get(`/managerAttendence/today`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        });

        const todayData = res.data.attendance;
        if (todayData?.checkInCheckOut) {
          setEntries(todayData.checkInCheckOut);
        }
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchAttendance();
  }, []);

  const getRealTimeLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(new Error("Geolocation not supported by this browser"));
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          resolve({
            lat: parseFloat(latitude.toFixed(6)),
            lon: parseFloat(longitude.toFixed(6)),
            accuracy: parseFloat(accuracy.toFixed(2)),
            timestamp: new Date(position.timestamp).toISOString(),
          });
        },
        (error) => {
          reject(new Error(`Location fetch failed: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  const reverseGeocode = async (lat, lon) => {
    const res = await axiosInstanceEmployee.get("/location/reverse-geocode", {
      params: { lat, lon },
    });

    if (!res.data.success || !res.data.address) {
      throw new Error("OSM Reverse geocoding failed.");
    }

    const raw = res.data.raw;
    const addressString = res.data.address;
    const placeName =
      raw?.town ||
      raw?.village ||
      raw?.suburb ||
      raw?.locality ||
      raw?.residential ||
      raw?.city ||
      raw?.county ||
      "";

    return {
      address: addressString,
      place_name: placeName,
      raw,
    };
  };

  const reverseGeocodeFallback = async (lat, lon) => {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data || !data.locality) {
      throw new Error("BigDataCloud reverse geocoding failed.");
    }

    return {
      address: `${data.locality}, ${data.city || ""}, ${data.countryName}`,
      place_name: data.locality || data.city || "Unknown",
      raw: data,
    };
  };

  const ipBasedLocation = async () => {
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();

    if (!data || !data.city) {
      throw new Error("IP location fetch failed.");
    }

    return {
      lat: data.latitude,
      lon: data.longitude,
      accuracy: null,
      timestamp: new Date().toISOString(),
      address: `${data.city}, ${data.region}, ${data.country_name}`,
      placeName: data.city,
      rawAddress: data,
    };
  };

  const getLocation = async () => {
    try {
      const position = await getRealTimeLocation();

      try {
        const addressData = await reverseGeocode(position.lat, position.lon);
        return {
          ...position,
          address: addressData.address,
          placeName: addressData.place_name,
          rawAddress: addressData.raw,
        };
      } catch (err1) {
        console.log(err1.message);
        console.warn("Primary reverse geocoding failed. Trying fallback...");
        const fallbackData = await reverseGeocodeFallback(
          position.lat,
          position.lon
        );
        return {
          ...position,
          address: fallbackData.address,
          placeName: fallbackData.place_name,
          rawAddress: fallbackData.raw,
        };
      }
    } catch (err2) {
      console.log(err2.message);
      console.warn("Real-time location failed. Trying IP-based location...");
      try {
        const ipLocation = await ipBasedLocation();
        return ipLocation;
      } catch (err3) {
        console.log(err3);
        console.warn(
          "IP-based location also failed. Proceeding without location..."
        );
        return {
          timestamp: new Date().toISOString(),
          address: "Location not available",
          placeName: "N/A",
          rawAddress: {},
        };
      }
    }
  };

  const handleCheckIn = async () => {
    try {
      setLoading(true);

      const location = await getLocation();

      const res = await axiosInstanceManager.post(
        `/managerAttendence/check-in`,
        { location },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        setEntries((prev) => [
          ...prev,
          {
            checkIn: new Date(),
            checkInLocation: location,
          },
        ]);
        notifySuccess("Checked in successfully.");
      }
    } catch (error) {
      console.error("Check-In error:", error.message);
      notifyError(
        "Failed to check-in. Please enable GPS/location and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setLoading(true);
      const location = await getLocation();
      const res = await axiosInstanceManager.post(
        `/managerAttendence/check-out`,
        { location },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        setEntries((prev) => {
          const updated = [...prev];
          const lastEntry = updated[updated.length - 1];
          lastEntry.checkOut = new Date();
          lastEntry.checkOutLocation = location;
          return updated;
        });
        notifySuccess("Checked out successfully.");
      }
    } catch (error) {
      console.log(error);
      notifyError("Check-Out error.");
    }
    setLoading(false);
  };
  const calculateWorkedDuration = (checkIn, checkOut) => {
    const end = checkOut ? new Date(checkOut) : currentTime;
    const diffMs = end - new Date(checkIn);
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const calculateTotalWorkedSplit = (entries) => {
    let totalMs = 0;

    entries.forEach((entry) => {
      const checkInTime = new Date(entry.checkIn);
      const checkOutTime = entry.checkOut
        ? new Date(entry.checkOut)
        : currentTime;
      totalMs += checkOutTime - checkInTime;
    });

    const hours = String(Math.floor(totalMs / (1000 * 60 * 60))).padStart(
      2,
      "0"
    );
    const minutes = String(
      Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60))
    ).padStart(2, "0");
    const seconds = String(Math.floor((totalMs % (1000 * 60)) / 1000)).padStart(
      2,
      "0"
    );

    return { hours, minutes, seconds };
  };

  const totalWorked = calculateTotalWorkedSplit(entries);

  const canCheckIn = !entries.length || entries[entries.length - 1].checkOut;

  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [checkInLocation, setCheckInLocation] = useState(null);
  const [checkOutLocation, setCheckOutLocation] = useState(null);

  return (
    <SidebarLayout>
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white py-6 px-4 font-sans">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-4xl font-extrabold flex items-center justify-center gap-3">
            <Users className="text-3xl" /> Dashboard
          </h1>
          <p className="text-gray-400 mt-2">Overview of company metrics</p>
        </motion.div>

        <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] px-1 py-4 sm:p-2 lg:w-11/12 mx-auto rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md mt-8">
          <h3 className="text-lg ml-2 font-semibold text-gray-200 mb-4">
            Today's Attendance
          </h3>

          {entries.length === 0 && (
            <p className="text-gray-400 text-sm mb-2">
              No check-ins yet today.
            </p>
          )}

          <div className="space-y-4 text-sm text-gray-300">
            <TimeDisplay totalWorked={totalWorked} />

            {canCheckIn ? (
              <p
                onClick={handleCheckIn}
                className={` ${
                  loading
                    ? "cursor-none bg-green-300"
                    : "bg-green-600 cursor-pointer"
                } hover:bg-green-700 text-white px-6 py-3 font-bold text-md rounded-lg transition text-center w-fit mx-auto`}
              >
                {loading ? "checking in" : "check in"}
              </p>
            ) : (
              <p
                onClick={handleCheckOut}
                className={` ${
                  loading
                    ? "cursor-none bg-red-400"
                    : "bg-red-600 cursor-pointer"
                } hover:bg-red-700 text-white px-6 py-3 font-bold text-md rounded-lg transition text-center w-fit mx-auto`}
              >
                {loading ? "checking out" : "check out"}
              </p>
            )}

            {entries.length != 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShow(!show)}
                className="px-6 py-2 mt-4  bg-slate-600 text-white rounded-xl shadow-lg hover:from-pink-500 hover:to-rose-400 transition-all duration-300"
              >
                {show ? "Hide history" : "Show history"}
              </motion.button>
            )}

            {show &&
              entries.map((entry, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="p-4 rounded-2xl border border-gray-700 bg-box-dark shadow-md shadow-cyan-500/10 mb-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="lg:w-1/2">
                      <p className="text-cyan-400 font-semibold">
                        Check-In:{" "}
                        <span className="bg-cyan-900 text-cyan-300 px-3 py-1 rounded-lg">
                          {new Date(entry.checkIn).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </p>
                      {entry.checkInLocation && (
                        <p className="text-xs text-gray-400 mt-1">
                          {" "}
                          {entry.checkInLocation.address}
                        </p>
                      )}
                    </div>

                    {entry.checkOut ? (
                      <div className="lg:w-1/2">
                        <p className="text-green-400 font-semibold">
                          Check-Out:{" "}
                          <span className="bg-green-900 text-green-300 px-3 py-1 rounded-lg">
                            {new Date(entry.checkOut).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </p>
                        {entry.checkOutLocation && (
                          <p className="text-xs text-gray-400 mt-1">
                            {" "}
                            {entry.checkOutLocation.address}
                          </p>
                        )}
                        <p className="mt-2 text-sm text-gray-300">
                          ⏳ Worked:{" "}
                          <span className="font-semibold text-white">
                            {calculateWorkedDuration(
                              entry.checkIn,
                              entry.checkOut
                            )}
                          </span>
                        </p>
                      </div>
                    ) : (
                      <p className="text-yellow-400 font-semibold">
                        🔄 Not checked out yet
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
          </div>
        </div>

        <div className="md:p-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-300 mt-8 sm:0 md:ml-12">
            {" "}
            Attendance History
          </h2>

          {loadingAttendence ? (
            <p className="text-gray-300">Loading attendance data...</p>
          ) : attendance.length === 0 ? (
            <p className="text-red-300 ">No attendance records found.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg shadow border md:w-11/12 md:mx-auto border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a]">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                      Date
                    </th>
                    <th className="px-4 py-3 hidden md:block text-left text-sm font-semibold text-gray-300">
                      Check In / Out
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                      Working Hours
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {attendance.map((att, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2 text-sm text-gray-300">
                        {new Date(att.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2 text-sm  hidden md:block text-gray-400">
                        {att.checkInCheckOut?.map((c, i) => (
                          <div key={i} className="text-xs text-gray-400">
                            {new Date(c?.checkIn)?.toLocaleTimeString()}:{" "}
                            {new Date(c?.checkOut)?.toLocaleTimeString()}
                          </div>
                        ))}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-300">
                        {`${Math.floor(att.workingHours)} hrs ${Math.round(
                          (att.workingHours - Math.floor(att.workingHours)) * 60
                        )} mins` || "NA"}
                      </td>
                      <td className="px-4 py-2 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${
                            att.status === "present"
                              ? "bg-gray-300 text-green-800 font-bold"
                              : att.status === "absent"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {att.status}
                        </span>
                      </td>

                      <td className="px-4 py-2">
                        <button
                          onClick={() => openModal(att)}
                          className="px-3 py-1 text-xs font-semibold bg-blue-600 text-white rounded hover:bg-blue-700 hover:cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Attendance Card */}
        {/* <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="bg-[#1f1f1f] p-6 rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md">
            <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-blue-400" /> Today's Attendance
            </h3>
            {checkInTime ? (
              <div className="space-y-2 text-sm text-gray-300">
                <p>
                  <strong className="text-green-400">Check-In:</strong>{" "}
                  {checkInTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
                {checkInLocation && (
                  <p>
                    <strong className="text-blue-400">Location:</strong>{" "}
                    {checkInLocation?.address}
                  </p>
                )}
                {checkOutTime ? (
                  <>
                    <p>
                      <strong className="text-red-400">Check-Out:</strong>{" "}
                      {checkOutTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {checkOutLocation && (
                      <p>
                        <strong className="text-blue-400">Location:</strong>{" "}
                        {checkOutLocation?.address}
                      </p>
                    )}
                    <p>
                      <strong className="text-yellow-400">Worked:</strong> {calculateWorkedHours()}
                    </p>
                  </>
                ) : (
                  <button
                    onClick={handleCheckOut}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition duration-300"
                  >
                    <LogOut className="w-4 h-4" /> Check Out
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={handleCheckIn}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition duration-300"
              >
                <LogIn className="w-4 h-4" /> Check In
              </button>
            )}
          </div>
        </div>  */}

        <h2 className="text-2xl text-gray-300 font-semibold mb-4 mt-8 sm:0 md:ml-12">
          {" "}
          Employee overview
        </h2>
        {/* Metric Cards */}
        <div className="max-w-6xl mx-auto mt-3 md:ml-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/employees-details">
            <motion.div
              className="bg-box-dark p-6 rounded-2xl shadow-lg border border-gray-700 flex items-center gap-4 hover:scale-105 transition"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="text-blue-300 text-3xl">
                <Users />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Employees</p>
                <p className="text-white text-xl font-semibold">
                  {employees?.length}
                </p>
              </div>
            </motion.div>
          </Link>

          {/* <motion.div
              className="bg-[#1f1f1f] p-6 rounded-2xl shadow-lg border border-gray-700 flex items-center gap-4 hover:scale-105 transition"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-indigo-300 text-3xl"><Clock /></div>
              <div>
                <p className="text-gray-400 text-sm">Checked In</p>
                <p className="text-white text-xl font-semibold">{summary.checkedIn}</p>
              </div>
            </motion.div>  */}

          <motion.div
            className="bg-box-dark p-6 rounded-2xl shadow-lg border border-gray-700 flex items-center gap-4 hover:scale-105 transition"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="text-green-300 text-3xl">
              <CalendarCheck />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Leave Requests</p>
              <p className="text-white text-xl font-semibold">
                {summary.pendingLeaveRequests}
              </p>
            </div>
          </motion.div>

          {/* <motion.div
              className="bg-box-dark p-6 rounded-2xl shadow-lg border border-gray-700 flex items-center gap-4 hover:scale-105 transition"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="text-yellow-300 text-3xl"><Wallet /></div>
              <div>
                <p className="text-gray-400 text-sm">Payrolls</p>
                <p className="text-white text-xl font-semibold">5 Upcoming</p>
              </div>
            </motion.div> */}
        </div>

        <DashboardLayout />
        {/* Upcoming Payrolls */}
        {/* <div className="max-w-6xl mx-auto ">
          <motion.div
            className="bg-box-dark p-6 rounded-2xl shadow-lg border border-gray-700"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-2xl font-bold text-blue-100 mb-4">Upcoming Payrolls</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li>April Payroll - 28th April 2025</li>
              <li>May Payroll - 28th May 2025</li>
            </ul>
          </motion.div>
        </div> */}
      </div>

      {isModalOpen && selectedAttendance && (
        <div className="fixed inset-0 z-50 bg-black/95 bg-opacity-70 flex items-center justify-center">
          <div className="bg-box-dark rounded-lg p-6 w-[90%] max-w-2xl relative text-gray-300/60">
            <button
              onClick={closeModal}
              className="absolute top-2 right-3 text-xl font-bold hover:cursor-pointer"
            >
              &times;
            </button>
            <h2 className="text-lg font-bold mb-4">Check-In / Out Details</h2>
            {selectedAttendance.checkInCheckOut.map((session, index) => {
              const checkIn = new Date(session.checkIn);
              const checkOut = new Date(session.checkOut);
              const durationMs = checkOut - checkIn;
              const minutes = Math.round(durationMs / 60000);
              const hours = Math.floor(minutes / 60);
              const remainingMinutes = minutes % 60;

              return (
                <div key={index} className="mb-4 border-b border-gray-300 pb-2">
                  <p>
                    <strong>Check-In:</strong> {checkIn.toLocaleTimeString()} -{" "}
                    {session.checkInLocation?.address}
                  </p>
                  <p>
                    <strong>Check-Out:</strong> {checkOut.toLocaleTimeString()}{" "}
                    - {session.checkOutLocation?.address}
                  </p>
                  <p>
                    <strong>Duration:</strong> {hours} hrs {remainingMinutes}{" "}
                    mins ({minutes} mins)
                  </p>
                </div>
              );
            })}
            <hr className="my-4" />
            <p className="font-semibold">
              Total Working Time:{" "}
              {`${Math.floor(selectedAttendance.workingHours)} hrs ${Math.round(
                (selectedAttendance.workingHours -
                  Math.floor(selectedAttendance.workingHours)) *
                  60
              )} mins`}
            </p>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
}
