import React, { useRef } from 'react';
import {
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
} from '../types/game';

export const KITCHEN_FOODS: FoodItem[] = [
  {
    id: 'macaron',
    name: 'Blue Macaron',
    emoji: '🧁',
    hungerBoost: 16,
    happinessBoost: 12,
    xpReward: 15,
    coinReward: 12,
  },
  {
    id: 'kiwi',
    name: 'Kiwi Half',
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
  {
    id: 'chili',
    name: 'Red Chili',
    emoji: '🌶️',
    hungerBoost: 10,
    happinessBoost: 20,
    xpReward: 28,
    coinReward: 22,
    isSpicy: true,
  },
];

interface RoomPropsBarProps {
  room: RoomId;
  bathroomMode: BathroomMode;
  dentalTool: DentalTool;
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
  isLightsOff,
  isSick,
  health,
  skyPlaneBest,
  germBlasterBest,
  onDrumHit,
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
  const foodTrayRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    food: FoodItem;
    startX: number;
    startY: number;
    started: boolean;
  } | null>(null);

  const scrollTray = (dir: -1 | 1) => {
    foodTrayRef.current?.scrollBy({ left: dir * 135, behavior: 'smooth' });
  };

  if (room === 'playroom') {
    return (
      <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5 flex justify-center">
        <div className="flex items-center gap-2 bg-slate-950/65 border-2 border-white/25 rounded-full px-3 py-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => onDrumHit('snare')}
            className="glossy-btn px-3 py-1.5 rounded-full bg-gradient-to-b from-sky-400 to-blue-600 text-white font-display text-xs font-bold cursor-pointer"
          >
            Snare
          </button>
          <button
            type="button"
            onClick={() => onDrumHit('bass')}
            className="glossy-btn px-3.5 py-1.5 rounded-full bg-gradient-to-b from-rose-400 to-red-600 text-white font-display text-xs font-bold cursor-pointer"
          >
            Bass
          </button>
          <button
            type="button"
            onClick={() => onDrumHit('tom')}
            className="glossy-btn px-3 py-1.5 rounded-full bg-gradient-to-b from-purple-400 to-indigo-600 text-white font-display text-xs font-bold cursor-pointer"
          >
            Tom
          </button>
          <button
            type="button"
            onClick={() => onDrumHit('cymbal')}
            className="glossy-btn px-3 py-1.5 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-display text-xs font-bold cursor-pointer"
          >
            Cymbal
          </button>
        </div>
      </div>
    );
  }

  if (room === 'kitchen') {
    return (
      <div className="relative z-20 w-full max-w-md mx-auto px-2 pb-1.5">
        <div className="flex items-center gap-1.5 bg-slate-950/65 border-2 border-white/25 rounded-3xl px-2 py-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => scrollTray(-1)}
            aria-label="Scroll food left"
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div
            ref={foodTrayRef}
            className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 px-1 snap-x"
          >
            {KITCHEN_FOODS.map((food) => (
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
                    onFeedFood(food);
                  }
                  dragRef.current = null;
                }}
                className={`glossy-btn snap-center shrink-0 min-w-[84px] px-2.5 py-1.5 rounded-2xl border-2 border-white flex flex-col items-center cursor-grab active:cursor-grabbing touch-none ${
                  food.isSpicy
                    ? 'bg-gradient-to-b from-rose-400 to-red-600 text-white'
                    : 'bg-gradient-to-b from-white to-amber-50 text-slate-900'
                }`}
              >
                <span className="text-2xl leading-none">{food.emoji}</span>
                <span className="mt-0.5 font-display text-[11px] font-bold whitespace-nowrap">
                  {food.name}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollTray(1)}
            aria-label="Scroll food right"
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (room === 'bathroom') {
    return (
      <div className="relative z-20 w-full max-w-md mx-auto px-3 pb-1.5 flex flex-col items-center gap-2">
        {/* Dental Sub-toolbar */}
        {bathroomMode === 'dental' && (
          <div className="flex items-center gap-1.5 bg-slate-950/75 border-2 border-cyan-300/60 rounded-full px-3 py-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => onSelectDentalTool('toothbrush')}
              className={`glossy-btn px-3 py-1.5 rounded-full font-display text-xs font-bold flex items-center gap-1 cursor-pointer ${
                dentalTool === 'toothbrush'
                  ? 'bg-gradient-to-b from-cyan-400 to-blue-600 text-white'
                  : 'bg-white/20 text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Brush
            </button>
            <button
              type="button"
              onClick={() => onSelectDentalTool('star')}
              className={`glossy-btn p-2 rounded-full cursor-pointer ${
                dentalTool === 'star' ? 'bg-amber-400 text-amber-950' : 'bg-white/20 text-amber-300'
              }`}
              aria-label="Star Tooth Sticker"
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDentalTool('heart')}
              className={`glossy-btn p-2 rounded-full cursor-pointer ${
                dentalTool === 'heart' ? 'bg-rose-500 text-white' : 'bg-white/20 text-rose-300'
              }`}
              aria-label="Heart Tooth Sticker"
            >
              <Heart className="w-4 h-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDentalTool('gem')}
              className={`glossy-btn p-2 rounded-full cursor-pointer ${
                dentalTool === 'gem' ? 'bg-sky-400 text-slate-950' : 'bg-white/20 text-sky-300'
              }`}
              aria-label="Gem Tooth Sticker"
            >
              <Gem className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSetBathroomMode('idle')}
              className="px-2.5 py-1 rounded-full bg-white/20 text-white text-xs font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {/* Doctor Sub-toolbar */}
        {bathroomMode === 'doctor' && (
          <div className="w-full max-w-sm bg-slate-950/80 border-2 border-emerald-300/60 rounded-2xl p-2.5 shadow-xl text-white flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-rose-300">Health Meter</span>
              <span className="tabular-nums">{health}%</span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-white/20">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-red-400 transition-all duration-300"
                style={{ width: `${health}%` }}
              />
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onDoctorThermometer}
                className="glossy-btn px-3 py-1.5 rounded-xl bg-white text-slate-900 font-display text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Thermometer className="w-4 h-4 text-rose-500" /> Temp
              </button>
              <button
                type="button"
                onClick={onDoctorIcePack}
                className="glossy-btn px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 font-display text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Snowflake className="w-4 h-4" /> Ice Pack
              </button>
              <button
                type="button"
                onClick={onDoctorMedicine}
                className="glossy-btn px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-display text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Pill className="w-4 h-4" /> {isSick ? 'Cure!' : 'Syrup'}
              </button>
              <button
                type="button"
                onClick={() => onSetBathroomMode('idle')}
                className="px-2 py-1 rounded-xl bg-white/20 text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Main Bathroom Mode Selector */}
        {bathroomMode === 'idle' && (
          <div className="flex items-center gap-2.5">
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
        )}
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
          className="glossy-btn p-2.5 rounded-2xl border-2 border-white bg-gradient-to-b from-sky-400 to-blue-600 text-white flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Plane className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold truncate">Sky Plane Race</div>
            <div className="text-[11px] text-sky-100 tabular-nums">Best: {skyPlaneBest}</div>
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
