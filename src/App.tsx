import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Sparkles } from 'lucide-react';
import {
  BathroomMode,
  FloatingParticle,
  FoodItem,
  GameProgress,
  MiniGameId,
  OutfitId,
  PetStats,
  RoomId,
  TomMood,
  TomZone,
} from './types/game';
import { tomAudio } from './audio/tomAudioEngine';
import { TopHud } from './components/TopHud';
import { BottomNav } from './components/BottomNav';
import { TomCharacter } from './components/TomCharacter';
import { RoomBackdrop } from './components/RoomBackdrop';
import { RoomPropsBar } from './components/RoomPropsBar';
import { WardrobeModal } from './components/WardrobeModal';
import { MiniGamesModal } from './components/MiniGamesModal';

const STORAGE_KEY = 'talking_tom_adventure_v1';

const DEFAULT_PROGRESS: GameProgress = {
  level: 1,
  xp: 0,
  coins: 500,
  outfit: 'none',
  stats: {
    fun: 85,
    hunger: 80,
    hygiene: 85,
    energy: 90,
    arcade: 75,
  },
  isSick: false,
  teethSparkle: 1,
  skyPlaneBest: 0,
  germBlasterBest: 0,
};

function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      level: typeof parsed.level === 'number' && parsed.level >= 1 ? parsed.level : 1,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? parsed.coins : 500,
      outfit: parsed.outfit ?? 'none',
      stats: {
        fun: parsed.stats?.fun ?? DEFAULT_PROGRESS.stats.fun,
        hunger: parsed.stats?.hunger ?? DEFAULT_PROGRESS.stats.hunger,
        hygiene: parsed.stats?.hygiene ?? DEFAULT_PROGRESS.stats.hygiene,
        energy: parsed.stats?.energy ?? DEFAULT_PROGRESS.stats.energy,
        arcade: parsed.stats?.arcade ?? DEFAULT_PROGRESS.stats.arcade,
      },
      isSick: Boolean(parsed.isSick),
      teethSparkle: typeof parsed.teethSparkle === 'number' ? parsed.teethSparkle : 1,
      skyPlaneBest: typeof parsed.skyPlaneBest === 'number' ? parsed.skyPlaneBest : 0,
      germBlasterBest: typeof parsed.germBlasterBest === 'number' ? parsed.germBlasterBest : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function App() {
  const [progress, setProgress] = useState<GameProgress>(loadProgress);
  const [activeRoom, setActiveRoom] = useState<RoomId>('playroom');
  const [mood, setMood] = useState<TomMood>('idle');
  const [mouthOpen, setMouthOpen] = useState(0);
  const [inputLevel, setInputLevel] = useState(0);
  const [micAlwaysOn, setMicAlwaysOn] = useState(false);
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [speechBubble, setSpeechBubble] = useState<string | null>(
    'Meow! Tap my head, play the drums, or turn on the mic!'
  );
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [headSpinStars, setHeadSpinStars] = useState(false);
  const [sidekickHopping, setSidekickHopping] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [bathroomMode, setBathroomMode] = useState<BathroomMode>('idle');
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);

  // Dragging food state (Kitchen)
  const [draggingFood, setDraggingFood] = useState<{
    food: FoodItem;
    x: number;
    y: number;
  } | null>(null);
  const [isFoodHoveringCat, setIsFoodHoveringCat] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const particleIdRef = useRef(1);
  const brushCooldownRef = useRef(0);
  const brushProgressRef = useRef(0);
  const snacksEatenRef = useRef(0);

  const xpToNext = progress.level * 100;

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  const spawnParticle = useCallback((symbol: string, x: number, y: number, colorClass?: string) => {
    const id = particleIdRef.current++;
    setParticles((prev) => [...prev.slice(-10), { id, symbol, x, y, colorClass }]);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 1250);
  }, []);

  const showBubble = useCallback((text: string, duration = 2600) => {
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    setSpeechBubble(text);
    bubbleTimerRef.current = window.setTimeout(() => {
      setSpeechBubble(null);
    }, duration);
  }, []);

  const setTemporaryMood = useCallback((nextMood: TomMood, duration = 1400) => {
    if (moodTimerRef.current !== null) {
      window.clearTimeout(moodTimerRef.current);
    }
    setMood(nextMood);
    moodTimerRef.current = window.setTimeout(() => {
      setMood((curr) => (curr === nextMood ? 'idle' : curr));
    }, duration);
  }, []);

  const awardProgress = useCallback(
    (coinsDelta: number, xpDelta: number, statUpdates: Partial<PetStats> = {}) => {
      setProgress((prev) => {
        let nextLevel = prev.level;
        let nextXp = prev.xp + xpDelta;
        let bonusCoins = 0;

        while (nextXp >= nextLevel * 100) {
          nextXp -= nextLevel * 100;
          nextLevel++;
          bonusCoins += 50;
          window.setTimeout(() => {
            tomAudio.playLevelUp();
            spawnParticle('★ LEVEL UP!', 40, 22, 'text-amber-400');
            showBubble(`Level ${nextLevel}! +50 Bonus Coins!`, 3200);
          }, 80);
        }

        const nextStats: PetStats = {
          fun: Math.max(0, Math.min(100, prev.stats.fun + (statUpdates.fun ?? 0))),
          hunger: Math.max(0, Math.min(100, prev.stats.hunger + (statUpdates.hunger ?? 0))),
          hygiene: Math.max(0, Math.min(100, prev.stats.hygiene + (statUpdates.hygiene ?? 0))),
          energy: Math.max(0, Math.min(100, prev.stats.energy + (statUpdates.energy ?? 0))),
          arcade: Math.max(0, Math.min(100, prev.stats.arcade + (statUpdates.arcade ?? 0))),
        };

        return {
          ...prev,
          level: nextLevel,
          xp: nextXp,
          coins: prev.coins + coinsDelta + bonusCoins,
          stats: nextStats,
        };
      });
    },
    [showBubble, spawnParticle]
  );

  // Gentle need decay every 25s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => ({
        ...prev,
        stats: {
          fun: Math.max(12, prev.stats.fun - 1),
          hunger: Math.max(10, prev.stats.hunger - 1),
          hygiene: Math.max(12, prev.stats.hygiene - 1),
          energy: isLightsOff ? prev.stats.energy : Math.max(12, prev.stats.energy - 1),
          arcade: Math.max(15, prev.stats.arcade - 1),
        },
      }));
    }, 25000);
    return () => window.clearInterval(timer);
  }, [isLightsOff]);

  // Sleeping recharge loop in Bedroom when lights are off
  useEffect(() => {
    if (!isLightsOff || activeRoom !== 'bedroom') return;

    const timer = window.setInterval(() => {
      spawnParticle('Z', 56 + Math.random() * 10, 24, 'text-indigo-200');
      setProgress((prev) => ({
        ...prev,
        stats: {
          ...prev.stats,
          energy: Math.min(100, prev.stats.energy + 6),
        },
      }));
    }, 1500);

    return () => window.clearInterval(timer);
  }, [isLightsOff, activeRoom, spawnParticle]);

  // Cleanup audio when switching out of bedroom
  useEffect(() => {
    if (activeRoom !== 'bedroom' && isLightsOff) {
      setIsLightsOff(false);
      tomAudio.stopLullaby();
      if (mood === 'sleeping') setMood('idle');
    }
    if (activeRoom !== 'bathroom' && bathroomMode !== 'idle') {
      setBathroomMode('idle');
    }
  }, [activeRoom, isLightsOff, mood, bathroomMode]);

  // Cleanup mic on unmount
  useEffect(() => {
    return () => {
      tomAudio.stopAlwaysReadyMic();
      tomAudio.stopLullaby();
      tomAudio.stopPlayback();
    };
  }, []);

  // --- Always-Ready Voice Mimicry Toggle ---
  const handleToggleAlwaysMic = async () => {
    setMicWarning(null);
    if (micAlwaysOn) {
      tomAudio.stopAlwaysReadyMic();
      setMicAlwaysOn(false);
      setInputLevel(0);
      setMood('idle');
      showBubble('Mic paused. Tap anytime to talk!');
      return;
    }

    const ok = await tomAudio.startAlwaysReadyMic({
      onInputLevel: (lvl) => setInputLevel(lvl),
      onSpeechStart: () => {
        if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
        setMood('listening');
        showBubble("I'm listening...", 5000);
      },
      onPlaybackStart: () => {
        setMood('talking');
        showBubble('Hehe! Repeating you!', 4500);
      },
      onPlaybackAmplitude: (amp) => setMouthOpen(amp),
      onPlaybackEnd: () => {
        setMouthOpen(0);
        setMood('idle');
        awardProgress(5, 8, { fun: 4 });
      },
    });

    if (!ok) {
      setMicWarning('Mic permission is needed for voice mimicry.');
      return;
    }

    setMicAlwaysOn(true);
    showBubble('Mic is ready! Say anything and I will copy you!');
  };

  // --- Character & Sidekick Touch Reactions ---
  const handleZoneTap = useCallback(
    (zone: TomZone) => {
      if (bathroomMode === 'toothbrush') return;

      if (isLightsOff && activeRoom === 'bedroom') {
        setIsLightsOff(false);
        tomAudio.stopLullaby();
        setTemporaryMood('surprised', 900);
        tomAudio.playMeow();
        showBubble('Yawn! Good morning!');
        return;
      }

      if (zone === 'sidekick') {
        setSidekickHopping(true);
        tomAudio.playSidekickSqueak();
        spawnParticle('♪', 78, 62, 'text-emerald-500');
        showBubble('Pip says hi! Boing boing!');
        awardProgress(4, 6, { fun: 5 });
        window.setTimeout(() => setSidekickHopping(false), 580);
        return;
      }

      switch (zone) {
        case 'head':
          setHeadSpinStars(true);
          setTemporaryMood('purring', 1400);
          tomAudio.playStarChime();
          tomAudio.playPurr();
          spawnParticle('★', 46, 18, 'text-amber-400');
          spawnParticle('♥', 54, 24, 'text-rose-400');
          showBubble('Ooh, dizzy stars! Purrrrr!');
          awardProgress(5, 8, { fun: 6 });
          window.setTimeout(() => setHeadSpinStars(false), 1400);
          break;
        case 'belly':
          setTemporaryMood('giggling', 1350);
          tomAudio.playGiggle();
          spawnParticle('HaHa!', 44, 46, 'text-amber-500');
          showBubble('Hehehe! That tickles so much!');
          awardProgress(6, 10, { fun: 8, energy: -2 });
          break;
        case 'nose':
          setTemporaryMood('surprised', 950);
          tomAudio.playBoop();
          spawnParticle('Boop!', 46, 26, 'text-pink-500');
          showBubble('Boop! Watch the pink nose!');
          awardProgress(3, 5, { fun: 4 });
          break;
        case 'paws':
          setTemporaryMood('giggling', 1000);
          tomAudio.playBoop();
          spawnParticle('★', 42, 72, 'text-sky-400');
          showBubble('High five! Paw bump!');
          awardProgress(4, 6, { fun: 4 });
          break;
        case 'tail':
          setTemporaryMood('surprised', 1100);
          tomAudio.playMeow();
          spawnParticle('Meow!', 65, 55, 'text-amber-500');
          showBubble('Meeoow! Careful with the tail!');
          awardProgress(3, 5, { fun: 3 });
          break;
      }
    },
    [
      bathroomMode,
      isLightsOff,
      activeRoom,
      setTemporaryMood,
      showBubble,
      spawnParticle,
      awardProgress,
    ]
  );

  // --- Playroom Props ---
  const handleDrumHit = (piece: 'kick' | 'snare' | 'cymbal') => {
    tomAudio.playDrum(piece);
    setTemporaryMood(piece === 'cymbal' ? 'surprised' : 'giggling', 750);
    setSidekickHopping(true);
    window.setTimeout(() => setSidekickHopping(false), 500);
    spawnParticle(piece === 'cymbal' ? '♫' : '♪', 35 + Math.random() * 30, 32, 'text-amber-400');
    awardProgress(4, 7, { fun: 7, energy: -1 });
    showBubble(
      piece === 'kick' ? 'BOOM! Nice beat!' : piece === 'snare' ? 'Rat-a-tat!' : 'CRASH! Rock star!'
    );
  };

  const handleToyPlaneTap = () => {
    tomAudio.playPlaneWhoosh();
    setTemporaryMood('giggling', 1000);
    spawnParticle('✈️', 72, 22);
    showBubble('Nyoooom! Ready to fly in Arcade!');
    awardProgress(6, 10, { fun: 8 });
  };

  // --- Kitchen Feeding (Tap or Drag-and-Drop) ---
  const handleFeedFood = useCallback(
    (food: FoodItem) => {
      snacksEatenRef.current++;
      if (food.isSpicy) {
        tomAudio.playFireBreath();
        setTemporaryMood('spicy_fire', 1800);
        setSidekickHopping(true);
        window.setTimeout(() => setSidekickHopping(false), 600);
        spawnParticle('🔥', 56, 36, 'text-orange-500');
        spawnParticle('🔥', 66, 30, 'text-red-500');
        spawnParticle('🌶️', 44, 24);
        showBubble('HOT! HOT! FIRE BREATH!!', 2200);
        awardProgress(food.coinReward, food.xpReward, {
          hunger: food.hungerBoost,
          fun: food.happinessBoost,
        });
      } else {
        tomAudio.playChomp();
        setTemporaryMood('eating', 1300);
        spawnParticle(food.emoji, 48, 34);
        spawnParticle('♥', 56, 26, 'text-rose-500');
        showBubble(`Yum! Delicious ${food.name}!`);
        awardProgress(food.coinReward, food.xpReward, {
          hunger: food.hungerBoost,
          fun: food.happinessBoost,
        });
      }

      // Occasionally trigger a playful tummy ache after 4 snacks if not sick yet
      if (snacksEatenRef.current % 4 === 0 && !food.isSpicy) {
        setProgress((prev) => ({
          ...prev,
          isSick: true,
          stats: { ...prev.stats, hygiene: Math.max(20, prev.stats.hygiene - 18) },
        }));
        window.setTimeout(() => {
          showBubble('Ooh... tummy ache! Visit Care Room!', 2800);
        }, 1600);
      }
    },
    [awardProgress, setTemporaryMood, showBubble, spawnParticle]
  );

  // Global pointer tracking while dragging food
  useEffect(() => {
    if (!draggingFood) return;

    const onPointerMove = (e: PointerEvent) => {
      setDraggingFood((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const inMouthZone =
          e.clientX > rect.left + rect.width * 0.22 &&
          e.clientX < rect.right - rect.width * 0.22 &&
          e.clientY > rect.top + rect.height * 0.12 &&
          e.clientY < rect.top + rect.height * 0.68;
        setIsFoodHoveringCat(inMouthZone);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const droppedOnCat =
          e.clientX > rect.left + rect.width * 0.2 &&
          e.clientX < rect.right - rect.width * 0.2 &&
          e.clientY > rect.top + rect.height * 0.1 &&
          e.clientY < rect.top + rect.height * 0.72;
        if (droppedOnCat) {
          handleFeedFood(draggingFood.food);
        }
      }
      setDraggingFood(null);
      setIsFoodHoveringCat(false);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [draggingFood, handleFeedFood]);

  // --- Bathroom: Toothbrush Drag & First-Aid Doctor ---
  const handleToggleToothbrush = () => {
    setBathroomMode((prev) => {
      const next = prev === 'toothbrush' ? 'idle' : 'toothbrush';
      if (next === 'toothbrush') {
        setMood('brushing');
        showBubble('Drag across my teeth to scrub & earn star stickers!');
      } else {
        setMood('idle');
      }
      return next;
    });
  };

  const handleBrushStroke = useCallback(
    (clientX: number, clientY: number) => {
      const now = performance.now();
      if (now - brushCooldownRef.current < 150) return;
      brushCooldownRef.current = now;

      tomAudio.playBrushScrub();
      setMood('brushing');

      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const px = ((clientX - rect.left) / rect.width) * 100;
        const py = ((clientY - rect.top) / rect.height) * 100;
        spawnParticle(Math.random() > 0.4 ? '🫧' : '✨', px, py);
      }

      brushProgressRef.current += 1;
      if (brushProgressRef.current % 4 === 0) {
        tomAudio.playStarChime();
        setProgress((prev) => ({
          ...prev,
          teethSparkle: Math.min(3, prev.teethSparkle + 1),
        }));
        awardProgress(8, 12, { hygiene: 14, fun: 4 });
        showBubble('Sparkly clean! Added a shiny star sticker!');
      }
    },
    [awardProgress, showBubble, spawnParticle]
  );

  const handleDoctorThermometer = () => {
    setBathroomMode('doctor');
    tomAudio.playThermometerBeep();
    if (progress.isSick) {
      showBubble('Beep beep! 102°F fever — tap Cure Fever!', 3000);
    } else {
      showBubble('Beep beep! 98.6°F — Healthy kitty!', 2600);
      awardProgress(4, 6, { hygiene: 5 });
    }
  };

  const handleDoctorMedicine = () => {
    setBathroomMode('idle');
    tomAudio.playHealSparkle();
    setTemporaryMood('purring', 1400);
    spawnParticle('💊', 46, 36);
    spawnParticle('✨', 55, 24, 'text-emerald-400');

    if (progress.isSick) {
      setProgress((prev) => ({ ...prev, isSick: false }));
      awardProgress(25, 30, { hygiene: 35, fun: 15 });
      showBubble('All better! Fever & tummy ache cured! +25 Coins!', 3000);
    } else {
      awardProgress(8, 10, { hygiene: 15 });
      showBubble('Yummy berry vitamins! Super strong!');
    }
  };

  // --- Bedroom Lamp ---
  const handleToggleLights = () => {
    setIsLightsOff((prev) => {
      const next = !prev;
      if (next) {
        setMood('sleeping');
        tomAudio.startLullaby();
        showBubble('Sweet dreams... recharging energy!', 2800);
      } else {
        setMood('idle');
        tomAudio.stopLullaby();
        tomAudio.playMeow();
        awardProgress(10, 15, { fun: 8 });
        showBubble('Good morning! Feeling super rested!');
      }
      return next;
    });
  };

  // --- Mini-Games Finish Handler ---
  const handleFinishMiniGame = useCallback(
    (game: MiniGameId, coinsEarned: number, xpEarned: number, score: number) => {
      awardProgress(coinsEarned, xpEarned, { arcade: 22, fun: 15, energy: -6 });
      setProgress((prev) => ({
        ...prev,
        skyPlaneBest: game === 'sky_plane' ? Math.max(prev.skyPlaneBest, score) : prev.skyPlaneBest,
        germBlasterBest:
          game === 'germ_blaster' ? Math.max(prev.germBlasterBest, score) : prev.germBlasterBest,
      }));
    },
    [awardProgress]
  );

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    tomAudio.setMuted(next);
  };

  const handleSelectOutfit = (outfit: OutfitId) => {
    setProgress((prev) => ({ ...prev, outfit }));
    tomAudio.playStarChime();
    setTemporaryMood('giggling', 900);
    showBubble('Looking super stylish!');
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden flex flex-col bg-sky-200 select-none">
      {/* Room Scenic Backdrop */}
      <RoomBackdrop
        room={activeRoom}
        isLightsOff={isLightsOff}
        onToyPlaneTap={activeRoom === 'playroom' ? handleToyPlaneTap : undefined}
        onLampToggle={activeRoom === 'bedroom' ? handleToggleLights : undefined}
      />

      {/* Bedroom Darkening Overlay when Lamp is Off */}
      {activeRoom === 'bedroom' && isLightsOff && (
        <div
          className="absolute inset-0 bg-indigo-950/50 pointer-events-none z-10 transition-opacity duration-500"
          aria-hidden="true"
        />
      )}

      {/* Top HUD Bar */}
      <TopHud
        level={progress.level}
        xp={progress.xp}
        xpToNext={xpToNext}
        coins={progress.coins}
        outfit={progress.outfit}
        muted={muted}
        onOpenWardrobe={() => setWardrobeOpen(true)}
        onToggleMute={handleToggleMute}
      />

      {/* Central Interactive Stage */}
      <main
        ref={stageRef}
        className="relative flex-1 min-h-0 w-full max-w-2xl mx-auto flex flex-col justify-end pb-1"
      >
        {/* Always-Ready Voice Mimicry Toggle */}
        <div className="absolute top-2 left-3 sm:left-5 z-30 flex flex-col items-start gap-1.5">
          <button
            type="button"
            onClick={() => void handleToggleAlwaysMic()}
            aria-label={micAlwaysOn ? 'Turn off voice mimicry mic' : 'Turn on voice mimicry mic'}
            className={`glossy-btn px-3.5 py-2 rounded-2xl border-2 border-white flex items-center gap-2 font-display text-xs sm:text-sm font-bold cursor-pointer transition-all ${
              micAlwaysOn
                ? 'bg-gradient-to-b from-emerald-400 to-green-600 text-white'
                : 'bg-white/95 text-slate-800 hover:bg-slate-50'
            }`}
          >
            {micAlwaysOn ? <Mic className="w-4.5 h-4.5" /> : <MicOff className="w-4.5 h-4.5 text-rose-500" />}
            <span>{micAlwaysOn ? 'Mic Ready' : 'Talk to Me'}</span>
          </button>

          {micAlwaysOn && (
            <div className="w-28 h-2.5 bg-white/80 rounded-full overflow-hidden border border-white shadow-sm p-0.5">
              <div
                className="h-full bg-emerald-500 rounded-full transition-transform duration-75 origin-left"
                style={{ transform: `scaleX(${Math.max(0.08, inputLevel)})` }}
              />
            </div>
          )}

          {micWarning && (
            <div className="px-2.5 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-semibold shadow max-w-[190px]">
              {micWarning}
            </div>
          )}
        </div>

        {/* Toothbrush Active Hint Banner */}
        {activeRoom === 'bathroom' && bathroomMode === 'toothbrush' && (
          <div className="absolute top-2 right-3 sm:right-5 z-30 px-3 py-1.5 rounded-2xl bg-emerald-500 text-white border-2 border-white shadow-md font-display text-xs font-bold flex items-center gap-1.5 pointer-events-none">
            <Sparkles className="w-4 h-4" />
            <span>Scrub Teeth!</span>
          </div>
        )}

        {/* 2.5D Kitten + Tiny Green Side-Kick */}
        <div className="flex-1 min-h-0 flex items-end justify-center">
          <TomCharacter
            mood={mood}
            mouthOpen={mouthOpen}
            inputLevel={inputLevel}
            outfit={progress.outfit}
            teethSparkle={progress.teethSparkle}
            isSick={progress.isSick}
            isBrushingMode={activeRoom === 'bathroom' && bathroomMode === 'toothbrush'}
            isFoodHovering={isFoodHoveringCat}
            headSpinStars={headSpinStars}
            sidekickHopping={sidekickHopping}
            speechBubble={speechBubble}
            particles={particles}
            onZoneTap={handleZoneTap}
            onBrushStroke={handleBrushStroke}
          />
        </div>

        {/* Room-Specific Interactive Props */}
        <RoomPropsBar
          room={activeRoom}
          bathroomMode={bathroomMode}
          isLightsOff={isLightsOff}
          isSick={progress.isSick}
          teethSparkle={progress.teethSparkle}
          skyPlaneBest={progress.skyPlaneBest}
          germBlasterBest={progress.germBlasterBest}
          onDrumHit={handleDrumHit}
          onFeedFood={handleFeedFood}
          onFoodDragStart={(food, x, y) => setDraggingFood({ food, x, y })}
          onToggleToothbrush={handleToggleToothbrush}
          onDoctorThermometer={handleDoctorThermometer}
          onDoctorMedicine={handleDoctorMedicine}
          onToggleLights={handleToggleLights}
          onOpenMiniGame={(game) => setActiveMiniGame(game)}
        />
      </main>

      {/* Bottom 5-Room Navigation Bar with Circular Status Rings */}
      <BottomNav
        activeRoom={activeRoom}
        stats={progress.stats}
        isSick={progress.isSick}
        onSelectRoom={(room) => {
          setActiveRoom(room);
          tomAudio.playBoop();
          if (room === 'arcade') {
            showBubble('Pick a mini-game to earn coins & XP!');
          }
        }}
      />

      {/* Dragging Food Ghost Preview */}
      {draggingFood && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 text-6xl drop-shadow-xl"
          style={{ left: draggingFood.x, top: draggingFood.y }}
        >
          {draggingFood.food.emoji}
        </div>
      )}

      {/* Wardrobe Modal */}
      <WardrobeModal
        isOpen={wardrobeOpen}
        selectedOutfit={progress.outfit}
        onSelectOutfit={handleSelectOutfit}
        onClose={() => setWardrobeOpen(false)}
      />

      {/* Mini-Games Arcade Modal */}
      <MiniGamesModal
        activeGame={activeMiniGame}
        skyPlaneBest={progress.skyPlaneBest}
        germBlasterBest={progress.germBlasterBest}
        onSelectGame={(game) => setActiveMiniGame(game)}
        onClose={() => setActiveMiniGame(null)}
        onFinishRound={handleFinishMiniGame}
      />
    </div>
  );
}

export default App;
