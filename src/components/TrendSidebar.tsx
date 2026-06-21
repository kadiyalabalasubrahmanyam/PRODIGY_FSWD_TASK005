import { UserProfile } from "../types";
import { Hash, UserPlus, UserMinus, Sparkles, MapPin, Smile } from "lucide-react";

interface TrendSidebarProps {
  trendingTags: Array<{ tag: string; count: number }>;
  profiles: Record<string, UserProfile>;
  followingIds: string[];
  activeFilterTag: string | null;
  onSelectTag: (tag: string | null) => void;
  onToggleFollow: (userId: string) => void;
  isGeminiConfigured: boolean;
}

export default function TrendSidebar({
  trendingTags,
  profiles,
  followingIds,
  activeFilterTag,
  onSelectTag,
  onToggleFollow,
  isGeminiConfigured
}: TrendSidebarProps) {
  
  // Exclude current user from follow recommendation list
  const followRecommendations = Object.values(profiles).filter(
    (profile) => profile.id !== "currentUser"
  );

  return (
    <div className="space-y-6 select-none shrink-0 w-full lg:w-80">
      
      {/* AI Spark Status Panel */}
      <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-indigo-700 text-white rounded-3xl p-6 border-none shadow-lg shadow-blue-100 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-6 -mt-6"></div>
        
        <div className="space-y-4 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider bg-white/20 text-white px-2.5 py-1 rounded-full">
              Live Network
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
              <span className="text-[10px] text-blue-100 font-bold font-mono uppercase tracking-wider">Active</span>
            </div>
          </div>
          
          <div className="space-y-1">
            <h4 className="font-heading font-extrabold text-base text-white flex items-center gap-1.5">
              <Sparkles className="w-4.5 h-4.5 text-blue-200 fill-blue-200" />
              Virtual Engagement
            </h4>
            <p className="text-xs text-blue-50/90 leading-relaxed font-medium">
              Every time you post, other seed members utilize server-side Gemini AI to analyze your text and write realistic character-driven replies!
            </p>
          </div>

          <div className="pt-3 border-t border-white/20 flex items-center justify-between text-[11px] text-blue-100 font-mono">
            <span>Gemini API Status:</span>
            <span className={`font-bold ${isGeminiConfigured ? "text-emerald-300" : "text-amber-300"}`}>
              {isGeminiConfigured ? "Connected (3.5-Flash)" : "Simulated Offline Mode"}
            </span>
          </div>
        </div>
      </div>

      {/* Trending Tag Filters */}
      <div className="bg-white rounded-3xl border border-slate-150 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between px-1">
          <h4 className="font-heading font-extrabold text-base text-slate-800">Trending Now</h4>
          {activeFilterTag && (
            <button
              onClick={() => onSelectTag(null)}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Clear Filter
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-50 overflow-hidden font-sans">
          {trendingTags.length === 0 ? (
            <p className="text-xs text-slate-400 italic p-4">No tags shared yet. Be the first!</p>
          ) : (
            trendingTags.map(({ tag, count }) => {
              const isSelected = activeFilterTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => onSelectTag(isSelected ? null : tag)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer block ${
                    isSelected 
                      ? "bg-blue-50/70 text-blue-800" 
                      : "hover:bg-slate-50/70"
                  }`}
                >
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Design • Trending</p>
                  <h5 className={`font-bold mt-0.5 text-sm ${isSelected ? "text-blue-700" : "text-slate-800"}`}>
                    #{tag}
                  </h5>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">{count} active {count === 1 ? 'Post' : 'Posts'}</p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Recommended profiles list (seed accounts) */}
      <div className="bg-white rounded-3xl border border-slate-150 p-6 space-y-4 shadow-xs">
        <h4 className="font-heading font-extrabold text-base text-slate-800 px-1">Who to Follow</h4>
        
        <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
          {followRecommendations.map((profile) => {
            const isFollowing = followingIds.includes(profile.id);
            return (
              <div key={profile.id} className="space-y-2 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full border border-slate-150 p-0.5 shrink-0 bg-slate-50">
                      <img 
                        src={profile.avatar} 
                        alt={profile.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover" 
                      />
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-slate-800 truncate flex items-center gap-1">
                        {profile.name}
                        {profile.id === "ai_helper" && (
                          <span className="text-[9px] bg-blue-100 text-blue-700 font-extrabold px-1.5 py-0.2 rounded-sm uppercase tracking-wider">
                            AI
                          </span>
                        )}
                      </h5>
                      <p className="text-[10px] text-slate-400 font-semibold truncate font-mono">@{profile.username}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => onToggleFollow(profile.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      isFollowing
                        ? "bg-slate-100 border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-slate-200"
                        : "bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
                    }`}
                  >
                    {isFollowing ? "Unfollow" : "Follow"}
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-normal line-clamp-2 pl-1 select-text">
                  {profile.bio}
                </p>

                {/* Favorite topics */}
                <div className="flex flex-wrap gap-1 pl-1">
                  {profile.interests.slice(0, 3).map(interest => (
                    <span 
                      key={interest} 
                      className="text-[9px] bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      onClick={() => onSelectTag(interest)}
                    >
                      #{interest}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
