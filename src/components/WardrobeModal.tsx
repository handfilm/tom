import React from 'react';
import { X, Crown, Sparkles, Shield, Sun } from 'lucide-react';
import { OutfitId } from '../types/game';

interface WardrobeModalProps {
  isOpen: boolean;
  selectedOutfit: OutfitId;
  onSelectOutfit: (outfit: OutfitId) => void;
  onClose: () => void;
}

const OUTFITS: Array<{
  id: OutfitId;
  name: string;
  subtitle: string;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'none',
    name: 'Classic Fur',
    subtitle: 'Natural cute look',
    gradient: 'from-slate-200 to-slate-300 text-slate-800',
    icon: Sparkles,
  },
  {
    id: 'straw_hat',
    name: 'Straw Hat',
    subtitle: 'Sunny adventure cap',
    gradient: 'from-amber-300 to-orange-400 text-amber-950',
    icon: Sun,
  },
  {
    id: 'crown',
    name: 'Royal Crown',
    subtitle: 'Sparkling gold crown',
    gradient: 'from-yellow-300 to-amber-500 text-amber-950',
    icon: Crown,
  },
  {
    id: 'superhero_cape',
    name: 'Hero Cape',
    subtitle: 'Super kitten cape',
    gradient: 'from-rose-400 to-red-600 text-white',
    icon: Shield,
  },
];

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  isOpen,
  selectedOutfit,
  onSelectOutfit,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Kitten Wardrobe"
    >
      <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-sky-50 to-white border-4 border-white shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-sky-400 to-indigo-500 text-white flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Dress Up Wardrobe</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wardrobe"
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 grid grid-cols-2 gap-3">
          {OUTFITS.map((item) => {
            const Icon = item.icon;
            const active = selectedOutfit === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectOutfit(item.id)}
                className={`glossy-btn p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col gap-2 ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300'
                    : 'border-slate-200 bg-white hover:border-sky-300'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-b ${item.gradient} flex items-center justify-center shadow-sm`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-slate-900">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500">{item.subtitle}</div>
                </div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wide ${
                    active ? 'text-emerald-600' : 'text-sky-600'
                  }`}
                >
                  {active ? 'Equipped' : 'Tap to Wear'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
