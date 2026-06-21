import { UserProfile, Notification } from "../types";
import { Bell, Heart, Search, Sparkles, Sliders, Menu } from "lucide-react";

interface HeaderProps {
  currentUser: UserProfile;
  notifications: Notification[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenNotifications: () => void;
  onOpenProfileEditor: () => void;
  activeTab: 'feed' | 'trending';
  setActiveTab: (tab: 'feed' | 'trending') => void;
}

export default function Header({
  currentUser,
  notifications,
  searchQuery,
  onSearchChange,
  onOpenNotifications,
  onOpenProfileEditor,
  activeTab,
  setActiveTab
}: HeaderProps) {
  
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 select-none h-20 flex items-center">
      <div className="max-w-6xl mx-auto w-full px-4 md:px-6 flex items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-150 relative overflow-hidden shrink-0">
            <span className="text-white font-heading font-extrabold text-xl select-none relative z-10">L</span>
            {/* Subtle gloss effect */}
            <div className="absolute top-0 right-0 w-6 h-6 bg-white/10 rounded-full"></div>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-heading font-bold text-lg tracking-tight text-slate-800 flex items-center gap-1.5 leading-none">
              Lumina
              <Sparkles className="w-3.5 h-3.5 text-blue-500 fill-blue-100 animate-pulse" />
            </h1>
            <span className="text-[10px] text-slate-400 font-semibold font-mono tracking-wider uppercase">Sleek Maker Platform</span>
          </div>
        </div>

        {/* Dynamic Search Controller */}
        <div className="flex-1 max-w-sm relative">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Lumina..."
            className="w-full text-xs bg-slate-100 border border-transparent focus:border-slate-200 rounded-full py-2.5 pl-10 pr-4 text-slate-700 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-100 transition-all font-semibold"
          />
        </div>

        {/* Tab Selection Switcher (Feed/Trending) */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-full text-xs">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'feed'
                ? "bg-white text-slate-800 shadow-xs ring-1 ring-black/5"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            All Activity
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`px-5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'trending'
                ? "bg-white text-slate-800 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Trending Tags
          </button>
        </div>

        {/* Right tools (Notifications trigger and User Avatar editor) */}
        <div className="flex items-center gap-3">
          
          {/* Notifications Trigger */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2.5 hover:bg-slate-50 rounded-full transition-colors cursor-pointer text-slate-500 hover:text-slate-800"
            title="Activity Desk"
          >
            <Bell className="w-5 h-5 text-slate-500" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Profile customization panel trigger */}
          <button
            onClick={onOpenProfileEditor}
            className="flex items-center gap-2 text-left hover:bg-slate-50 p-1 rounded-xl border border-transparent hover:border-slate-150 transition-all cursor-pointer text-slate-800"
            title="Configure profile details"
          >
            <div className="w-10 h-10 rounded-full border-2 border-blue-500 p-0.5 shrink-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover shrink-0"
              />
            </div>
            <div className="hidden lg:block">
              <div className="text-xs font-bold leading-tight max-w-[100px] truncate">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400 font-mono leading-none">@{currentUser.username}</div>
            </div>
          </button>

        </div>

      </div>
    </header>
  );
}
