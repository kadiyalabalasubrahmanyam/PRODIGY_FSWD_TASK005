import { useState, useEffect } from "react";
import { UserProfile, Post, Notification, AppState } from "./types";
import Header from "./components/Header";
import CreatePost from "./components/CreatePost";
import PostCard from "./components/PostCard";
import TrendSidebar from "./components/TrendSidebar";
import NotificationDrawer from "./components/NotificationDrawer";
import UserProfileModal from "./components/UserProfileModal";
import { Sparkles, MessageCircle, Heart, Users, Hash, Loader2, RefreshCw, Layers, SlidersHorizontal, BookOpen } from "lucide-react";

export default function App() {
  // Application State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [profiles, setProfiles] = useState<Record<string, UserProfile>>({});
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [trendingTags, setTrendingTags] = useState<Array<{ tag: string; count: number }>>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  
  // UI States
  const [activeTab, setActiveTab] = useState<'feed' | 'trending'>('feed');
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load Initial Database
  const fetchInitialData = async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    else setIsSyncing(true);
    
    try {
      // 1. Fetch current user context
      const meRes = await fetch("/api/me");
      const meData = await meRes.json();
      setCurrentUser(meData.user);
      setFollowingIds(meData.followingIds || []);

      // 2. Fetch posts and trending tags
      const postsRes = await fetch("/api/posts");
      const postsData = await postsRes.json();
      setPosts(postsData.posts || []);
      setTrendingTags(postsData.trending || []);

      // 3. Fetch notifications
      const notifsRes = await fetch("/api/notifications");
      const notifsData = await notifsRes.json();
      setNotifications(notifsData.notifications || []);

      // 4. Fetch mock profiles for follow recommendations
      // We'll map standard key configurations
      const profileIds = ["marcus_dev", "travel_sarah", "elena_design", "bobby_bites", "ai_helper"];
      const profilesMap: Record<string, UserProfile> = {};
      
      for (const id of profileIds) {
        const pRes = await fetch(`/api/profiles/${id}`);
        if (pRes.ok) {
          profilesMap[id] = await pRes.json();
        }
      }
      setProfiles(profilesMap);

    } catch (e) {
      console.error("Failed to load initial full-stack data:", e);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchInitialData();

    // Establish a low-impact polling loop every 8 seconds to fetch freshly triggered virtual replies
    const timer = setInterval(() => {
      fetchInitialData(true);
    }, 8000);

    return () => clearInterval(timer);
  }, []);

  // Post Actions
  const handlePostCreated = () => {
    fetchInitialData(true);
  };

  const handleLikeToggle = async (postId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      const data = await response.json();
      if (data) {
        // Optimistic state sync
        setPosts(prev => prev.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              likesCount: data.likesCount,
              likes: data.likes
            };
          }
          return post;
        }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleFollow = async (userId: string) => {
    try {
      const response = await fetch(`/api/profiles/${userId}/follow`, { method: "POST" });
      const data = await response.json();
      if (data) {
        // Update local following list
        setFollowingIds(prev => 
          prev.includes(userId) 
            ? prev.filter(id => id !== userId)
            : [...prev, userId]
        );
        // Refresh to pull statistics increments
        fetchInitialData(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Profile Save
  const handleProfileSave = async (updatedFields: Partial<UserProfile>) => {
    try {
      const response = await fetch("/api/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      const data = await response.json();
      if (data.success) {
        setCurrentUser(data.user);
        setIsProfileEditorOpen(false);
        fetchInitialData(true); // Sync updates across authors
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Notifications Actions
  const handleMarkAllNotificationsAsRead = async () => {
    try {
      await fetch("/api/notifications/read", { method: "POST" });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (ec) {
      console.error(ec);
    }
  };

  const handleDeleteNotification = async (notifId: string) => {
    try {
      await fetch(`/api/notifications/${notifId}`, { method: "DELETE" });
      setNotifications(prev => prev.filter(n => n.id !== notifId));
    } catch (e) {
      console.error(e);
    }
  };

  // Filter posts on active tab, search bar queries OR selected hashtags
  const filteredPosts = posts.filter(post => {
    // 1. Tag filters
    if (selectedTagFilter && !post.tags.map(t => t.toLowerCase()).includes(selectedTagFilter.toLowerCase())) {
      return false;
    }

    // 2. Search queries
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const contentMatches = post.content.toLowerCase().includes(q);
      const authorMatches = post.author.name.toLowerCase().includes(q) || post.author.username.toLowerCase().includes(q);
      const tagMatches = post.tags.some(t => t.toLowerCase().includes(q));
      return contentMatches || authorMatches || tagMatches;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none">
      
      {/* Top Main Navigation Header */}
      {currentUser && (
        <Header 
          currentUser={currentUser}
          notifications={notifications}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            // reset tag filter when manual searching is active
            if (selectedTagFilter) setSelectedTagFilter(null);
          }}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenProfileEditor={() => setIsProfileEditorOpen(true)}
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedTagFilter(null); // clear filters on tab swap
          }}
        />
      )}

      {/* Primary Container Layout */}
      {isLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-500 font-heading">Constructing connection modules...</p>
        </div>
      ) : (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6">
          
          {/* Main Feed Content Panel */}
          <div className="flex-1 space-y-6">
            
            {/* Active Tag filter indicator header banner */}
            {(selectedTagFilter || searchQuery) && (
              <div className="bg-blue-50/75 border border-blue-100 rounded-3xl p-4 flex items-center justify-between animate-fade-in text-xs select-none">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-100 text-blue-700 rounded-xl">
                    <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-slate-500">Filtered view: </span>
                    <span className="font-bold text-blue-900 font-mono">
                      {selectedTagFilter ? `#${selectedTagFilter}` : `Search for "${searchQuery}"`}
                    </span>
                    <span className="text-slate-400 font-mono ml-2">({filteredPosts.length} matches)</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedTagFilter(null);
                    setSearchQuery("");
                  }}
                  className="bg-white hover:bg-slate-150 border border-slate-200 text-slate-600 px-4 py-1.5 rounded-full font-bold transition-all cursor-pointer text-[11px]"
                >
                  Clear filter
                </button>
              </div>
            )}

            {/* Display Active switcher contents */}
            {activeTab === 'feed' ? (
              <div className="space-y-6">
                
                {/* Writing composer */}
                <CreatePost 
                  onPostCreated={handlePostCreated}
                  isGeminiConfigured={true}
                />

                {/* Posts stack listings */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-extrabold text-base text-slate-800 flex items-center gap-2">
                      Recent Updates
                      {isSyncing && (
                        <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin inline ml-1" />
                      )}
                    </h3>
                    
                    <span className="text-xs text-slate-400 font-mono">
                      Showing {filteredPosts.length} posts
                    </span>
                  </div>

                  {filteredPosts.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center space-y-3.5">
                      <div className="inline-flex w-12 h-12 rounded-full bg-slate-50 items-center justify-center text-slate-400">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-heading font-semibold text-slate-700 text-sm">Quiet feeds...</h4>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto">
                          No posts match your search or filters. Try adjusting queries or publish something!
                        </p>
                      </div>
                    </div>
                  ) : (
                    filteredPosts.map((post) => (
                      <PostCard 
                        key={post.id}
                        post={post}
                        currentUser={currentUser!}
                        followingIds={followingIds}
                        onLikeToggle={handleLikeToggle}
                        onToggleFollow={handleToggleFollow}
                        onRefreshFeed={() => fetchInitialData(true)}
                        onSelectTag={(tag) => setSelectedTagFilter(tag)}
                      />
                    ))
                  )}
                </div>
              </div>
            ) : (
              /* EXPLORE TRENDS BENTO GRID VIEW PANEL */
              <div className="space-y-6 animate-fade-in">
                
                <div className="space-y-1">
                  <h3 className="font-heading font-extrabold text-lg text-slate-800 flex items-center gap-2">
                    Explore Trending Content
                  </h3>
                  <p className="text-xs text-slate-500">Dive into hot areas of discourse, or select cards to instantly view post groupings.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {trendingTags.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No hashtags shared yet which define trends. Post something with #hashtags!</p>
                  ) : (
                    trendingTags.map(({ tag, count }) => {
                      const postsForThisTag = posts.filter(p => p.tags.map(t => t.toLowerCase()).includes(tag.toLowerCase()));
                      const previewImages = postsForThisTag.map(p => p.mediaUrl).filter(Boolean).slice(0, 3);
                      
                      return (
                        <div 
                          key={tag}
                          className="bg-white rounded-[32px] border border-slate-150 p-6 space-y-4 hover:shadow-md transition-shadow cursor-pointer group"
                          onClick={() => {
                            setSelectedTagFilter(tag);
                            setActiveTab('feed');
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="bg-blue-50 text-blue-700 font-mono text-xs font-extrabold px-3 py-1 rounded-full group-hover:bg-blue-650 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                              #{tag}
                            </span>
                            <span className="text-[11px] font-mono font-semibold bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full">
                              {count} active {count === 1 ? 'post' : 'posts'}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-xs font-bold text-slate-800 font-heading">Recent snippets in #{tag}:</h4>
                            <div className="space-y-2 max-h-36 overflow-hidden">
                              {postsForThisTag.slice(0, 2).map(p => (
                                <p key={p.id} className="text-[11px] text-slate-500 line-clamp-2 italic font-serif border-l-2 border-blue-200 pl-2">
                                  "{p.content.substring(0, 100)}..."
                                </p>
                              ))}
                            </div>
                          </div>

                          {previewImages.length > 0 && (
                            <div className="flex gap-2 pt-2 select-none pointer-events-none">
                              {previewImages.map((img, idx) => (
                                <img 
                                  key={idx} 
                                  src={img} 
                                  alt="preview preview" 
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-100" 
                                />
                              ))}
                            </div>
                          )}

                          <div className="text-right pt-2 border-t border-slate-50">
                            <span className="text-[11px] text-blue-600 font-semibold group-hover:underline inline-flex items-center gap-1">
                              View tag feed 
                              <span className="font-bold">&rarr;</span>
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Right discover Column sidebar */}
          <TrendSidebar 
            trendingTags={trendingTags}
            profiles={profiles}
            followingIds={followingIds}
            activeFilterTag={selectedTagFilter}
            onSelectTag={(tag) => {
              setSelectedTagFilter(tag);
              setActiveTab('feed'); // force switch back to feed view on tag click
            }}
            onToggleFollow={handleToggleFollow}
            isGeminiConfigured={true}
          />

        </main>
      )}

      {/* Side activity drawer notifications */}
      {isNotificationsOpen && (
        <NotificationDrawer 
          notifications={notifications}
          onClose={() => setIsNotificationsOpen(false)}
          onMarkAllAsRead={handleMarkAllNotificationsAsRead}
          onDeleteNotification={handleDeleteNotification}
        />
      )}

      {/* Profiles Modifier modal dialog */}
      {isProfileEditorOpen && currentUser && (
        <UserProfileModal 
          user={currentUser}
          onClose={() => setIsProfileEditorOpen(false)}
          onSave={handleProfileSave}
        />
      )}

    </div>
  );
}
