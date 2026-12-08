import React from 'react';
import { Check, Crown, Glasses, Lock, Shield, Shirt, Sun, X } from 'lucide-react';
import { ClothingItemId, EquippedItems } from '../types/game';

interface WardrobeItemDef {
  id: ClothingItemId;
  slot: keyof EquippedItems;
  name: string;
  price: number;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const WARDROBE_CATALOG: WardrobeItemDef[] = [
  {
    id: 'red_smile_shirt',
    slot: 'body',
    name: 'Red Smile Tee',
    price: 80,
    gradient: 'from-rose-400 to-red-600 text-white',
    icon: Shirt,
  },
  {
    id: 'straw_hat',
    slot: 'hat',
    name: 'Straw Farmer Hat',
    price: 100,
    gradient: 'from-amber-300 to-orange-500 text-amber-950',
    icon: Sun,
  },
  {
    id: 'crown',
    slot: 'hat',
    name: 'Royal Crown',
    price: 150,
    gradient: 'from-yellow-300 to-amber-500 text-amber-950',
    icon: Crown,
  },
  {
    id: 'sunglasses',
    slot: 'eyewear',
    name: 'Cool Sunglasses',
    price: 120,
    gradient: 'from-slate-700 to-slate-950 text-white',
    icon: Glasses,
  },
  {
    id: 'superhero_cape',
    slot: 'body',
    name: 'Superhero Cape',
    price: 180,
    gradient: 'from-red-500 to-rose-700 text-white',
    icon: Shield,
  },
];

interface WardrobeModalProps {
  isOpen: boolean;
  coins: number;
  unlockedItems: ClothingItemId[];
  equipped: EquippedItems;
  onUnlockOrToggle: (item: WardrobeItemDef) => void;
  onResetOutfits: () => void;
  onClose: () => void;
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  isOpen,
  coins,
  unlockedItems,
  equipped,
  onUnlockOrToggle,
  onResetOutfits,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-3 pointer-events-none"
      role="dialog"
      aria-modal="false"
      aria-label="3D Wardrobe and Coin Shop"
    >
      {/* Positioned at bottom so the live 3D kitten remains clearly visible in the upper/center viewport! */}
      <div className="pointer-events-auto w-full max-w-lg rounded-3xl bg-slate-900/95 border-2 border-purple-300/60 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              3D Wardrobe &amp; Shop
            </h2>
            <p className="text-[11px] text-purple-100">
              Unlock &amp; equip outfits live on your 3D kitty!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetOutfits}
              className="px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 text-xs font-bold cursor-pointer"
            >
              Take Off All
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Wardrobe"
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        <div className="p-3 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          {WARDROBE_CATALOG.map((item) => {
            const Icon = item.icon;
            const isUnlocked = unlockedItems.includes(item.id);
            const isEquipped = equipped[item.slot] === item.id;
            const canAfford = coins >= item.price;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onUnlockOrToggle(item)}
                disabled={!isUnlocked && !canAfford}
                className={`glossy-btn shrink-0 w-32 p-2.5 rounded-2xl border-2 flex flex-col items-center text-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isEquipped
                    ? 'border-lime-400 bg-purple-800/90'
                    : isUnlocked
                      ? 'border-white/40 bg-slate-800/90 hover:border-purple-300'
                      : 'border-amber-400/50 bg-slate-800/80'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-b ${item.gradient} flex items-center justify-center shadow`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="font-display text-xs font-bold leading-tight truncate w-full">
                  {item.name}
                </span>
                {isEquipped ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime-400">
                    <Check className="w-3.5 h-3.5" /> Wearing
                  </span>
                ) : isUnlocked ? (
                  <span className="text-[11px] font-bold text-sky-300">Tap to Wear</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 tabular-nums">
                    <Lock className="w-3 h-3" /> {item.price} Coins
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
