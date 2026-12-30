import React from 'react';

export interface EvalBarProps {
  evalCp: number; // From White's perspective
  mate?: number | null; // Positive = White mates in N, Negative = Black mates in N
  flipped?: boolean; // True when playing/viewing from Black's perspective
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

function evalToWhitePct(evalCp: number, mate?: number | null): number {
  if (typeof mate === 'number' && mate !== 0) {
    return mate > 0 ? 100 : 0;
  }
  // Smooth logistic curve matching Lichess/Chess.com feel
  const clamped = Math.max(-1500, Math.min(1500, evalCp));
  const pct = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
  return Math.max(4, Math.min(96, pct));
}

function formatEvalText(evalCp: number, mate?: number | null): string {
  if (typeof mate === 'number' && mate !== 0) {
    return `M${Math.abs(mate)}`;
  }
  const pawns = evalCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return pawns > 0 ? `+${pawns.toFixed(1)}` : pawns.toFixed(1);
}

export const EvalBar: React.FC<EvalBarProps> = ({
  evalCp,
  mate = null,
  flipped = false,
  orientation = 'vertical',
  className = '',
}) => {
  const whitePct = evalToWhitePct(evalCp, mate);
  const whiteAhead = typeof mate === 'number' && mate !== 0 ? mate > 0 : evalCp >= 0;
  const label = formatEvalText(evalCp, mate);

  if (orientation === 'horizontal') {
    return (
      <div
        className={`eval-bar-horizontal ${className}`}
        role="meter"
        aria-label={`Position evaluation ${label}`}
        aria-valuenow={Math.round(whitePct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="eval-bar-horizontal-fill"
          style={{ width: `${whitePct}%` }}
        />
        <span
          className={`eval-bar-horizontal-label ${whiteAhead ? 'white-adv' : 'black-adv'}`}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`eval-bar-vertical ${className}`}
      role="meter"
      aria-label={`Position evaluation ${label}`}
      aria-valuenow={Math.round(whitePct)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        justifyContent: flipped ? 'flex-start' : 'flex-end',
      }}
    >
      <div
        className="eval-bar-vertical-fill"
        style={{ height: `${whitePct}%` }}
      />
      <span
        className={`eval-bar-vertical-label ${whiteAhead ? 'white-adv' : 'black-adv'}`}
        style={
          flipped
            ? whiteAhead
              ? { top: 4, bottom: 'auto', color: '#17181b' }
              : { bottom: 4, top: 'auto', color: '#f3efe6' }
            : whiteAhead
              ? { bottom: 4, top: 'auto', color: '#17181b' }
              : { top: 4, bottom: 'auto', color: '#f3efe6' }
        }
      >
        {label}
      </span>
    </div>
  );
};

export default EvalBar;
