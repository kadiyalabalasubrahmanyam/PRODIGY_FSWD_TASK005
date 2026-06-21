import React, { useState } from "react";
import { UserProfile } from "../types";
import { X, Check } from "lucide-react";

interface UserProfileModalProps {
  user: UserProfile;
  onSave: (updated: Partial<UserProfile>) => void;
  onClose: () => void;
}

const PRESET_COVERS = [
  { class: "from-blue-550 to-blue-650", label: "Lumina Standard" },
  { class: "from-blue-600 to-indigo-800", label: "Dev Slate" },
  { class: "from-amber-500 to-rose-600", label: "Sunset Glow" },
  { class: "from-emerald-500 to-teal-700", label: "Aurora Green" },
  { class: "from-purple-600 to-pink-600", label: "Tech Spark" },
  { class: "from-slate-700 to-slate-900", label: "Minimalist Charcoal" }
];

const AVAILABLE_CHIPS = ["TypeScript", "WebDev", "Tech", "Design", "UIUX", "Typography", "Minimalism", "Photography", "Travel", "Coffee", "Adventure", "Cooking", "Food", "Recipes", "AI", "Futurism", "Gamer"];

export default function UserProfileModal({ user, onSave, onClose }: UserProfileModalProps) {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [website, setWebsite] = useState(user.website || "");
  const [location, setLocation] = useState(user.location || "");
  const [avatar, setAvatar] = useState(user.avatar);
  const [coverColor, setCoverColor] = useState(user.coverColor);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user.interests);

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      bio,
      website,
      location,
      avatar,
      coverColor,
      interests: selectedInterests
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-[32px] shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h3 className="font-heading font-extrabold text-lg text-slate-800">Edit Profile</h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1 select-none">
          
          {/* Avatar Setup */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Profile Photo</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full border-2 border-blue-500 p-0.5 shrink-0">
                <img 
                  src={avatar} 
                  alt="Avatar preview" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover" 
                />
              </div>
              <div className="flex-1 space-y-1">
                <input 
                  type="url" 
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="Paste direct image URL"
                  className="w-full text-sm px-4 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
                <span className="text-[10px] text-slate-400 block pl-1">Provide an Unsplash link or any hosted image address.</span>
              </div>
            </div>
          </div>

          {/* Display Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Full Name</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="E.g., Jane Doe"
              maxLength={40}
              className="w-full text-sm px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
            />
          </div>

          {/* Bio */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Biography</label>
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other makers about yourself..."
              rows={3}
              maxLength={160}
              className="w-full text-sm px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 resize-none"
            />
            <div className="text-right text-[10px] text-slate-400 font-mono pr-1">
              {bio.length}/160 characters
            </div>
          </div>

          {/* Grid fields: Location & Web */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Location</label>
              <input 
                type="text" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="E.g., Berlin, Germany"
                maxLength={40}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Website Link</label>
              <input 
                type="text" 
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="E.g., myportfolio.com"
                maxLength={60}
                className="w-full text-sm px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Cover Color Picker */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Theme Cover Canvas</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {PRESET_COVERS.map((cov) => (
                <button
                  key={cov.class}
                  type="button"
                  onClick={() => setCoverColor(cov.class)}
                  className={`h-11 rounded-xl bg-gradient-to-r ${cov.class} border-2 flex items-center justify-center transition-all cursor-pointer ${
                    coverColor === cov.class ? "border-slate-800 scale-102 shadow-xs" : "border-transparent hover:scale-102"
                  }`}
                  title={cov.label}
                >
                  {coverColor === cov.class && (
                    <Check className="w-4 h-4 text-white drop-shadow-md" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Interests Chips */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Select Area Interests</label>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
              {AVAILABLE_CHIPS.map((chip) => {
                const isSelected = selectedInterests.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleInterest(chip)}
                    className={`px-3 py-1.5 text-xs rounded-full font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isSelected 
                        ? "bg-slate-900 text-white shadow-xs" 
                        : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800 border border-slate-200"
                    }`}
                  >
                    #{chip}
                  </button>
                );
              })}
            </div>
          </div>

        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-6 py-2 text-xs font-bold text-white bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-xs rounded-full transition-all cursor-pointer shadow-xs"
          >
            Save Changes
          </button>
        </div>

      </div>
    </div>
  );
}
