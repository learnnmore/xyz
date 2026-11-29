// React and Router
import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

// Styles
import "./App.css";

// Common UI
import { Toaster } from "react-hot-toast";
import ScrollToTop from "./pages/landing/ScrollToTop";
import Footer from "./components/ui/Footer";
import Header from "./pages/profile/superadmin/adminpart/Header"; // Avoid duplicate with @adminpart/Header
import PublicRoute from "./components/PublicRoute";
import PrivateRoute from "./components/PrivateRoute";
import SessionExpiredPage from "./components/ui/SessionExpiredPage";
import NotFoundPage from "./components/ui/NotFoundPage";
import ManagerPrivateRoute from "./components/ManagerPrivateRoute";

// Auth
import SignUp from "./auth/Signup";
import Login from "./auth/Login";
import OtpPage from "./auth/OtpPage";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";
import EmployeeLogin from "./auth/EmployeeLogin";
import CompanyLogout from "./auth/ManagerLogout";
import ManagerLogin from "./auth/manager/ManagerLogin";
import CorporationLogout from "./auth/company/CorporationLogout";
import Company2FA from "./auth/company/Company2FA";
import TwoFactorChoice from "./auth/company/TwoFactorChoice";
import ToastTesting from "./auth/ToastTesting";
import EmailSentSuccess from "./auth/EmailSentSuccess";

// Employee Pages
import EmployeeDashboard from "./pages/profile/employee/EmployeeDashboard";
import EmployeeProfile from "./pages/profile/employee/EmployeeProfile";
import EmployeeEditProfile from "./pages/profile/employee/EmployeeEditProfile";
import LogoutEmployee from "./pages/profile/employee/LogoutEmployee";
import EmployeeDetailPage from "./pages/profile/employee/EmployeeDetailPage";
import MyPayroll from "./pages/profile/employee/MyPayroll";
import AttendanceEmployee from "./pages/profile/employee/AttendenceEmployee";
import ApplyLeave from "./pages/profile/employee/ApplyLeave";
import NotificationEmployee from "./pages/profile/manager/NotificationEmployee"; // assuming reuse
import EmployeeSettings from "./pages/profile/employee/EmployeeSettings";
import EmployeeResignationForm from "./pages/resign/EmployeeResignationForm";
import EmployeeResignationSuccess from "./pages/resign/EmployeeResignationSuccess";
import Favorites from "./pages/profile/employee/Favorites";
import EmployeeInfo from "./pages/profile/employee/EmployeeInfo";
import EmployeeTaskPage from "./pages/profile/employee/EmployeeTaskPage";
import EmployeeTaskDetailsPage from "./pages/profile/EmployeeTaskDetailsPage";

// Manager Pages
import CompanyDashboard from "./pages/profile/manager/CompanyDashboard";
import Payroll from "./pages/profile/manager/Payroll";
import AttendanceTracking from "./pages/profile/manager/AttendenceTracking";
import LeaveRequests from "./pages/profile/manager/LeaveRequests";
import EmployePage from "./pages/profile/manager/EmployePage";
import ManagerSettings from "./pages/profile/manager/ManagerSettings";
import ManagerLogout from "./pages/profile/manager/ManagerLogout";
import ManagerResignationPage from "./pages/resign/manager/ManagerResignationPage";
import ManagerResignationApproval from "./pages/resign/ManagerResignationApproval";
import ManagerResignationInbox from "./pages/resign/ManagerResignationInbox";
import ManagerTaskPage from "./pages/profile/ManagerTaskPage";
import ManagerCalendar from "./pages/calendar/ManagerCalendar";

// Company Pages
import Company from "./pages/profile/manager/Company";
import CompleteOnboarding from "./pages/profile/manager/CompleteOnboarding";
import PendingEmployee from "./pages/onboarding/CompanyOnboarding/PendingEmployee";
import Onboarding from "./pages/onboarding/CompanyOnboarding/Onboarding";
import OnboardingPage from "./pages/onboarding/CompanyOnboarding/OnboardingPage";
import CompanyNotification from "./pages/profile/corporation/CompanyNotification";
import CompanyManagerOnboard from "./pages/profile/corporation/CompanyManagerOnboard";
import CompanyCalendar from "./pages/calendar/CompanyCalendar";
import CompanyCalendarDashboard from "./pages/calendar/CompanyCalendarDashboard";
import CompanyResignationPage from "./pages/resign/company/CompanyResignationPage";
import CompanyResignationInbox from "./pages/resign/company/CompanyResignationInbox";
import CompanyFinalResignation from "./pages/resign/CompanyFinalResignation";

// Corporation Pages
import CorporationDashboard from "./pages/profile/corporation/CorporationDashboard";
import ManagerPage from "./pages/profile/corporation/ManagerPage";
import CompaniesEmployee from "./pages/profile/corporation/CompaniesEmployee";
import CompanyPayroll from "./pages/profile/corporation/CompanyPayroll";
import LeaveAttendanceOverview from "./pages/profile/corporation/LeaveAttendanceOverview";
import CompanyProfileSettings from "./pages/profile/corporation/CompanyProfileSetting";
import CorporationProfile from "./pages/profile/corporation/CorporationProfile";
import CorporationEditProfile from "./pages/profile/corporation/CorporationEditProfile";
import EditLeavePolicy from "./pages/profile/corporation/EditLeavePolicy";

// SuperAdmin
import AdminSecretKeyForm from "./pages/admin/AdminSecretKeyForm";
import ProtectedAdminAuth from "./components/ui/reusable/ProtectedAdminAuth";
import AdminSettings from "./pages/profile/superadmin/adminSettings/AdminSettings";
import AdminCompanyProfile from "./pages/profile/superadmin/companyProfile/AdminCompanyProfile";
import CompanyPage from "./pages/profile/superadmin/companyPage/CompanyPage";
import UserManagementHeader from "./pages/profile/superadmin/userManagement/UserManagementHeader";
import SubscriptionHeader from "./pages/profile/superadmin/plan/SubscriptionHeader";
import ReportPage from "./pages/profile/superadmin/report/ReportPage";
import SupportRequests from "./pages/profile/superadmin/support/SupportRequests";
import BillingAndSubscription from "./pages/profile/superadmin/billAndSubscription/BillingAndSubscription";
import BillingHeader from "./pages/profile/superadmin/billHistory/BillingHeader";
import PaymentIntegrationPage from "./superAdmin/paymentIntegration/PaymentIntegrationPage";

// Subscription
import Plan from "./pages/profile/corporation/subscription/Subscriptionplan/Plan";
import BillingHistory from "./pages/profile/corporation/subscription/Billing/BillingHistory";
import EmployeLimit from "./pages/profile/corporation/subscription/EmployeePage/EmployeLimit";
import Manager from "./pages/profile/corporation/subscription/Manager/Manager";
import PlanExpired from "./pages/profile/corporation/subscription/PlanExpiredPage/PlanExpired";
import UpgradePlan from "./pages/profile/corporation/subscription/UpgradePlan/UpgradePlan";
import PaymentSuccess from "./pages/profile/corporation/subscription/UpgradePlan/PaymentSuccess";

// Project - Manager
import ProjectDashboard from "./pages/project/company/ProjectDashboard";
import ManagerDashboard from "./pages/project/manager/ManagerDashboard";
import ProjectDetails from "./pages/project/manager/ProjectDetails";
import WorkDetails from "./pages/project/manager/WorkDetails";
import CommentDetails from "./pages/project/manager/CommentDetails";
import EditProject from "./pages/project/manager/EditProject";
import ProjectAnalytics from "./pages/project/manager/projectAnalytics";
import AssigneeProfile from "./pages/project/manager/AssigneeProfile";
import ProjectDocuments from "./pages/project/manager/ProjectDocuments";
import ViewDocuments from "./pages/project/manager/ViewDocuments";
import TaskBriefDetail from "./pages/project/manager/TaskBriefDetail";

// Project - Employee
import EmployeeProject from "./pages/project/employee/EmployeeProject";
import TeamLeaderDashboard from "./pages/project/employee/tl/TeamLeaderDashboard";
import TaskDetailsTeamLeader from "./pages/project/employee/tl/TaskDetailsTeamLeader";
import TeamMemberDashboard from "./pages/project/employee/tm/TeamMemberDashboard";
import TaskDetails from "./pages/project/employee/tm/TaskDetails";
import ViewTask from "./pages/project/employee/tm/ViewTask";

// Project - Common
import NotificationsCenter from "./pages/project/NotificationsCenter";
import CompanyProjectManagement from "./pages/profile/corporation/CompanyProjectManagement";
import CompanyProjectAssignment from "./pages/profile/corporation/CompanyProjectAssignment";
import CompanyProjectDetails from "./pages/profile/corporation/CompanyProjectDetails";

// Chat
import WindowChat from "./pages/WindowChat/Chat/WindowChat";
import InvitationPage from "./pages/WindowChat/InvitationPage";
import GroupInvitePage from "./pages/WindowChat/GroupInvitePage";

// Home
import LandingPage from "./pages/landing/LandingPage";
import HomePage from "./pages/EmployeePost/HomePage";

// Hooks & Utils
import socket from "./utils/socket";
import useInvitationListener from "./components/NotificationListener";
import { setNavigator } from "./components/ui/reusable/navigateHelper";
import EditManagerPage from "./pages/profile/corporation/EditManagerPage";
import EmployeeOnboardingForm from "./pages/onboarding/employeeOnboarding/EmployeeOnboardingForm";
import EmployeeOnboardingSuccess from "./pages/onboarding/employeeOnboarding/EmployeeOnboardingSuccess";
import ResignationCenter from "./pages/resign/ResignationCenter";
import ResignationRejectionPage from "./pages/resign/ResignationRejectionPage";
import Calendar2 from "./pages/calendar/Calendar2";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setNavigator(navigate);
  }, [navigate]);

  useInvitationListener();

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Connected to socket server:", socket.id);
    });

    socket.on("welcome", (data) => {
      console.log(data.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <>
      <div className="">
        <ScrollToTop />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#1f2937", // Tailwind gray-800
              color: "#f9fafb", // Tailwind gray-50
              border: "1px solid #374151", // Tailwind gray-700
              padding: "12px 16px",
              fontSize: "0.875rem",
              borderRadius: "0.5rem",
            },
            success: {
              iconTheme: {
                primary: "#10b981", // Tailwind green-500
                secondary: "#064e3b", // Dark green
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444", // Tailwind red-500
                secondary: "#7f1d1d", // Dark red
              },
            },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* new route  */}

          {/* admin routes  */}
          <Route path="/admin/payment" element={<PaymentIntegrationPage />} />

          {/* company */}

          <Route path="/company-dashboard" element={<CorporationDashboard />} />
          <Route path="/company-manager" element={<ManagerPage />} />
          <Route path="/company-employees" element={<CompaniesEmployee />} />
          <Route path="/company-payroll" element={<CompanyPayroll />} />
          <Route
            path="/company-leave-attendence"
            element={<LeaveAttendanceOverview />}
          />
          <Route path="/company-setting" element={<CompanyProfileSettings />} />
          <Route path="/company-profile" element={<CorporationProfile />} />
          <Route
            path="/company-edit-profile"
            element={<CorporationEditProfile />}
          />
          <Route
            path="/company-notification"
            element={<CompanyNotification />}
          />
          <Route path="/company-onboard" element={<CompanyManagerOnboard />} />
          <Route
            path="/company-onboard/edit-manager"
            element={<EditManagerPage />}
          />
          <Route path="/company-logout" element={<CorporationLogout />} />
          <Route path="/company/2fa" element={<Company2FA />} />
          <Route
            path="/company-setting/two-factor-choice"
            element={<TwoFactorChoice />}
          />
          <Route
            path="/company-setting/edit-leave-policy"
            element={<EditLeavePolicy />}
          />
          <Route
            path="/company-setting/resign-page"
            element={<CompanyResignationPage />}
          />
          <Route
            path="/company/resignationInbox"
            element={<CompanyResignationInbox />}
          />
          <Route path="/email-sent-success" element={<EmailSentSuccess />} />
          <Route path="/company-setting/plan" element={<Plan />} />
          <Route path="/company/billing" element={<BillingHistory />} />
          <Route path="/company/employe" element={<EmployeLimit />} />
          <Route path="/company/manager" element={<Manager />} />
          <Route path="/company/expired-plan" element={<PlanExpired />} />
          <Route path="/company/upgrade-plan" element={<UpgradePlan />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />

          {/* manager  */}

          <Route path="/manager-profile" element={<Company />} />
          <Route path="/manager-edit-profile" element={<Company />} />
          <Route path="/manager-payroll" element={<Payroll />} />
          <Route path="/manager-attendence" element={<AttendanceTracking />} />
          <Route path="/manager-onboard-type" element={<OnboardingPage />} />
          <Route path="/manager-onboard-new" element={<Onboarding />} />
          <Route path="/manager-leave" element={<LeaveRequests />} />
          {/* <Route path="/manager-notification" element={<NotificationPage />} /> */}
          <Route path="/manager-dashboard" element={<CompanyDashboard />} />
          <Route path="/manager-logout" element={<CompanyLogout />} />

          <Route path="/manager-settings" element={<ManagerSettings />} />
          <Route
            path="/manager-setting/manager-logout"
            element={<ManagerLogout />}
          />
          <Route
            path="/manager-setting/manager-resignation"
            element={<ManagerResignationPage />}
          />
          <Route
            path="/manager-setting/approved"
            element={<ManagerResignationApproval />}
          />

          <Route
            path="/employee-onboarding/:id"
            element={<EmployeeOnboardingForm />}
          />
          <Route
            path="/employee-onboarding-success"
            element={<EmployeeOnboardingSuccess />}
          />

          <Route
            path="/employee-edit-profile"
            element={
              // <PrivateRoute>
              <EmployeeEditProfile />
              // </PrivateRoute>
            }
          />
          <Route
            path="/employee-profile"
            element={
              // <PrivateRoute>
              <EmployeeProfile />
              // </PrivateRoute>
            }
          />

          <Route
            path="/employee-payroll"
            element={
              // <PrivateRoute>
              <MyPayroll />
              // </PrivateRoute>
            }
          />

          <Route
            path="/employee-leave"
            element={
              // <PrivateRoute>
              <ApplyLeave />
              // </PrivateRoute>
            }
          />

          <Route
            path="/employee-attendence"
            element={
              // <PrivateRoute>
              <AttendanceEmployee />
              // </PrivateRoute>
            }
          />
          <Route
            path="/employee-setting"
            element={
              // <PrivateRoute>
              <EmployeeSettings />
              // </PrivateRoute>
            }
          />
          <Route
            path="/employee-project"
            element={
              // <PrivateRoute>
              <EmployeeProject />
              // </PrivateRoute>
            }
          />

          <Route
            path="/employee-dashboard"
            element={
              // <PrivateRoute>
              <EmployeeDashboard />
              // </PrivateRoute>
            }
          />
          <Route
            path="/employees-details"
            element={
              // <PrivateRoute>
              <EmployePage />
              // </PrivateRoute>
            }
          />

          <Route path="/employee-login" element={<EmployeeLogin />} />
          <Route path="/employee-logout" element={<LogoutEmployee />} />
          <Route
            path="/employees-details/employee-details"
            element={
              // <ManagerPrivateRoute>
              <EmployeeDetailPage />
              // </ManagerPrivateRoute>
            }
          />
          <Route path="/pending-employee/:id" element={<PendingEmployee />} />
          <Route path="complete-employee" element={<CompleteOnboarding />} />

          <Route
            path="/employee-task"
            element={
              // <PrivateRoute>
              <EmployeeTaskPage />
              // </PrivateRoute>
            }
          />

          <Route
            path="/employee-notification"
            element={
              // <PrivateRoute>
              <NotificationEmployee />
              // </PrivateRoute>
            }
          />

          {/* Resignation routes  */}
          <Route
            path="/employee-setting/employee-resignation"
            element={
              // <PrivateRoute>
              <ResignationCenter />
              // </PrivateRoute>
            }
          />
          <Route
            path="/employee-setting/employee-resignationForm"
            element={
              // <PrivateRoute>
              <EmployeeResignationForm />
              // </PrivateRoute>
            }
          />
          <Route
            path="/employee-setting/resignation-success"
            element={
              // <PrivateRoute>
              <EmployeeResignationSuccess />
              // </PrivateRoute>
            }
          />
          <Route
            path="/manager/resignationInbox"
            element={<ManagerResignationInbox />}
          />
          {/* <Route path="manager/resignation-approval" element={<ManagerResignationApproval />} /> */}

          <Route
            path="/company-finalResignation"
            element={<CompanyFinalResignation />}
          />
          <Route
            path="/resignation-rejection"
            element={<ResignationRejectionPage />}
          />

          <Route
            path="/forgot-password"
            element={
              // <ProtectedAdminAuth>
              <ForgotPassword />
              // </ProtectedAdminAuth>
            }
          />
          <Route path="/reset-password-page" element={<ResetPassword />} />

          <Route path="/manager-task" element={<ManagerTaskPage />} />
          <Route
            path="/manager-task/task-details-page/:taskId"
            element={<EmployeeTaskDetailsPage />}
          />
          <Route path="/se" element={<SessionExpiredPage />} />

          <Route
            path="/company-calendar"
            element={<CompanyCalendarDashboard />}
          />

          {/* Company Project Management Routes */}
          <Route
            path="/company-project-management"
            element={<CompanyProjectManagement />}
          />
          <Route
            path="/company-project-assignment"
            element={<CompanyProjectAssignment />}
          />
          <Route
            path="/company-project-details/:projectId"
            element={<CompanyProjectDetails />}
          />

          <Route path="/manager-calendar" element={<ManagerCalendar />} />
          <Route path="/employee-calendar" element={<Calendar2 />} />

          {/* auth routes  */}

          <Route
            path="/otp-page"
            element={
              <ProtectedAdminAuth>
                <OtpPage />
              </ProtectedAdminAuth>
            }
          />

          <Route
            path="/login"
            element={
              <ProtectedAdminAuth>
                <Login />
              </ProtectedAdminAuth>
            }
          />
          <Route
            path="/signup"
            element={
              <ProtectedAdminAuth>
                <SignUp />
              </ProtectedAdminAuth>
            }
          />

          <Route path="/manager-login" element={<ManagerLogin />} />

          <Route path="*" element={<NotFoundPage />} />

          <Route path="/admin" element={<AdminSecretKeyForm />} />

          {/* admin user management pages */}

          <Route path="/admin-header" element={<Header />} />
          <Route path="/admin-company" element={<CompanyPage />} />
          <Route path="/company/:id" element={<AdminCompanyProfile />} />

          <Route path="/admin-payment" element={<PaymentIntegrationPage />} />
          <Route path="/admin-report" element={<ReportPage />} />
          <Route path="/admin-settings" element={<AdminSettings />} />

          <Route path="/admin-support" element={<SupportRequests />} />
          <Route path="/admin-billing" element={<BillingAndSubscription />} />
          <Route path="/admin-bill-history" element={<BillingHeader />} />
          <Route
            path="/admin-user-management"
            element={<UserManagementHeader />}
          />
          <Route path="/admin-plan" element={<SubscriptionHeader />} />

          <Route path="/chat" element={<WindowChat />} />
          <Route path="/invitations/accept" element={<InvitationPage />} />
          <Route
            path="/group-invite/:conversationId/:action"
            element={<GroupInvitePage />}
          />
          <Route path="/testing" element={<ToastTesting />} />

          <Route path="/company-project" element={<ProjectDashboard />} />

          <Route path="/manager-project" element={<ManagerDashboard />} />
          <Route
            path="/manager-project/project-details"
            element={<ProjectDetails />}
          />
          <Route
            path="/manager-project/task-details"
            element={<WorkDetails />}
          />
          <Route
            path="/manager-project/comment-details"
            element={<CommentDetails />}
          />

          <Route
            path="/manager-project/edit-project"
            element={<EditProject />}
          />

          {/* Employee Project Routes */}
          <Route path="/employee-project" element={<EmployeeProject />} />
          <Route
            path="/employee-project/dashboard/:projectId"
            element={<TeamLeaderDashboard />}
          />
          <Route
            path="/employee-project/member-dashboard/:projectId"
            element={<TeamMemberDashboard />}
          />
          <Route
            path="/employee-project/task/:taskId"
            element={<TaskDetails />}
          />
          <Route
            path="/employee-project/team-task-details"
            element={<TaskDetailsTeamLeader />}
          />
          <Route path="/employee-project/view-comment" element={<ViewTask />} />

          {/* for manager task details */}
          <Route path="/project5" element={<NotificationsCenter />} />

          <Route path="/favorites" element={<Favorites />} />
          <Route path="/info" element={<EmployeeInfo />} />
          <Route path="/view-task" element={<ViewTask />} />

          <Route
            path="/manager-project/project-analytics"
            element={<ProjectAnalytics />}
          />
          <Route
            path="/manager-project/assignee-profile"
            element={<AssigneeProfile />}
          />
          <Route
            path="/manager-project/project-documents"
            element={<ProjectDocuments />}
          />

          <Route path="/view-documents" element={<ViewDocuments />} />
          <Route path="/manager/task-details" element={<TaskBriefDetail />} />
        </Routes>
        {location.pathname != "/chat" && <Footer />}
      </div>
    </>
  );
}

export default App;
