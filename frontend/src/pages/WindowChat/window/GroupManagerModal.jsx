import React, { useEffect, useRef } from "react";
import GroupManagerDrawer from "../groupManagerDrawer/GroupManagerDrawer";
import {
  Bookmark,
  Flag,
  Info,
  Link2,
  LogOut,
  Mail,
  Slash,
  Users,
  VolumeX,
} from "lucide-react";

const GroupManagerModal = ({
  menuRef,
  setShowMenu,
  showMenu,
  setShowDrawer,
  showDrawer,
}) => {
  const internalMenuRef = useRef(null);

  
  const ref = menuRef || internalMenuRef;

  
  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setShowMenu(false);
      }
    }

    
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setShowMenu(false);
      }
    }

    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showMenu, setShowMenu, ref]);

 
  const handleCopyGroupLink = () => {
    const groupLink = window.location.href; 
    navigator.clipboard.writeText(groupLink).then(() => {
      alert("Group link copied to clipboard!");
      setShowMenu(false);
    });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="p-2 hover:bg-gray-800 rounded"
        aria-haspopup="true"
        aria-expanded={showMenu}
        aria-label="Open menu"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={4}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v.01M12 12v.01M12 18v.01" />
        </svg>
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded shadow-lg z-50">
          <ul className="py-1 text-sm">
            <li
              className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3"
              onClick={() => {
                setShowDrawer(true);
                setShowMenu(false);
              }}
            >
              <Users size={18} /> <span>Group Manager</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <Info size={18} /> <span>Group Details</span>
            </li>
            <li
              className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3"
              onClick={handleCopyGroupLink}
            >
              <Link2 size={18} /> <span>Copy Group Link</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <Mail size={18} /> <span>Mark as Unread</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <Bookmark size={18} /> <span>Pin</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <VolumeX size={18} /> <span>Mute</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <LogOut size={18} /> <span>Leave</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <Slash size={18} /> <span>Block</span>
            </li>
            <li className="flex items-center px-4 py-2 hover:bg-gray-700 cursor-pointer space-x-3">
              <Flag size={18} /> <span>Report</span>
            </li>
          </ul>
        </div>
      )}

      <GroupManagerDrawer isOpen={showDrawer} onClose={() => setShowDrawer(false)} />
    </div>
  );
};

export default GroupManagerModal;
