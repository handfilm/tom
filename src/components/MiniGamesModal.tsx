import React from 'react';
import { Flashlight, Plane, X } from 'lucide-react';
import { MiniGameId } from '../types/game';
import { SkyPlaneGame } from './SkyPlaneGame';
import { GermBlasterGame } from './GermBlasterGame';

interface MiniGamesModalProps {
  activeGame: MiniGameId | null;
  skyPlaneBest: number;
  germBlasterBest: number;
  onSelectGame: (game: MiniGameId) => void;
  onClose: () => void;
  onFinishRound: (game: MiniGameId, coinsEarned: number, xpEarned: number, score: number) => void;
}

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  activeGame,
  skyPlaneBest,
  germBlasterBest,
  onSelectGame,
  onClose,
  onFinishRound,
}) => {
  if (!activeGame) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-label="Mini-Games Hub"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border-4 border-white shadow-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 bg-black/25 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onSelectGame('sky_plane_race')}
              className={`px-3 py-1.5 rounded-lg font-display text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeGame === 'sky_plane_race'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Sky Plane Race</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectGame('germ_blaster')}
              className={`px-3 py-1.5 rounded-lg font-display text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeGame === 'germ_blaster'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Flashlight className="w-3.5 h-3.5" />
              <span>Germ Blaster</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini-game"
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 sm:p-4 bg-slate-50">
          {activeGame === 'sky_plane_race' ? (
            <SkyPlaneGame
              bestScore={skyPlaneBest}
              onFinishRound={(coins, xp, score) =>
                onFinishRound('sky_plane_race', coins, xp, score)
              }
            />
          ) : (
            <GermBlasterGame
              bestScore={germBlasterBest}
              onFinishRound={(coins, xp, score) =>
                onFinishRound('germ_blaster', coins, xp, score)
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};
