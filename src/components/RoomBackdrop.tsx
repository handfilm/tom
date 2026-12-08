import React from 'react';
import { RoomId } from '../types/game';

interface RoomBackdropProps {
  room: RoomId;
  isLightsOff: boolean;
  onToyPlaneTap?: () => void;
  onLampToggle?: () => void;
}

export const RoomBackdrop: React.FC<RoomBackdropProps> = ({
  room,
  isLightsOff,
  onToyPlaneTap,
  onLampToggle,
}) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* === PLAYROOM & MUSIC === */}
      {room === 'playroom' && (
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="playWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="65%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id="playFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="800" height="630" fill="url(#playWall)" />
          {/* Sunny window */}
          <g transform="translate(80, 110)">
            <rect width="170" height="210" rx="18" fill="#7DD3FC" stroke="#FFFFFF" strokeWidth="10" />
            <circle cx="125" cy="55" r="24" fill="#FDE047" />
            <path d="M22 145 Q45 125 75 142 Q98 130 120 148 L22 148 Z" fill="#FFFFFF" opacity="0.9" />
            <line x1="85" y1="0" x2="85" y2="210" stroke="#FFFFFF" strokeWidth="8" />
            <line x1="0" y1="105" x2="170" y2="105" stroke="#FFFFFF" strokeWidth="8" />
          </g>
          {/* Colorful bunting flags */}
          <path d="M0 95 Q400 155 800 95" fill="none" stroke="#94A3B8" strokeWidth="3" />
          <polygon points="110,104 145,108 125,148" fill="#F43F5E" />
          <polygon points="220,115 255,118 235,158" fill="#F59E0B" />
          <polygon points="340,122 375,123 357,164" fill="#10B981" />
          <polygon points="460,122 495,120 478,162" fill="#8B5CF6" />
          <polygon points="580,114 615,110 598,152" fill="#0EA5E9" />
          <polygon points="690,104 725,100 710,142" fill="#EC4899" />

          {/* Shelf on right */}
          <g transform="translate(555, 195)">
            <rect x="0" y="70" width="165" height="16" rx="8" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
            <rect x="18" y="25" width="38" height="45" rx="6" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
            <circle cx="95" cy="48" r="22" fill="#10B981" stroke="#047857" strokeWidth="2.5" />
            <polygon points="135,20 156,70 114,70" fill="#6366F1" stroke="#3730A3" strokeWidth="2.5" />
          </g>

          {/* Baseboard & warm wood floor */}
          <rect y="612" width="800" height="20" fill="#FFFFFF" />
          <rect y="630" width="800" height="270" fill="url(#playFloor)" />
          <ellipse cx="400" cy="705" rx="280" ry="62" fill="#F43F5E" opacity="0.22" />
          <ellipse cx="400" cy="705" rx="225" ry="46" fill="#FDE047" opacity="0.35" />
        </svg>
      )}

      {/* Interactive Toy Airplane in Playroom */}
      {room === 'playroom' && onToyPlaneTap && (
        <button
          type="button"
          onClick={onToyPlaneTap}
          aria-label="Tap toy airplane"
          className="pointer-events-auto absolute top-20 right-4 sm:right-12 z-20 animate-plane-swoop cursor-pointer group focus:outline-none"
        >
          <div className="p-1.5 rounded-2xl bg-white/55 backdrop-blur-sm border-2 border-white shadow-md group-hover:scale-110 transition-transform">
            <svg viewBox="0 0 110 72" className="w-20 sm:w-24 h-auto">
              <path d="M24 38 L80 28 C94 26, 100 34, 96 44 C92 52, 72 54, 28 48 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
              <path d="M46 28 L58 10 L72 10 L62 28 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
              <path d="M22 36 L14 20 L28 20 L34 36 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
              <ellipse cx="64" cy="36" rx="11" ry="7" fill="#BAE6FD" stroke="#1E40AF" strokeWidth="2" />
              <ellipse cx="98" cy="38" rx="4" ry="16" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
              <circle cx="98" cy="38" r="4" fill="#DC2626" />
            </svg>
          </div>
        </button>
      )}

      {/* === KITCHEN === */}
      {room === 'kitchen' && (
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="kitWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
            <linearGradient id="tableWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
          </defs>
          <rect width="800" height="640" fill="url(#kitWall)" />
          {/* Pastel tile backsplash */}
          <g opacity="0.55" stroke="#F59E0B" strokeWidth="2">
            <rect x="0" y="340" width="800" height="290" fill="#FFFBEB" />
            <line x1="0" y1="410" x2="800" y2="410" />
            <line x1="0" y1="480" x2="800" y2="480" />
            <line x1="0" y1="550" x2="800" y2="550" />
          </g>
          {/* Cute Kitchen Cabinets */}
          <rect x="65" y="130" width="165" height="175" rx="16" fill="#34D399" stroke="#059669" strokeWidth="5" />
          <circle cx="206" cy="218" r="7" fill="#FEF08A" />
          <rect x="570" y="130" width="165" height="175" rx="16" fill="#34D399" stroke="#059669" strokeWidth="5" />
          <circle cx="594" cy="218" r="7" fill="#FEF08A" />
          {/* Clock */}
          <circle cx="400" cy="175" r="46" fill="#FFFFFF" stroke="#F97316" strokeWidth="6" />
          <line x1="400" y1="175" x2="400" y2="146" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="400" y1="175" x2="424" y2="184" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />

          {/* Floor & Dining Table */}
          <rect y="630" width="800" height="270" fill="#FDBA74" />
          <rect x="40" y="690" width="720" height="210" rx="28" fill="url(#tableWood)" stroke="#9A3412" strokeWidth="5" />
          {/* Checkered runner */}
          <rect x="110" y="690" width="580" height="32" rx="10" fill="#FFFFFF" opacity="0.88" />
        </svg>
      )}

      {/* === BATHROOM & DOCTOR CARE === */}
      {room === 'bathroom' && (
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="bathWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CFFAFE" />
              <stop offset="100%" stopColor="#A5F3FC" />
            </linearGradient>
          </defs>
          <rect width="800" height="640" fill="url(#bathWall)" />
          {/* Mirror */}
          <ellipse cx="400" cy="220" rx="155" ry="120" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="14" />
          <path d="M315 165 L355 125 M305 215 L385 135" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" opacity="0.65" />

          {/* Medicine Cabinet on right */}
          <g transform="translate(585, 145)">
            <rect width="128" height="150" rx="16" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="5" />
            <rect x="54" y="45" width="20" height="60" rx="4" fill="#EF4444" />
            <rect x="34" y="65" width="60" height="20" rx="4" fill="#EF4444" />
          </g>

          {/* Soap Bubbles floating */}
          <circle cx="135" cy="180" r="24" fill="#FFFFFF" opacity="0.5" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="170" cy="230" r="14" fill="#FFFFFF" opacity="0.45" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="670" cy="360" r="20" fill="#FFFFFF" opacity="0.45" stroke="#FFFFFF" strokeWidth="2" />

          {/* Tiled Floor */}
          <rect y="630" width="800" height="270" fill="#38BDF8" />
          <ellipse cx="400" cy="700" rx="260" ry="52" fill="#ECFEFF" stroke="#BAE6FD" strokeWidth="5" />
        </svg>
      )}

      {/* === BEDROOM === */}
      {room === 'bedroom' && (
        <>
          <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            <defs>
              <linearGradient id="bedWallDay" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DDD6FE" />
                <stop offset="100%" stopColor="#EDE9FE" />
              </linearGradient>
              <linearGradient id="bedWallNight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </linearGradient>
            </defs>

            <rect width="800" height="640" fill={isLightsOff ? 'url(#bedWallNight)' : 'url(#bedWallDay)'} />

            {/* Bedroom Window */}
            <g transform="translate(85, 120)">
              <rect
                width="175"
                height="215"
                rx="20"
                fill={isLightsOff ? '#020617' : '#BAE6FD'}
                stroke={isLightsOff ? '#4338CA' : '#FFFFFF'}
                strokeWidth="10"
              />
              {isLightsOff ? (
                <g>
                  <circle cx="118" cy="65" r="26" fill="#FDE047" />
                  <circle cx="128" cy="58" r="22" fill="#020617" />
                  <circle cx="46" cy="50" r="3.5" fill="#FEF08A" />
                  <circle cx="70" cy="120" r="2.5" fill="#FEF08A" />
                  <circle cx="135" cy="145" r="3" fill="#FEF08A" />
                </g>
              ) : (
                <circle cx="122" cy="60" r="24" fill="#FDE047" />
              )}
              <line x1="88" y1="0" x2="88" y2="215" stroke={isLightsOff ? '#4338CA' : '#FFFFFF'} strokeWidth="8" />
              <line x1="0" y1="108" x2="175" y2="108" stroke={isLightsOff ? '#4338CA' : '#FFFFFF'} strokeWidth="8" />
            </g>

            {/* Cozy Floor & Bed Cushion */}
            <rect y="630" width="800" height="270" fill={isLightsOff ? '#1E1B4B' : '#C4B5FD'} />
            <ellipse cx="400" cy="705" rx="285" ry="68" fill={isLightsOff ? '#312E81' : '#A78BFA'} stroke={isLightsOff ? '#4338CA' : '#7C3AED'} strokeWidth="6" />
          </svg>

          {/* Interactive Bedside Lamp Switch */}
          {onLampToggle && (
            <button
              type="button"
              onClick={onLampToggle}
              aria-label={isLightsOff ? 'Turn lamp on' : 'Turn lamp off for sleep'}
              className="pointer-events-auto absolute top-20 right-4 sm:right-12 z-20 flex flex-col items-center cursor-pointer group focus:outline-none"
            >
              <div
                className={`p-2 rounded-2xl border-2 transition-all shadow-lg group-hover:scale-105 ${
                  isLightsOff
                    ? 'bg-indigo-950/90 border-indigo-400 text-amber-300'
                    : 'bg-white/90 border-amber-300 text-amber-600'
                }`}
              >
                <svg viewBox="0 0 80 96" className="w-14 sm:w-16 h-auto">
                  {/* Lamp shade */}
                  <polygon
                    points="20,10 60,10 72,48 8,48"
                    fill={isLightsOff ? '#475569' : '#FDE047'}
                    stroke={isLightsOff ? '#94A3B8' : '#D97706'}
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  {/* Stand */}
                  <rect x="36" y="48" width="8" height="32" fill="#94A3B8" />
                  <ellipse cx="40" cy="84" rx="20" ry="6" fill="#64748B" />
                  {/* Pull cord */}
                  <line x1="56" y1="48" x2="56" y2="70" stroke="#F59E0B" strokeWidth="2.5" />
                  <circle cx="56" cy="73" r="4.5" fill="#F59E0B" />
                </svg>
                <div className="font-display text-[11px] font-bold text-center mt-0.5">
                  {isLightsOff ? 'Lights On' : 'Lights Off'}
                </div>
              </div>
            </button>
          )}
        </>
      )}

      {/* === ARCADE === */}
      {room === 'arcade' && (
        <svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="arcWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#581C87" />
            </linearGradient>
          </defs>
          <rect width="800" height="640" fill="url(#arcWall)" />
          {/* Playful geometric stars & triangles */}
          <circle cx="120" cy="160" r="14" fill="#F472B6" opacity="0.6" />
          <circle cx="670" cy="180" r="18" fill="#38BDF8" opacity="0.6" />
          <polygon points="180,280 205,320 155,320" fill="#FACC15" opacity="0.5" />
          <polygon points="620,270 645,310 595,310" fill="#4ADE80" opacity="0.5" />
          {/* Glowing stage floor */}
          <rect y="630" width="800" height="270" fill="#1E1B4B" />
          <ellipse cx="400" cy="700" rx="280" ry="56" fill="#EC4899" opacity="0.28" />
        </svg>
      )}
    </div>
  );
};
