// Sample usage (assuming you have companyId and managers list fetched)

import React, { use, useEffect, useState } from "react";
import CompanyCalendar from "./CompanyCalendar";
import axios from "axios";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import { useSelector } from "react-redux";

const CompanyDashboard = () => {
  
  const companyId = useSelector((state) => state.company.profile)._id;
 

  return (
    <div className="">
      <CompanyCalendar companyId={companyId} />
    </div>
  );
};

export default CompanyDashboard;
