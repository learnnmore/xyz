import { useLocation, useParams } from 'react-router-dom';
import {  useEffect, useState } from 'react';
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { motion } from 'framer-motion';
import SidebarLayout from '../../layout/SidebarLayout';
import axiosInstanceManager from '../../../components/ui/reusable/axiosInstanceManager';
import { useSelector } from 'react-redux';
import { notifyError, notifySuccess } from '../../../components/ui/reusable/toast';

const EmployeeDetailPage = () => {
  const location = useLocation();
  const { employee: initialEmployee } = location.state || {};
  const { id } = useParams();
  const employess = useSelector((state) => state.manager.employees);
 


  const [fullEmployee, setFullEmployee] = useState(initialEmployee || null);
  const [activeTab, setActiveTab] = useState('basic');
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [teamList, setTeamList] = useState([]); 
  const [selectedReportingToId, setSelectedReportingToId] = useState('');
  const [selectedReportingByIds, setSelectedReportingByIds] = useState([]);
  const [currentTeam, setCurrentTeam] = useState([]);

const itemsPerPage = 2; // or whatever you prefer
const [currentPage, setCurrentPage] = useState(1);

const totalItems = fullEmployee?.reportingBy?.length || 0;
const totalPages = Math.ceil(totalItems / itemsPerPage);


const indexOfFirstItem =(currentPage - 1) * itemsPerPage;
const indexOfLastItem = indexOfFirstItem + itemsPerPage;
const currentItems = fullEmployee?.reportingBy?.slice(indexOfFirstItem, indexOfLastItem) || [];

const nextPage = () => {
  if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
};
const prevPage = () => {
  if (currentPage > 1) setCurrentPage(prev => prev - 1);
};



  // Fetch full employee details
  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      try {
        const response = await axiosInstanceManager.get(`/manager/employee/${initialEmployee.id}`);
       
       
        setFullEmployee(response.data.data);
        setSelectedReportingToId(response.data.data.reportingTo?._id || '');
        setSelectedReportingByIds(response.data.data.reportingBy?.map(emp => emp._id) || []);
        setCurrentTeam(response.data.reportingBy || []);
      } catch (error) {
        console.error('Error fetching employee details:', error);
      }
    };

    fetchEmployeeDetails();
  }, []);



  const openTeamModal = async () => {
    setTeamModalOpen(true);
   
  };

  const handleUpdateTeam = async () => {
    try {
    const response =  await axiosInstanceManager.post(`/manager/update-team-structure`, {
        employeeId: initialEmployee.id,
        reportingToId: selectedReportingToId,
        reportingByIds: selectedReportingByIds,
      });

   

      
     const refreshData = await axiosInstanceManager.get(`/manager/employee/${initialEmployee.id}`);
       setFullEmployee(refreshData.data.data);
       
        setSelectedReportingToId(refreshData.data.data.reportingTo?._id || '');
        setSelectedReportingByIds(refreshData.data.data.reportingBy?.map(emp => emp._id) || []);
        setCurrentTeam(refreshData.data.reportingBy || []);

    
      if (response.status === 200 && refreshData.status==200) {
        notifySuccess('Team structure updated successfully!');
      }

      
    } catch (err) {
      notifyError('Failed to update team structure:');
    }
     setTeamModalOpen(false);
  };

  const handleRemoveMember = (memberId) => {
    setSelectedReportingByIds(prev => prev.filter(id => id !== memberId));
    setCurrentTeam(prev => prev.filter(member => member._id !== memberId));
  };

  if (!fullEmployee) {
    return (
      <SidebarLayout>
        <div className="p-6 text-center text-gray-500">Loading employee details...</div>
      </SidebarLayout>
    );
  }

  const imgSrc = fullEmployee.profileImage || "/th.webp";

  return (
    <SidebarLayout>
      <h1 className="text-2xl font-bold my-8 text-center text-gray-100">Employee Details</h1>
     

      <div className="max-w-4xl mx-auto bg-box-dark rounded-xl shadow-lg text-gray-200">
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 p-6">
          <img
            src={imgSrc}
            alt={fullEmployee.name}
            className="rounded-full h-24 w-24 object-cover border-2 border-slate-300 shadow-lg   shadow-gray-500"
          />
          

        </div>

        <h1 className="text-2xl font-bold  text-center text-gray-100">{fullEmployee.name}</h1>
      <h2 className="text-sm text-center mt-2 mb-4 text-gray-400">{fullEmployee.designation}</h2>

        <div className="border-b border-gray-700 px-6">
          <nav className="flex space-x-4">
            {['basic', 'address', 'team','leave'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 cursor-pointer ${activeTab === tab ? 'border-t-2 border-x-2 rounded-t-md font-bold bg-gray-700 transition-all duration-500 border-gray-500 p-2 text-white' : 'text-gray-400'}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1) + ' Info'}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'basic' && (
            <div className="space-y-4 text-sm text-gray-300">
              <p><span className="font-semibold">Email:</span> {fullEmployee.email}</p>
              <p><span className="font-semibold">Phone:</span> {fullEmployee.phoneNumber}</p>
              <p><span className="font-semibold">Position:</span> {fullEmployee.designation}</p>
              <p><span className="font-semibold">Department:</span> {fullEmployee.department}</p>
              <p><span className="font-semibold">Joining Date:</span> {fullEmployee.joiningDate?.slice(0,10)}</p>
              <p><span className="font-semibold">Employee Id:</span> {fullEmployee.employeeId}</p>
              <p><span className="font-semibold">Work location:</span> {fullEmployee.workLocation}</p>
            </div>
          )}

          {activeTab === 'other' && (
            <div className="space-y-4 text-sm text-gray-300">
              <p><span className="font-medium">Shift Type:</span> Day Shift</p>
              <p><span className="font-medium">Employee Type:</span> Full-Time</p>
              <p><span className="font-medium">Experience:</span> 2.5 Years</p>
              <p><span className="font-medium">Skills:</span> React, Tailwind CSS, REST APIs</p>
              <p><span className="font-medium">Work Mode:</span> Hybrid</p>
              <p><span className="font-medium">Reporting To:</span> {fullEmployee?.reportingTo?.name || 'None'}</p>
              <p><span className="font-medium">Reporting By:</span> {fullEmployee?.reportingBy?.length > 0 ? fullEmployee.reportingBy.map(e => e.name).join(', ') : 'None'}</p>
            
              
            </div>
          )}

          {activeTab === 'address' && (
            <div className="text-sm text-gray-300 space-y-4">
              <p><span className="font-medium">Street Address:</span>{fullEmployee.streetAddress}</p>
              <p><span className="font-medium">City:</span> {fullEmployee.city}</p>
              <p><span className="font-medium">State:</span> {fullEmployee.state}</p>
              <p><span className="font-medium">Pincode :</span> {fullEmployee.pincode}</p>
              
            </div>
          )}
{activeTab === 'leave' && (
  <div className="text-sm text-gray-300 space-y-6">

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Leave Balance Card */}
      <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl shadow-md border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          🧾 Leave Balance
        </h3>
        <ul className="space-y-2">
          {Object.entries(fullEmployee.leaveBalances).map(([type, balance]) => (
            <li
              key={type}
              className="flex justify-between items-center text-gray-200 capitalize bg-white/5 px-3 py-2 rounded-lg"
            >
              <span>{type}</span>
              <span className="font-semibold">{balance}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Leave Taken Card */}
      <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl shadow-md border border-white/10">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          📅 Leave Taken
        </h3>
        <ul className="space-y-2">
          {Object.entries(fullEmployee.leaveTaken).map(([type, taken]) => (
            <li
              key={type}
              className="flex justify-between items-center text-gray-200 capitalize bg-white/5 px-3 py-2 rounded-lg"
            >
              <span>{type}</span>
              <span className="font-semibold">{taken}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
)}

         

          {activeTab === 'team' && (
            <div className='text-sm text-gray-300 space-y-4'>
       <h2 className="font-bold text-xl mt-6">Reporting To:</h2>
{fullEmployee?.reportingTO ? (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="flex items-center gap-4 md:gap-8 bg-gray-800 p-4 rounded-xl shadow hover:shadow-lg transition-all mt-2"
  >
    <img
      src={fullEmployee.reportingTO.profileImage || "/th.webp"}
      alt="Manager Profile"
      className="w-16 h-16 rounded-full border-2 border-white object-cover"
    />
    <div>
      <h3 className="text-white font-semibold text-lg">{fullEmployee.reportingTO.name}</h3>
      <p className="text-gray-400">{fullEmployee.reportingTO.designation}</p>
      <p className="text-gray-500 text-xs my-1">{fullEmployee.reportingTO.email}</p>
      <p className="text-gray-500 text-xs">{fullEmployee.reportingTO.employeeId}</p>
    </div>
  </motion.div>
) : (
  <p className="text-gray-400 mt-2">None</p>
)}

                   <h2 className='font-bold text-xl'>Members in Team:</h2>
             {fullEmployee?.reportingBy?.length > 0 ? (
  currentItems?.map((emp, index) => (
    <>
 
    <motion.div
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 ,delay: index * 0.3}}
      
      className="flex items-center gap-4 md:gap-8 bg-gray-800 p-4 rounded-xl shadow hover:shadow-lg transition-all"
      key={index}
    >
      
      <img
        src={emp.profileImage || "/th.webp"}
        alt="Employee Profile"
        className="w-16 h-16 rounded-full border-2 border-white object-cover"
      />
      <div >
        <h3 className="text-white font-semibold text-lg">{emp.name}</h3>
        <p className="text-gray-400">{emp.designation}</p>
        <p className="text-gray-500 text-xs my-1"> {emp.email}</p>
         <p className="text-gray-500 text-xs"> {emp.employeeId}</p>
      </div>
    </motion.div>
    </>
  ))
) : (
  <p className="text-gray-400 -mt-2"> None</p>
)}

{/* Pagination Controls */}
{totalPages > 1 && (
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
)}

            
              <button
                className="px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition mb-4"
                onClick={openTeamModal}
              >
                Manage Team
              </button>

              {teamModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
                  <div className="bg-gray-900 p-6 rounded-2xl w-[90%] max-w-lg shadow-xl space-y-6">
                    <h2 className="text-2xl font-bold text-white">Manage Team Structure</h2>

                  
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Reporting By (Select Team Members)</label>
                      <select
                        multiple
                        value={selectedReportingByIds}
                        onChange={(e) => setSelectedReportingByIds(Array.from(e.target.selectedOptions, option => option.value))}
                        className="w-full p-2 rounded bg-gray-800 text-white border border-gray-600 h-32"
                      >
                        {employess?.map(emp => (
                    (initialEmployee.id !== emp.id) &&     <option key={emp.id} value={emp.id}>
                            {emp.name} - {emp.designation}
                          </option>
                        ))} 
                      </select>
                      <p className="text-xs text-gray-400 mt-1">Hold Ctrl (or Cmd) to select multiple team members</p>
                    </div>

                    {/* Current Team Structure */}
                    {currentTeam?.length > 0 && (
                      <div className="bg-gray-800 rounded-lg p-4 space-y-2">
                        <h3 className="text-white font-semibold mb-2">Current Team Members</h3>
                        {currentTeam.map(member => (
                          <div key={member._id} className="flex justify-between items-center bg-gray-700 rounded px-3 py-1">
                            <span className="text-white text-sm">{member.name} - {member.position}</span>
                            <button
                              onClick={() => handleRemoveMember(member._id)}
                              className="text-red-400 text-xs hover:text-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-4 pt-2">
                      <button
                        onClick={() => setTeamModalOpen(false)}
                        className="px-4 py-2 bg-gray-700 rounded text-white hover:bg-gray-600"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleUpdateTeam}
                        className="px-4 py-2 bg-green-600 rounded text-white hover:bg-green-700"
                        disabled={selectedReportingToId === null && selectedReportingByIds === null}

                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default EmployeeDetailPage;
