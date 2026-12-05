import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BGTPeople from "./pages/BGTPeople";

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Landing & Marketing Section Routes */}
        <Route path="/" element={<BGTPeople />} />
        <Route path="/home" element={<BGTPeople />} />
        <Route path="/people" element={<BGTPeople />} />
        <Route path="/about" element={<BGTPeople />} />
        <Route path="/features" element={<BGTPeople />} />
        <Route path="/contact" element={<BGTPeople />} />

        {/* Dedicated Login Routes */}
        <Route path="/login" element={<BGTPeople />} />
        <Route path="/login/employee" element={<BGTPeople />} />
        <Route path="/login/hr" element={<BGTPeople />} />
        <Route path="/login/admin" element={<BGTPeople />} />

        {/* Employee Portal Routes */}
        <Route path="/employee" element={<BGTPeople />} />
        <Route path="/employee/dashboard" element={<BGTPeople />} />
        <Route path="/employee/attendance" element={<BGTPeople />} />
        <Route path="/employee/leaves" element={<BGTPeople />} />
        <Route path="/employee/payroll" element={<BGTPeople />} />
        <Route path="/employee/performance" element={<BGTPeople />} />
        <Route path="/employee/profile" element={<BGTPeople />} />
        <Route path="/employee/documents" element={<BGTPeople />} />
        <Route path="/employee/helpdesk" element={<BGTPeople />} />
        <Route path="/employee/reports" element={<BGTPeople />} />
        <Route path="/employee/*" element={<BGTPeople />} />

        {/* HR Portal Routes */}
        <Route path="/hr" element={<BGTPeople />} />
        <Route path="/hr/dashboard" element={<BGTPeople />} />
        <Route path="/hr/employees" element={<BGTPeople />} />
        <Route path="/hr/recruitment" element={<BGTPeople />} />
        <Route path="/hr/departments" element={<BGTPeople />} />
        <Route path="/hr/org" element={<BGTPeople />} />
        <Route path="/hr/attendance" element={<BGTPeople />} />
        <Route path="/hr/leaves" element={<BGTPeople />} />
        <Route path="/hr/payroll" element={<BGTPeople />} />
        <Route path="/hr/reports" element={<BGTPeople />} />
        <Route path="/hr/performance" element={<BGTPeople />} />
        <Route path="/hr/settings" element={<BGTPeople />} />
        <Route path="/hr/help" element={<BGTPeople />} />
        <Route path="/hr/*" element={<BGTPeople />} />

        {/* Admin Portal Routes */}
        <Route path="/admin" element={<BGTPeople />} />
        <Route path="/admin/dashboard" element={<BGTPeople />} />
        <Route path="/admin/users" element={<BGTPeople />} />
        <Route path="/admin/company" element={<BGTPeople />} />
        <Route path="/admin/departments" element={<BGTPeople />} />
        <Route path="/admin/attendance" element={<BGTPeople />} />
        <Route path="/admin/billing" element={<BGTPeople />} />
        <Route path="/admin/audit" element={<BGTPeople />} />
        <Route path="/admin/security" element={<BGTPeople />} />
        <Route path="/admin/support" element={<BGTPeople />} />
        <Route path="/admin/settings" element={<BGTPeople />} />
        <Route path="/admin/*" element={<BGTPeople />} />

        {/* General Dashboard Shortcuts */}
        <Route path="/dashboard" element={<BGTPeople initialView="dashboard" />} />
        <Route path="/portal" element={<BGTPeople initialView="dashboard" />} />
        <Route path="*" element={<BGTPeople />} />
      </Routes>
    </Router>
  );
}

export default App;
