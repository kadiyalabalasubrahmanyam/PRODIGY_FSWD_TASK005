import { Notification } from "../types";
import { X, Heart, MessageSquare, UserPlus, Sparkles, AlertCircle, CheckCheck, Trash2 } from "lucide-react";

interface NotificationDrawerProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
}

export default function NotificationDrawer({
  notifications,
  onClose,
  onMarkAllAsRead,
  onDeleteNotification
}: NotificationDrawerProps) {
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const renderIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-rose-500 fill-rose-50" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-blue-500 fill-blue-50" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-emerald-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-500 fill-amber-50" />;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white border-l border-slate-100 shadow-2xl z-50 flex flex-col animate-fade-in">
      
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
        <div className="space-y-0.5">
          <h3 className="font-heading font-bold text-base text-slate-800 flex items-center gap-2">
            Activity Desk
            {unreadCount > 0 && (
              <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {unreadCount} New
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400">Track dynamic interactions on your shared posts.</p>
        </div>
        
        <button 
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Bulk actions */}
      {notifications.length > 0 && (
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs select-none">
          <button
            onClick={onMarkAllAsRead}
            disabled={unreadCount === 0}
            className="text-blue-600 hover:text-blue-800 disabled:text-slate-400 font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Check all as read
          </button>
          
          <span className="text-slate-400 font-mono text-[10px]">{notifications.length} Total Alerts</span>
        </div>
      )}

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-50 text-slate-400">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-heading font-semibold text-slate-700 text-sm">Quiet Desk... for now!</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Once seed accounts follow or interact with your updates, dynamic reports will surface instantly.
              </p>
            </div>
          </div>
        ) : (
          notifications.map((notif) => (
            <div 
              key={notif.id}
              className={`p-5 flex gap-3.5 items-start transition-colors group relative ${
                notif.read ? "bg-white/80 hover:bg-slate-50/50" : "bg-blue-50/20"
              }`}
            >
              {/* Unread dot indicator */}
              {!notif.read && (
                <span className="absolute top-6 left-1.5 w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
              )}

              {/* Sender avatar or type icon */}
              {notif.sender ? (
                <img 
                  src={notif.sender.avatar} 
                  alt={notif.sender.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-150" 
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  {renderIcon(notif.type)}
                </div>
              )}

              {/* Notification Content body */}
              <div className="flex-1 space-y-1">
                <div className="text-xs text-slate-600 leading-normal">
                  {notif.sender ? (
                    <span className="font-semibold text-slate-800 hover:underline mr-1">
                      {notif.sender.name}
                    </span>
                  ) : (
                    <span className="font-semibold text-slate-800 mr-1">Network Alert</span>
                  )}
                  {notif.content}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  
                  {/* Delete individual action */}
                  <button
                    onClick={() => onDeleteNotification(notif.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-1 rounded-sm hover:bg-slate-50 transition-all cursor-pointer"
                    title="Delete notice"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer hint */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-[10px] text-slate-400 font-mono">
        Active virtual simulation desk of connection.
      </div>

    </div>
  );
}
