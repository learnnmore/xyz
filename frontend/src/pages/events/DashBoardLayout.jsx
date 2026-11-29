import Card from "./Card";
import { useParams } from "react-router-dom";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import {
  FaUserCircle,
  FaLink,
  FaMicrophone,
  FaUmbrellaBeach,
  FaCalendarCheck,
} from "react-icons/fa";
import { motion } from "framer-motion";

import { useEffect, useState } from "react";
import QuickLinkModal from "./QuickLinkModal";
import axiosInstanceEmployee from "../../components/ui/reusable/axiosInstanceEmployee";

const DashboardLayout = () => {
 

  const [recentHires, setRecentHires] = useState([]);
  const [workAnniversaries, setWorkAnniversaries] = useState([]);
  const [workAnniversaryMessage, setWorkAnniversaryMessage] = useState("");
  const [upcomingHolidays, setUpcomingHolidays] = useState([]);
  const [holidayMessage, setHolidayMessage] = useState();
  const [birthdayEmployees, setBirthdayEmployees] = useState([]);
  const [birthdayMessage, setBirthdayMessage] = useState("");

  const [isQuickLinkModalOpen, setIsQuickLinkModalOpen] = useState(false);
  const [quickLinks, setQuickLinks] = useState([
    { url: "HR Portal", description: "" },
    { url: "Company Wiki", description: "" },
    { url: "Help Desk", description: "" },
  ]);

  const [editMode, setEditMode] = useState(false);
  const [selectedLink, setSelectedLink] = useState(null);

  useEffect(() => {
    

    const fetchRecentHires = async () => {
      try {
        const response = await axiosInstance.get(
          `/onboarding/getRecentHires`,{withCredentials: true}
        );
        setRecentHires(response.data.employee || []);
      } catch (error) {
        console.error("Axios fetch error:", error);
        setRecentHires([]);
      }
    };

    const fetchWorkAnniversary = async () => {
      try {
        const response = await axiosInstanceEmployee.get(
          `/onboarding/workAnniversary`,{withCredentials: true}
        );
        if (response.data.employees && response.data.employees.length > 0) {
          setWorkAnniversaries(response.data.employees);
          setWorkAnniversaryMessage("");
        } else {
          setWorkAnniversaries([]);
          setWorkAnniversaryMessage(response.data.message);
        }
      } catch (error) {
        console.log("Error fetching work anniversaries:", error);
        setWorkAnniversaries([]);
      }
    };

    const fetchUpcomingHolidays = async () => {
      try {
        const response = await axiosInstanceEmployee.get(
          `/events/upcomingHolidays`, { withCredentials: true }
        );
        if (response.data.data && response.data.data.length > 0) {
          setUpcomingHolidays(response.data.data);
          setHolidayMessage("");
        } else {
          setUpcomingHolidays([]);
          setHolidayMessage(response.data.message);
        }
      } catch (error) {
        console.error("Error fetching holidays:", error);
        setUpcomingHolidays([]);
        setHolidayMessage("Failed to load holidays");
      }
    };

    const fetchBirthday = async () => {
      try {
        const response = await axiosInstanceEmployee.get(
          "onboarding/getTodayBirthday/today",{withCredentials: true}
        );
        if (response.data.employees && response.data.employees.length > 0) {
          setBirthdayEmployees(response.data.employees);
          setBirthdayMessage("");
        } else {
          setBirthdayEmployees([]);
          setBirthdayMessage(response.data.message || "No birthdays today");
        }
      } catch (error) {
        console.error("Error fetching birthdays:", error);
        setBirthdayEmployees([]);
        setBirthdayMessage("Failed to load birthdays");
      }
    };

    fetchRecentHires();
    fetchWorkAnniversary();
    fetchUpcomingHolidays();
    fetchBirthday();
  }, []);

  const handleEditQuickLinks = (linkItem) => {
    setSelectedLink(linkItem);
    setEditMode(true);
    setIsQuickLinkModalOpen(true);
  };

  const cardData = [
    {
      title: "Birthday",
      Icon: FaUserCircle,
      emptyText: birthdayMessage,
      items: birthdayEmployees.map((emp) => ({
        name: emp.jobInfo.name,
        department: emp.jobInfo.department,
        email: emp.jobInfo.email,
        employeeId: emp.jobInfo.employeeId,
        wish: "true",
        id: emp._id,
        image: emp.profileImage?.url || "https://th.bing.com/th/id/OIP.hGSCbXlcOjL_9mmzerqAbQHaHa?rs=1&pid=ImgDetMain",
      })),
    },
    {
      title: "New Hires",
      Icon: FaUserCircle,
      emptyText: "No Records Found",
      items: recentHires.map((hire) => ({
        name: hire.name,
        department: hire.department,
        employeeId: hire.employeeId,
        id: hire._id,
        wish: "true",
        email: hire.email,
        image: hire.profileImage?.url || "https://th.bing.com/th/id/OIP.hGSCbXlcOjL_9mmzerqAbQHaHa?rs=1&pid=ImgDetMain",
      })),
    },
    {
      title: "Favorites",
      Icon: FaUserCircle,
      emptyText: "No Records Found",
      showAdd: true,
      
    },
    // {
    //   title: "Quick Links",
    //   Icon: FaLink,
    //   emptyText: "No quick links",
    //   showAdd: true,
    //   items: quickLinks,
    //   onEditClick: handleEditQuickLinks,
    // },
    {
      title: "Announcements",
      Icon: FaMicrophone,
      emptyText: "No announcements",
      items: [],
    },
    {
      title: "Work Anniversary",
      Icon: FaUmbrellaBeach,
      
      emptyText: workAnniversaryMessage,
      items: workAnniversaries.map((w) => ({
        name: w.name,
        id: w._id,
        employeeId: w.employeeId,
        yearsCompleted: w.yearsCompleted,
        image: w.profileImage || "https://th.bing.com/th/id/OIP.hGSCbXlcOjL_9mmzerqAbQHaHa?rs=1&pid=ImgDetMain",
        wish: w.wish || "false",
      })),
    },
    {
      title: "Upcoming Holidays",
      Icon: FaCalendarCheck,
      emptyText: holidayMessage,
      showCongratulate: true,
      items: upcomingHolidays.map((h) => ({
        name: h.title,
        date: new Date(h.start).toLocaleDateString(undefined, {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      })),
    },
  ];

  return (
    <div className="min-h-screen  p-1 my-4  sm:p-6 md:p-8">

      <h2 className="text-3xl mb-4  text-gray-300 font-bold ">Quick Overview</h2>
      <main className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto  px-0">
        {cardData.map((card, index) => (
          <motion.div
  key={index}
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.1 }}
>
  <Card
    title={card.title}
    Icon={card.Icon}
    emptyText={card.emptyText}
    showAdd={card.showAdd}
    items={card.items || []}
    onAddClick={
      card.title === "Quick Links"
        ? () => {
            setEditMode(false);
            setSelectedLink(null);
            setIsQuickLinkModalOpen(true);
          }
        : undefined
    }
    onEditClick={card.onEditClick}
  />
</motion.div>

        ))}
      </main>

      {/* QuickLinkModal component */}
      <QuickLinkModal
        isOpen={isQuickLinkModalOpen}
        onClose={() => {
          setIsQuickLinkModalOpen(false);
          setEditMode(false);
          setSelectedLink(null);
        }}
        onSave={(data) => {
          if (editMode) {
            if (selectedLink) {
              setQuickLinks((prev) =>
                prev.map((link) => (link === selectedLink ? data : link))
              );
            } else {
              setQuickLinks(data);
            }
          } else {
            setQuickLinks((prev) => [...prev, data]);
          }
          setIsQuickLinkModalOpen(false);
          setEditMode(false);
          setSelectedLink(null);
        }}
        editMode={editMode}
        quickLinks={quickLinks}
        selectedLink={selectedLink}
      />
    </div>
  );
};

export default DashboardLayout;
