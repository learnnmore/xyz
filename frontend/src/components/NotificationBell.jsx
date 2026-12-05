import React from "react";
import { Bell, CheckCircle2 } from "lucide-react";

/**
 * Shared notification bell and dropdown separating Unseen from Seen notifications
 * so opened messages never reappear as unseen.
 */
export default function NotificationBell({
  title = "Notifications",
  notifications = [],
  isOpen,
  onToggle,
  onClose,
  isRead,
  markAsRead,
  markAllRead,
  unreadCount,
  onNavigate,
  buttonClassName = "relative w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-purple-100 flex items-center justify-center text-slate-700 shadow-sm transition",
}) {
  const unseenItems = notifications.filter((n) => !isRead(n.id));
  const seenItems = notifications.filter((n) => isRead(n.id));

  const handleItemClick = (item) => {
    markAsRead(item.id);
    onClose();
    onNavigate(item.targetTab || "overview");
  };

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className={buttonClassName}
        title={title}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-12 top-12 w-80 bg-white rounded-2xl shadow-xl border border-purple-100 p-4 z-50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#160738]">
              {title} ({unreadCount} unread)
            </span>
            <div className="flex items-center gap-2.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllRead(notifications)}
                  className="text-[11px] text-slate-500 hover:text-[#7c3aed] font-semibold"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-[#7c3aed] font-semibold"
              >
                Close
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
            {unseenItems.length > 0 ? (
              unseenItems.map((n) => (
                <button
                  type="button"
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  className="w-full text-left text-xs p-2.5 rounded-xl bg-purple-50/70 hover:bg-purple-100/80 border border-purple-200/80 transition cursor-pointer flex flex-col gap-0.5"
                >
                  <div className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#7c3aed] flex-shrink-0 mt-1"></span>
                    <p className="flex-1 font-semibold text-slate-800">{n.text}</p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{n.time}</span>
                    <span className="text-[#7c3aed] font-bold">Open →</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-3 px-2 rounded-xl bg-emerald-50/60 border border-emerald-100 text-[11px] text-emerald-700 font-medium flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>All caught up — no unseen notifications</span>
              </div>
            )}

            {seenItems.length > 0 && (
              <div className="pt-2 mt-2 border-t border-slate-100 space-y-1.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  Seen ({seenItems.length})
                </span>
                {seenItems.map((n) => (
                  <button
                    type="button"
                    key={n.id}
                    onClick={() => handleItemClick(n)}
                    className="w-full text-left text-xs p-2 rounded-xl bg-slate-50/60 hover:bg-slate-100 border border-slate-100 transition cursor-pointer flex flex-col gap-0.5 opacity-70"
                  >
                    <p className="font-medium text-slate-500">{n.text}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{n.time}</span>
                      <span className="text-slate-400 font-semibold">Seen • Open →</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
