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
  isStorm: boolean;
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
      { x: 140, y: 90, r: 28, speed: 1.2, isStorm: false },
      { x: 320, y: 180, r: 34, speed: 1.0, isStorm: false },
      { x: 460, y: 120, r: 26, speed: 2.3, isStorm: true },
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
      const isStorm = Math.random() < 0.44;
      clouds.push({
        x: W + 50,
        y: 50 + Math.random() * (H - 110),
        r: isStorm ? 23 + Math.random() * 7 : 26 + Math.random() * 14,
        speed: isStorm ? 2.5 + Math.min(2.2, distance / 450) : 1.1 + Math.random() * 0.6,
        isStorm,
      });
    };

    spawnCoin();

    const loop = () => {
      if (!alive) return;
      frame++;
      distance++;

      // Physics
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

      if (frame % 42 === 0) spawnCoin();
      if (frame % 62 === 0) spawnCloud();

      // Draw Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#38BDF8');
      skyGrad.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Update & Draw Clouds
      for (let i = clouds.length - 1; i >= 0; i--) {
        const c = clouds[i];
        c.x -= c.speed;

        ctx.save();
        ctx.fillStyle = c.isStorm ? '#475569' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.arc(c.x - c.r * 0.65, c.y + 6, c.r * 0.7, 0, Math.PI * 2);
        ctx.arc(c.x + c.r * 0.65, c.y + 6, c.r * 0.7, 0, Math.PI * 2);
        ctx.fill();

        if (c.isStorm) {
          // Cute lightning bolt
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.moveTo(c.x - 4, c.y + 6);
          ctx.lineTo(c.x + 4, c.y + 6);
          ctx.lineTo(c.x - 2, c.y + 18);
          ctx.lineTo(c.x + 5, c.y + 18);
          ctx.lineTo(c.x - 6, c.y + 32);
          ctx.fill();

          // Collision check with plane at (92, planeY)
          const dx = c.x - 92;
          const dy = c.y - planeY;
          if (Math.hypot(dx, dy) < c.r + 16) {
            alive = false;
            tomAudio.playZap();
            const finalScore = Math.floor(distance / 10) + currentCoins * 10;
            const earnedCoins = Math.max(5, currentCoins * 3);
            const earnedXp = Math.max(10, Math.floor(finalScore / 5));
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

      // Update & Draw Gold Coins
      for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        coin.x -= 2.8;
        coin.phase += 0.12;
        if (!coin.collected) {
          const dx = coin.x - 92;
          const dy = coin.y - planeY;
          if (Math.hypot(dx, dy) < coin.r + 24) {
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
            ctx.fillText('$', 0, 1);
            ctx.restore();
          }
        }
        if (coin.x < -30 || coin.collected) coins.splice(i, 1);
      }

      // Draw Cat's Red & Blue Airplane
      ctx.save();
      ctx.translate(92, planeY);
      ctx.rotate(planeVy * 0.055);

      // Tail fin (Blue)
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.moveTo(-24, -2);
      ctx.lineTo(-34, -18);
      ctx.lineTo(-14, -18);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();

      // Fuselage (Red)
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#991B1B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Top Wing (Blue)
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.roundRect(-8, -20, 22, 10, 4);
      ctx.fill();

      // Cute Kitten Pilot Head peeking out
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(2, -9, 9, 0, Math.PI * 2);
      ctx.fill();
      // Pilot ears
      ctx.beginPath();
      ctx.moveTo(-5, -14);
      ctx.lineTo(-7, -23);
      ctx.lineTo(0, -17);
      ctx.fill();
      // Goggles
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(6, -10, 4, 0, Math.PI * 2);
      ctx.fill();

      // Spinning Propeller
      ctx.fillStyle = '#FACC15';
      const propH = 6 + Math.abs(Math.sin(frame * 0.8)) * 16;
      ctx.fillRect(27, -propH, 4, propH * 2);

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

  // Spacebar support for desktop players
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phase === 'playing') {
        e.preventDefault();
        holdingRef.current = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        holdingRef.current = false;
      }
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
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold drop-shadow">Sky Plane</h3>
            <p className="mt-2 text-sm text-sky-100 max-w-xs">
              Tap and hold (or press Space) to fly up! Collect gold coins and dodge gray storm clouds.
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
          <div className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center text-white">
            <h3 className="font-display text-2xl font-bold">Nice Flying!</h3>
            <p className="mt-1 text-sm text-amber-300 font-bold tabular-nums">
              Score {score} · +{Math.max(5, coinsCount * 3)} Coins Earned!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="glossy-btn mt-5 px-6 py-3 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-600 text-white font-display font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Fly Again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
