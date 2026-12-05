import { useState, useEffect } from "react";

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
};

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
  const [state, setState] = useState(() => {
    const fallback = typeof initialValue === "function" ? initialValue() : initialValue;
    return readStoredJson(key, fallback);
  });

  useEffect(() => {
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
