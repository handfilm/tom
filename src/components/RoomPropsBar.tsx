import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Cross,
  Flashlight,
  Gem,
  Heart,
  Moon,
  Pill,
  Plane,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Thermometer,
} from 'lucide-react';
import {
  BathroomMode,
  DentalTool,
  FoodItem,
  MiniGameId,
  RoomId,
  ToothState,
} from '../types/game';

export const KITCHEN_FOODS: FoodItem[] = [
  {
    id: 'macaron',
    name: 'Macaron',
    emoji: '🧁',
    hungerBoost: 16,
    happinessBoost: 12,
    xpReward: 15,
    coinReward: 12,
  },
  {
    id: 'chili',
    name: 'Chili',
    emoji: '🌶️',
    hungerBoost: 10,
    happinessBoost: 22,
    xpReward: 28,
    coinReward: 22,
    isSpicy: true,
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    emoji: '🥝',
    hungerBoost: 15,
    happinessBoost: 10,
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
];

interface RoomPropsBarProps {
  room: RoomId;
  bathroomMode: BathroomMode;
  dentalTool: DentalTool;
  teeth: ToothState[];
  isLightsOff: boolean;
  isSick: boolean;
  health: number;
  skyPlaneBest: number;
  germBlasterBest: number;
  onDrumHit: (piece: 'bass' | 'snare' | 'tom' | 'cymbal') => void;
  onFeedFood: (food: FoodItem) => void;
  onFoodDragStart: (food: FoodItem, clientX: number, clientY: number) => void;
  onSetBathroomMode: (mode: BathroomMode) => void;
  onSelectDentalTool: (tool: DentalTool) => void;
  onDoctorThermometer: () => void;
  onDoctorIcePack: () => void;
  onDoctorMedicine: () => void;
  onToggleLights: () => void;
  onOpenMiniGame: (game: MiniGameId) => void;
}

export const RoomPropsBar: React.FC<RoomPropsBarProps> = ({
  room,
  bathroomMode,
  dentalTool,
  teeth,
  isLightsOff,
  isSick,
  health,
  skyPlaneBest,
  germBlasterBest,
  onFeedFood,
  onFoodDragStart,
  onSetBathroomMode,
  onSelectDentalTool,
  onDoctorThermometer,
  onDoctorIcePack,
  onDoctorMedicine,
  onToggleLights,
  onOpenMiniGame,
}) => {
  const [plateOffset, setPlateOffset] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({
    macaron: 3,
    chili: 6,
    kiwi: 1,
    burger: 4,
  });

  const dragRef = useRef<{
    food: FoodItem;
    startX: number;
    startY: number;
    started: boolean;
  } | null>(null);

  if (room === 'playroom') {
    // Playroom puts controls cleanly in TopHud & clickable 3D drums! Keep stage open!
    return null;
  }

  if (room === 'kitchen') {
    const visibleFoods = [
      KITCHEN_FOODS[plateOffset % KITCHEN_FOODS.length],
      KITCHEN_FOODS[(plateOffset + 1) % KITCHEN_FOODS.length],
      KITCHEN_FOODS[(plateOffset + 2) % KITCHEN_FOODS.length],
    ];

    return (
      /* Screenshot 5: < [3] [6] [1] > Purple Plate Pills directly over/below 3D table plates */
      <div className="relative z-20 w-full max-w-md mx-auto px-2 pb-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPlateOffset((p) => (p + KITCHEN_FOODS.length - 1) % KITCHEN_FOODS.length)}
          aria-label="Previous foods"
          className="glossy-btn w-9 h-9 rounded-full bg-white/90 border-2 border-purple-300 text-purple-600 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[3]" />
        </button>

        <div className="flex-1 grid grid-cols-3 gap-2.5 items-center justify-items-center">
          {visibleFoods.map((food) => (
            <button
              key={food.id}
              type="button"
              onPointerDown={(e) => {
                dragRef.current = {
                  food,
                  startX: e.clientX,
                  startY: e.clientY,
                  started: false,
                };
              }}
              onPointerMove={(e) => {
                const d = dragRef.current;
                if (d && d.food.id === food.id && !d.started) {
                  if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 10) {
                    d.started = true;
                    onFoodDragStart(food, e.clientX, e.clientY);
                  }
                }
              }}
              onPointerUp={() => {
                const d = dragRef.current;
                if (d && d.food.id === food.id && !d.started) {
                  setCounts((prev) => ({
                    ...prev,
                    [food.id]: prev[food.id] > 1 ? prev[food.id] - 1 : 5,
                  }));
                  onFeedFood(food);
                }
                dragRef.current = null;
              }}
              className="glossy-btn w-full max-w-[78px] py-1 px-2.5 rounded-full bg-gradient-to-b from-purple-500 to-indigo-700 border-2 border-purple-200 text-white font-display text-sm font-bold flex items-center justify-center gap-1.5 cursor-grab active:cursor-grabbing touch-none shadow-lg"
            >
              <span className="text-base leading-none">{food.emoji}</span>
              <span className="tabular-nums">{counts[food.id] ?? 3}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPlateOffset((p) => (p + 1) % KITCHEN_FOODS.length)}
          aria-label="Next foods"
          className="glossy-btn w-9 h-9 rounded-full bg-white/90 border-2 border-purple-300 text-purple-600 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 stroke-[3]" />
        </button>
      </div>
    );
  }

  if (room === 'bathroom') {
    if (bathroomMode === 'dental') {
      const cleanCount = teeth.filter((t) => t.stain <= 0.1).length;
      const stagesDone = Math.min(4, Math.floor(cleanCount / 2));

      return (
        /* Screenshot 7: Purple-Cushioned Sticker Tray on right + Brush toggle left + Checkmark Progress Pill bottom */
        <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5 flex flex-col gap-2">
          <div className="flex items-end justify-between gap-2">
            {/* Brush Button */}
            <button
              type="button"
              onClick={() => onSelectDentalTool('toothbrush')}
              className={`glossy-btn px-3.5 py-2 rounded-2xl border-2 border-white font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                dentalTool === 'toothbrush'
                  ? 'bg-gradient-to-b from-rose-400 to-rose-600 text-white'
                  : 'bg-slate-800/85 text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Brush</span>
            </button>

            {/* Purple-Cushioned Gem & Sticker Tray (Screenshot 7) */}
            <div className="p-1.5 rounded-2xl bg-slate-300/95 border-2 border-white shadow-xl grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onSelectDentalTool('gold_tooth')}
                aria-label="Gold Tooth"
                className={`w-12 h-9 rounded-lg bg-gradient-to-b from-purple-600 to-purple-800 border-2 flex items-center justify-center cursor-pointer ${
                  dentalTool === 'gold_tooth' ? 'border-yellow-300 scale-105' : 'border-purple-400'
                }`}
              >
                <span className="w-5 h-4 rounded-sm bg-gradient-to-b from-yellow-200 to-amber-500 border border-yellow-100 block" />
              </button>
              <button
                type="button"
                onClick={() => onSelectDentalTool('gem')}
                aria-label="Cyan Gem Sticker"
                className={`w-12 h-9 rounded-lg bg-gradient-to-b from-purple-600 to-purple-800 border-2 flex items-center justify-center cursor-pointer ${
                  dentalTool === 'gem' ? 'border-sky-300 scale-105' : 'border-purple-400'
                }`}
              >
                <Gem className="w-5 h-5 text-cyan-300 fill-cyan-300/40" />
              </button>
              <button
                type="button"
                onClick={() => onSelectDentalTool('heart')}
                aria-label="Pink Heart Sticker"
                className={`w-12 h-9 rounded-lg bg-gradient-to-b from-purple-600 to-purple-800 border-2 flex items-center justify-center cursor-pointer ${
                  dentalTool === 'heart' ? 'border-rose-300 scale-105' : 'border-purple-400'
                }`}
              >
                <Heart className="w-5 h-5 text-pink-400 fill-pink-400" />
              </button>
              <button
                type="button"
                onClick={() => onSelectDentalTool('star')}
                aria-label="Green Star Sticker"
                className={`w-12 h-9 rounded-lg bg-gradient-to-b from-purple-600 to-purple-800 border-2 flex items-center justify-center cursor-pointer ${
                  dentalTool === 'star' ? 'border-lime-300 scale-105' : 'border-purple-400'
                }`}
              >
                <Star className="w-5 h-5 text-lime-400 fill-lime-400" />
              </button>
            </div>
          </div>

          {/* Bottom White Pill Progress Bar with 4 Green Checkmarks + Purple Circle */}
          <div className="mx-auto px-3 py-1.5 rounded-full bg-white/95 border-2 border-purple-200 shadow-lg flex items-center gap-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                  idx < stagesDone
                    ? 'bg-lime-400 border-green-600 text-green-950'
                    : 'bg-slate-200 border-slate-300 text-slate-400'
                }`}
              >
                <Check className="w-4 h-4 stroke-[3.5]" />
              </div>
            ))}
            <div className="w-7 h-7 rounded-full bg-gradient-to-b from-fuchsia-400 to-purple-600 border-2 border-purple-200" />
          </div>
        </div>
      );
    }

    if (bathroomMode === 'doctor') {
      return (
        /* Screenshot 3: Doctor Care Actions matching the Cabinet Shelves */
        <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onDoctorThermometer}
            className="glossy-btn px-3.5 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white text-amber-950 font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Thermometer className="w-4 h-4" /> Check Temp
          </button>
          <button
            type="button"
            onClick={onDoctorIcePack}
            className="glossy-btn px-3.5 py-2 rounded-2xl bg-gradient-to-b from-sky-300 to-blue-500 border-2 border-white text-white font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Snowflake className="w-4 h-4" /> Ice Bandage
          </button>
          <button
            type="button"
            onClick={onDoctorMedicine}
            className="glossy-btn px-3.5 py-2 rounded-2xl bg-gradient-to-b from-fuchsia-400 to-purple-600 border-2 border-white text-white font-display text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Pill className="w-4 h-4" /> {isSick || health < 100 ? 'Heal Flask!' : 'Vitamins'}
          </button>
        </div>
      );
    }

    return (
      <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onSetBathroomMode('dental')}
          className="glossy-btn px-4 py-2 rounded-full bg-gradient-to-b from-cyan-400 to-blue-600 border-2 border-white text-white font-display text-sm font-bold flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4.5 h-4.5" />
          <span>Brush Teeth</span>
        </button>
        <button
          type="button"
          onClick={() => onSetBathroomMode('doctor')}
          className={`glossy-btn px-4 py-2 rounded-full border-2 border-white font-display text-sm font-bold flex items-center gap-2 cursor-pointer ${
            isSick
              ? 'bg-gradient-to-b from-rose-500 to-red-600 text-white'
              : 'bg-gradient-to-b from-emerald-400 to-green-600 text-white'
          }`}
        >
          <Cross className="w-4.5 h-4.5" />
          <span>{isSick ? 'Doctor Care!' : 'Doctor Kit'}</span>
        </button>
      </div>
    );
  }

  if (room === 'bedroom') {
    return (
      <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5 flex justify-center">
        <button
          type="button"
          onClick={onToggleLights}
          className={`glossy-btn px-5 py-2.5 rounded-full border-2 border-white flex items-center gap-2 font-display text-sm font-bold cursor-pointer ${
            isLightsOff
              ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950'
              : 'bg-gradient-to-b from-indigo-500 to-purple-700 text-white'
          }`}
        >
          {isLightsOff ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          <span>{isLightsOff ? 'Lights On · Wake Up' : 'Lamp Off · Sleep'}</span>
        </button>
      </div>
    );
  }

  // Yard & Mini-Games Hub
  return (
    <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5">
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenMiniGame('sky_plane_race')}
          className="glossy-btn p-2.5 rounded-2xl border-2 border-white bg-gradient-to-b from-orange-400 to-red-600 text-white flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold truncate">Sky Plane Race</div>
            <div className="text-[11px] text-orange-100 tabular-nums">Best: {skyPlaneBest}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenMiniGame('germ_blaster')}
          className="glossy-btn p-2.5 rounded-2xl border-2 border-white bg-gradient-to-b from-fuchsia-500 to-purple-700 text-white flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Flashlight className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold truncate">Germ Blaster</div>
            <div className="text-[11px] text-fuchsia-100 tabular-nums">Best: {germBlasterBest}</div>
          </div>
        </button>
      </div>
    </div>
  );
};
