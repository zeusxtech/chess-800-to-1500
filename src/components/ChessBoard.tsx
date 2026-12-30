import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { PIECE_INNER_SVG, pieceCodeFromChessJs } from '../lib/pieces';
import type { BoardTheme, PieceColor, SquareArrow } from '../lib/types';

export interface BoardMovePayload {
  from: string;
  to: string;
  promotion?: 'q' | 'r' | 'b' | 'n';
  san: string;
  uci: string;
}

export interface ChessBoardProps {
  fen: string;
  orientation?: PieceColor;
  flipped?: boolean;
  interactive?: boolean;
  disabled?: boolean;
  allowedColor?: PieceColor | 'both' | 'none';
  onMove?: (move: BoardMovePayload) => boolean | void;
  lastMove?: { from: string; to: string } | null;
  arrows?: SquareArrow[];
  theme?: BoardTheme;
  showCoordinates?: boolean;
  showLegalDots?: boolean;
  highlightSquares?: Record<string, string>;
  badge?: string;
  shakeKey?: number | string;
  className?: string;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const ARROW_COLORS: Record<NonNullable<SquareArrow['color']>, string> = {
  gold: 'rgba(226, 169, 59, 0.88)',
  green: 'rgba(78, 178, 118, 0.88)',
  red: 'rgba(224, 90, 82, 0.9)',
  blue: 'rgba(95, 152, 224, 0.88)',
};

function squareToCoord(sq: string, viewOrient: PieceColor): { x: number; y: number } {
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = 8 - Number(sq[1]);
  if (fileIdx < 0 || Number.isNaN(rankIdx)) return { x: 0, y: 0 };
  if (viewOrient === 'w') {
    return { x: fileIdx + 0.5, y: rankIdx + 0.5 };
  }
  return { x: 7 - fileIdx + 0.5, y: 7 - rankIdx + 0.5 };
}

function pointToSquare(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  viewOrient: PieceColor
): Square | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  const rx = (clientX - rect.left) / rect.width;
  const ry = (clientY - rect.top) / rect.height;
  if (rx < 0 || rx >= 1 || ry < 0 || ry >= 1) return null;
  const col = Math.floor(rx * 8);
  const row = Math.floor(ry * 8);
  const fileIdx = viewOrient === 'w' ? col : 7 - col;
  const rankIdx = viewOrient === 'w' ? row : 7 - row;
  const file = FILES[fileIdx];
  const rank = RANKS[rankIdx];
  if (!file || !rank) return null;
  return `${file}${rank}` as Square;
}

function renderPieceSvg(code: string) {
  const inner = PIECE_INNER_SVG[code];
  if (!inner) return null;
  return (
    <svg
      viewBox="0 0 45 45"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

interface PendingPromo {
  from: Square;
  to: Square;
  color: PieceColor;
}

interface DragState {
  square: Square;
  code: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  squareSize: number;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation,
  flipped = false,
  interactive = true,
  disabled = false,
  allowedColor = 'both',
  onMove,
  lastMove = null,
  arrows = [],
  theme = 'emerald',
  showCoordinates = true,
  showLegalDots = true,
  highlightSquares,
  badge,
  shakeKey,
  className = '',
}) => {
  const viewOrient: PieceColor = orientation ?? (flipped ? 'b' : 'w');
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [pendingPromo, setPendingPromo] = useState<PendingPromo | null>(null);
  const [shaking, setShaking] = useState(false);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  // Clear selection when position changes
  useEffect(() => {
    setSelected(null);
    setDrag(null);
    setPendingPromo(null);
  }, [fen]);

  // Shake effect when shakeKey changes
  useEffect(() => {
    if (shakeKey === undefined || shakeKey === 0 || shakeKey === '') return;
    setShaking(false);
    const raf = requestAnimationFrame(() => setShaking(true));
    const timer = window.setTimeout(() => setShaking(false), 350);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [shakeKey]);

  const canInteract = interactive && !disabled && Boolean(onMove) && allowedColor !== 'none';

  const canMovePiece = useCallback(
    (pieceColor: PieceColor): boolean => {
      if (!canInteract) return false;
      if (pieceColor !== chess.turn()) return false;
      if (allowedColor !== 'both' && pieceColor !== allowedColor) return false;
      return true;
    },
    [canInteract, chess, allowedColor]
  );

  const legalMovesForSelected = useMemo(() => {
    const activeSq = drag?.square ?? selected;
    if (!activeSq || !canInteract) return [] as Array<{ to: Square; isCapture: boolean; isPromo: boolean }>;
    const piece = chess.get(activeSq);
    if (!piece || !canMovePiece(piece.color)) return [];
    try {
      const moves = chess.moves({ square: activeSq, verbose: true });
      const seen = new Set<string>();
      const out: Array<{ to: Square; isCapture: boolean; isPromo: boolean }> = [];
      for (const m of moves) {
        if (seen.has(m.to)) continue;
        seen.add(m.to);
        out.push({
          to: m.to,
          isCapture: m.flags.includes('c') || m.flags.includes('e'),
          isPromo: Boolean(m.promotion),
        });
      }
      return out;
    } catch {
      return [];
    }
  }, [chess, selected, drag, canInteract, canMovePiece]);

  const legalMap = useMemo(() => {
    const map = new Map<string, { isCapture: boolean; isPromo: boolean }>();
    for (const m of legalMovesForSelected) {
      map.set(m.to, { isCapture: m.isCapture, isPromo: m.isPromo });
    }
    return map;
  }, [legalMovesForSelected]);

  const checkSquare = useMemo((): Square | null => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          return `${FILES[c]}${RANKS[r]}` as Square;
        }
      }
    }
    return null;
  }, [chess]);

  const attemptMove = useCallback(
    (from: Square, to: Square, explicitPromo?: 'q' | 'r' | 'b' | 'n') => {
      if (!onMove || !canInteract) return;
      const piece = chess.get(from);
      if (!piece || !canMovePiece(piece.color)) return;

      const moves = chess.moves({ square: from, verbose: true }).filter((m) => m.to === to);
      if (moves.length === 0) return;

      const isPromo = moves.some((m) => Boolean(m.promotion));
      if (isPromo && !explicitPromo) {
        setPendingPromo({ from, to, color: piece.color });
        return;
      }

      const clone = new Chess(chess.fen());
      const promotion = isPromo ? explicitPromo ?? 'q' : undefined;
      try {
        const res = clone.move({ from, to, promotion });
        if (!res) return;
        const uci = `${res.from}${res.to}${res.promotion ?? ''}`;
        onMove({
          from: res.from,
          to: res.to,
          promotion: res.promotion as 'q' | 'r' | 'b' | 'n' | undefined,
          san: res.san,
          uci,
        });
      } catch {
        // Ignore invalid move attempt
      } finally {
        setSelected(null);
        setPendingPromo(null);
      }
    },
    [onMove, canInteract, chess, canMovePiece]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canInteract || pendingPromo) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const frame = frameRef.current;
      if (!frame) return;
      const rect = frame.getBoundingClientRect();
      const sq = pointToSquare(e.clientX, e.clientY, rect, viewOrient);
      if (!sq) return;

      const piece = chess.get(sq);

      // If tapping a legal destination square for an already-selected piece, move immediately on down/up
      if (selected && selected !== sq && legalMap.has(sq)) {
        e.preventDefault();
        attemptMove(selected, sq);
        return;
      }

      if (piece && canMovePiece(piece.color)) {
        e.preventDefault();
        try {
          frame.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture errors
        }
        setSelected((prev) => (prev === sq ? sq : sq));
        setDrag({
          square: sq,
          code: pieceCodeFromChessJs(piece),
          startX: e.clientX,
          startY: e.clientY,
          x: e.clientX,
          y: e.clientY,
          moved: false,
          squareSize: rect.width / 8,
        });
      } else {
        setSelected(null);
      }
    },
    [canInteract, pendingPromo, viewOrient, chess, selected, legalMap, attemptMove, canMovePiece]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setDrag((prev) => {
      if (!prev) return null;
      const dx = e.clientX - prev.startX;
      const dy = e.clientY - prev.startY;
      const moved = prev.moved || Math.hypot(dx, dy) >= 6;
      return {
        ...prev,
        x: e.clientX,
        y: e.clientY,
        moved,
      };
    });
  }, []);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const activeDrag = drag;
      if (!activeDrag) return;
      setDrag(null);
      const frame = frameRef.current;
      if (!frame) return;
      try {
        if (frame.hasPointerCapture(e.pointerId)) {
          frame.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      if (!activeDrag.moved) {
        // Tap gesture: piece stays selected
        return;
      }
      const rect = frame.getBoundingClientRect();
      const target = pointToSquare(e.clientX, e.clientY, rect, viewOrient);
      if (target && target !== activeDrag.square) {
        attemptMove(activeDrag.square, target);
      } else {
        setSelected(null);
      }
    },
    [drag, viewOrient, attemptMove]
  );

  const handlePointerCancel = useCallback(() => {
    setDrag(null);
  }, []);

  const squares = useMemo(() => {
    const board = chess.board();
    const list: Array<{
      sq: Square;
      isLight: boolean;
      pieceCode: string | null;
      rankLabel: string | null;
      fileLabel: string | null;
    }> = [];

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const boardRow = viewOrient === 'w' ? row : 7 - row;
        const boardCol = viewOrient === 'w' ? col : 7 - col;
        const file = FILES[boardCol];
        const rank = RANKS[boardRow];
        const sq = `${file}${rank}` as Square;
        const isLight = (boardRow + boardCol) % 2 === 0;
        const p = board[boardRow][boardCol];
        list.push({
          sq,
          isLight,
          pieceCode: p ? pieceCodeFromChessJs(p) : null,
          rankLabel: showCoordinates && col === 0 ? rank : null,
          fileLabel: showCoordinates && row === 7 ? file : null,
        });
      }
    }
    return list;
  }, [chess, viewOrient, showCoordinates]);

  const promoChoices: Array<{ piece: 'q' | 'r' | 'b' | 'n'; label: string }> = [
    { piece: 'q', label: 'Queen' },
    { piece: 'r', label: 'Rook' },
    { piece: 'b', label: 'Bishop' },
    { piece: 'n', label: 'Knight' },
  ];

  return (
    <>
      <div
        ref={frameRef}
        className={`board-frame ${shaking ? 'shake' : ''} ${className}`}
        data-board-theme={theme}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        role="region"
        aria-label="Interactive chessboard"
      >
        <div className="board-grid">
          {squares.map(({ sq, isLight, pieceCode, rankLabel, fileLabel }) => {
            const isLast = Boolean(lastMove && (lastMove.from === sq || lastMove.to === sq));
            const isSelected = selected === sq;
            const isCheck = checkSquare === sq;
            const legal = legalMap.get(sq);
            const isDragOrigin = Boolean(drag?.moved && drag.square === sq);
            const customTint = highlightSquares?.[sq];

            return (
              <div
                key={sq}
                className={[
                  'board-square',
                  isLight ? 'light' : 'dark',
                  isLast ? 'last-move' : '',
                  isSelected ? 'selected' : '',
                  isCheck ? 'in-check' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                data-square={sq}
                style={customTint ? { boxShadow: `inset 0 0 0 999px ${customTint}` } : undefined}
              >
                {rankLabel && <span className="sq-coord rank">{rankLabel}</span>}
                {fileLabel && <span className="sq-coord file">{fileLabel}</span>}

                {pieceCode && (
                  <div className={`board-piece-wrap ${isDragOrigin ? 'dragging-origin' : ''}`}>
                    {renderPieceSvg(pieceCode)}
                  </div>
                )}

                {showLegalDots && legal && !legal.isCapture && <span className="legal-dot" />}
                {showLegalDots && legal && legal.isCapture && <span className="legal-ring" />}
              </div>
            );
          })}
        </div>

        {/* Crisp Vector SVG Arrows Overlay */}
        {arrows.length > 0 && (
          <svg
            className="board-arrows-svg"
            viewBox="0 0 8 8"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {arrows.map((arrow, idx) => {
              const from = squareToCoord(arrow.from, viewOrient);
              const to = squareToCoord(arrow.to, viewOrient);
              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const len = Math.hypot(dx, dy);
              if (len < 0.1) return null;
              const ux = dx / len;
              const uy = dy / len;
              const headLen = 0.34;
              const headWidth = 0.24;
              const startX = from.x + ux * 0.2;
              const startY = from.y + uy * 0.2;
              const endX = to.x - ux * headLen;
              const endY = to.y - uy * headLen;
              const tipX = to.x - ux * 0.06;
              const tipY = to.y - uy * 0.06;
              const px = -uy;
              const py = ux;
              const p1 = `${tipX},${tipY}`;
              const p2 = `${endX + px * headWidth},${endY + py * headWidth}`;
              const p3 = `${endX - px * headWidth},${endY - py * headWidth}`;
              const color = ARROW_COLORS[arrow.color ?? 'gold'];

              return (
                <g key={`${arrow.from}-${arrow.to}-${idx}`}>
                  <line
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke={color}
                    strokeWidth={0.145}
                    strokeLinecap="round"
                  />
                  <polygon points={`${p1} ${p2} ${p3}`} fill={color} />
                </g>
              );
            })}
          </svg>
        )}

        {badge && <span className="board-badge-corner">{badge}</span>}
      </div>

      {/* Floating Drag Ghost */}
      {drag?.moved && (
        <div
          className="board-drag-ghost"
          style={{
            left: drag.x,
            top: drag.y,
            width: drag.squareSize * 1.05,
            height: drag.squareSize * 1.05,
          }}
        >
          {renderPieceSvg(drag.code)}
        </div>
      )}

      {/* Promotion Bottom Sheet Modal */}
      {pendingPromo && (
        <div
          className="promo-backdrop"
          onClick={() => setPendingPromo(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Choose promotion piece"
        >
          <div className="promo-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row-between">
              <span className="section-title">Promote pawn</span>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setPendingPromo(null)}
              >
                Cancel
              </button>
            </div>
            <div className="promo-grid">
              {promoChoices.map(({ piece, label }) => (
                <button
                  key={piece}
                  type="button"
                  className="promo-choice"
                  onClick={() => attemptMove(pendingPromo.from, pendingPromo.to, piece)}
                >
                  {renderPieceSvg(`${pendingPromo.color}${piece.toUpperCase()}`)}
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-2)' }}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChessBoard;
