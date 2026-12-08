export type RoomId = 'playroom' | 'kitchen' | 'bathroom' | 'bedroom' | 'yard';

export type ClothingItemId =
  | 'red_smile_shirt'
  | 'straw_hat'
  | 'crown'
  | 'sunglasses'
  | 'superhero_cape';

export interface EquippedItems {
  hat: 'none' | 'straw_hat' | 'crown';
  eyewear: 'none' | 'sunglasses';
  body: 'none' | 'red_smile_shirt' | 'superhero_cape';
}

export type TomMood =
  | 'idle'
  | 'listening'
  | 'talking'
  | 'purring'
  | 'giggling'
  | 'eating'
  | 'spicy_fire'
  | 'surprised'
  | 'dental'
  | 'drumming'
  | 'sick'
  | 'sleeping';

export type TomZone = 'head' | 'nose' | 'belly' | 'paws' | 'tail' | 'sidekick';

export type FoodId = 'macaron' | 'kiwi' | 'burger' | 'chili';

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

export type BathroomMode = 'idle' | 'dental' | 'doctor';

export type DentalTool = 'toothbrush' | 'star' | 'heart' | 'gem' | 'gold_tooth';

export type ToothStickerType = 'none' | 'star' | 'heart' | 'gem' | 'gold_tooth';

export interface ToothState {
  stain: number; // 0 (clean) to 1 (stained)
  sticker: ToothStickerType;
}

export type MiniGameId = 'sky_plane_race' | 'germ_blaster';

export interface PetStats {
  fun: number;      // Playroom meter (0-100)
  hunger: number;   // Kitchen meter (0-100)
  hygiene: number;  // Bathroom/Doctor meter (0-100)
  energy: number;   // Bedroom sleep meter (0-100)
  yard: number;     // Yard / Mini-games meter (0-100)
}

export interface GameProgress {
  level: number;
  xp: number;
  coins: number;
  unlockedItems: ClothingItemId[];
  equipped: EquippedItems;
  stats: PetStats;
  isSick: boolean;
  health: number; // 0-100 for Doctor mode
  teeth: ToothState[]; // 10 front teeth (5 upper + 5 lower)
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
