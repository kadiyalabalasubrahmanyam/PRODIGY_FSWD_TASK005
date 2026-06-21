export interface AssetPreset {
  url: string;
  label: string;
  category: string;
}

export const PRESET_ASSETS: AssetPreset[] = [
  // Tech/Dev
  {
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1000&auto=format&fit=crop",
    label: "Clean Code Editor",
    category: "Tech"
  },
  {
    url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1000&auto=format&fit=crop",
    label: "Team Brainstorming Workspace",
    category: "Tech"
  },
  {
    url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1000&auto=format&fit=crop",
    label: "Cyberpunk Server Room",
    category: "Tech"
  },
  // Travel/Nature
  {
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1000&auto=format&fit=crop",
    label: "Moody Mountain Forest",
    category: "Travel"
  },
  {
    url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1000&auto=format&fit=crop",
    label: "Road Trip Highway",
    category: "Travel"
  },
  {
    url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&auto=format&fit=crop",
    label: "Eiffel Tower Paris",
    category: "Travel"
  },
  // Design/Style
  {
    url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1000&auto=format&fit=crop",
    label: "Dark Abstract Geometric",
    category: "Design"
  },
  {
    url: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=1000&auto=format&fit=crop",
    label: "Cozy Minimalist Desk",
    category: "Design"
  },
  // Food
  {
    url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1000&auto=format&fit=crop",
    label: "Gourmet Neapolitan Pizza",
    category: "Food"
  },
  {
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop",
    label: "Modern Industrial Cafe",
    category: "Food"
  }
];

interface FeaturedVisualGalleryProps {
  onSelect: (url: string) => void;
  selectedUrl?: string;
  onClose: () => void;
}

export default function FeaturedVisualGallery({ onSelect, selectedUrl, onClose }: FeaturedVisualGalleryProps) {
  return (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-2 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-heading font-semibold text-sm text-slate-800">Choose Premium Cover Media</h4>
        <button 
          type="button"
          onClick={onClose}
          className="text-xs text-slate-500 hover:text-slate-800 underline transition-colors cursor-pointer"
        >
          Hide Gallery
        </button>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
        {PRESET_ASSETS.map((asset) => (
          <button
            key={asset.url}
            type="button"
            onClick={() => onSelect(asset.url)}
            className={`relative group h-20 rounded-lg overflow-hidden border-2 text-left transition-all ${
              selectedUrl === asset.url ? 'border-indigo-600 ring-2 ring-indigo-100Scale' : 'border-slate-200 hover:border-slate-400'
            }`}
          >
            <img 
              src={asset.url} 
              alt={asset.label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
            />
            <div className="absolute inset-0 bg-slate-900/40 p-1 flex flex-col justify-between opacity-80 group-hover:opacity-100 transition-opacity">
              <span className="text-[9px] font-bold text-slate-100 bg-slate-900/60 self-start px-1 rounded-sm uppercase tracking-wider">
                {asset.category}
              </span>
              <span className="text-[10px] font-medium text-white truncate drop-shadow-md">
                {asset.label}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
