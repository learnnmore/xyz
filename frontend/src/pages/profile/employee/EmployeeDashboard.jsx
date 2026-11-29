import { useState, useEffect } from "react";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import { motion, AnimatePresence } from "framer-motion";
import {
  notifySuccess,
  notifyError,
} from "../../../components/ui/reusable/toast";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import { useSelector } from "react-redux";
import DashboardLayout from "../../events/DashBoardLayout";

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
    <div className="flex items-center justify-center space-x-3 md:space-x-6 mt-6 flex-wrap">
      <TimeBlock value={totalWorked.hours} />
      <div className="text-5xl md:text-6xl text-slate-400 font-bold">:</div>
      <TimeBlock value={totalWorked.minutes} />
      <div className="text-5xl md:text-6xl text-slate-400 font-bold">:</div>
      <TimeBlock value={totalWorked.seconds} />
    </div>
  );
};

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

// Skeleton loader for dashboard
const DashboardSkeleton = () => (
  <div className="-p-3 sm:p-2 md:p-2 text-white animate-pulse">
    <div className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] px-1 py-4 sm:p-2 lg:w-11/12 mx-auto rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md mt-8 mb-8">
      <div className="h-6 w-40 bg-gray-700 shimmer mb-4 rounded" />
      <div className="flex items-center justify-center space-x-3 md:space-x-6 mt-6 flex-wrap mb-6">
        {[1,2,3].map((_,i) => (
          <div key={i} className="w-[70px] sm:w-[90px] md:w-[100px] h-[80px] sm:h-[100px] md:h-[110px] bg-gray-700 shimmer rounded-2xl" />
        ))}
      </div>
      <div className="h-10 w-40 mx-auto bg-gray-700 shimmer rounded mb-4" />
      <div className="h-8 w-32 mx-auto bg-gray-700 shimmer rounded mb-4" />
      <div className="h-8 w-32 mx-auto bg-gray-700 shimmer rounded" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
      <div className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] p-6 rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md">
        <div className="h-6 w-32 bg-gray-700 shimmer mb-4 rounded" />
        <div className="h-4 w-24 bg-gray-700 shimmer rounded mb-2" />
        <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
      </div>
      <div className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] p-6 rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md">
        <div className="h-6 w-32 bg-gray-700 shimmer mb-4 rounded" />
        <div className="h-4 w-24 bg-gray-700 shimmer rounded mb-2" />
        <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
      </div>
      <div className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] p-6 rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md">
        <div className="h-6 w-32 bg-gray-700 shimmer mb-4 rounded" />
        <div className="h-4 w-24 bg-gray-700 shimmer rounded mb-2" />
        <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
      </div>
    </div>
  </div>
);

export default function EmployeeDashboard() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [show, setShow] = useState(false);

  console.log(entries);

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
        const res = await axiosInstanceEmployee.get(`/attendance/me/today`, {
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
        const message = error?.res?.data?.message;
        console.log(message);
        // notifyError("Error fetching attendance.");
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
        console.log(err1.message)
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
      console.log(err2.message)
      console.warn("Real-time location failed. Trying IP-based location...");
      try {
        const ipLocation = await ipBasedLocation();
        return ipLocation;
      } catch (err3) {
        console.log(err3)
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

      const res = await axiosInstanceEmployee.post(
        `/attendance/check-in`,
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
          { checkIn: new Date(), checkInLocation: location },
        ]);
        notifySuccess("Checked in successfully.");
      }
    } catch (error) {
      console.error("Check-In Error:", error.message);
      notifyError("Check-In error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setLoading(true);
      const location = await getLocation();
      const res = await axiosInstanceEmployee.post(
        `/attendance/check-out`,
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

  return (
    <>
      <style>{shimmerStyle}</style>
      <SidebarLayoutEmployee>
        {loading ? <DashboardSkeleton /> : (
          <div className="-p-3 sm:p-2 md:p-2 text-white">
            <h2 className="text-2xl font-bold mb-4 text-white">Welcome back</h2>
            <p className="text-gray-400 mb-6">Here's what's happening today.</p>

            <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] px-1 py-4 sm:p-2 lg:w-11/12 mx-auto rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md mt-8">
              <h3 className="text-lg font-semibold ml-2 text-gray-200 mb-4">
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

            <DashboardLayout />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Attendance Card */}

              {/* Salary Card */}
              <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a]  p-6 rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md">
                <h3 className="text-lg font-semibold text-gray-200 mb-4">
                  Salary Summary
                </h3>
                <p className="text-sm text-gray-300">
                  <strong>Last Payment:</strong> March 31, 2025
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Next Pay Cycle:</strong> April 30, 2025
                </p>
              </div>

              {/* Leave Card */}
              <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a]  p-6 rounded-2xl shadow-xl border border-gray-700 backdrop-blur-md">
                <h3 className="text-lg font-semibold text-gray-200 mb-4">
                  Leave Summary
                </h3>
                <p className="text-sm text-gray-300">
                  <strong>Remaining Leaves:</strong> 8
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Pending Requests:</strong> 1
                </p>
              </div>
            </div>

            {/* Announcements */}
            {/* <div className="mt-10">
                <h3 className="text-2xl font-semibold mb-4 text-gray-200">📣 Recent Announcements</h3>
                <ul className="space-y-4">
                  <li className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a]  border border-gray-700 rounded-lg p-4 text-sm text-gray-300">
                    <p><strong>Holiday Update:</strong> Office closed on April 14th (Ambedkar Jayanti).</p>
                    <div className="text-xs text-gray-500 mt-1">Posted on April 10, 2025</div>
                  </li>
                  <li className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a]  border border-gray-700 rounded-lg p-4 text-sm text-gray-300">
                    <p><strong>Team Meeting:</strong> Monthly sync on April 12 at 11:00 AM.</p>
                    <div className="text-xs text-gray-500 mt-1">Posted on April 9, 2025</div>
                  </li>
                </ul>
              </div> */}
          </div>
        )}
      </SidebarLayoutEmployee>
    </>
  );
}
