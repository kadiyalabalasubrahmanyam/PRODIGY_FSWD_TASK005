import React, { useState, useRef } from "react";
import { Sparkles, Image as ImageIcon, Video, Tag, Check, Loader2, RefreshCw } from "lucide-react";
import FeaturedVisualGallery from "./FeaturedVisualGallery";

interface CreatePostProps {
  onPostCreated: () => void;
  isGeminiConfigured: boolean;
}

export default function CreatePost({ onPostCreated, isGeminiConfigured }: CreatePostProps) {
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'none'>('none');
  const [showGallery, setShowGallery] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // AI assist states
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [showAiConsole, setShowAiConsole] = useState(false);
  const [lastRef, setLastRef] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddTag = () => {
    let cleanTag = tagsInput.trim().replace(/#/g, "");
    if (cleanTag && !selectedTags.includes(cleanTag)) {
      setSelectedTags([...selectedTags, cleanTag]);
      setTagsInput("");
    }
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };

  // Triggering local photo selection
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsAiLoading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaUrl(reader.result as string);
        setMediaType('image');
        setIsAiLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  // Call API to suggest tags
  const fetchSuggestedTags = async () => {
    if (!content.trim()) return;
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/ai/suggest-tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      const data = await response.json();
      if (data.tags && data.tags.length) {
        // Merge suggested tags with existings
        const merged = new Set([...selectedTags, ...data.tags]);
        setSelectedTags(Array.from(merged));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Call API to polish content
  const handlePolishCaption = async (tone: string) => {
    if (!content.trim()) return;
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/ai/polish-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, tone })
      });
      const data = await response.json();
      if (data.polished) {
        setContent(data.polished);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Call API to auto write a post
  const handleAiGeneratePost = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/ai/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      const data = await response.json();
      if (data.generated) {
        setContent(data.generated);
        setAiPrompt("");
        setShowAiConsole(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          mediaUrl: mediaType !== "none" ? mediaUrl : undefined,
          mediaType,
          tags: selectedTags
        })
      });

      if (response.ok) {
        setContent("");
        setMediaUrl("");
        setMediaType('none');
        setSelectedTags([]);
        setShowGallery(false);
        onPostCreated();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-extrabold text-base text-slate-800 flex items-center gap-2">
          New Workspace Post
        </h3>
        
        {/* Gemini Assisted Badge */}
        <button
          type="button"
          onClick={() => setShowAiConsole(!showAiConsole)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
            showAiConsole 
              ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200" 
              : "bg-slate-50 hover:bg-slate-100 text-slate-600"
          }`}
        >
          <Sparkles className={`w-3.5 h-3.5 text-blue-500 ${isAiLoading ? 'animate-spin' : ''}`} />
          AI Creator Suite
        </button>
      </div>

      {/* AI Orchestration Panel */}
      {showAiConsole && (
        <div className="bg-gradient-to-br from-blue-50/70 to-indigo-50/70 rounded-2xl border border-blue-100 p-4 space-y-3.5 animate-fade-in text-sm">
          <div className="space-y-1">
            <h4 className="font-heading font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
              Gemini Generative Co-writer
            </h4>
            <p className="text-[11px] text-slate-500">Provide a topic below to compile complete professional status posts with hashtags instantly.</p>
          </div>

          <div className="flex gap-2">
            <input 
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g., Share tips about studying TypeScript interfaces..."
              className="flex-1 bg-white border border-slate-200 rounded-xl text-xs px-3.5 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
              onKeyDown={(e) => e.key === 'Enter' && handleAiGeneratePost()}
            />
            <button
              type="button"
              disabled={isAiLoading || !aiPrompt.trim()}
              onClick={handleAiGeneratePost}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-350 text-white text-xs font-bold px-4 py-2 rounded-full transition-all cursor-pointer flex items-center gap-1 shadow-sm"
            >
              {isAiLoading && <Loader2 className="w-3 h-3 animate-spin" />}
              Draft Post
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-blue-100/50">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mr-1.5">Refine tone:</span>
            <button 
              type="button" 
              disabled={isAiLoading || !content.trim()}
              onClick={() => handlePolishCaption("witty")}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-900 border border-slate-200 text-xs transition-colors cursor-pointer font-medium"
            >
              Witty 🤔
            </button>
            <button 
              type="button" 
              disabled={isAiLoading || !content.trim()}
              onClick={() => handlePolishCaption("poetic")}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-900 border border-slate-200 text-xs transition-colors cursor-pointer font-medium"
            >
              Poetic 🌸
            </button>
            <button 
              type="button" 
              disabled={isAiLoading || !content.trim()}
              onClick={() => handlePolishCaption("professional")}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-900 border border-slate-200 text-xs transition-colors cursor-pointer font-medium"
            >
              LinkedIn Style 💼
            </button>
          </div>
        </div>
      )}

      {/* Main Post Entry Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="relative">
          <textarea
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind? Type #hashtags or use AI helper keys..."
            rows={4}
            className="w-full text-base text-slate-700 placeholder-slate-400 bg-slate-50/60 focus:bg-white border border-slate-100 focus:border-slate-200 px-4 py-3 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/10 resize-none transition-all"
          />
          
          {/* Post character indicator */}
          <div className="absolute right-3.5 bottom-2.5 text-[10px] text-slate-400 font-mono">
            {content.length} characters
          </div>
        </div>

        {/* Media Preview inside composer */}
        {mediaType !== 'none' && mediaUrl && (
          <div className="relative rounded-xl overflow-hidden group border border-slate-200 animate-fade-in bg-slate-100 max-h-64 flex items-center justify-center">
            {mediaType === 'image' ? (
              <img 
                src={mediaUrl} 
                alt="Selected background to post" 
                referrerPolicy="no-referrer"
                className="w-full max-h-64 object-cover" 
              />
            ) : (
              <div className="p-12 text-slate-500 text-center flex flex-col items-center gap-2">
                <Video className="w-8 h-8 text-indigo-500 animate-pulse" />
                <span className="text-xs font-semibold">Video Attached Successfully</span>
                <span className="text-[10px] text-slate-400 break-all">{mediaUrl}</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => { setMediaUrl(""); setMediaType('none'); }}
              className="absolute top-2 right-2 bg-slate-900/70 hover:bg-slate-950 text-white rounded-full p-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 rotate-45" /> {/* multiplication cross symbol */}
            </button>
          </div>
        )}

        {/* Active Tags displays */}
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-medium"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="text-slate-400 hover:text-slate-800 ml-1 cursor-pointer font-bold"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Action controllers: File Upload / Backdrops picker / tags */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          
          <div className="flex items-center gap-1">
            {/* Image backdrop selection triggering toggle */}
            <button
              type="button"
              onClick={() => setShowGallery(!showGallery)}
              className={`p-2.5 rounded-full transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
                showGallery 
                  ? "bg-indigo-50 text-indigo-600" 
                  : "hover:bg-slate-100 text-slate-600 hover:text-slate-900"
              }`}
              title="Pick beautiful image template"
            >
              <ImageIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Add Cover Photo</span>
            </button>

            {/* Quick local image file simulated loader */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-full hover:bg-slate-100 text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
              title="Upload Local File"
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleLocalImageUpload}
                accept="image/*"
                className="hidden" 
              />
              <Video className="hidden" /> {/* just listing */}
              <span className="text-xs font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                Local File
              </span>
            </button>

            {/* Tag suggestions toggles */}
            <button
              type="button"
              disabled={isAiLoading || !content.trim()}
              onClick={fetchSuggestedTags}
              className="p-2.5 rounded-full hover:bg-slate-100 hover:text-indigo-600 text-slate-600 disabled:opacity-50 transition-colors cursor-pointer flex items-center gap-1"
              title="Get tags recommendations"
            >
              <Tag className="w-4 h-4" />
              <span className="text-xs font-semibold hidden sm:inline">Auto Hashtags</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Custom Manual tagging additions */}
            <div className="flex items-center bg-slate-50 rounded-lg px-2 border border-slate-200">
              <span className="text-slate-400 text-xs">#</span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="tag"
                className="w-14 max-w-[5.5rem] bg-transparent text-xs py-1 border-0 focus:outline-hidden focus:ring-0 text-slate-700"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              />
              <button 
                type="button" 
                onClick={handleAddTag} 
                className="text-xs text-indigo-600 font-bold hover:text-indigo-800 ml-1 cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="submit"
              disabled={!content.trim()}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-md hover:shadow-blue-100 disabled:bg-slate-200 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-sm hover:scale-[1.01]"
            >
              Share Post
            </button>
          </div>

        </div>

        {/* Slide-out Photo catalog template */}
        {showGallery && (
          <FeaturedVisualGallery 
            onClose={() => setShowGallery(false)}
            onSelect={(url) => {
              setMediaUrl(url);
              setMediaType('image');
              setShowGallery(false);
            }}
            selectedUrl={mediaType === 'image' ? mediaUrl : undefined}
          />
        )}

      </form>
    </div>
  );
}
