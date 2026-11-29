import React from "react";
import { useLocation } from "react-router-dom";
import CompanyProfile from "./CompanyProfile";
import CompanyEditProfile from "./CompanyEditProfile";

export default function Company() {
  const location = useLocation();


 
  return (
    <div>
      {location.pathname.startsWith("/manager-profile") && (
        <CompanyProfile  />
      )}

      {location.pathname === "/manager-edit-profile" && (
        <CompanyEditProfile   />
      )}
    </div>
  );
}
