import { useEffect, useState } from "react";
import SidebarLayoutEmployee from "@layout/SidebarLayoutEmployee";
import {
  
  FaArrowLeft,
  FaArrowRight,
  
} from "react-icons/fa";
import { setEmployeeProfile } from "@redux/employeeSlice";
import { Card, CardContent } from "@/components/ui/Card";
import { motion } from "framer-motion";
import { BadgeCheck, Users, Lightbulb, Clock } from "lucide-react";
import { useDispatch } from "react-redux";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";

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

// Skeleton loader for profile
const ProfileSkeleton = () => (
  <div className="h-fit lg:flex px-4 py-10 text-white animate-pulse">
    <div className="max-w-4xl md:w-7/12 mx-auto bg-box-dark p-8 rounded-3xl shadow-2xl border border-gray-700 backdrop-blur">
      <div className="flex flex-col items-center mb-8">
        <div className="w-32 h-32 rounded-full bg-gray-700 shimmer mb-4" />
        <div className="h-6 w-40 bg-gray-700 shimmer mb-2 rounded" />
        <div className="h-4 w-24 bg-gray-700 shimmer rounded" />
      </div>
      <div className="border-b border-gray-700 px-6 mb-4">
        <div className="flex space-x-4 justify-center">
          {[1,2,3].map(i => (
            <div key={i} className="h-8 w-20 bg-gray-700 shimmer rounded-t-md" />
          ))}
        </div>
      </div>
      <div className="p-6 space-y-3">
        {[...Array(5)].map((_,i) => (
          <div key={i} className="h-4 w-full bg-gray-700 shimmer rounded" />
        ))}
      </div>
    </div>
    <div className="reportings mt-4 lg:-mt-4 lg:w-4/12 space-y-6">
      <div className="bg-box-dark mt-6 rounded-2xl shadow p-6">
        <div className="h-6 w-32 bg-gray-700 shimmer mb-4 rounded" />
        <div className="flex items-center gap-4 bg-gray-800 p-4 rounded-xl mb-4">
          <div className="w-16 h-16 rounded-full bg-gray-700 shimmer" />
          <div className="space-y-2">
            <div className="h-4 w-24 bg-gray-700 shimmer rounded" />
            <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
            <div className="h-4 w-20 bg-gray-700 shimmer rounded" />
          </div>
        </div>
        <div className="h-6 w-32 bg-gray-700 shimmer mb-4 rounded" />
        <div className="flex items-center gap-4 bg-gray-800 p-4 rounded-xl">
          <div className="w-16 h-16 rounded-full bg-gray-700 shimmer" />
          <div className="space-y-2">
            <div className="h-4 w-24 bg-gray-700 shimmer rounded" />
            <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
          </div>
        </div>
      </div>
      <div className="mt-6 bg-box-dark rounded-2xl shadow p-6">
        <div className="h-6 w-32 bg-gray-700 shimmer mb-4 rounded" />
        {[...Array(2)].map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-700 shimmer" />
            <div className="space-y-2">
              <div className="h-4 w-24 bg-gray-700 shimmer rounded" />
              <div className="h-4 w-32 bg-gray-700 shimmer rounded" />
            </div>
          </div>
        ))}
        <div className="flex justify-between items-center mt-6">
          <div className="h-8 w-20 bg-gray-700 shimmer rounded" />
          <div className="h-4 w-24 bg-gray-700 shimmer rounded" />
          <div className="h-8 w-20 bg-gray-700 shimmer rounded" />
        </div>
      </div>
    </div>
  </div>
);

const EmployeeProfile = () => {
  const [employee, setEmployee] = useState({
    employeeId: "",
    name: "",
    email: "",
    designation: "",
    department: "",
    contact: "",
    address: "",
    city: "",
    pincode: "",
    state: "",
    gender: "",
    dob: "",
    joiningDate: "",
    status: "",
    profileImage: "",
    reportingManagerName: "",         //  manager object
    reportingManagerEmail: "",         //  manager object
    reportingManagerId: "",
    reportingToEmployeeName:"",
    reportingToEmployeeEmail:"",
    reportingToEmployeePic:"",
    
    reportingManagerPic:"",
    reportingByList: [],            //  new field
  });

  let [loading, setLoading] = useState(false); 
  let dispatch = useDispatch();

  useEffect(() => {
    console.log("");
  }, [employee]);
  useEffect(() => {
    fetchData();
  }, []);

  let fetchData = async () => {
    try {
      setLoading(true);
      let resp = await axiosInstanceEmployee.get(
        `/onboarding/employee-profile`,
        { withCredentials: true }
      );

      const data = resp.data.data;
      // console.log(data)

      dispatch(setEmployeeProfile(data));
      setEmployee({
        employeeId: data.employeeId || "",
        name: data.name || "",
        email: data.email || "",
        designation: data?.designation || "",
        department: data.department || "",
        contact: data?.phoneNumber || "",
        address: data.address?.street || "",
        city: data.address?.city || "",
        pincode: data.address?.pincode || "",
        state: data.address?.state || "",
        gender: data.gender || "",
        dob: data.dateOfBirth?.split("T")[0] || "",
        joiningDate: data.joiningDate?.split("T")[0] || "",
        status: data?.status || "",
        reportingManagerName: data?.managerName || null,         //  manager object
        reportingManagerEmail: data?.managerEmail || null,         //  manager object
        reportingManagerId: data?.managerId || null,         //  manager object
        reportingManagerPic: data?.managerPic || null,         //  manager object
        reportingByList: data?.reportingByList || [],             //  array of employees
         reportingToEmployeeName: data?.reportingTo?.name,
    reportingToEmployeeEmail:data?.reportingTo?.email,
    reportingToEmployeePic:data?.reportingTo?.profileImage, 
    reportingByList:data?.reportingBy,
        profileImage:
          data?.profileImage ||
          "data:image/png;base64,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",
      });
    } catch (error) {
      
      console.log("");
    }
    setLoading(false)
  };

  const [currentPage, setCurrentPage] = useState(1);
const itemsPerPage = 2; // adjust as needed

const totalPages = Math.ceil(employee.reportingByList.length / itemsPerPage);

// Pagination handlers
const nextPage = () => {
  if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
};

const prevPage = () => {
  if (currentPage > 1) setCurrentPage(prev => prev - 1);
};

// Slice the list for current page
const paginatedList = employee.reportingByList.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);

  const profilePic = employee?.profileImage;

  const badges = [
    {
      icon: <BadgeCheck className="w-5 h-5" />, 
      title: "Excellent Performer", 
      description: "Awarded for exceeding targets consistently across 3 review cycles.",
      gradient: "from-indigo-500 to-purple-500"
    },
    {
      icon: <Users className="w-5 h-5" />, 
      title: "Team Player", 
      description: "Recognized for supporting peers and fostering a collaborative environment.",
      gradient: "from-green-400 to-blue-500"
    },
    {
      icon: <Lightbulb className="w-5 h-5" />, 
      title: "Innovator", 
      description: "Suggested and implemented new workflow that improved efficiency by 20%.",
      gradient: "from-yellow-400 to-orange-500"
    },
    {
      icon: <Clock className="w-5 h-5" />, 
      title: "Punctual & Reliable", 
      description: "Maintained 100% on-time attendance in last 6 months.",
      gradient: "from-pink-400 to-red-500"
    }
  ];

   const [activeTab, setActiveTab] = useState("basic");
  
const calculateWorkExperience = (joiningDateStr) => {
  const joiningDate = new Date(joiningDateStr);
  const today = new Date();

  let years = today.getFullYear() - joiningDate.getFullYear();
  let months = today.getMonth() - joiningDate.getMonth();
  let days = today.getDate() - joiningDate.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
};

const experience = employee.joiningDate
  ? calculateWorkExperience(employee.joiningDate)
  : null;


  return (
    <>
      <style>{shimmerStyle}</style>
      <div className="h-fit">
        <SidebarLayoutEmployee>
          <h2 className="text-3xl font-bold mt-8 text-center text-gray-300">
            Your Profile
          </h2>
          {loading ? (
            <ProfileSkeleton />
          ) : (
            <div className="h-fit lg:flex px-4 py-10 text-white">
              <div className="max-w-4xl md:w-7/12 mx-auto bg-box-dark p-8 rounded-3xl shadow-2xl border border-gray-700 backdrop-blur">
                {/* Profile Pic + Name */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center mb-8"
                >
                  <img
                    src={profilePic}
                    alt="Employee"
                    className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 mb-4 shadow-lg"
                  />
                  <h2 className="text-2xl font-bold text-blue-400">{employee.name}</h2>
                  <p className="text-sm text-gray-400">{employee.department}</p>
                </motion.div>

                {/* Tabs */}
                <div className="border-b border-gray-700 px-6">
                  <nav className="flex space-x-4 justify-center">
                    {["basic", "address", "work"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`py-2 px-4 cursor-pointer ${
                          activeTab === tab
                            ? "border-t-2 border-x-2 rounded-t-md font-bold bg-gray-700 border-gray-500 text-white"
                            : "text-gray-400"
                        }`}
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)} Info
                      </button>
                    ))}
                  </nav>
                </div>
            
                {/* Section Title */}
               
           {/* Tab Contents */}
            <div className="p-6 text-sm text-gray-300 space-y-3">
              {activeTab === "basic" && (
                <>
                  <p><span className="font-medium text-gray-400">Employee ID:</span> {employee.employeeId}</p>
                  <p><span className="font-medium text-gray-400">Email:</span> {employee.email}</p>
                  <p><span className="font-medium text-gray-400">Gender:</span> {employee.gender}</p>
                  <p><span className="font-medium text-gray-400">Date of Birth:</span> {employee.dob}</p>
                  <p><span className="font-medium text-gray-400">Contact:</span> {employee.contact}</p>
                </>
              )}

              {activeTab === "address" && (
                <>
                  <p><span className="font-medium text-gray-400">Address:</span> {employee.address}</p>
                  <p><span className="font-medium text-gray-400">City:</span> {employee.city}</p>
                  <p><span className="font-medium text-gray-400">Pincode:</span> {employee.pincode}</p>
                  <p><span className="font-medium text-gray-400">State:</span> {employee.state}</p>
                </>
              )}

              {activeTab === "work" && (
                <>
                  <p><span className="font-medium text-gray-400">Department:</span> {employee.department}</p>
                  <p>
    <span className="font-medium text-gray-400">Joining Date:</span>{" "}
    {new Date(employee.joiningDate).toLocaleDateString("en-IN")}
  </p>
  {experience && (
    <p className="text-gray-400 font-medium">
      Work Experience:{" "}
      <span className="text-white">
        {experience.years > 0 && `${experience.years} yr `}
        {experience.months > 0 && `${experience.months} mo `}
        {experience.days > 0 && `${experience.days} d`}
      </span>
    </p>
  )}

                </>
              )}
            </div>




              </div>

              <div className="reportings mt-4 lg:-mt-4 lg:w-4/12">

              <Card className="bg-box-dark mt-6">
                <CardContent className="space-y-4 py-6">
                  <h2 className="text-xl font-semibold text-white">Reporting HR</h2>


                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center gap-4 bg-gray-800 p-4 rounded-xl shadow hover:shadow-lg transition-all"
                  >
                    <img
                      src={employee.reportingManagerPic || "/default-avatar.png"}
                      alt="HR Profile"
                      className="w-16 h-16 rounded-full border-2 border-white object-cover"
                    />
                    <div>
                      <p className="text-white"> {employee.reportingManagerName}</p>
                      <p className="text-white hidden sm:block"> {employee.reportingManagerEmail}</p>
                      <p className="text-white"> {employee.reportingManagerId}</p>
                    </div>
                  </motion.div>

                  <h2 className="text-xl font-semibold text-white">Reporting To</h2>

  {(employee.reportingToEmployeeName)?
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="bg-gray-800 p-3 flex items-center gap-4  rounded-xl shadow hover:shadow-lg transition-all"
  >
    <img
      src={employee.reportingToEmployeePic || "/default-avatar.png"}
      alt="Employee Profile"
      className="w-16 h-16 rounded-full border-2 border-white object-cover"
    />
    <div>
      <p className="text-white"> {employee.reportingToEmployeeName}</p>
      <p className="text-white hidden sm:block"> {employee.reportingToEmployeeEmail}</p>
      
      
    </div>
  </motion.div>
  :
  <p>None</p>
  }

                </CardContent>
              </Card>




  <Card className="mt-6 bg-box-dark">
    <CardContent className="space-y-4 ">
      <h2 className="text-xl font-semibold text-white">My Team</h2>
      {employee.reportingByList.length > 0 ? (
        paginatedList.map((emp, index) => (
          <motion.div
            key={index}
            // {...cardAnimation}
            className="bg-gray-800 p-4 py-4 mb-3 rounded-xl shadow hover:shadow-lg transition-all"
          >
            <div className="flex gap-4 items-center">
           <div className="">
             <img
      src={emp.profileImage || "/th.webp"}
      alt="Employee Profile"
      className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-white object-cover"
    />
           </div>
           <div className="">
            <p> {emp.name}</p>
            <p className="hidden sm:block"> {emp.email}</p>
            
            </div>
            </div>
          </motion.div>
        ))
      ) : (
        <p className="text-gray-400">No one reports to you currently.</p>
      )}
         {/* Pagination */}
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={prevPage}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
                >
                  <FaArrowLeft /> Prev
                </button>
                <span className="text-gray-400 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={nextPage}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
                >
                  Next <FaArrowRight />
                </button>
              </div>
    </CardContent>
  </Card>



  </div>
            </div>
          )}

      
       <div className="p-6 space-y-6">

  {/* Last Performance Review */}
  {/* <Card className="bg-box-dark w:11/12 sm:max-w-9/12 mx-auto backdrop-blur rounded-2xl p-5 shadow-md">
    <CardContent className="space-y-2">
      <h2 className="text-xl font-semibold flex items-center gap-2">
        🌟 Last Performance Review
      </h2>
      <p className="text-gray-700">
        "Consistently exceeded quarterly goals, demonstrated leadership in project delivery, and improved team collaboration."
      </p>
      <p className="text-sm text-gray-500">Reviewed on: Jan 10, 2025 by Manager: Ankit Sharma</p>
    </CardContent>
  </Card> */}

  {/* Feedback Badges */}
  {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
    {badges.map((badge, idx) => (
      <motion.div
        key={idx}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`rounded-2xl p-4 text-white shadow-md bg-gradient-to-r ${badge.gradient}`}
      >
        <div className="flex items-center gap-3 mb-2">
          {badge.icon}
          <h3 className="font-semibold text-lg">{badge.title}</h3>
        </div>
        <p className="text-sm opacity-90">{badge.description}</p>
      </motion.div>
    ))}
  </div> */}

  {/* Recent Feedback Highlights */}
  {/* <Card className="bg-box-dark backdrop-blur rounded-2xl p-5 shadow-md">
    <CardContent className="space-y-3">
      <h2 className="text-xl font-semibold">💬 Recent Feedback Highlights</h2>
      <ul className="space-y-2">
        <li>"Ayush takes ownership and delivers before deadlines." — <span className="font-medium">Manager Feedback</span></li>
        <li>"Always ready to help and mentor juniors." — <span className="font-medium">Peer Feedback</span></li>
        <li>"Brought fresh ideas during sprint planning." — <span className="font-medium">Scrum Master Feedback</span></li>
      </ul>
    </CardContent>
  </Card> */}

  </div>

      </SidebarLayoutEmployee>
      </div>
    </>
  );
};

export default EmployeeProfile;
