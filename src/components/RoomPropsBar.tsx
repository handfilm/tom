import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cross,
  Gamepad2,
  Moon,
  Plane,
  Sparkles,
  Sun,
  Thermometer,
} from 'lucide-react';
import { BathroomMode, FoodItem, MiniGameId, RoomId } from '../types/game';

export const KITCHEN_FOODS: FoodItem[] = [
  {
    id: 'cupcake',
    name: 'Cupcake',
    emoji: '🧁',
    hungerBoost: 18,
    happinessBoost: 10,
    xpReward: 15,
    coinReward: 12,
  },
  {
    id: 'kiwi',
    name: 'Fresh Kiwi',
    emoji: '🥝',
    hungerBoost: 15,
    happinessBoost: 8,
    xpReward: 14,
    coinReward: 10,
  },
  {
    id: 'burger',
    name: 'Burger',
    emoji: '🍔',
    hungerBoost: 28,
    happinessBoost: 12,
    xpReward: 20,
    coinReward: 15,
  },
  {
    id: 'chili',
    name: 'Red Chili',
    emoji: '🌶️',
    hungerBoost: 10,
    happinessBoost: 18,
    xpReward: 25,
    coinReward: 20,
    isSpicy: true,
  },
];

interface RoomPropsBarProps {
  room: RoomId;
  bathroomMode: BathroomMode;
  isLightsOff: boolean;
  isSick: boolean;
  teethSparkle: number;
  skyPlaneBest: number;
  germBlasterBest: number;
  onDrumHit: (piece: 'kick' | 'snare' | 'cymbal') => void;
  onFeedFood: (food: FoodItem) => void;
  onFoodDragStart: (food: FoodItem, clientX: number, clientY: number) => void;
  onToggleToothbrush: () => void;
  onDoctorThermometer: () => void;
  onDoctorMedicine: () => void;
  onToggleLights: () => void;
  onOpenMiniGame: (game: MiniGameId) => void;
}

export const RoomPropsBar: React.FC<RoomPropsBarProps> = ({
  room,
  bathroomMode,
  isLightsOff,
  isSick,
  teethSparkle,
  skyPlaneBest,
  germBlasterBest,
  onDrumHit,
  onFeedFood,
  onFoodDragStart,
  onToggleToothbrush,
  onDoctorThermometer,
  onDoctorMedicine,
  onToggleLights,
  onOpenMiniGame,
}) => {
  const [hitDrum, setHitDrum] = useState<string | null>(null);
  const foodTrayRef = useRef<HTMLDivElement | null>(null);
  const dragThresholdRef = useRef<{ food: FoodItem; startX: number; startY: number; startedDrag: boolean } | null>(null);

  const triggerDrum = (piece: 'kick' | 'snare' | 'cymbal') => {
    setHitDrum(piece);
    onDrumHit(piece);
    window.setTimeout(() => {
      setHitDrum((prev) => (prev === piece ? null : prev));
    }, 220);
  };

  const scrollTray = (dir: -1 | 1) => {
    if (!foodTrayRef.current) return;
    foodTrayRef.current.scrollBy({ left: dir * 140, behavior: 'smooth' });
  };

  if (room === 'playroom') {
    return (
      <div className="relative z-30 w-full max-w-md mx-auto px-3 pb-2">
        <div className="flex items-end justify-center gap-3 sm:gap-5">
          {/* Snare Drum */}
          <button
            type="button"
            onClick={() => triggerDrum('snare')}
            aria-label="Hit Snare Drum"
            className={`glossy-btn flex flex-col items-center p-2 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-white text-white cursor-pointer transition-transform ${
              hitDrum === 'snare' ? 'animate-drum-hit' : ''
            }`}
          >
            <div className="w-16 h-9 rounded-full bg-amber-50 border-4 border-sky-200 shadow-inner flex items-center justify-center">
              <span className="font-display text-[11px] font-bold text-sky-900">SNARE</span>
            </div>
            <span className="mt-1 font-display text-[11px] font-bold">Tap!</span>
          </button>

          {/* Kick / Bass Drum */}
          <button
            type="button"
            onClick={() => triggerDrum('kick')}
            aria-label="Hit Bass Drum"
            className={`glossy-btn flex flex-col items-center p-2.5 rounded-3xl bg-gradient-to-b from-rose-400 to-red-600 border-2 border-white text-white cursor-pointer transition-transform ${
              hitDrum === 'kick' ? 'animate-drum-hit' : ''
            }`}
          >
            <div className="w-20 h-16 rounded-full bg-amber-50 border-4 border-amber-300 shadow-inner flex items-center justify-center">
              <span className="font-display text-sm font-bold text-rose-600">BOOM!</span>
            </div>
            <span className="mt-1 font-display text-xs font-bold">Bass Drum</span>
          </button>

          {/* Crash Cymbal */}
          <button
            type="button"
            onClick={() => triggerDrum('cymbal')}
            aria-label="Hit Crash Cymbal"
            className={`glossy-btn flex flex-col items-center p-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white text-amber-950 cursor-pointer transition-transform ${
              hitDrum === 'cymbal' ? 'animate-drum-hit' : ''
            }`}
          >
            <div className="w-16 h-9 rounded-full bg-gradient-to-r from-yellow-200 via-amber-400 to-yellow-200 border-2 border-amber-700/40 flex items-center justify-center">
              <span className="font-display text-[11px] font-bold">CRASH</span>
            </div>
            <span className="mt-1 font-display text-[11px] font-bold">Cymbal</span>
          </button>
        </div>
      </div>
    );
  }

  if (room === 'kitchen') {
    return (
      <div className="relative z-30 w-full max-w-md mx-auto px-2 pb-2">
        <div className="flex items-center gap-1.5 bg-white/85 backdrop-blur-md border-2 border-white rounded-3xl px-2 py-2 shadow-lg">
          <button
            type="button"
            onClick={() => scrollTray(-1)}
            aria-label="Scroll food left"
            className="w-9 h-9 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={foodTrayRef}
            className="flex-1 flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5 px-1 snap-x"
          >
            {KITCHEN_FOODS.map((food) => (
              <button
                key={food.id}
                type="button"
                onPointerDown={(e) => {
                  dragThresholdRef.current = {
                    food,
                    startX: e.clientX,
                    startY: e.clientY,
                    startedDrag: false,
                  };
                }}
                onPointerMove={(e) => {
                  const dt = dragThresholdRef.current;
                  if (dt && dt.food.id === food.id && !dt.startedDrag) {
                    const dist = Math.hypot(e.clientX - dt.startX, e.clientY - dt.startY);
                    if (dist > 10) {
                      dt.startedDrag = true;
                      onFoodDragStart(food, e.clientX, e.clientY);
                    }
                  }
                }}
                onPointerUp={() => {
                  const dt = dragThresholdRef.current;
                  if (dt && dt.food.id === food.id && !dt.startedDrag) {
                    onFeedFood(food);
                  }
                  dragThresholdRef.current = null;
                }}
                className={`glossy-btn snap-center shrink-0 min-w-[82px] px-2.5 py-2 rounded-2xl border-2 border-white flex flex-col items-center cursor-grab active:cursor-grabbing touch-none ${
                  food.isSpicy
                    ? 'bg-gradient-to-b from-rose-100 to-red-200 text-rose-950'
                    : 'bg-gradient-to-b from-amber-50 to-orange-100 text-slate-900'
                }`}
              >
                <span className="text-3xl leading-none">{food.emoji}</span>
                <span className="mt-1 font-display text-xs font-bold whitespace-nowrap">
                  {food.name}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollTray(1)}
            aria-label="Scroll food right"
            className="w-9 h-9 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (room === 'bathroom') {
    return (
      <div className="relative z-30 w-full max-w-md mx-auto px-3 pb-2">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* Interactive Toothbrush Mode Toggle */}
          <button
            type="button"
            onClick={onToggleToothbrush}
            className={`glossy-btn px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-2 font-display text-sm font-bold cursor-pointer ${
              bathroomMode === 'toothbrush'
                ? 'bg-gradient-to-b from-emerald-400 to-teal-600 text-white ring-2 ring-emerald-200'
                : 'bg-gradient-to-b from-sky-400 to-cyan-600 text-white'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span>
              {bathroomMode === 'toothbrush'
                ? 'Drag Over Mouth!'
                : `Toothbrush (${teethSparkle}/3 ★)`}
            </span>
          </button>

          {/* First-Aid Kit: Thermometer & Medicine */}
          <button
            type="button"
            onClick={onDoctorThermometer}
            className="glossy-btn px-3.5 py-2.5 rounded-2xl border-2 border-white bg-gradient-to-b from-white to-sky-100 text-slate-800 flex items-center gap-1.5 font-display text-sm font-bold cursor-pointer"
          >
            <Thermometer className="w-4.5 h-4.5 text-rose-500" />
            <span>Check Temp</span>
          </button>

          <button
            type="button"
            onClick={onDoctorMedicine}
            className={`glossy-btn px-4 py-2.5 rounded-2xl border-2 border-white flex items-center gap-1.5 font-display text-sm font-bold cursor-pointer ${
              isSick
                ? 'bg-gradient-to-b from-rose-400 to-red-600 text-white animate-pulse'
                : 'bg-gradient-to-b from-pink-400 to-rose-500 text-white'
            }`}
          >
            <Cross className="w-4.5 h-4.5" />
            <span>{isSick ? 'Cure Fever!' : 'Medicine'}</span>
          </button>
        </div>
      </div>
    );
  }

  if (room === 'bedroom') {
    return (
      <div className="relative z-30 w-full max-w-md mx-auto px-3 pb-2 flex justify-center">
        <button
          type="button"
          onClick={onToggleLights}
          className={`glossy-btn px-6 py-3 rounded-2xl border-2 border-white flex items-center gap-2.5 font-display text-base font-bold cursor-pointer ${
            isLightsOff
              ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950'
              : 'bg-gradient-to-b from-indigo-500 to-purple-700 text-white'
          }`}
        >
          {isLightsOff ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          <span>{isLightsOff ? 'Turn Lights On & Wake Up' : 'Lamp Off · Sleep & Lullaby'}</span>
        </button>
      </div>
    );
  }

  // Arcade Room
  return (
    <div className="relative z-30 w-full max-w-md mx-auto px-3 pb-2">
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenMiniGame('sky_plane')}
          className="glossy-btn p-3 rounded-2xl border-2 border-white bg-gradient-to-b from-sky-400 to-blue-600 text-white flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold truncate">Sky Plane</div>
            <div className="text-[11px] text-sky-100 tabular-nums">Best: {skyPlaneBest}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenMiniGame('germ_blaster')}
          className="glossy-btn p-3 rounded-2xl border-2 border-white bg-gradient-to-b from-fuchsia-500 to-purple-700 text-white flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold truncate">Germ Blaster</div>
            <div className="text-[11px] text-fuchsia-100 tabular-nums">Best: {germBlasterBest}</div>
          </div>
        </button>
      </div>
    </div>
  );
};
