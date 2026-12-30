import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import type { PieceColor } from '../lib/types';

export interface ClockBarProps {
  whiteName?: string;
  blackName?: string;
  whiteRating?: number | string;
  blackRating?: number | string;
  whiteSec: number;
  blackSec: number;
  activeTurn: PieceColor | null;
  playerColor?: PieceColor;
  moveNumber?: number;
  isRapid10?: boolean;
  compact?: boolean;
}

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export interface RapidCheckpointStatus {
  label: string;
  targetSec: number;
  state: 'ok' | 'behind' | 'danger';
  message: string;
}

export function getRapid10Checkpoint(moveNumber: number, remainingSec: number): RapidCheckpointStatus {
  if (moveNumber <= 10) {
    const target = 9 * 60; // M10 >= 9:00
    const diff = remainingSec - target;
    return {
      label: 'M10 ≥ 9:00',
      targetSec: target,
      state: remainingSec < 8 * 60 ? 'danger' : diff >= 0 ? 'ok' : 'behind',
      message:
        diff >= 0
          ? `On pace (${formatClock(remainingSec)} left · M10 target ≥ 9:00)`
          : `Speed up slightly (${formatClock(Math.abs(diff))} behind M10 ≥ 9:00)`,
    };
  }
  if (moveNumber <= 20) {
    const target = 5 * 60 + 30; // M20 >= 5:30
    const diff = remainingSec - target;
    return {
      label: 'M20 ≥ 5:30',
      targetSec: target,
      state: remainingSec < 4 * 60 + 30 ? 'danger' : diff >= 0 ? 'ok' : 'behind',
      message:
        diff >= 0
          ? `Healthy bank (M20 target ≥ 5:30)`
          : `Watch clock (${formatClock(Math.abs(diff))} under M20 ≥ 5:30)`,
    };
  }
  const target = 2 * 60 + 30; // M30 >= 2:30
  const diff = remainingSec - target;
  return {
    label: 'M30 ≥ 2:30',
    targetSec: target,
    state: remainingSec < 90 ? 'danger' : diff >= 0 ? 'ok' : 'behind',
    message:
      diff >= 0
        ? `Endgame bank safe (M30 target ≥ 2:30)`
        : `Time scramble! (${formatClock(Math.abs(diff))} under M30 ≥ 2:30)`,
  };
}

export const ClockBar: React.FC<ClockBarProps> = ({
  whiteName = 'White',
  blackName = 'Black',
  whiteRating,
  blackRating,
  whiteSec,
  blackSec,
  activeTurn,
  playerColor = 'w',
  moveNumber = 1,
  isRapid10 = true,
  compact = false,
}) => {
  const playerSec = playerColor === 'w' ? whiteSec : blackSec;
  const checkpoint = isRapid10 ? getRapid10Checkpoint(moveNumber, playerSec) : null;

  const topIsWhite = playerColor === 'b';
  const top = topIsWhite
    ? { name: whiteName, rating: whiteRating, sec: whiteSec, color: 'w' as PieceColor }
    : { name: blackName, rating: blackRating, sec: blackSec, color: 'b' as PieceColor };
  const bottom = topIsWhite
    ? { name: blackName, rating: blackRating, sec: blackSec, color: 'b' as PieceColor }
    : { name: whiteName, rating: whiteRating, sec: whiteSec, color: 'w' as PieceColor };

  const renderRow = (side: typeof top) => {
    const isActive = activeTurn === side.color;
    const isLow = side.sec <= 60;
    return (
      <div className="clock-row" style={compact ? { padding: '4px 8px' } : undefined}>
        <div className="clock-player">
          <span className={`clock-dot ${side.color === 'w' ? 'white' : 'black'}`} />
          <span className="clock-name">{side.name}</span>
          {side.rating !== undefined && side.rating !== '' && (
            <span className="clock-rating">({side.rating})</span>
          )}
        </div>
        <div className={`clock-face ${isLow ? 'low' : isActive ? 'active' : ''}`}>
          {formatClock(side.sec)}
        </div>
      </div>
    );
  };

  return (
    <div className="clock-strip">
      {renderRow(top)}
      {renderRow(bottom)}
      {checkpoint && (
        <div className={`clock-checkpoint-bar ${checkpoint.state}`}>
          <span className="row" style={{ gap: 5, minWidth: 0 }}>
            {checkpoint.state === 'ok' ? (
              <CheckCircle2 size={13} />
            ) : checkpoint.state === 'behind' ? (
              <Clock size={13} />
            ) : (
              <AlertTriangle size={13} />
            )}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {checkpoint.message}
            </span>
          </span>
          <span className="font-mono" style={{ fontSize: 10.5, flexShrink: 0 }}>
            M10 9:00 · M20 5:30 · M30 2:30
          </span>
        </div>
      )}
    </div>
  );
};

export default ClockBar;
