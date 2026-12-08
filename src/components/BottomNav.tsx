import React from 'react';
import { BathroomMode, PetStats, RoomId } from '../types/game';

interface BottomNavProps {
  activeRoom: RoomId;
  bathroomMode: BathroomMode;
  stats: PetStats;
  isSick: boolean;
  onSelectRoom: (room: RoomId) => void;
}

const PinataIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" className="w-9 h-9 drop-shadow">
    {/* Striped Pinata Donkey matching Screenshot 1, 2, 5, 6 */}
    <path d="M16 10 L21 17 L13 21 Z" fill="#A3E635" stroke="#1E293B" strokeWidth="1.8" />
    <path d="M19 8 L25 14 L20 18 Z" fill="#84CC16" stroke="#1E293B" strokeWidth="1.8" />
    <rect x="14" y="18" width="20" height="12" rx="4" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.8" />
    <rect x="14" y="23" width="20" height="5" fill="#FACC15" />
    <rect x="14" y="27" width="20" height="4" fill="#F43F5E" />
    <rect x="16" y="30" width="4.5" height="9" rx="1.5" fill="#EC4899" stroke="#1E293B" strokeWidth="1.5" />
    <rect x="27" y="30" width="4.5" height="9" rx="1.5" fill="#A855F7" stroke="#1E293B" strokeWidth="1.5" />
    <circle cx="17.5" cy="15.5" r="1.5" fill="#0F172A" />
  </svg>
);

const GamepadIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" className="w-8.5 h-8.5">
    <path
      d="M14 18h20c4.5 0 7.5 4.5 6.5 10.5-.7 4.2-4 5.5-6.5 3.5l-4-3.5H18l-4 3.5c-2.5 2-5.8.7-6.5-3.5C6.5 22.5 9.5 18 14 18z"
      fill="#065F46"
    />
    <path d="M14 21v6M11 24h6" stroke="#BEF264" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="32" cy="22.5" r="1.7" fill="#BEF264" />
    <circle cx="35" cy="25.5" r="1.7" fill="#BEF264" />
  </svg>
);

const ForkSpoonIcon: React.FC<{ darkFill: string }> = ({ darkFill }) => (
  <svg viewBox="0 0 48 48" className="w-8.5 h-8.5">
    {/* Fork Left */}
    <path
      d="M15 11v9c0 2.8 1.8 4.6 3.5 5v12c0 1.4 2.4 1.4 2.4 0V25c1.7-.4 3.5-2.2 3.5-5v-9h-2.1v6.5h-1.4V11h-2.1v6.5h-1.4V11H15z"
      fill={darkFill}
    />
    {/* Spoon Right */}
    <ellipse cx="31.5" cy="17.5" rx="4.5" ry="6.5" fill={darkFill} />
    <rect x="29.8" y="23" width="3.4" height="14" rx="1.7" fill={darkFill} />
  </svg>
);

const ToiletIcon: React.FC<{ darkFill: string }> = ({ darkFill }) => (
  <svg viewBox="0 0 48 48" className="w-8.5 h-8.5">
    <rect x="16" y="10" width="16" height="9" rx="2" fill={darkFill} />
    <rect x="22" y="19" width="4" height="4" fill={darkFill} />
    <path d="M14 23h20c0 6-4 10-10 10s-10-4-10-10z" fill={darkFill} />
    <path d="M18 32h12l2 6H16l2-6z" fill={darkFill} />
  </svg>
);

const MoonStarsIcon: React.FC<{ darkFill: string }> = ({ darkFill }) => (
  <svg viewBox="0 0 48 48" className="w-8.5 h-8.5">
    <path
      d="M31.5 13.5c-4.5 1-8 5-8 9.8 0 5.5 4.5 10 10 10 1.8 0 3.5-.5 4.9-1.3-1.8 3.6-5.5 6-9.9 6-6.2 0-11.2-5-11.2-11.2 0-5.8 4.4-10.6 10-11.1 1.5-.1 2.9.2 4.2-.2z"
      fill={darkFill}
    />
    <polygon points="15,15 16.5,18.2 20,18.7 17.5,21.1 18.1,24.6 15,22.9 11.9,24.6 12.5,21.1 10,18.7 13.5,18.2" fill={darkFill} />
    <polygon points="20,27 21,29 23.2,29.3 21.6,30.8 22,33 20,31.9 18,33 18.4,30.8 16.8,29.3 19,29" fill={darkFill} />
  </svg>
);

const HouseTreeIcon: React.FC<{ darkFill: string }> = ({ darkFill }) => (
  <svg viewBox="0 0 48 48" className="w-9 h-9">
    {/* Cozy House */}
    <polygon points="9,24 20,13 31,24" fill={darkFill} />
    <rect x="12" y="23" width="16" height="13" rx="1.5" fill={darkFill} />
    {/* Cypress Tree Right */}
    <ellipse cx="35" cy="23" rx="4.2" ry="10.5" fill={darkFill} />
    <rect x="33.8" y="32" width="2.4" height="4.5" fill={darkFill} />
  </svg>
);

export const BottomNav: React.FC<BottomNavProps> = ({
  activeRoom,
  bathroomMode,
  stats,
  isSick,
  onSelectRoom,
}) => {
  const radius = 25;
  const circumference = 2 * Math.PI * radius;

  const isDoctorOrDental =
    activeRoom === 'bathroom' && (bathroomMode === 'doctor' || bathroomMode === 'dental');

  const rooms: Array<{
    id: RoomId;
    label: string;
    statKey: keyof PetStats;
  }> = [
    { id: 'playroom', label: 'Play', statKey: 'fun' },
    { id: 'kitchen', label: 'Eat', statKey: 'hunger' },
    { id: 'bathroom', label: 'Care', statKey: 'hygiene' },
    { id: 'bedroom', label: 'Sleep', statKey: 'energy' },
    { id: 'yard', label: 'Yard', statKey: 'yard' },
  ];

  return (
    <nav
      aria-label="Rooms Dock"
      className="relative z-30 w-full px-2 sm:px-4 pb-3 pt-1 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto w-full max-w-md grid grid-cols-5 gap-1.5 sm:gap-2.5 items-end">
        {rooms.map((room) => {
          const isActive = activeRoom === room.id;
          const val = Math.max(0, Math.min(100, stats[room.statKey]));
          const dashOffset = circumference * (1 - val / 100);
          const isLow = val < 35;
          const isBathroomSick = room.id === 'bathroom' && isSick;

          // Match exact screenshot circle fills (lime green, orange-red when low, split red/green when sick)
          const innerStyle: React.CSSProperties = isBathroomSick
            ? {
                background: 'linear-gradient(180deg, #EF4444 0%, #EF4444 48%, #84CC16 52%, #65A30D 100%)',
              }
            : isLow
              ? {
                  background: 'linear-gradient(180deg, #FB7185 0%, #EF4444 55%, #DC2626 100%)',
                }
              : room.id === 'bedroom'
                ? {
                    background: 'linear-gradient(180deg, #F8FAFC 0%, #D9F99D 55%, #84CC16 100%)',
                  }
                : {
                    background: 'linear-gradient(180deg, #BEF264 0%, #84CC16 58%, #4D7C0F 100%)',
                  };

          const iconDark = isLow && !isBathroomSick ? '#7F1D1D' : '#065F46';

          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={room.label}
              className={`flex flex-col items-center justify-center transition-transform duration-150 cursor-pointer focus:outline-none ${
                isActive ? '-translate-y-1.5 scale-108' : 'hover:-translate-y-0.5'
              }`}
            >
              <div
                className={`relative w-15 h-15 flex items-center justify-center rounded-full shadow-xl ${
                  isActive ? 'ring-3 ring-white/95 bg-white/30' : 'bg-slate-900/45'
                }`}
              >
                {/* Status Arc Ring */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 58 58">
                  <circle
                    cx="29"
                    cy="29"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="29"
                    cy="29"
                    r={radius}
                    fill="none"
                    stroke={isLow || isBathroomSick ? '#EF4444' : '#84CC16'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                {/* Glossy Bubbly Circle */}
                <div
                  style={innerStyle}
                  className="glossy-pill relative z-10 w-12 h-12 rounded-full border-2 border-white flex items-center justify-center overflow-hidden"
                >
                  {/* Top glossy crescent highlight */}
                  <div className="absolute top-0.5 inset-x-2 h-3 rounded-full bg-white/45 pointer-events-none" />
                  {room.id === 'playroom' ? (
                    isDoctorOrDental ? <GamepadIcon /> : <PinataIcon />
                  ) : room.id === 'kitchen' ? (
                    <ForkSpoonIcon darkFill={iconDark} />
                  ) : room.id === 'bathroom' ? (
                    <ToiletIcon darkFill="#064E3B" />
                  ) : room.id === 'bedroom' ? (
                    <MoonStarsIcon darkFill="#065F46" />
                  ) : (
                    <HouseTreeIcon darkFill="#065F46" />
                  )}
                </div>

                {/* Green Medical Plus Badge when Sick (Screenshot 3) */}
                {isBathroomSick && (
                  <span className="absolute -top-1 -right-0.5 z-20 w-5.5 h-5.5 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-md">
                    <span className="text-green-600 font-display font-bold text-sm leading-none">+</span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
