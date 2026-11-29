// // src/components/ManagerProtectedRoute.jsx
// import React from "react";
// import { Navigate, Outlet } from "react-router-dom";
// import Cookies from "js-cookie";

// const ManagerProtectedRoute = () => {
//     console.log(document.cookie)
//     console.log(Cookies)
//   const accessToken = Cookies.get("accessToken");
//   console.log(accessToken)
//   return accessToken ? <Outlet /> : <Navigate to="/se" replace />;
// };

// export default ManagerProtectedRoute;
