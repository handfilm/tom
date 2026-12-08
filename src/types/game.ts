export type RoomId = 'playroom' | 'kitchen' | 'bathroom' | 'bedroom' | 'arcade';

export type OutfitId = 'none' | 'straw_hat' | 'crown' | 'superhero_cape';

export type TomMood =
  | 'idle'
  | 'listening'
  | 'talking'
  | 'purring'
  | 'giggling'
  | 'eating'
  | 'spicy_fire'
  | 'surprised'
  | 'brushing'
  | 'sick'
  | 'sleeping';

export type TomZone = 'head' | 'nose' | 'belly' | 'paws' | 'tail' | 'sidekick';

export type FoodId = 'cupcake' | 'kiwi' | 'burger' | 'chili';

export interface FoodItem {
  id: FoodId;
  name: string;
  emoji: string;
  hungerBoost: number;
  happinessBoost: number;
  xpReward: number;
  coinReward: number;
  isSpicy?: boolean;
}

export type BathroomMode = 'idle' | 'toothbrush' | 'doctor';

export type MiniGameId = 'sky_plane' | 'germ_blaster';

export interface PetStats {
  fun: number;      // Playroom meter (0-100)
  hunger: number;   // Kitchen meter (0-100)
  hygiene: number;  // Bathroom/Health meter (0-100)
  energy: number;   // Bedroom sleep meter (0-100)
  arcade: number;   // Arcade excitement/daily play meter (0-100)
}

export interface GameProgress {
  level: number;
  xp: number;
  coins: number;
  outfit: OutfitId;
  stats: PetStats;
  isSick: boolean;
  teethSparkle: number; // 0 to 5 star stickers
  skyPlaneBest: number;
  germBlasterBest: number;
}

export interface FloatingParticle {
  id: number;
  symbol: string;
  x: number;
  y: number;
  colorClass?: string;
}
