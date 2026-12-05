import { useState, useEffect, useRef } from "react";

export const STORAGE_KEYS = {
  CURRENT_USER: "bgt_current_user",
  ADMIN_USERS: "bgt_admin_users",
  ADMIN_COMPANY: "bgt_admin_company_info",
  ADMIN_APPROVALS: "bgt_admin_approvals",
  ADMIN_SECURITY: "bgt_admin_security",
  ADMIN_TICKETS: "bgt_admin_tickets",
  HR_EMPLOYEES: "bgt_hr_employees",
  HR_APPROVALS: "bgt_hr_approvals",
  HR_SETTINGS: "bgt_hr_settings",
  HR_TICKETS: "bgt_hr_tickets",
  EMPLOYEE_TICKETS: "bgt_employee_tickets",
  LEAVE_REQUESTS: "bgt_leave_requests",
};

export const DEFAULT_EMPLOYEE_TICKETS = [
  { id: "TKT-1042", employeeName: "Alex Sharma", employeeId: "EMP001", employeeEmail: "employee@bgtpeople.com", department: "Engineering", subject: "VPN Access Setup for Remote Work", details: "Need VPN credentials for home network access.", category: "IT Support", date: "Nov 28, 2026", status: "Resolved" },
  { id: "TKT-1088", employeeName: "Alex Sharma", employeeId: "EMP001", employeeEmail: "employee@bgtpeople.com", department: "Engineering", subject: "Tax Declaration Proof Upload Query", details: "Form 12BB upload button needs verification.", category: "Payroll & Finance", date: "Nov 30, 2026", status: "In Progress" },
];

export const DEFAULT_HR_TICKETS = [
  { id: "TKT-1088", emp: "Alex Sharma", employeeId: "EMP001", subject: "Tax Declaration Proof Upload Query", details: "Form 12BB upload button needs verification.", dept: "Engineering", priority: "Medium", status: "Open", date: "Nov 30, 2026" },
  { id: "TKT-1084", emp: "Sneha Patel", employeeId: "EMP002", subject: "Relocation Allowance Claim Approval", details: "Submitted relocation receipts for review.", dept: "Product", priority: "High", status: "In Progress", date: "Nov 29, 2026" },
  { id: "TKT-1079", emp: "Rahul Verma", employeeId: "EMP003", subject: "Health Insurance Dependent Update", details: "Added spouse details under group policy.", dept: "Engineering", priority: "Low", status: "Resolved", date: "Nov 27, 2026" },
];

export const DEFAULT_ADMIN_TICKETS = [
  { id: "SYS-401", reporter: "Priya Nair (HR)", subject: "Increase Enterprise Plan Seat Limit to 600", priority: "High", status: "Open", date: "Dec 02, 2026" },
  { id: "SYS-398", reporter: "Finance Ops", subject: "GST Invoice Copy for November Subscription", priority: "Medium", status: "Resolved", date: "Nov 30, 2026" },
];

export const DEFAULT_LEAVE_REQUESTS = [
  { id: 1, employeeName: "Alex Sharma", employeeId: "EMP001", employeeEmail: "employee@bgtpeople.com", department: "Engineering", type: "Casual Leave", dates: "Nov 14 - Nov 15", days: "2 days", reason: "Family function", submittedAt: "Nov 10, 2026", status: "Approved" },
  { id: 2, employeeName: "Sneha Patel", employeeId: "EMP002", employeeEmail: "sneha@bgtpeople.com", department: "Product", type: "Sick Leave", dates: "Oct 28", days: "1 day", reason: "Medical checkup", submittedAt: "Oct 27, 2026", status: "Approved" },
  { id: 3, employeeName: "Rahul Verma", employeeId: "EMP003", employeeEmail: "rahul@bgtpeople.com", department: "Engineering", type: "Annual Leave", dates: "Dec 24 - Dec 26", days: "3 days", reason: "Year-end vacation", submittedAt: "Dec 01, 2026", status: "Pending" },
];

export const getDefaultAdminUsers = (currentUser = {}) => [
  { id: "ADM001", name: currentUser.name || "BGT Administrator", role: "Admin", dept: "Executive", email: currentUser.email || "admin@bgtpeople.com", status: "Active", lastLogin: "Today, 09:02 AM" },
  { id: "MGR001", name: "Priya Nair", role: "HR", dept: "Human Resources", email: "hr@bgtpeople.com", status: "Active", lastLogin: "Today, 09:10 AM" },
  { id: "MGR002", name: "Vikram Malhotra", role: "HR", dept: "Enterprise Sales", email: "vikram@bgtpeople.com", status: "Active", lastLogin: "Yesterday, 06:40 PM" },
  { id: "EMP001", name: "Alex Sharma", role: "Employee", dept: "Engineering", email: "employee@bgtpeople.com", status: "Active", lastLogin: "Today, 09:15 AM" },
  { id: "EMP002", name: "Sneha Patel", role: "Employee", dept: "Product", email: "sneha@bgtpeople.com", status: "Active", lastLogin: "Today, 09:14 AM" },
  { id: "EMP003", name: "Rahul Verma", role: "Employee", dept: "Engineering", email: "rahul@bgtpeople.com", status: "Active", lastLogin: "Today, 09:42 AM" },
];

export const DEFAULT_HR_EMPLOYEES = [
  { id: "EMP001", name: "Alex Sharma", role: "Senior Software Engineer", dept: "Engineering", email: "employee@bgtpeople.com", phone: "+91 98765 43211", status: "Present", joined: "Jan 15, 2024", salary: "₹85,500" },
  { id: "EMP002", name: "Sneha Patel", role: "Product Designer", dept: "Product", email: "sneha@bgtpeople.com", phone: "+91 98765 43212", status: "Present", joined: "Mar 01, 2024", salary: "₹78,000" },
  { id: "EMP003", name: "Rahul Verma", role: "QA Engineer", dept: "Engineering", email: "rahul@bgtpeople.com", phone: "+91 98765 43213", status: "Present", joined: "Apr 10, 2024", salary: "₹65,000" },
  { id: "EMP004", name: "Anjali Verma", role: "Growth Marketing Lead", dept: "Marketing", email: "anjali@bgtpeople.com", phone: "+91 98765 43214", status: "Present", joined: "Dec 01, 2026", salary: "₹72,000" },
  { id: "EMP005", name: "Rohit Kumar", role: "Enterprise Sales Exec", dept: "Sales", email: "rohit@bgtpeople.com", phone: "+91 98765 43215", status: "On Leave", joined: "Aug 19, 2024", salary: "₹68,000" },
  { id: "MGR001", name: "Priya Nair", role: "HR Manager", dept: "Human Resources", email: "hr@bgtpeople.com", phone: "+91 98765 43210", status: "Present", joined: "Nov 01, 2023", salary: "₹95,000" },
];

export function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

/**
 * React state hook synchronized with localStorage so added records survive page reloads.
 */
export function usePersistedState(key, initialValue) {
  const prevKeyRef = useRef(key);
  const [state, setState] = useState(() => {
    const fallback = typeof initialValue === "function" ? initialValue() : initialValue;
    return readStoredJson(key, fallback);
  });

  useEffect(() => {
    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      const fallback = typeof initialValue === "function" ? initialValue() : initialValue;
      setState(readStoredJson(key, fallback));
      return;
    }
    writeStoredJson(key, state);
  }, [key, state]);

  return [state, setState];
}

export function generateNextId(items, prefix) {
  const maxNum = (items || []).reduce((max, item) => {
    const idStr = String(item?.id || "").toUpperCase();
    if (!idStr.startsWith(prefix)) return max;
    const num = parseInt(idStr.slice(prefix.length), 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  return `${prefix}${String(maxNum + 1).padStart(3, "0")}`;
}

export function syncTicketToQueue(key, fallbackList, ticket) {
  const existing = readStoredJson(key, fallbackList);
  if (existing.some((item) => item.id === ticket.id)) return existing;
  const updated = [ticket, ...existing];
  writeStoredJson(key, updated);
  return updated;
}

export function resolveTicketAcrossQueues(ticketId) {
  const queues = [
    [STORAGE_KEYS.EMPLOYEE_TICKETS, DEFAULT_EMPLOYEE_TICKETS],
    [STORAGE_KEYS.HR_TICKETS, DEFAULT_HR_TICKETS],
    [STORAGE_KEYS.ADMIN_TICKETS, DEFAULT_ADMIN_TICKETS],
  ];
  for (const [key, fallback] of queues) {
    const items = readStoredJson(key, fallback);
    if (items.some((t) => t.id === ticketId)) {
      writeStoredJson(
        key,
        items.map((t) => (t.id === ticketId ? { ...t, status: "Resolved" } : t))
      );
    }
  }
}

export function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function useTimeGreeting() {
  const [greeting, setGreeting] = useState(() => getTimeGreeting());

  useEffect(() => {
    const timer = setInterval(() => {
      setGreeting(getTimeGreeting());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  return greeting;
}

export function useReadNotifications(key) {
  const [readIds, setReadIds] = usePersistedState(key, []);

  const isRead = (id) => readIds.includes(String(id));

  const markAsRead = (id) => {
    const strId = String(id);
    setReadIds((prev) => {
      if (prev.includes(strId)) return prev;
      const next = [...prev, strId];
      writeStoredJson(key, next);
      return next;
    });
  };

  const markAllRead = (items) => {
    const ids = (items || []).map((item) => String(item.id));
    setReadIds((prev) => {
      const next = Array.from(new Set([...prev, ...ids]));
      writeStoredJson(key, next);
      return next;
    });
  };

  const getUnreadCount = (items) =>
    (items || []).filter((item) => !readIds.includes(String(item.id))).length;

  return { isRead, markAsRead, markAllRead, getUnreadCount };
}

export const WORK_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export function isValidWorkEmail(value) {
  return WORK_EMAIL_REGEX.test(String(value || "").trim());
}
