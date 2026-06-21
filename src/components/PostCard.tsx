import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile, Post, Comment } from "../types";
import { Heart, MessageSquare, Clock, ArrowRight, CornerDownRight, Loader2, Compass } from "lucide-react";

interface PostCardProps {
  key?: string;
  post: Post;
  currentUser: UserProfile;
  followingIds: string[];
  onLikeToggle: (postId: string) => void;
  onToggleFollow: (userId: string) => void;
  onRefreshFeed: () => void;
  onSelectTag: (tag: string | null) => void;
}

export default function PostCard({
  post,
  currentUser,
  followingIds,
  onLikeToggle,
  onToggleFollow,
  onRefreshFeed,
  onSelectTag
}: PostCardProps) {
  
  const [isCommentsExpanded, setIsCommentsExpanded] = useState(false);
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const isLikedByMe = post.likes.includes("currentUser");
  const isFollowingAuthor = followingIds.includes(post.userId);

  // Fetch comments only when expanded
  const handleToggleComments = async () => {
    const nextState = !isCommentsExpanded;
    setIsCommentsExpanded(nextState);
    
    if (nextState) {
      setIsCommentsLoading(true);
      try {
        const response = await fetch(`/api/posts/${post.id}/comments`);
        const data = await response.json();
        if (data.comments) {
          setCommentsList(data.comments);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsCommentsLoading(false);
      }
    }
  };

  const handleAddCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newCommentText })
      });
      const data = await response.json();
      if (data.success && data.comment) {
        // Optimistic local update
        setCommentsList(prev => [...prev, data.comment]);
        setNewCommentText("");
        onRefreshFeed(); // Refresh numbers
        
        // If author is seed, trigger a slow refresh to pull automated response reply
        if (post.userId !== "currentUser") {
          setTimeout(async () => {
            const upResponse = await fetch(`/api/posts/${post.id}/comments`);
            const upData = await upResponse.json();
            if (upData.comments) {
              setCommentsList(upData.comments);
              onRefreshFeed();
            }
          }, 3500);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Convert raw ISO string to cozy readable time
  const formatTime = (isoString: string) => {
    const elapsed = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(elapsed / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return new Date(isoString).toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Interactive scan of body content to render clickable hashtag chips inline
  const renderHighlightedContent = (text: string) => {
    const words = text.split(" ");
    return words.map((word, index) => {
      if (word.startsWith("#") && word.length > 1) {
        const cleanTag = word.replace(/[^\w]/g, "");
        return (
          <button
            key={index}
            onClick={() => onSelectTag(cleanTag)}
            className="text-blue-600 hover:text-blue-800 hover:underline font-bold font-mono bg-blue-50/60 px-1.5 py-0.5 rounded-md mr-1 cursor-pointer transition-colors"
          >
            {word}
          </button>
        );
      }
      return word + " ";
    });
  };

  return (
    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm hover:shadow-md transition-shadow p-6 space-y-4">
      
      {/* Header section (Author profiles) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-blue-500 p-0.5 shrink-0">
            <img 
              src={post.author.avatar} 
              alt={post.author.name} 
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover" 
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="font-heading font-extrabold text-base text-slate-800 leading-none">
                {post.author.name}
              </h4>
              
              {/* Premium indicator tag */}
              {post.userId === "ai_helper" && (
                <span className="bg-blue-50 text-blue-700 text-[9px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                  AI Companion
                </span>
              )}

              {post.userId === "currentUser" && (
                <span className="bg-slate-100 text-slate-600 text-[9px] font-extrabold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                  You
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-400 font-mono">@{post.author.username}</span>
              <span className="text-[10px] text-slate-300">•</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-300" />
                {formatTime(post.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Follow modifier toggle */}
        {post.userId !== "currentUser" && (
          <button
            onClick={() => onToggleFollow(post.userId)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold select-none transition-colors cursor-pointer ${
              isFollowingAuthor
                ? "bg-slate-100 text-slate-500 hover:text-red-500 border border-slate-200"
                : "bg-slate-900 hover:bg-slate-800 text-white"
            }`}
          >
            {isFollowingAuthor ? "Following" : "Connect"}
          </button>
        )}
      </div>

      {/* Post body content */}
      <div className="space-y-3">
        <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap select-text">
          {renderHighlightedContent(post.content)}
        </p>

        {/* Media display preview */}
        {post.mediaUrl && (
          <div className="rounded-xl overflow-hidden border border-slate-100 bg-slate-50 relative group max-h-[30rem] flex items-center justify-center">
            <img 
              src={post.mediaUrl} 
              alt="Shared social attachment" 
              referrerPolicy="no-referrer"
              className="w-full object-cover max-h-[30rem] group-hover:scale-101 transition-transform duration-500" 
            />
            {/* Soft border flare */}
            <div className="absolute inset-0 border border-slate-900/5 rounded-xl pointer-events-none"></div>
          </div>
        )}
      </div>

      {/* Secondary Tags List footer */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {post.tags.map((tag) => (
            <button
              key={tag}
              onClick={() => onSelectTag(tag)}
              className="text-[10px] bg-slate-100 text-slate-500 font-bold tracking-wider hover:bg-blue-50 uppercase hover:text-blue-600 px-3 py-1.5 rounded-full cursor-pointer transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Footer bar controller: Likes and Comments expanders */}
      <div className="flex items-center gap-6 pt-3 border-t border-slate-100 select-none">
        
        {/* Animated Like button */}
        <button
          onClick={() => onLikeToggle(post.id)}
          className={`flex items-center gap-2 p-1 text-xs font-semibold hover:text-rose-600 cursor-pointer transition-colors group ${
            isLikedByMe ? "text-rose-600 font-bold" : "text-slate-500"
          }`}
        >
          <motion.div
            whileTap={{ scale: 1.4 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <Heart 
              className={`w-4.5 h-4.5 group-hover:scale-105 transition-transform ${
                isLikedByMe ? "fill-rose-600 text-rose-600" : "text-slate-400"
              }`} 
            />
          </motion.div>
          <span>{post.likesCount} Likes</span>
        </button>

        {/* Expand Comments */}
        <button
          onClick={handleToggleComments}
          className={`flex items-center gap-2 p-1 text-xs font-semibold hover:text-blue-600 cursor-pointer transition-colors ${
            isCommentsExpanded ? "text-blue-600 font-bold" : "text-slate-500"
          }`}
        >
          <MessageSquare className="w-4.5 h-4.5 text-slate-400" />
          <span>{post.commentsCount} Comments</span>
        </button>

      </div>

      {/* Animated Comments drawer section */}
      <AnimatePresence>
        {isCommentsExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden bg-slate-50/50 rounded-xl px-4 py-3 space-y-4"
          >
            <div className="text-xs font-bold text-slate-500 border-b border-slate-100 pb-2">Comments Drawer</div>

            {/* Spinner loader while comments gather */}
            {isCommentsLoading ? (
              <div className="py-6 flex items-center justify-center gap-2 text-slate-400 text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading reports...</span>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
                {commentsList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">No comments yet. Write the first insightful answer!</p>
                ) : (
                  commentsList.map((comm) => (
                    <div key={comm.id} className="flex gap-2.5 items-start text-xs border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                      <img 
                        src={comm.author.avatar} 
                        alt={comm.author.name}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover border border-slate-100 shrink-0" 
                      />
                      <div className="flex-1 space-y-1 bg-white p-2.5 rounded-lg border border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">{comm.author.name}</span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {formatTime(comm.createdAt)}
                          </span>
                        </div>
                        <p className="text-slate-600 select-text leading-relaxed font-sans">{comm.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Post new comment form */}
            <form onSubmit={handleAddCommentSubmit} className="flex gap-2.5 pt-2 border-t border-slate-100/60">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-slate-100 shrink-0" 
              />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  required
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Share your perspective..."
                  className="flex-1 text-xs bg-white border border-slate-200 focus:border-slate-300 rounded-lg px-3 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-indigo-150"
                />
                <button
                  type="submit"
                  disabled={isSubmittingComment || !newCommentText.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                >
                  {isSubmittingComment && <Loader2 className="w-3 h-3 animate-spin" />}
                  Reply
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
