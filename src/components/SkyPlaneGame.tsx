import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { tomAudio } from '../audio/tomAudioEngine';

interface SkyPlaneGameProps {
  bestScore: number;
  onFinishRound: (coinsEarned: number, xpEarned: number, score: number) => void;
}

interface CloudObj {
  x: number;
  y: number;
  r: number;
  speed: number;
  isHazard: boolean;
  spin: number;
}

interface CoinObj {
  x: number;
  y: number;
  r: number;
  collected: boolean;
  phase: number;
}

export const SkyPlaneGame: React.FC<SkyPlaneGameProps> = ({
  bestScore,
  onFinishRound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [coinsCount, setCoinsCount] = useState(0);

  const holdingRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 440;

    let planeY = H * 0.45;
    let planeVy = 0;
    let frame = 0;
    let currentCoins = 0;
    let distance = 0;
    let alive = true;

    const clouds: CloudObj[] = [
      { x: 140, y: 90, r: 28, speed: 1.2, isHazard: false, spin: 0 },
      { x: 320, y: 180, r: 34, speed: 1.0, isHazard: false, spin: 0 },
      { x: 460, y: 120, r: 24, speed: 2.5, isHazard: true, spin: 0 },
    ];
    const coins: CoinObj[] = [];

    const spawnCoin = () => {
      coins.push({
        x: W + 30,
        y: 65 + Math.random() * (H - 135),
        r: 14,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const spawnCloud = () => {
      const isHazard = Math.random() < 0.46;
      clouds.push({
        x: W + 50,
        y: 52 + Math.random() * (H - 112),
        r: isHazard ? 23 : 26 + Math.random() * 14,
        speed: isHazard ? 2.8 + Math.min(2.4, distance / 420) : 1.1 + Math.random() * 0.6,
        isHazard,
        spin: Math.random() * Math.PI,
      });
    };

    spawnCoin();

    const loop = () => {
      if (!alive) return;
      frame++;
      distance++;

      if (holdingRef.current) {
        planeVy -= 0.56;
      } else {
        planeVy += 0.38;
      }
      planeVy = Math.max(-6.2, Math.min(6.4, planeVy));
      planeY += planeVy;

      if (planeY < 28) {
        planeY = 28;
        planeVy = 0;
      }
      if (planeY > H - 28) {
        planeY = H - 28;
        planeVy = 0;
      }

      if (frame % 38 === 0) spawnCoin();
      if (frame % 55 === 0) spawnCloud();

      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#0284C7');
      skyGrad.addColorStop(0.55, '#38BDF8');
      skyGrad.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        c.x -= c.speed;
        c.spin += 0.08;

        ctx.save();
        if (!c.isHazard) {
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.arc(c.x - c.r * 0.65, c.y + 6, c.r * 0.7, 0, Math.PI * 2);
          ctx.arc(c.x + c.r * 0.65, c.y + 6, c.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Spinning Hazard Propeller Blade matching Screenshot 8!
          ctx.translate(c.x, c.y);
          ctx.rotate(c.spin);
          for (let b = 0; b < 4; b++) {
            ctx.rotate(Math.PI / 2);
            ctx.fillStyle = '#FACC15';
            ctx.fillRect(-5, 0, 10, c.r + 6);
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(-5, 8, 10, 6);
            ctx.fillRect(-5, 20, 10, 6);
          }
          ctx.fillStyle = '#9333EA';
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();

          if (Math.hypot(c.x - 95, c.y - planeY) < c.r + 14) {
            alive = false;
            tomAudio.playZap();
            const finalScore = Math.floor(distance / 10) + currentCoins * 10;
            const earnedCoins = Math.max(8, currentCoins * 4);
            const earnedXp = Math.max(14, Math.floor(finalScore / 5));
            setScore(finalScore);
            setCoinsCount(currentCoins);
            setPhase('over');
            onFinishRound(earnedCoins, earnedXp, finalScore);
            ctx.restore();
            return;
          }
        }
        ctx.restore();

        if (c.x < -80) clouds.splice(i, 1);
      }

      for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        coin.x -= 2.8;
        coin.phase += 0.12;
        if (!coin.collected) {
          if (Math.hypot(coin.x - 95, coin.y - planeY) < coin.r + 24) {
            coin.collected = true;
            currentCoins++;
            setCoinsCount(currentCoins);
            tomAudio.playCoin();
          } else {
            const scaleX = 0.65 + Math.abs(Math.cos(coin.phase)) * 0.35;
            ctx.save();
            ctx.translate(coin.x, coin.y);
            ctx.scale(scaleX, 1);
            ctx.fillStyle = '#FACC15';
            ctx.strokeStyle = '#B45309';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, coin.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#92400E';
            ctx.font = 'bold 14px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', 0, 1);
            ctx.restore();
          }
        }
        if (coin.x < -30 || coin.collected) coins.splice(i, 1);
      }

      // Tom's Blue/Red Jet-Boosted Plane (Screenshot 8)
      ctx.save();
      ctx.translate(95, planeY);
      ctx.rotate(planeVy * 0.055);

      // Roaring Jet Booster Flame behind plane!
      const flameLen = 24 + Math.sin(frame * 0.9) * 9;
      const flameGrad = ctx.createLinearGradient(-22, 0, -22 - flameLen, 0);
      flameGrad.addColorStop(0, '#FEF08A');
      flameGrad.addColorStop(0.5, '#F97316');
      flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-22, -7);
      ctx.lineTo(-24 - flameLen, 0);
      ctx.lineTo(-22, 7);
      ctx.closePath();
      ctx.fill();

      // Tail fin
      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(-22, -2);
      ctx.lineTo(-34, -20);
      ctx.lineTo(-14, -20);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();

      // Fuselage (Blue with Red Stripe & Yellow Cockpit Collar)
      ctx.fillStyle = '#2563EB';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Yellow Cockpit Rim + Red Tee + Grey Kitty Head with Green Eyes
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(2, -9, 10, 0, Math.PI, true);
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(2, -8, 12, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Kitty head
      ctx.fillStyle = '#6B7280';
      ctx.beginPath();
      ctx.arc(2, -16, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(6, -17, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Spinning Propeller
      ctx.fillStyle = '#FACC15';
      const propH = 6 + Math.abs(Math.sin(frame * 0.8)) * 16;
      ctx.fillRect(29, -propH, 4, propH * 2);
      ctx.restore();

      const liveScore = Math.floor(distance / 10) + currentCoins * 10;
      if (frame % 6 === 0) setScore(liveScore);

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      alive = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, onFinishRound]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phase === 'playing') {
        e.preventDefault();
        holdingRef.current = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') holdingRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase]);

  const startGame = () => {
    setScore(0);
    setCoinsCount(0);
    holdingRef.current = false;
    setPhase('playing');
    tomAudio.playPlaneWhoosh();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between text-xs font-bold text-slate-700 px-1">
        <span className="tabular-nums">Score: {score}</span>
        <span className="tabular-nums text-amber-600">Coins: {coinsCount}</span>
        <span className="tabular-nums text-slate-500">Best: {Math.max(bestScore, score)}</span>
      </div>

      <div className="relative w-full max-w-[380px] aspect-[400/440] rounded-2xl overflow-hidden border-4 border-sky-200 bg-sky-300 shadow-inner">
        <canvas
          ref={canvasRef}
          width={400}
          height={440}
          onPointerDown={() => {
            holdingRef.current = true;
          }}
          onPointerUp={() => {
            holdingRef.current = false;
          }}
          onPointerLeave={() => {
            holdingRef.current = false;
          }}
          className="w-full h-full touch-none cursor-pointer block"
        />

        {phase === 'ready' && (
          <div className="absolute inset-0 bg-slate-900/50 flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold">Sky Plane Race</h3>
            <p className="mt-2 text-sm text-sky-100 max-w-xs">
              Tap and hold (or Space) to boost Tom&apos;s jet plane, grab gold paw coins &amp; dodge spinning propellers!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="glossy-btn mt-5 px-6 py-3 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-display font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Take Off!</span>
            </button>
          </div>
        )}

        {phase === 'over' && (
          <div className="absolute inset-0 bg-slate-900/65 flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold">Great Flight!</h3>
            <p className="mt-1 text-sm text-amber-300 font-bold tabular-nums">
              Score {score} · +{Math.max(8, coinsCount * 4)} Coins Earned!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="glossy-btn mt-5 px-6 py-3 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-600 text-white font-display font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Race Again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
