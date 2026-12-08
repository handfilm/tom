import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import {
  BathroomMode,
  ClothingItemId,
  DentalTool,
  FloatingParticle,
  FoodId,
  FoodItem,
  GameProgress,
  MiniGameId,
  PetStats,
  RoomId,
  TomMood,
  TomZone,
  ToothState,
} from './types/game';
import { tomAudio } from './audio/tomAudioEngine';
import { PetStage3D, PetStage3DHandle } from './three/PetStage3D';
import { TopHud } from './components/TopHud';
import { BottomNav } from './components/BottomNav';
import { KITCHEN_FOODS, RoomPropsBar } from './components/RoomPropsBar';
import { WARDROBE_CATALOG, WardrobeModal } from './components/WardrobeModal';
import { MiniGamesModal } from './components/MiniGamesModal';

const STORAGE_KEY = 'talking_tom_3d_v2';

const DEFAULT_TEETH: ToothState[] = Array.from({ length: 6 }, (_, i) => ({
  stain: i % 2 === 0 ? 0.85 : 0.55,
  sticker: 'none',
}));

const DEFAULT_PROGRESS: GameProgress = {
  level: 1,
  xp: 0,
  coins: 500,
  unlockedItems: [],
  equipped: {
    hat: 'none',
    eyewear: 'none',
    body: 'none',
  },
  stats: {
    fun: 85,
    hunger: 80,
    hygiene: 85,
    energy: 90,
    yard: 80,
  },
  isSick: false,
  health: 100,
  teeth: DEFAULT_TEETH,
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
      unlockedItems: Array.isArray(parsed.unlockedItems)
        ? (parsed.unlockedItems as ClothingItemId[])
        : [],
      equipped: {
        hat: parsed.equipped?.hat ?? 'none',
        eyewear: parsed.equipped?.eyewear ?? 'none',
        body: parsed.equipped?.body ?? 'none',
      },
      stats: {
        fun: parsed.stats?.fun ?? DEFAULT_PROGRESS.stats.fun,
        hunger: parsed.stats?.hunger ?? DEFAULT_PROGRESS.stats.hunger,
        hygiene: parsed.stats?.hygiene ?? DEFAULT_PROGRESS.stats.hygiene,
        energy: parsed.stats?.energy ?? DEFAULT_PROGRESS.stats.energy,
        yard: parsed.stats?.yard ?? DEFAULT_PROGRESS.stats.yard,
      },
      isSick: Boolean(parsed.isSick),
      health: typeof parsed.health === 'number' ? parsed.health : 100,
      teeth:
        Array.isArray(parsed.teeth) && parsed.teeth.length === 6
          ? parsed.teeth
          : DEFAULT_TEETH,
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
    'Meow! Tap my 3D drums, pet my head, or turn on the mic!'
  );
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [headSpinStars, setHeadSpinStars] = useState(false);
  const [sidekickHopping, setSidekickHopping] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [bathroomMode, setBathroomMode] = useState<BathroomMode>('idle');
  const [dentalTool, setDentalTool] = useState<DentalTool>('toothbrush');
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);

  const [draggingFood, setDraggingFood] = useState<{
    food: FoodItem;
    x: number;
    y: number;
  } | null>(null);
  const [isFoodHoveringCat, setIsFoodHoveringCat] = useState(false);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const stageApiRef = useRef<PetStage3DHandle | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const particleIdRef = useRef(1);
  const snacksEatenRef = useRef(0);

  const xpToNext = progress.level * 100;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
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
            spawnParticle('★ LEVEL UP!', 40, 22, 'text-amber-300');
            showBubble(`Level ${nextLevel}! +50 Bonus Coins!`, 3200);
          }, 80);
        }

        const nextStats: PetStats = {
          fun: Math.max(0, Math.min(100, prev.stats.fun + (statUpdates.fun ?? 0))),
          hunger: Math.max(0, Math.min(100, prev.stats.hunger + (statUpdates.hunger ?? 0))),
          hygiene: Math.max(0, Math.min(100, prev.stats.hygiene + (statUpdates.hygiene ?? 0))),
          energy: Math.max(0, Math.min(100, prev.stats.energy + (statUpdates.energy ?? 0))),
          yard: Math.max(0, Math.min(100, prev.stats.yard + (statUpdates.yard ?? 0))),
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

  // Gentle stat decay every 25s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => ({
        ...prev,
        stats: {
          fun: Math.max(12, prev.stats.fun - 1),
          hunger: Math.max(10, prev.stats.hunger - 1),
          hygiene: Math.max(12, prev.stats.hygiene - 1),
          energy: isLightsOff ? prev.stats.energy : Math.max(12, prev.stats.energy - 1),
          yard: Math.max(15, prev.stats.yard - 1),
        },
      }));
    }, 25000);
    return () => window.clearInterval(timer);
  }, [isLightsOff]);

  // Bedroom Sleep Recharge Loop
  useEffect(() => {
    if (!isLightsOff || activeRoom !== 'bedroom') return;
    const timer = window.setInterval(() => {
      setProgress((prev) => ({
        ...prev,
        stats: {
          ...prev.stats,
          energy: Math.min(100, prev.stats.energy + 6),
        },
      }));
    }, 1400);
    return () => window.clearInterval(timer);
  }, [isLightsOff, activeRoom]);

  // Room transitions cleanup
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

  useEffect(() => {
    return () => {
      tomAudio.stopAlwaysReadyMic();
      tomAudio.stopLullaby();
      tomAudio.stopPlayback();
    };
  }, []);

  // --- Always-Active 1.42x Voice Mimicry ---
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
      setMicWarning('Allow mic access to talk with your 3D kitty!');
      return;
    }

    setMicAlwaysOn(true);
    showBubble('Mic Ready! Speak and I will copy you!');
  };

  // --- 3D Character & Sidekick Tap Reactions ---
  const handleZoneTap = useCallback(
    (zone: TomZone) => {
      if (bathroomMode === 'dental') return;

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
        spawnParticle('♪', 74, 58, 'text-emerald-300');
        showBubble('Pip loves bouncing on his purple stool!');
        awardProgress(4, 6, { fun: 5 });
        window.setTimeout(() => setSidekickHopping(false), 620);
        return;
      }

      switch (zone) {
        case 'head':
          setHeadSpinStars(true);
          setTemporaryMood('purring', 1400);
          tomAudio.playStarChime();
          tomAudio.playPurr();
          spawnParticle('★', 46, 20, 'text-amber-300');
          spawnParticle('♥', 54, 24, 'text-rose-400');
          showBubble('Purrrrr... cozy head rubs!');
          awardProgress(5, 8, { fun: 6 });
          window.setTimeout(() => setHeadSpinStars(false), 1400);
          break;
        case 'belly':
          setTemporaryMood('giggling', 1350);
          tomAudio.playGiggle();
          spawnParticle('HaHa!', 44, 48, 'text-amber-300');
          showBubble('Hehehe! That tickles!');
          awardProgress(6, 10, { fun: 8, energy: -2 });
          break;
        case 'nose':
          setTemporaryMood('surprised', 950);
          tomAudio.playBoop();
          spawnParticle('Boop!', 46, 28, 'text-pink-400');
          showBubble('Boop! Soft pink nose!');
          awardProgress(3, 5, { fun: 4 });
          break;
        case 'paws':
          setTemporaryMood('giggling', 1000);
          tomAudio.playBoop();
          spawnParticle('★', 42, 72, 'text-sky-300');
          showBubble('High five! Paw bump!');
          awardProgress(4, 6, { fun: 4 });
          break;
        case 'tail':
          setTemporaryMood('surprised', 1100);
          tomAudio.playMeow();
          spawnParticle('Meow!', 60, 56, 'text-amber-300');
          showBubble('Meeoow! Watch the swishing tail!');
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

  // --- Playroom Drum Kit ---
  const handleDrumHit = useCallback(
    (piece: 'bass' | 'snare' | 'tom' | 'cymbal') => {
      tomAudio.playDrum(piece);
      stageApiRef.current?.triggerDrumHit(piece);
      setTemporaryMood(piece === 'cymbal' ? 'surprised' : 'drumming', 750);
      setSidekickHopping(true);
      window.setTimeout(() => setSidekickHopping(false), 500);
      spawnParticle(piece === 'cymbal' ? '♫' : '♪', 36 + Math.random() * 28, 30, 'text-amber-300');
      awardProgress(5, 8, { fun: 7, energy: -1 });
      showBubble(
        piece === 'bass'
          ? 'BOOM! Big Bass Drum!'
          : piece === 'snare'
            ? 'Rat-a-tat Snare!'
            : piece === 'tom'
              ? 'Bouncy Floor Tom!'
              : 'CRASH! Shiny Gold Cymbal!'
      );
    },
    [awardProgress, setTemporaryMood, showBubble, spawnParticle]
  );

  // --- Kitchen Feeding (3D Plate Tap or Tray Drag) ---
  const handleFeedFood = useCallback(
    (food: FoodItem) => {
      snacksEatenRef.current++;
      if (food.isSpicy) {
        tomAudio.playFireBreath();
        stageApiRef.current?.triggerFireExplosion();
        setTemporaryMood('spicy_fire', 1800);
        setSidekickHopping(true);
        window.setTimeout(() => setSidekickHopping(false), 620);
        spawnParticle('🔥', 52, 34, 'text-orange-400');
        spawnParticle('🔥', 62, 28, 'text-red-500');
        showBubble('HOT! HOT! FIRE BREATH!!', 2200);
        awardProgress(food.coinReward, food.xpReward, {
          hunger: food.hungerBoost,
          fun: food.happinessBoost,
        });
      } else {
        tomAudio.playChomp();
        setTemporaryMood('eating', 1300);
        spawnParticle(food.emoji, 48, 34);
        spawnParticle('♥', 56, 26, 'text-rose-400');
        showBubble(`Yum! Tasty ${food.name}!`);
        awardProgress(food.coinReward, food.xpReward, {
          hunger: food.hungerBoost,
          fun: food.happinessBoost,
        });
      }

      if (snacksEatenRef.current % 4 === 0 && !food.isSpicy) {
        setProgress((prev) => ({
          ...prev,
          isSick: true,
          health: Math.max(45, prev.health - 35),
          stats: { ...prev.stats, hygiene: Math.max(25, prev.stats.hygiene - 20) },
        }));
        window.setTimeout(() => {
          showBubble('Ooh... tummy ache! Visit Care Room!', 2800);
        }, 1600);
      }
    },
    [awardProgress, setTemporaryMood, showBubble, spawnParticle]
  );

  const handleFoodTap3D = useCallback(
    (foodId: FoodId) => {
      const found = KITCHEN_FOODS.find((f) => f.id === foodId);
      if (found) handleFeedFood(found);
    },
    [handleFeedFood]
  );

  // Dragging food pointer listeners
  useEffect(() => {
    if (!draggingFood) return;
    const onMove = (e: PointerEvent) => {
      setDraggingFood((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
      if (stageContainerRef.current) {
        const rect = stageContainerRef.current.getBoundingClientRect();
        const hover =
          e.clientX > rect.left + rect.width * 0.2 &&
          e.clientX < rect.right - rect.width * 0.2 &&
          e.clientY > rect.top + rect.height * 0.14 &&
          e.clientY < rect.top + rect.height * 0.68;
        setIsFoodHoveringCat(hover);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (stageContainerRef.current) {
        const rect = stageContainerRef.current.getBoundingClientRect();
        const dropped =
          e.clientX > rect.left + rect.width * 0.18 &&
          e.clientX < rect.right - rect.width * 0.18 &&
          e.clientY > rect.top + rect.height * 0.12 &&
          e.clientY < rect.top + rect.height * 0.7;
        if (dropped) handleFeedFood(draggingFood.food);
      }
      setDraggingFood(null);
      setIsFoodHoveringCat(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [draggingFood, handleFeedFood]);

  // --- Dental Mode: Tooth Scrub & Stickers ---
  const handleToothScrub = useCallback(
    (toothIdx: number) => {
      tomAudio.playBrushScrub();
      setProgress((prev) => {
        const currentTooth = prev.teeth[toothIdx];
        if (!currentTooth || currentTooth.stain <= 0) return prev;
        const nextStain = Math.max(0, currentTooth.stain - 0.35);
        const justCleaned = currentTooth.stain > 0.08 && nextStain <= 0.08;
        const nextTeeth = prev.teeth.map((t, idx) =>
          idx === toothIdx ? { ...t, stain: nextStain } : t
        );
        if (justCleaned) {
          tomAudio.playStarChime();
          showBubble('Sparkly clean tooth! Add a sticker!');
        }
        return {
          ...prev,
          teeth: nextTeeth,
          coins: prev.coins + (justCleaned ? 8 : 1),
          xp: prev.xp + (justCleaned ? 10 : 2),
          stats: { ...prev.stats, hygiene: Math.min(100, prev.stats.hygiene + 4) },
        };
      });
    },
    [showBubble]
  );

  const handleToothSticker = useCallback(
    (toothIdx: number) => {
      if (dentalTool === 'toothbrush') return;
      const targetTooth = progress.teeth[toothIdx];
      if (!targetTooth) return;
      if (targetTooth.stain > 0.1) {
        showBubble('Brush the yellow stain off first!');
        return;
      }
      tomAudio.playStarChime();
      setProgress((prev) => ({
        ...prev,
        teeth: prev.teeth.map((t, idx) =>
          idx === toothIdx ? { ...t, sticker: dentalTool } : t
        ),
        coins: prev.coins + 6,
        xp: prev.xp + 8,
      }));
      showBubble(`Cute ${dentalTool} sticker placed!`);
    },
    [dentalTool, progress.teeth, showBubble]
  );

  // --- Doctor Mode ---
  const handleDoctorThermometer = () => {
    tomAudio.playThermometerBeep();
    if (progress.isSick) {
      showBubble('Beep! 102°F fever — use Ice Pack or Medicine!');
    } else {
      showBubble('Beep! 98.6°F — Purrfect temperature!');
      awardProgress(4, 6, { hygiene: 5 });
    }
  };

  const handleDoctorIcePack = () => {
    tomAudio.playBoop();
    setProgress((prev) => ({
      ...prev,
      health: Math.min(100, prev.health + 20),
    }));
    spawnParticle('❄️', 48, 22, 'text-sky-300');
    showBubble('So cool and refreshing!');
  };

  const handleDoctorMedicine = () => {
    tomAudio.playHealSparkle();
    setTemporaryMood('purring', 1400);
    spawnParticle('✨', 50, 26, 'text-emerald-300');
    setProgress((prev) => ({
      ...prev,
      isSick: false,
      health: 100,
    }));
    awardProgress(22, 28, { hygiene: 30, fun: 12 });
    showBubble('All healed! Health 100%! +22 Coins!');
  };

  // --- Bedroom Lamp ---
  const handleToggleLights = useCallback(() => {
    setIsLightsOff((prev) => {
      const next = !prev;
      if (next) {
        setMood('sleeping');
        tomAudio.startLullaby();
        showBubble('Goodnight... sweet lullaby dreams!', 2800);
      } else {
        setMood('idle');
        tomAudio.stopLullaby();
        tomAudio.playMeow();
        awardProgress(10, 15, { fun: 8 });
        showBubble('Good morning! Fully recharged!');
      }
      return next;
    });
  }, [awardProgress, showBubble]);

  // --- 3D Room Prop Actions ---
  const handleRoomAction = useCallback(
    (action: string) => {
      if (action === 'toggle_lamp') handleToggleLights();
      else if (action === 'open_dental') {
        setBathroomMode('dental');
        showBubble('Drag the rainbow toothbrush over stained teeth!');
      } else if (action === 'open_doctor') {
        setBathroomMode('doctor');
        showBubble('Check temperature & heal with medicine!');
      } else if (action === 'open_sky_plane') {
        tomAudio.playPlaneWhoosh();
        setActiveMiniGame('sky_plane_race');
      } else if (action === 'open_germ_blaster') {
        tomAudio.playCoin();
        setActiveMiniGame('germ_blaster');
      }
    },
    [handleToggleLights, showBubble]
  );

  // --- Wardrobe Unlock & Equip ---
  const handleUnlockOrToggleOutfit = (item: (typeof WARDROBE_CATALOG)[number]) => {
    const isUnlocked = progress.unlockedItems.includes(item.id);
    if (!isUnlocked) {
      if (progress.coins < item.price) return;
      tomAudio.playCoin();
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins - item.price,
        unlockedItems: [...prev.unlockedItems, item.id],
        equipped: { ...prev.equipped, [item.slot]: item.id },
      }));
      setTemporaryMood('giggling', 1000);
      showBubble(`Unlocked & wearing ${item.name}!`);
      return;
    }

    tomAudio.playStarChime();
    setProgress((prev) => {
      const currentlyEquipped = prev.equipped[item.slot] === item.id;
      return {
        ...prev,
        equipped: {
          ...prev.equipped,
          [item.slot]: currentlyEquipped ? 'none' : item.id,
        },
      };
    });
    setTemporaryMood('giggling', 850);
  };

  const handleResetOutfits = () => {
    setProgress((prev) => ({
      ...prev,
      equipped: { hat: 'none', eyewear: 'none', body: 'none' },
    }));
    tomAudio.playBoop();
  };

  const handleFinishMiniGame = useCallback(
    (game: MiniGameId, coinsEarned: number, xpEarned: number, score: number) => {
      awardProgress(coinsEarned, xpEarned, { yard: 22, fun: 16, energy: -6 });
      setProgress((prev) => ({
        ...prev,
        skyPlaneBest:
          game === 'sky_plane_race' ? Math.max(prev.skyPlaneBest, score) : prev.skyPlaneBest,
        germBlasterBest:
          game === 'germ_blaster' ? Math.max(prev.germBlasterBest, score) : prev.germBlasterBest,
      }));
    },
    [awardProgress]
  );

  return (
    <div
      ref={stageContainerRef}
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col bg-slate-900 select-none"
    >
      {/* Full-Viewport 3D Pixar-Style WebGL Stage */}
      <PetStage3D
        room={activeRoom}
        mood={mood}
        mouthOpen={mouthOpen}
        equipped={progress.equipped}
        teeth={progress.teeth}
        bathroomMode={bathroomMode}
        dentalTool={dentalTool}
        isLightsOff={isLightsOff}
        isSick={progress.isSick}
        isFoodHovering={isFoodHoveringCat}
        headSpinStars={headSpinStars}
        sidekickHopping={sidekickHopping}
        onZoneTap={handleZoneTap}
        onDrumTap={handleDrumHit}
        onFoodTap3D={handleFoodTap3D}
        onToothScrub={handleToothScrub}
        onToothSticker={handleToothSticker}
        onRoomAction={handleRoomAction}
        stageApiRef={stageApiRef}
      />

      {/* Top Glossy HUD Bar */}
      <TopHud
        level={progress.level}
        xp={progress.xp}
        xpToNext={xpToNext}
        coins={progress.coins}
        muted={muted}
        onOpenWardrobe={() => setWardrobeOpen((o) => !o)}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          tomAudio.setMuted(next);
        }}
      />

      {/* Floating Speech Bubble & 2D Particle Overlay */}
      <div className="relative z-20 flex-1 pointer-events-none">
        {speechBubble && (
          <div
            role="status"
            aria-live="polite"
            className="absolute top-2 left-1/2 -translate-x-1/2 max-w-[270px] sm:max-w-xs px-4 py-2 bg-white border-2 border-purple-200 rounded-2xl shadow-lg text-center"
          >
            <p className="font-display text-sm font-semibold text-slate-900 leading-snug">
              {speechBubble}
            </p>
          </div>
        )}

        {/* Always-Active Voice Mimicry Toggle */}
        <div className="pointer-events-auto absolute top-2 left-3 sm:left-5 flex flex-col items-start gap-1.5">
          <button
            type="button"
            onClick={() => void handleToggleAlwaysMic()}
            aria-label={micAlwaysOn ? 'Turn off microphone' : 'Turn on voice mimicry microphone'}
            className={`glossy-btn px-3.5 py-2 rounded-full border-2 border-white flex items-center gap-2 font-display text-xs font-bold cursor-pointer ${
              micAlwaysOn
                ? 'bg-gradient-to-b from-lime-400 to-green-600 text-slate-950'
                : 'bg-slate-950/75 text-white'
            }`}
          >
            {micAlwaysOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-rose-400" />}
            <span>{micAlwaysOn ? 'Listening' : 'Talk Mic'}</span>
          </button>

          {micAlwaysOn && (
            <div className="w-24 h-2 bg-slate-950/70 rounded-full overflow-hidden border border-white/40 p-0.5">
              <div
                className="h-full bg-lime-400 rounded-full transition-transform duration-75 origin-left"
                style={{ transform: `scaleX(${Math.max(0.08, inputLevel)})` }}
              />
            </div>
          )}

          {micWarning && (
            <div className="px-2.5 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-semibold shadow max-w-[180px]">
              {micWarning}
            </div>
          )}
        </div>

        {/* Floating Emoji/Text Particles */}
        {particles.map((p) => (
          <span
            key={p.id}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={`absolute text-2xl sm:text-3xl font-display font-bold animate-float-up drop-shadow ${p.colorClass ?? 'text-amber-300'}`}
          >
            {p.symbol}
          </span>
        ))}
      </div>

      {/* Room-Specific Interactive Props Toolbar */}
      <RoomPropsBar
        room={activeRoom}
        bathroomMode={bathroomMode}
        dentalTool={dentalTool}
        isLightsOff={isLightsOff}
        isSick={progress.isSick}
        health={progress.health}
        skyPlaneBest={progress.skyPlaneBest}
        germBlasterBest={progress.germBlasterBest}
        onDrumHit={handleDrumHit}
        onFeedFood={handleFeedFood}
        onFoodDragStart={(food, x, y) => setDraggingFood({ food, x, y })}
        onSetBathroomMode={(mode) => {
          setBathroomMode(mode);
          if (mode === 'dental') {
            showBubble('Drag brush over stained teeth, then place stickers!');
          } else if (mode === 'doctor') {
            showBubble('Check temperature and cure fever!');
          }
        }}
        onSelectDentalTool={setDentalTool}
        onDoctorThermometer={handleDoctorThermometer}
        onDoctorIcePack={handleDoctorIcePack}
        onDoctorMedicine={handleDoctorMedicine}
        onToggleLights={handleToggleLights}
        onOpenMiniGame={(g) => setActiveMiniGame(g)}
      />

      {/* Bottom 5-Room Glossy Circular Dock */}
      <BottomNav
        activeRoom={activeRoom}
        stats={progress.stats}
        isSick={progress.isSick}
        onSelectRoom={(room) => {
          setActiveRoom(room);
          tomAudio.playBoop();
          if (room === 'yard') showBubble('Tap the Toy Plane or Trophy to play mini-games!');
          else if (room === 'playroom') showBubble('Tap the 3D drums or bass to jam!');
          else if (room === 'kitchen') showBubble('Tap or drag food from the plates to feed me!');
        }}
      />

      {/* Dragging Food Preview */}
      {draggingFood && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 text-6xl drop-shadow-2xl"
          style={{ left: draggingFood.x, top: draggingFood.y }}
        >
          {draggingFood.food.emoji}
        </div>
      )}

      {/* 3D Wardrobe & Coin Shop Drawer */}
      <WardrobeModal
        isOpen={wardrobeOpen}
        coins={progress.coins}
        unlockedItems={progress.unlockedItems}
        equipped={progress.equipped}
        onUnlockOrToggle={handleUnlockOrToggleOutfit}
        onResetOutfits={handleResetOutfits}
        onClose={() => setWardrobeOpen(false)}
      />

      {/* Full-Screen Mini-Games Modal */}
      <MiniGamesModal
        activeGame={activeMiniGame}
        skyPlaneBest={progress.skyPlaneBest}
        germBlasterBest={progress.germBlasterBest}
        onSelectGame={(g) => setActiveMiniGame(g)}
        onClose={() => setActiveMiniGame(null)}
        onFinishRound={handleFinishMiniGame}
      />
    </div>
  );
}

export default App;
