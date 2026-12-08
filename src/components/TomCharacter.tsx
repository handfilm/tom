import React, { useEffect, useRef, useState } from 'react';
import { FloatingParticle, OutfitId, TomMood, TomZone } from '../types/game';

interface TomCharacterProps {
  mood: TomMood;
  mouthOpen: number;
  inputLevel: number;
  outfit: OutfitId;
  teethSparkle: number;
  isSick: boolean;
  isBrushingMode: boolean;
  isFoodHovering: boolean;
  headSpinStars: boolean;
  sidekickHopping: boolean;
  speechBubble: string | null;
  particles: FloatingParticle[];
  onZoneTap: (zone: TomZone) => void;
  onBrushStroke?: (clientX: number, clientY: number) => void;
}

export const TomCharacter: React.FC<TomCharacterProps> = ({
  mood,
  mouthOpen,
  inputLevel,
  outfit,
  teethSparkle,
  isSick,
  isBrushingMode,
  isFoodHovering,
  headSpinStars,
  sidekickHopping,
  speechBubble,
  particles,
  onZoneTap,
  onBrushStroke,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [blinking, setBlinking] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const isBrushingPointerDown = useRef(false);

  // Natural blinking loop
  useEffect(() => {
    let timeoutId: number;
    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 2600;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 145);
      }, delay);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Smooth pointer-tracking eyes
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.45;
      const cy = rect.top + rect.height * 0.36;
      const dx = (e.clientX - cx) / (rect.width * 0.5);
      const dy = (e.clientY - cy) / (rect.height * 0.5);
      setEyeOffset({
        x: Math.max(-1, Math.min(1, dx)) * 4.5,
        y: Math.max(-1, Math.min(1, dy)) * 3.2,
      });
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const isClosedEyes =
    blinking || mood === 'purring' || mood === 'sleeping';

  const earTilt =
    mood === 'listening'
      ? -7 - Math.min(10, inputLevel * 12)
      : mood === 'surprised' || mood === 'spicy_fire'
        ? -10
        : mood === 'purring'
          ? 7
          : 0;

  const bodyClass =
    mood === 'spicy_fire'
      ? 'animate-tom-fire-jump'
      : mood === 'giggling'
        ? 'animate-tom-giggle'
        : mood === 'sleeping'
          ? ''
          : 'animate-tom-breathe';

  const mouthHeight = isFoodHovering
    ? 22
    : mood === 'talking'
      ? 6 + mouthOpen * 23
      : mood === 'spicy_fire'
        ? 24
        : mood === 'giggling'
          ? 18
          : mood === 'eating'
            ? 16
            : mood === 'brushing'
              ? 17
              : mood === 'surprised'
                ? 15
                : 0;

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isBrushingMode && isBrushingPointerDown.current && onBrushStroke) {
      onBrushStroke(e.clientX, e.clientY);
    }
  };

  return (
    <div className="relative w-full h-full flex items-end justify-center select-none pointer-events-none">
      {/* Speech / Reaction Bubble */}
      {speechBubble && (
        <div
          role="status"
          aria-live="polite"
          className="absolute top-2 left-1/2 -translate-x-1/2 z-30 max-w-[260px] sm:max-w-xs px-4 py-2 bg-white/95 backdrop-blur-md border-2 border-white shadow-[0_6px_20px_rgba(15,23,42,0.16)] rounded-2xl text-center pointer-events-none transition-all duration-200"
        >
          <p className="font-display text-sm font-semibold text-slate-800 leading-snug">
            {speechBubble}
          </p>
        </div>
      )}

      {/* Floating Particles (Hearts, Stars, Coins, Fire, Zzz) */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.id}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={`absolute text-2xl sm:text-3xl font-display font-bold animate-tom-float drop-shadow-sm ${p.colorClass ?? 'text-amber-400'}`}
          >
            {p.symbol}
          </span>
        ))}
      </div>

      {/* Main 2.5D Kitten + Tiny Green Side-Kick SVG */}
      <svg
        ref={svgRef}
        viewBox="0 0 430 410"
        onPointerDown={() => {
          if (isBrushingMode) isBrushingPointerDown.current = true;
        }}
        onPointerUp={() => {
          isBrushingPointerDown.current = false;
        }}
        onPointerLeave={() => {
          isBrushingPointerDown.current = false;
        }}
        onPointerMove={handleSvgPointerMove}
        className={`relative z-20 w-[330px] sm:w-[375px] md:w-[400px] max-h-[58vh] h-auto pointer-events-auto drop-shadow-[0_14px_18px_rgba(15,23,42,0.22)] ${isBrushingMode ? 'cursor-crosshair touch-none' : ''}`}
        aria-label="Interactive 2.5D grey kitten and green sidekick"
      >
        <defs>
          {/* 2.5D Radial & Linear Gradients for Plush Depth */}
          <radialGradient id="headFur3D" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="48%" stopColor="#8899AC" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>
          <radialGradient id="bodyFur3D" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#B8C5D6" />
            <stop offset="55%" stopColor="#75879C" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>
          <radialGradient id="belly3D" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F5F3EE" />
            <stop offset="100%" stopColor="#D6D3CD" />
          </radialGradient>
          <radialGradient id="eyeGreen3D" cx="42%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#BEF264" />
            <stop offset="48%" stopColor="#65A30D" />
            <stop offset="100%" stopColor="#365314" />
          </radialGradient>
          <radialGradient id="nose3D" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="60%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </radialGradient>
          <radialGradient id="sidekick3D" cx="38%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="55%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </radialGradient>
          <linearGradient id="capeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id="strawGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="crownGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <linearGradient id="fireOuter" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>

        {/* Ground contact shadows */}
        <ellipse cx="185" cy="382" rx="92" ry="15" fill="#0F172A" opacity="0.22" />
        <ellipse cx="348" cy="382" rx="42" ry="10" fill="#0F172A" opacity="0.2" />

        {/* === TINY GREEN BOUNCY SIDE-KICK PET (Hamster / Blob) === */}
        <g
          onClick={() => onZoneTap('sidekick')}
          role="button"
          tabIndex={0}
          aria-label="Tap cute green sidekick pet"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onZoneTap('sidekick');
          }}
          className={`cursor-pointer focus:outline-none ${sidekickHopping ? 'animate-sidekick-hop' : 'animate-sidekick-bounce'}`}
        >
          {/* Cute round hamster ears */}
          <circle cx="322" cy="312" r="11" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="322" cy="312" r="5" fill="#BBF7D0" />
          <circle cx="372" cy="312" r="11" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="372" cy="312" r="5" fill="#BBF7D0" />

          {/* Plump bouncy green body */}
          <path
            d="M312 355 C310 315, 330 304, 347 304 C364 304, 384 315, 382 355 C382 375, 368 380, 347 380 C326 380, 312 375, 312 355 Z"
            fill="url(#sidekick3D)"
            stroke="#15803D"
            strokeWidth="2.5"
          />
          {/* Glossy highlight on head */}
          <ellipse cx="336" cy="318" rx="10" ry="5" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 336 318)" />
          {/* Soft cream belly */}
          <ellipse cx="347" cy="360" rx="20" ry="15" fill="#ECFCCB" opacity="0.88" />

          {/* Sidekick Eyes */}
          {mood === 'sleeping' ? (
            <g stroke="#14532D" strokeWidth="2.5" strokeLinecap="round" fill="none">
              <path d="M329 336 Q334 341 339 336" />
              <path d="M355 336 Q360 341 365 336" />
            </g>
          ) : (
            <g>
              <circle cx="334" cy="336" r="6.5" fill="#FFFFFF" stroke="#14532D" strokeWidth="1.8" />
              <circle cx="335" cy="336" r="3.6" fill="#0F172A" />
              <circle cx="333.5" cy="334" r="1.5" fill="#FFFFFF" />

              <circle cx="360" cy="336" r="6.5" fill="#FFFFFF" stroke="#14532D" strokeWidth="1.8" />
              <circle cx="359" cy="336" r="3.6" fill="#0F172A" />
              <circle cx="357.5" cy="334" r="1.5" fill="#FFFFFF" />
            </g>
          )}

          {/* Rosy cheeks & tiny smile */}
          <ellipse cx="324" cy="346" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.65" />
          <ellipse cx="370" cy="346" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.65" />
          <path d="M342 346 Q347 352 352 346" fill="none" stroke="#14532D" strokeWidth="2.2" strokeLinecap="round" />

          {/* Tiny paws */}
          <ellipse cx="327" cy="376" rx="8" ry="5" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
          <ellipse cx="367" cy="376" rx="8" ry="5" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
        </g>

        {/* === MAIN 2.5D GREY KITTEN === */}
        <g className={bodyClass}>
          {/* Superhero Cape (behind body when equipped) */}
          {outfit === 'superhero_cape' && (
            <g>
              <path
                d="M126 218 Q72 280 76 364 Q130 356 178 368 Q232 356 286 364 Q292 280 236 218 Z"
                fill="url(#capeGrad)"
                stroke="#7F1D1D"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Cape highlight fold */}
              <path d="M134 226 Q104 288 106 352" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" opacity="0.4" fill="none" />
            </g>
          )}

          {/* Wagging Striped Tail (clickable zone) */}
          <g
            onClick={() => onZoneTap('tail')}
            role="button"
            tabIndex={0}
            aria-label="Tap kitten tail"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onZoneTap('tail');
            }}
            className="cursor-pointer animate-tom-tail focus:outline-none"
          >
            <path
              d="M226 334 C282 340, 306 284, 290 242 C282 222, 263 226, 268 245 C274 276, 258 312, 224 316 Z"
              fill="url(#bodyFur3D)"
              stroke="#334155"
              strokeWidth="2.5"
            />
            <path d="M275 262 Q284 265 289 273" stroke="#334155" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M266 290 Q276 294 278 303" stroke="#334155" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>

          {/* Torso */}
          <ellipse cx="180" cy="284" rx="68" ry="82" fill="url(#bodyFur3D)" stroke="#334155" strokeWidth="2.5" />

          {/* Plush Cream Belly (clickable zone) */}
          <ellipse
            cx="180"
            cy="290"
            rx="44"
            ry="60"
            fill="url(#belly3D)"
            onClick={() => onZoneTap('belly')}
            role="button"
            tabIndex={0}
            aria-label="Tickle kitten belly"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onZoneTap('belly');
            }}
            className="cursor-pointer hover:brightness-95 transition-all focus:outline-none"
          />

          {/* Superhero Cape Collar Clasp */}
          {outfit === 'superhero_cape' && (
            <g>
              <path d="M126 218 Q180 238 234 218" fill="none" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
              <circle cx="180" cy="228" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
              <polygon points="180,221 182.5,226 188,226.5 184,230 185,235 180,232.5 175,235 176,230 172,226.5 177.5,226" fill="#EF4444" />
            </g>
          )}

          {/* Left Arm */}
          <g
            transform={
              mood === 'surprised' || mood === 'spicy_fire'
                ? 'rotate(-30 122 238)'
                : mood === 'giggling'
                  ? 'rotate(-16 122 238)'
                  : 'rotate(0 122 238)'
            }
            className="transition-transform duration-150"
          >
            <path
              d="M124 228 C94 246, 94 288, 114 302 C129 310, 141 296, 134 274 Z"
              fill="url(#bodyFur3D)"
              stroke="#334155"
              strokeWidth="2.5"
            />
            <ellipse cx="116" cy="298" rx="14" ry="11" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
          </g>

          {/* Right Arm */}
          <g
            transform={
              mood === 'listening'
                ? 'translate(-6, -42) rotate(-34 238 238)'
                : mood === 'surprised' || mood === 'spicy_fire'
                  ? 'rotate(30 238 238)'
                  : mood === 'giggling'
                    ? 'rotate(16 238 238)'
                    : 'rotate(0 238 238)'
            }
            className="transition-transform duration-150"
          >
            <path
              d="M236 228 C266 246, 266 288, 246 302 C231 310, 219 296, 226 274 Z"
              fill="url(#bodyFur3D)"
              stroke="#334155"
              strokeWidth="2.5"
            />
            <ellipse cx="244" cy="298" rx="14" ry="11" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
          </g>

          {/* Feet / Paws (clickable zone) */}
          <g
            onClick={() => onZoneTap('paws')}
            role="button"
            tabIndex={0}
            aria-label="Tap kitten paws"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onZoneTap('paws');
            }}
            className="cursor-pointer focus:outline-none"
          >
            <ellipse cx="144" cy="362" rx="28" ry="15" fill="#F8FAFC" stroke="#334155" strokeWidth="2.5" />
            <ellipse cx="216" cy="362" rx="28" ry="15" fill="#F8FAFC" stroke="#334155" strokeWidth="2.5" />
            <line x1="136" y1="356" x2="136" y2="372" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="152" y1="356" x2="152" y2="372" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="208" y1="356" x2="208" y2="372" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="224" y1="356" x2="224" y2="372" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* === HEAD GROUP === */}
          <g
            transform={
              mood === 'listening'
                ? 'rotate(7 180 155)'
                : mood === 'eating'
                  ? 'translate(0, 8) rotate(3 180 155)'
                  : mood === 'sleeping'
                    ? 'translate(0, 6) rotate(-5 180 155)'
                    : 'rotate(0 180 155)'
            }
            className="transition-transform duration-200"
          >
            {/* Left Ear */}
            <g transform={`rotate(${earTilt} 118 96)`} className="transition-transform duration-150">
              <path
                d="M98 122 L90 42 Q93 28 109 38 L150 82 Z"
                fill="url(#headFur3D)"
                stroke="#334155"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M103 108 L99 54 L135 84 Z" fill="#FDA4AF" opacity="0.9" />
            </g>

            {/* Right Ear */}
            <g transform={`rotate(${-earTilt} 242 96)`} className="transition-transform duration-150">
              <path
                d="M262 122 L270 42 Q267 28 251 38 L210 82 Z"
                fill="url(#headFur3D)"
                stroke="#334155"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M257 108 L261 54 L225 84 Z" fill="#FDA4AF" opacity="0.9" />
            </g>

            {/* Acoustic waves when listening */}
            {mood === 'listening' && (
              <g stroke="#10B981" strokeWidth="3.5" fill="none" strokeLinecap="round">
                <path d="M276 68 Q294 84 276 100" opacity={0.45 + inputLevel * 0.55} />
                <path d="M291 56 Q315 84 291 112" opacity={0.25 + inputLevel * 0.75} />
              </g>
            )}

            {/* 2.5D Plush Head Base (clickable for petting -> spinning stars) */}
            <ellipse
              cx="180"
              cy="144"
              rx="88"
              ry="75"
              fill={mood === 'spicy_fire' ? '#FCA5A5' : isSick ? '#CBD5B1' : 'url(#headFur3D)'}
              stroke="#334155"
              strokeWidth="2.5"
              onClick={() => onZoneTap('head')}
              role="button"
              tabIndex={0}
              aria-label="Tap kitten head"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onZoneTap('head');
              }}
              className="cursor-pointer focus:outline-none transition-colors duration-200"
            />
            {/* Forehead glossy 2.5D highlight */}
            <ellipse cx="152" cy="96" rx="28" ry="12" fill="#FFFFFF" opacity="0.24" transform="rotate(-12 152 96)" pointerEvents="none" />

            {/* Tabby stripes */}
            <path d="M180 74 L180 94" stroke="#334155" strokeWidth="5" strokeLinecap="round" pointerEvents="none" />
            <path d="M163 78 L167 96" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" pointerEvents="none" />
            <path d="M197 78 L193 96" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" pointerEvents="none" />

            {/* Cheeks */}
            {(mood === 'purring' || mood === 'giggling' || mood === 'spicy_fire' || mood === 'eating') && (
              <g opacity="0.6" pointerEvents="none">
                <ellipse cx="116" cy="158" rx="15" ry="8.5" fill={mood === 'spicy_fire' ? '#EF4444' : '#FB7185'} />
                <ellipse cx="244" cy="158" rx="15" ry="8.5" fill={mood === 'spicy_fire' ? '#EF4444' : '#FB7185'} />
              </g>
            )}

            {/* Big Expressive Green Eyes */}
            {isClosedEyes ? (
              <g stroke="#1E293B" strokeWidth="4.2" strokeLinecap="round" fill="none">
                {mood === 'purring' ? (
                  <>
                    <path d="M130 134 Q145 116 160 134" />
                    <path d="M200 134 Q215 116 230 134" />
                  </>
                ) : (
                  <>
                    <path d="M130 132 Q145 141 160 132" />
                    <path d="M200 132 Q215 141 230 132" />
                  </>
                )}
              </g>
            ) : (
              <g pointerEvents="none">
                {/* Left Eye */}
                <ellipse cx="145" cy="130" rx="23" ry="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
                  <circle cx="147" cy="131" r="14.5" fill="url(#eyeGreen3D)" />
                  <circle cx="147" cy="131" r="8" fill="#0F172A" />
                  <circle cx="141" cy="124" r="4.2" fill="#FFFFFF" />
                  <circle cx="153" cy="137" r="2" fill="#FFFFFF" opacity="0.9" />
                </g>

                {/* Right Eye */}
                <ellipse cx="215" cy="130" rx="23" ry="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
                  <circle cx="213" cy="131" r="14.5" fill="url(#eyeGreen3D)" />
                  <circle cx="213" cy="131" r="8" fill="#0F172A" />
                  <circle cx="207" cy="124" r="4.2" fill="#FFFFFF" />
                  <circle cx="219" cy="137" r="2" fill="#FFFFFF" opacity="0.9" />
                </g>
              </g>
            )}

            {/* Sick Thermometer & Sweating Drop */}
            {isSick && (
              <g pointerEvents="none">
                {/* Forehead ice pack / fever indicator */}
                <path d="M242 94 Q252 106 244 114 Q236 106 242 94 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
                {/* Thermometer in mouth */}
                <g transform="translate(186, 178) rotate(-18)">
                  <rect x="0" y="0" width="44" height="8" rx="4" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
                  <rect x="6" y="2.5" width="28" height="3" rx="1.5" fill="#EF4444" />
                  <circle cx="42" cy="4" r="5.5" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
                </g>
              </g>
            )}

            {/* 2.5D Muzzle */}
            <ellipse cx="163" cy="172" rx="25" ry="18" fill="#FFFDF9" pointerEvents="none" />
            <ellipse cx="197" cy="172" rx="25" ry="18" fill="#FFFDF9" pointerEvents="none" />

            {/* Mouth + Sparkling Teeth & Star Stickers */}
            {mouthHeight > 2 ? (
              <g pointerEvents="none">
                <ellipse
                  cx="180"
                  cy={183 + mouthHeight * 0.22}
                  rx={17 + mouthHeight * 0.22}
                  ry={mouthHeight * 0.65}
                  fill="#881337"
                  stroke="#334155"
                  strokeWidth="2.2"
                />
                {/* Cute white teeth row (extra bright when brushed!) */}
                <rect
                  x="166"
                  y={173}
                  width="28"
                  height="7"
                  rx="3"
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                {/* Shiny star stickers on teeth from brushing */}
                {teethSparkle > 0 && (
                  <g fill="#FACC15" stroke="#D97706" strokeWidth="0.8">
                    {teethSparkle >= 1 && <polygon points="171,173 172,175.5 174.5,175.8 172.5,177.4 173,179.8 171,178.4 169,179.8 169.5,177.4 167.5,175.8 170,175.5" />}
                    {teethSparkle >= 2 && <polygon points="180,173 181,175.5 183.5,175.8 181.5,177.4 182,179.8 180,178.4 178,179.8 178.5,177.4 176.5,175.8 179,175.5" />}
                    {teethSparkle >= 3 && <polygon points="189,173 190,175.5 192.5,175.8 190.5,177.4 191,179.8 189,178.4 187,179.8 187.5,177.4 185.5,175.8 188,175.5" />}
                  </g>
                )}
                {/* Tongue */}
                {mouthHeight > 10 && (
                  <ellipse cx="180" cy={187 + mouthHeight * 0.34} rx="10" ry="5.5" fill="#FB7185" />
                )}
              </g>
            ) : (
              <g pointerEvents="none">
                <path
                  d="M163 176 Q171 185 180 176 Q189 185 197 176"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {/* Sparkle gleams near mouth when teeth are super clean */}
                {teethSparkle >= 2 && (
                  <g fill="#FACC15">
                    <polygon points="205,172 207,176 211,178 207,180 205,184 203,180 199,178 203,176" />
                    <polygon points="154,174 155.5,177 158.5,178.5 155.5,180 154,183 152.5,180 149.5,178.5 152.5,177" />
                  </g>
                )}
              </g>
            )}

            {/* Fire-Breathing Blast for Red Chili Pepper! */}
            {mood === 'spicy_fire' && (
              <g className="animate-flame" pointerEvents="none">
                <path
                  d="M188 186 C235 164, 295 152, 345 170 C318 188, 336 205, 360 212 C310 225, 250 220, 188 194 Z"
                  fill="url(#fireOuter)"
                />
                <path
                  d="M192 188 C230 175, 268 174, 305 184 C278 196, 286 204, 306 206 C265 212, 224 204, 192 191 Z"
                  fill="#FEF08A"
                />
              </g>
            )}

            {/* Pink Glossy Nose (clickable zone) */}
            <path
              d="M169 156 Q180 149 191 156 Q187 169 180 170 Q173 169 169 156 Z"
              fill="url(#nose3D)"
              stroke="#BE123C"
              strokeWidth="1.5"
              onClick={() => onZoneTap('nose')}
              role="button"
              tabIndex={0}
              aria-label="Boop kitten nose"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onZoneTap('nose');
              }}
              className="cursor-pointer hover:brightness-110 focus:outline-none"
            />
            <ellipse cx="177" cy="157" rx="3.5" ry="1.8" fill="#FFE4E6" opacity="0.9" pointerEvents="none" />

            {/* Whiskers */}
            <g stroke="#334155" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" pointerEvents="none">
              <line x1="136" y1="166" x2="84" y2="157" />
              <line x1="134" y1="174" x2="80" y2="176" />
              <line x1="138" y1="182" x2="88" y2="192" />
              <line x1="224" y1="166" x2="276" y2="157" />
              <line x1="226" y1="174" x2="280" y2="176" />
              <line x1="222" y1="182" x2="272" y2="192" />
            </g>

            {/* === WARDROBE HATS === */}
            {outfit === 'straw_hat' && (
              <g pointerEvents="none">
                <ellipse cx="180" cy="76" rx="108" ry="22" fill="url(#strawGrad)" stroke="#92400E" strokeWidth="2.5" />
                <path d="M126 72 C132 32, 228 32, 234 72 Z" fill="url(#strawGrad)" stroke="#92400E" strokeWidth="2.5" />
                <path d="M127 65 Q180 76 233 65" fill="none" stroke="#EF4444" strokeWidth="9" />
              </g>
            )}

            {outfit === 'crown' && (
              <g pointerEvents="none">
                <path
                  d="M136 78 L128 36 L158 58 L180 24 L202 58 L232 36 L224 78 Z"
                  fill="url(#crownGrad)"
                  stroke="#92400E"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <circle cx="128" cy="34" r="5" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
                <circle cx="180" cy="22" r="6" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
                <circle cx="232" cy="34" r="5" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
                {/* Jewels */}
                <circle cx="180" cy="60" r="6" fill="#EC4899" stroke="#9D174D" strokeWidth="1.5" />
                <circle cx="154" cy="64" r="4.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
                <circle cx="206" cy="64" r="4.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
              </g>
            )}

            {/* Spinning Stars above head when tapped */}
            {headSpinStars && (
              <g pointerEvents="none">
                <ellipse cx="180" cy="58" rx="64" ry="14" fill="none" stroke="#FDE047" strokeWidth="2" strokeDasharray="6 6" opacity="0.7" />
                <g className="animate-stars-spin">
                  <polygon points="116,54 119,61 126,61 120,65 122,72 116,68 110,72 112,65 106,61 113,61" fill="#FACC15" stroke="#B45309" strokeWidth="1.2" />
                  <polygon points="244,54 247,61 254,61 248,65 250,72 244,68 238,72 240,65 234,61 241,61" fill="#FACC15" stroke="#B45309" strokeWidth="1.2" />
                  <polygon points="180,38 183,44 190,44 184,48 186,55 180,51 174,55 176,48 170,44 177,44" fill="#FEF08A" stroke="#B45309" strokeWidth="1.2" />
                </g>
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
