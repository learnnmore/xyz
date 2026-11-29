import { motion } from "framer-motion";
import {
  FaUsers,
  FaArrowRight,
  FaUserCheck,
  FaMoneyBill,
  FaClipboardList,
  FaBuilding,
  FaUserTie,
  FaUserAlt,
  FaGlobe,
} from "react-icons/fa";
import {
  Clock,
  UserPlus,
  CalendarCheck,
  Wallet,
  UserCheck,
  Settings,
  Link,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { NavLink } from "react-router-dom";
import CustomChatBot from "../chatbot/CustomChatBot";
import ProductDemoCarousel from "./ProductDemoCrousel";

export default function LandingPage() {
  const features = [
    {
      title: "Smart Check-In/Check-Out",
      description:
        "Easily mark attendance with one click and track work hours precisely.",
      icon: Clock,
      path: "/employee-attendance",
    },
    {
      title: "Real-Time Attendance",
      description:
        "Live tracking of employee attendance, late comings, and absences.",
      icon: UserCheck,
      path: "/employee-attendance",
    },
    {
      title: "Leave Requests & Approvals",
      description:
        "Employees can apply for leave. Managers can approve or reject instantly.",
      icon: CalendarCheck,
      path: "/employee-attendance",
    },
    {
      title: "Payroll Automation",
      description:
        "Automatic salary calculation based on attendance and leave data.",
      icon: Wallet,
      path: "/employee-payroll",
    },
    {
      title: "Approval Workflows",
      description:
        "Customizable multi-step approvals for leaves, shifts, documents, and more.",
      icon: Settings,
      path: "/manager-dashboard",
    },
    {
      title: "smart onboarding",
      description: "step-wise onboarding features for employee and managers.",
      icon: UserPlus,
      path: "/employee-onboarding",
    },
  ];

  const FeatureCard = ({ title, description, icon: Icon, path }) => (
  <NavLink to={path}>
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-gray-700 shadow-md flex flex-col items-start gap-4 transition-all cursor-pointer"
    >
      <div className="bg-blue-600/20 p-3 rounded-xl">
        <Icon className="w-8 h-8 text-blue-400" />
      </div>
      <h3 className="text-xl font-semibold text-white">{title}</h3>
      <p className="text-gray-300 text-sm">{description}</p>
    </motion.div>
  </NavLink>
);

  return (
    <div className="min-h-screen pt-24 bg-gradient-to-br from-black via-[#111827] to-black text-white flex flex-col items-center px-4 font-sans overflow-x-hidden">
      {/* Header */}
      <motion.header
        className="text-center mb-10"
        initial={{ opacity: 0, y: -60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <motion.h1
          className="text-5xl font-extrabold text-blue-500 flex items-center justify-center gap-3"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <img
            src={"/photo2.png"}
            alt="Profile"
            className="w-12 h-12 rounded-full border-2 border-gray-700"
          />
          BGTPeople
        </motion.h1>
        <motion.p
          className="text-gray-400 mt-3 text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          Next-Gen Payroll and People Intelligence.
        </motion.p>
      </motion.header>

      {/* CTA Card */}
      <motion.div
        className="bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] p-16 mt-20 mb-12 rounded-3xl shadow-2xl w-full max-w-xl text-center border border-gray-700 backdrop-blur-md"
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2 }}
      >
        <motion.h2
          className="text-3xl font-bold my-4"
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Welcome to <span className="text-blue-500"> BGTPeople</span>
        </motion.h2>
        <motion.p
          className="text-gray-300 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Empower your business by managing employees, attendance, payroll, and
          everything in one unified platform.
        </motion.p>
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <a
            href="/login"
            className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full transition duration-300 shadow-lg hover:scale-105"
          >
            Login <FaArrowRight />
          </a>
          <a
            href="/signup"
            className="inline-flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-full transition duration-300 shadow-lg hover:scale-105"
          >
            Signup
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        className="text-center m-12"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <motion.h2
          className="text-4xl font-bold text-gray-300 tracking-wide"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          Choose Your Login
        </motion.h2>
        <motion.p
          className="text-gray-400 mt-2 text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.7 }}
        >
          Login as HR or Employee to continue
        </motion.p>
      </motion.div>

      {/* NEW Login Options (Employee and Manager) */}
      <motion.div
        className="grid sm:grid-cols-2 gap-8 max-w-4xl mb-20"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
      >
        {/* Employee Login Card */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="flex flex-col items-center bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] p-8 rounded-2xl shadow-xl border border-gray-700"
        >
          <div className="text-5xl mb-4 text-blue-400">
            <FaUserAlt />
          </div>
          <h3 className="text-xl font-bold mb-2">Login as Employee</h3>
          <p className="text-gray-400 mb-6 text-center">
            Access your profile, track your attendance, and manage leaves.
          </p>
          <NavLink
            to="/employee-login"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-full transition duration-300"
          >
            Login <FaArrowRight />
          </NavLink>
        </motion.div>

        {/* Manager Login Card */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="flex flex-col items-center bg-gradient-to-br  from-[#121722] via-[#13181e] to-[#0f172a] p-8 rounded-2xl shadow-xl border border-gray-700"
        >
          <div className="text-5xl mb-4 text-green-400">
            <FaUserTie />
          </div>
          <h3 className="text-xl font-bold mb-2">Login as HR</h3>
          <p className="text-gray-400 mb-6 text-center">
            Manage teams, approve requests, and monitor reports easily.
          </p>
          <NavLink
            to="/manager-login"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full transition duration-300"
          >
            Login <FaArrowRight />
          </NavLink>
        </motion.div>
      </motion.div>

      {/* Features Section */}
      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mb-16 pt-20"
        initial="hidden"
        whileInView="visible"
        variants={{
          hidden: { opacity: 0, y: 50 },
          visible: {
            opacity: 1,
            y: 0,
            transition: {
              delayChildren: 0.3,
              staggerChildren: 0.2,
            },
          },
        }}
        viewport={{ once: true }}
      >
        {[
          <NavLink to="/employee-attendance">
  <motion.div
    className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-xl text-center hover:scale-105 transition duration-300 shadow-md cursor-pointer"
  >
    <h3 className="text-lg font-semibold">Attendance Tracker</h3>
  </motion.div>
</NavLink>,
                <NavLink to="/employee-payroll">
  <motion.div
    className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-xl text-center hover:scale-105 transition duration-300 shadow-md cursor-pointer"
  >
   <h3 className="text-lg font-semibold">Payroll System</h3>
  </motion.div>
</NavLink>,
                      <NavLink to="/employee-leave">
  <motion.div
    className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-xl text-center hover:scale-105 transition duration-300 shadow-md cursor-pointer"
  >
    <h3 className="text-lg font-semibold">Leave Requests</h3>
  </motion.div>
</NavLink>,
              <NavLink to="/employee-onboarding">
  <motion.div
    className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-xl text-center hover:scale-105 transition duration-300 shadow-md cursor-pointer"
  >
    <h3 className="text-lg font-semibold">Employee Onboarding</h3>
  </motion.div>
</NavLink>,
        ].map((label, index) => {
          const icons = [FaUserCheck, FaMoneyBill, FaClipboardList, FaBuilding];
          const Icon = icons[index];
          return (
            <motion.div
              key={index}
              className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-xl text-center hover:scale-105 transition duration-300 shadow-md"
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <div className="text-3xl mb-3 text-blue-300/95 flex justify-center">
                <Icon />
              </div>
              <h3 className="text-lg font-semibold">{label}</h3>
            </motion.div>
          );
        })}
      </motion.div>

      <section className="py-16 px-6 md:px-20 border-gray-400">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Our Core Functionalities
          </h2>
          <p className="text-gray-400 mb-12 max-w-2xl mx-auto">
            Empower your HR operations with smart features designed for seamless
            employee management.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                path={feature.path}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose BGTPeople? */}
      <section className="max-w-7xl mx-auto mb-16 px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 text-center">
          Why Choose <span className="text-blue-500">BGTPeople?</span>
        </h2>
        <div className="grid md:grid-cols-4 gap-8">
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-blue-400 flex justify-center">
              <FaUserCheck />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Automated Payroll
            </h3>
            <p className="text-gray-300 text-sm">
              Run payroll in minutes, not hours, with full compliance and
              accuracy.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-green-400 flex justify-center">
              <FaClipboardList />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Smart Attendance
            </h3>
            <p className="text-gray-300 text-sm">
              Track employee time and attendance with one click, anywhere,
              anytime.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-yellow-400 flex justify-center">
              <FaBuilding />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Easy Onboarding
            </h3>
            <p className="text-gray-300 text-sm">
              Seamless onboarding for new hires and managers, all digital and
              paperless.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-cyan-400 flex justify-center">
              <FaGlobe />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Cloud-Based & Secure
            </h3>
            <p className="text-gray-300 text-sm">
              Access your HRMS from anywhere, with enterprise-grade security and
              privacy.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto mb-20 px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 text-center">
          How It Works
        </h2>
        <div className="grid md:grid-cols-4 gap-8">
          <div className="bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-blue-400 flex justify-center">
              <UserPlus />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Sign Up</h3>
            <p className="text-gray-300 text-sm">
              Create your free account in just a few clicks.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-green-400 flex justify-center">
              <FaUsers />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Add Employees
            </h3>
            <p className="text-gray-300 text-sm">
              Easily onboard your team and set up roles.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-yellow-400 flex justify-center">
              <Clock />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Track & Manage
            </h3>
            <p className="text-gray-300 text-sm">
              Monitor attendance, leaves, and performance in real time.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] border border-gray-700 p-6 rounded-2xl shadow-md text-center">
            <div className="text-3xl mb-3 text-cyan-400 flex justify-center">
              <Wallet />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Run Payroll
            </h3>
            <p className="text-gray-300 text-sm">
              Process salaries and download payslips with a single click.
            </p>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      {/*  */}

      {/* FAQ Section */}
      {/* <section className="max-w-4xl mx-auto mb-20 px-4">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 rounded-xl p-5">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">
              Is BGTPeople suitable for small businesses?
            </h3>
            <p className="text-gray-300 text-sm">
              Absolutely! BGTPeople is designed to scale for businesses of all
              sizes, from startups to enterprises.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 rounded-xl p-5">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">
              Can I try BGTPeople before purchasing?
            </h3>
            <p className="text-gray-300 text-sm">
              Yes, you can start with a free trial and explore all features
              before making a decision.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 rounded-xl p-5">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">
              Is my data secure?
            </h3>
            <p className="text-gray-300 text-sm">
              We use enterprise-grade security and encryption to keep your data
              safe and private.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] border border-gray-700 rounded-xl p-5">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">
              How do I get support?
            </h3>
            <p className="text-gray-300 text-sm">
              Our support team is available 24/7 via chat and email to assist
              you with any queries.
            </p>
          </div>
        </div>
      </section> */}

      {/* CTA Banner */}
      {/* <section className="max-w-7xl mx-auto mb-20 px-4">
        <div className="bg-sidebar-dark border border-gray-600 rounded-3xl shadow-2xl p-10 flex flex-col items-center text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to transform your HR operations?
          </h2>
          <p className="text-gray-200 mb-6 max-w-2xl">
            Join 100+ businesses already using BGTPeople to automate payroll,
            attendance, and more. Start your free trial or request a
            personalized demo today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <NavLink
              to="/signup"
              className="inline-flex items-center justify-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-full transition duration-300 shadow-lg hover:scale-105"
            >
              Get Started Free
            </NavLink>
            <NavLink
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-full transition duration-300 shadow-lg hover:scale-105"
            >
              Request a Demo
            </NavLink>
          </div>
        </div>
      </section> */}

      {/* Testimonials (upgraded) */}
      <motion.div
        className="w-full max-w-3xl mb-16"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
      >
        <h3 className="text-center text-2xl font-bold mb-6 text-blue-100/95 animate-pulse">
          What Our Users Say
        </h3>
        <Swiper
          spaceBetween={30}
          slidesPerView={1}
          loop
          autoplay
          className="rounded-md "
        >
          {[
            {
              feedback: "BGT-People has simplified our HR tasks tremendously!",
              name: "Priya Sharma",
              avatar: "https://randomuser.me/api/portraits/women/44.jpg",
              role: "HR Manager, Acme Corp",
            },
            {
              feedback: "The payroll and attendance modules are just amazing!",
              name: "Rahul Verma",
              avatar: "https://randomuser.me/api/portraits/men/32.jpg",
              role: "CEO, Globex",
            },
            {
              feedback:
                "It's intuitive, clean, and saves a lot of manual effort.",
              name: "Anjali Patel",
              avatar: "https://randomuser.me/api/portraits/women/68.jpg",
              role: "Operations, Initech",
            },
          ].map((item, i) => (
            <SwiperSlide key={i}>
              <motion.div
                className="bg-gradient-to-br from-[#1d232f] via-[#13181e] to-[#0f172a] p-6 rounded-xl border border-gray-700 text-center shadow-xl flex flex-col items-center"
                whileHover={{ scale: 1.03 }}
              >
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-16 h-16 rounded-full border-2 border-blue-500 mb-3 object-cover"
                />
                <p className="text-gray-300 italic mb-4">"{item.feedback}"</p>
                <p className="text-sm text-blue-300 font-semibold">
                  {item.name}
                </p>
                <p className="text-xs text-gray-400">{item.role}</p>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </motion.div>

      {/* Stats */}
      <motion.div
        className="flex flex-wrap justify-center gap-10 text-center mb-16"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
        viewport={{ once: true }}
      >
        {[
          "100+ Companies onboarded",
          "5K+ Employees managed",
          "99.9% System Uptime",
        ].map((stat, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <p className="text-3xl font-bold text-gray-400">
              {stat.split(" ")[0]}
            </p>
            <p className="text-sm text-gray-400">
              {stat.split(" ").slice(1).join(" ")}
            </p>
          </motion.div>
        ))}
      </motion.div>

      <CustomChatBot />
    </div>
  );
}
