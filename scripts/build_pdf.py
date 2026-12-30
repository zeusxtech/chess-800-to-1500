#!/usr/bin/env python3
"""
Builds "The 30-Day 800 -> 1500 Chess Bible" master PDF for bharatschess.

Reads single-source-of-truth JSON files from ../data/:
  - bharat_report.json
  - bharat_blunders.json
  - openings.json
  - endgames.json
  - puzzles.json
  - curriculum.json
  - resources.json

Renders inline crisp vector Staunton (cburnett) SVG chessboards via python-chess,
editorial HTML/CSS print pages (@page A4), and exports via headless google-chrome.
Runs a 2-pass build so the Table of Contents shows exact rendered page numbers.
"""

from __future__ import annotations

import html
import json
import math
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

import chess
import chess.svg

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"
OUTPUT_PDF = REPO_ROOT / "public" / "downloads" / "the-30-day-800-to-1500-chess-bible.pdf"

# ---------------------------------------------------------------------------
# Theme palettes for vector SVG chessboards
# ---------------------------------------------------------------------------

BOARD_THEMES: Dict[str, Dict[str, str]] = {
    "emerald": {
        "light": "#f0e9d6",
        "dark": "#6d9267",
        "last_light": "#e4d27d",
        "last_dark": "#9eb04f",
        "border": "#2b3829",
        "coord_light": "#55744f",
        "coord_dark": "#f2ecdc",
    },
    "walnut": {
        "light": "#f0e4cd",
        "dark": "#9a724d",
        "last_light": "#e7cb77",
        "last_dark": "#ba9242",
        "border": "#3c2a1b",
        "coord_light": "#7b5839",
        "coord_dark": "#f4ead7",
    },
    "slate": {
        "light": "#e4e8ee",
        "dark": "#627386",
        "last_light": "#dfd283",
        "last_dark": "#92a25d",
        "border": "#26303b",
        "coord_light": "#4c5c6e",
        "coord_dark": "#eef2f6",
    },
}

ARROW_COLORS: Dict[str, str] = {
    "gold": "#c48520",
    "green": "#2b7f4d",
    "red": "#c0392b",
    "blue": "#2e6aa8",
}

# Pre-clean cburnett Staunton SVG piece definitions from python-chess (remove id attrs
# so zero duplicate SVG IDs ever occur across 100+ diagrams in the same HTML document).
CLEAN_PIECES: Dict[str, str] = {}
for _sym, _svg in chess.svg.PIECES.items():
    cleaned = re.sub(r'\s+id="[^"]*"', "", _svg)
    # Slightly soften pure black/white for refined editorial print contrast
    cleaned = cleaned.replace('fill="#fff"', 'fill="#fcfaf3"').replace('fill="#000"', 'fill="#181b20"')
    cleaned = cleaned.replace('stroke="#000"', 'stroke="#181b20"')
    CLEAN_PIECES[_sym] = cleaned

FILES = "abcdefgh"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def esc(value: Any) -> str:
    return html.escape("" if value is None else str(value), quote=True)


def load_json(name: str) -> Any:
    path = DATA_DIR / name
    if not path.exists():
        raise FileNotFoundError(f"Missing required data file: {path}")
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def parse_square_center(sq_name: str, sq_size: float, orientation: str) -> Tuple[float, float]:
    sq = chess.parse_square(sq_name.lower()[:2])
    file_idx = chess.square_file(sq)
    rank_idx = chess.square_rank(sq)
    if orientation == "b":
        col = 7 - file_idx
        row = rank_idx
    else:
        col = file_idx
        row = 7 - rank_idx
    return (col + 0.5) * sq_size, (row + 0.5) * sq_size


def safe_board(fen: str) -> chess.Board:
    try:
        return chess.Board(fen)
    except Exception:
        return chess.Board()


def uci_to_san_line(fen: str, uci_moves: Sequence[str]) -> Tuple[List[str], str]:
    """Converts a sequence of UCI moves from fen into formatted SAN move list."""
    board = safe_board(fen)
    out: List[str] = []
    start_full = board.fullmove_number
    start_turn = board.turn
    for idx, uci in enumerate(uci_moves):
        if not uci:
            continue
        try:
            mv = chess.Move.from_uci(uci.strip())
            if mv not in board.legal_moves:
                break
            san = board.san(mv)
            if board.turn == chess.WHITE:
                out.append(f"{board.fullmove_number}.{san}")
            elif idx == 0:
                out.append(f"{board.fullmove_number}...{san}")
            else:
                out.append(san)
            board.push(mv)
        except Exception:
            break
    if not out:
        return [], ""
    return out, " ".join(out)


def first_uci_to_san(fen: str, uci: str) -> str:
    board = safe_board(fen)
    if not uci:
        return "—"
    try:
        mv = chess.Move.from_uci(uci.strip())
        if mv in board.legal_moves:
            prefix = f"{board.fullmove_number}." if board.turn == chess.WHITE else f"{board.fullmove_number}..."
            return prefix + board.san(mv)
    except Exception:
        pass
    return uci


def apply_san_line(moves: Sequence[str], max_ply: Optional[int] = None) -> Tuple[chess.Board, Optional[Tuple[str, str]], List[str]]:
    """Applies SAN moves from startpos; returns (board, last_move_tuple, applied_moves)."""
    board = chess.Board()
    last_mv: Optional[Tuple[str, str]] = None
    applied: List[str] = []
    limit = len(moves) if max_ply is None else min(len(moves), max_ply)
    for idx in range(limit):
        san = moves[idx]
        try:
            mv = board.parse_san(san)
            last_mv = (chess.square_name(mv.from_square), chess.square_name(mv.to_square))
            applied.append(board.san(mv))
            board.push(mv)
        except Exception as exc:
            print(f"[warn] illegal SAN move '{san}' at ply {idx} in line {moves[:idx+1]}: {exc}", file=sys.stderr)
            break
    return board, last_mv, applied


def format_san_moves(moves: Sequence[str], highlight_ply: Optional[int] = None) -> str:
    """Formats SAN list into numbered chess notation HTML."""
    parts: List[str] = []
    for i in range(0, len(moves), 2):
        num = i // 2 + 1
        w = esc(moves[i])
        if highlight_ply == i:
            w = f'<span class="mv-warn">{w}</span>'
        b_html = ""
        if i + 1 < len(moves):
            b = esc(moves[i + 1])
            if highlight_ply == i + 1:
                b = f'<span class="mv-warn">{b}</span>'
            b_html = f" {b}"
        parts.append(f'<span class="mv-pair"><span class="mv-num">{num}.</span>{w}{b_html}</span>')
    return " ".join(parts)


def format_eval_swing(cp: Optional[float]) -> str:
    if cp is None:
        return "—"
    abs_cp = abs(cp)
    if abs_cp >= 9000:
        return "Mate"
    if abs_cp >= 1500:
        return "Forced Mate"
    return f"−{abs_cp / 100:.1f} pawns" if cp > 0 else f"+{abs_cp / 100:.1f} pawns"


def format_eval_swing_abs(cp: Optional[float]) -> str:
    if cp is None:
        return "—"
    abs_cp = abs(cp)
    if abs_cp >= 1500:
        return "Mate swing"
    return f"{abs_cp / 100:.1f} pawns"


def render_stars(difficulty: int) -> str:
    d = max(1, min(3, int(difficulty or 1)))
    return "★" * d + "☆" * (3 - d)


def block_type_label(btype: str) -> str:
    mapping = {
        "warmup": "Warmup",
        "blunder": "Blunders",
        "opening": "Opening",
        "tactics": "Tactics",
        "games": "10+0 Play",
        "review": "Review",
        "endgame": "Endgame",
        "read": "Read",
    }
    return mapping.get(btype, btype.title())


def theme_label(theme: str) -> str:
    mapping = {
        "hanging": "Hanging Piece",
        "mate1": "Mate in 1",
        "mate2": "Mate in 2",
        "backrank": "Back Rank",
        "fork": "Fork",
        "pin": "Pin",
        "skewer": "Skewer",
        "discovered": "Discovered Attack",
        "deflection": "Deflection",
        "trapped": "Trapped Piece",
        "zwischenzug": "Zwischenzug",
        "defense": "Defense",
        "blunderspot": "Blunder Spot",
        "endgame": "Endgame Tactic",
        "personal": "Personal Blitz",
    }
    return mapping.get(theme, theme.title())


def fmt_date(raw: Optional[str]) -> str:
    if not raw:
        return ""
    return str(raw)[:10]


# ---------------------------------------------------------------------------
# Crisp inline vector SVG chessboard renderer (zero blurry PNGs!)
# ---------------------------------------------------------------------------


def render_board_svg(
    fen: str,
    *,
    size_mm: Optional[float] = None,
    size_px: int = 240,
    theme: str = "emerald",
    orientation: str = "w",
    last_move: Optional[Tuple[str, str]] = None,
    arrows: Optional[Sequence[Tuple[str, str, str]]] = None,
    highlight_squares: Optional[Sequence[Tuple[str, str]]] = None,
    show_coords: bool = True,
    show_turn_dot: bool = True,
    css_class: str = "chess-board-svg",
) -> str:
    """
    Renders a crisp, print-grade vector SVG chessboard using python-chess
    cburnett Staunton paths. Inline <g> transforms guarantee zero duplicate IDs.
    """
    board = safe_board(fen)
    pal = BOARD_THEMES.get(theme, BOARD_THEMES["emerald"])
    view = 360.0
    pad = 4.0
    board_px = view - 2 * pad
    sq = board_px / 8.0
    piece_scale = sq / 45.0

    last_from = last_move[0].lower()[:2] if last_move else None
    last_to = last_move[1].lower()[:2] if last_move else None
    check_sq = chess.square_name(board.king(board.turn)) if board.is_check() and board.king(board.turn) is not None else None

    hl_map: Dict[str, str] = {}
    if highlight_squares:
        for s_name, c_name in highlight_squares:
            if s_name:
                hl_map[s_name.lower()[:2]] = ARROW_COLORS.get(c_name, c_name)

    parts: List[str] = []
    # Unique id only for optional check radial gradient if in check
    check_grad_id = f"chk_{abs(hash((fen, orientation, size_px))) % 10000000}"

    style_attr = ""
    if size_mm is not None:
        style_attr = f' style="width:{size_mm}mm;height:{size_mm}mm;"'
    else:
        style_attr = f' style="width:{size_px}px;height:{size_px}px;"'

    parts.append(
        f'<svg class="{esc(css_class)}" xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {view:.0f} {view:.0f}"{style_attr} shape-rendering="geometricPrecision">'
    )

    if check_sq:
        parts.append(
            f'<defs><radialGradient id="{check_grad_id}" cx="50%" cy="50%" r="50%">'
            f'<stop offset="0%" stop-color="#e53935" stop-opacity="0.92"/>'
            f'<stop offset="68%" stop-color="#c62828" stop-opacity="0.48"/>'
            f'<stop offset="100%" stop-color="#c62828" stop-opacity="0"/>'
            f"</radialGradient></defs>"
        )

    # Outer editorial border frame
    parts.append(
        f'<rect x="0" y="0" width="{view:.0f}" height="{view:.0f}" rx="5" ry="5" fill="{pal["border"]}"/>'
    )

    # Squares + highlights + coords
    for row in range(8):
        for col in range(8):
            if orientation == "b":
                file_idx = 7 - col
                rank_idx = row
            else:
                file_idx = col
                rank_idx = 7 - row
            sq_name = FILES[file_idx] + str(rank_idx + 1)
            is_light = (file_idx + rank_idx) % 2 == 1
            is_last = sq_name == last_from or sq_name == last_to
            if is_last:
                fill = pal["last_light"] if is_light else pal["last_dark"]
            else:
                fill = pal["light"] if is_light else pal["dark"]

            x = pad + col * sq
            y = pad + row * sq
            parts.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{sq:.2f}" height="{sq:.2f}" fill="{fill}"/>')

            if sq_name in hl_map:
                parts.append(
                    f'<rect x="{x + 1.8:.2f}" y="{y + 1.8:.2f}" width="{sq - 3.6:.2f}" '
                    f'height="{sq - 3.6:.2f}" fill="none" stroke="{hl_map[sq_name]}" stroke-width="3.2" opacity="0.92"/>'
                )

            if sq_name == check_sq:
                parts.append(
                    f'<rect x="{x:.2f}" y="{y:.2f}" width="{sq:.2f}" height="{sq:.2f}" fill="url(#{check_grad_id})"/>'
                )

            if show_coords:
                coord_col = pal["coord_light"] if is_light else pal["coord_dark"]
                if col == 0:
                    rank_lbl = str(rank_idx + 1)
                    parts.append(
                        f'<text x="{x + 2.6:.2f}" y="{y + 10.2:.2f}" font-family="Liberation Sans, DejaVu Sans, sans-serif" '
                        f'font-size="8.6" font-weight="700" fill="{coord_col}" opacity="0.9">{rank_lbl}</text>'
                    )
                if row == 7:
                    file_lbl = FILES[file_idx]
                    parts.append(
                        f'<text x="{x + sq - 2.6:.2f}" y="{y + sq - 2.8:.2f}" text-anchor="end" '
                        f'font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="8.6" '
                        f'font-weight="700" fill="{coord_col}" opacity="0.9">{file_lbl}</text>'
                    )

    # Pieces
    for square, piece in board.piece_map().items():
        file_idx = chess.square_file(square)
        rank_idx = chess.square_rank(square)
        if orientation == "b":
            col = 7 - file_idx
            row = rank_idx
        else:
            col = file_idx
            row = 7 - rank_idx
        x = pad + col * sq
        y = pad + row * sq
        p_svg = CLEAN_PIECES.get(piece.symbol(), "")
        if p_svg:
            parts.append(
                f'<g transform="translate({x:.2f},{y:.2f}) scale({piece_scale:.5f})">{p_svg}</g>'
            )

    # Vector arrows (drawn crisp & translucent over pieces)
    if arrows:
        for item in arrows:
            if len(item) < 2:
                continue
            fr_s, to_s = item[0], item[1]
            c_key = item[2] if len(item) >= 3 else "gold"
            if not fr_s or not to_s or fr_s == to_s:
                continue
            try:
                fx, fy = parse_square_center(fr_s, sq, orientation)
                tx, ty = parse_square_center(to_s, sq, orientation)
            except Exception:
                continue
            fx += pad
            fy += pad
            tx += pad
            ty += pad
            dx = tx - fx
            dy = ty - fy
            dist = math.hypot(dx, dy)
            if dist < 1.0:
                continue
            ux, uy = dx / dist, dy / dist
            color = ARROW_COLORS.get(c_key, c_key)

            head_len = sq * 0.34
            head_half = sq * 0.21
            shaft_w = sq * 0.145
            start_off = sq * 0.18
            end_off = sq * 0.08

            sx = fx + ux * start_off
            sy = fy + uy * start_off
            tip_x = tx - ux * end_off
            tip_y = ty - uy * end_off
            base_x = tip_x - ux * head_len
            base_y = tip_y - uy * head_len

            px, py = -uy, ux
            p1 = (base_x + px * head_half, base_y + py * head_half)
            p2 = (tip_x, tip_y)
            p3 = (base_x - px * head_half, base_y - py * head_half)

            parts.append(
                f'<g opacity="0.86">'
                f'<line x1="{sx:.2f}" y1="{sy:.2f}" x2="{base_x + ux * 1.5:.2f}" y2="{base_y + uy * 1.5:.2f}" '
                f'stroke="{color}" stroke-width="{shaft_w:.2f}" stroke-linecap="round"/>'
                f'<polygon points="{p1[0]:.2f},{p1[1]:.2f} {p2[0]:.2f},{p2[1]:.2f} {p3[0]:.2f},{p3[1]:.2f}" '
                f'fill="{color}"/>'
                f"</g>"
            )

    # Subtle turn indicator pip tucked cleanly in bottom-right outer bezel if requested
    if show_turn_dot:
        dot_fill = "#fcfaf3" if board.turn == chess.WHITE else "#16181c"
        dot_stroke = "#c48520"
        dot_y = 2.0 if board.turn != (orientation == "w") else view - 2.0
        parts.append(
            f'<circle cx="{view - 2.0:.1f}" cy="{dot_y:.1f}" r="2.2" fill="{dot_fill}" stroke="{dot_stroke}" stroke-width="0.9"/>'
        )

    parts.append("</svg>")
    return "".join(parts)


# ---------------------------------------------------------------------------
# Vector SVG Charts (Diagnostic)
# ---------------------------------------------------------------------------


def render_loss_donut_svg(summary: Dict[str, Any]) -> str:
    total_losses = max(1, int(summary.get("losses", 1)))
    slices = [
        ("Checkmate", int(summary.get("checkmateLosses", 0)), "#b8433b"),
        ("Resigned", int(summary.get("resignLosses", 0)), "#c48520"),
        ("Timeout", int(summary.get("timeoutLosses", 0)), "#4f5f73"),
        ("Abandoned", int(summary.get("abandonedLosses", 0)), "#8e887d"),
    ]
    used = sum(v for _, v, _ in slices)
    if used < total_losses:
        slices[-1] = (slices[-1][0], slices[-1][1] + (total_losses - used), slices[-1][2])

    cx, cy, r = 74, 74, 52
    circ = 2 * math.pi * r
    offset = 0.0
    segs: List[str] = []
    for label, val, col in slices:
        if val <= 0:
            continue
        frac = val / total_losses
        dash = frac * circ
        segs.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="24" '
            f'stroke-dasharray="{dash:.2f} {circ - dash:.2f}" stroke-dashoffset="{-offset:.2f}" '
            f'transform="rotate(-90 {cx} {cy})"/>'
        )
        offset += dash

    legend_rows: List[str] = []
    for idx, (label, val, col) in enumerate(slices):
        pct = 100.0 * val / total_losses
        ly = 30 + idx * 27
        legend_rows.append(
            f'<rect x="160" y="{ly - 9}" width="11" height="11" rx="2" fill="{col}"/>'
            f'<text x="177" y="{ly}" font-family="Liberation Sans, sans-serif" font-size="10.0" font-weight="700" fill="#1e2025">{esc(label)}</text>'
            f'<text x="326" y="{ly}" text-anchor="end" font-family="Liberation Mono, monospace" font-size="9.4" fill="#4f545d">{val} ({pct:.1f}%)</text>'
        )

    return (
        f'<svg viewBox="0 0 332 148" style="width:100%;height:auto;" xmlns="http://www.w3.org/2000/svg">'
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#ece6da" stroke-width="24"/>'
        + "".join(segs)
        + f'<text x="{cx}" y="{cy - 4}" text-anchor="middle" font-family="Liberation Serif, serif" font-size="22" font-weight="700" fill="#16181c">{total_losses}</text>'
        + f'<text x="{cx}" y="{cy + 12}" text-anchor="middle" font-family="Liberation Sans, sans-serif" font-size="8.4" font-weight="700" fill="#757b86" letter-spacing="0.8">LOSSES</text>'
        + "".join(legend_rows)
        + "</svg>"
    )


def render_phase_bars_svg(summary: Dict[str, Any]) -> str:
    total = max(1, int(summary.get("losses", 1)))
    pl = summary.get("phaseLosses", {}) or {}
    rows = [
        ("Opening (≤12 mv)", int(pl.get("openingLe12", 0)), "#b8433b"),
        ("Early Mid (13–22)", int(pl.get("earlyMid13to22", 0)), "#d16a34"),
        ("Midgame (23–39)", int(pl.get("mid23to39", 0)), "#c48520"),
        ("Endgame (≥40 mv)", int(pl.get("endgameGe40", 0)), "#4f6f8f"),
    ]
    max_val = max([v for _, v, _ in rows] + [1])
    items: List[str] = []
    for i, (label, val, col) in enumerate(rows):
        y = 14 + i * 33
        pct = 100.0 * val / total
        bw = max(3.0, 146.0 * (val / max_val))
        items.append(
            f'<text x="0" y="{y + 11}" font-family="Liberation Sans, sans-serif" font-size="9.5" font-weight="700" fill="#1e2025">{esc(label)}</text>'
            f'<rect x="108" y="{y}" width="146" height="15" rx="3" fill="#eee8dc"/>'
            f'<rect x="108" y="{y}" width="{bw:.1f}" height="15" rx="3" fill="{col}"/>'
            f'<text x="260" y="{y + 11.5}" font-family="Liberation Mono, monospace" font-size="9.2" font-weight="700" fill="#3b3f46">{val} ({pct:.0f}%)</text>'
        )
    return (
        '<svg viewBox="0 0 332 144" style="width:100%;height:auto;" xmlns="http://www.w3.org/2000/svg">'
        + "".join(items)
        + "</svg>"
    )


def render_trajectory_svg(start_rating: int, milestones: Sequence[Dict[str, Any]]) -> str:
    pts: List[Tuple[int, int, str]] = [(0, start_rating, "Start")]
    for m in milestones:
        md = int(m.get("day", 0))
        if md <= 1:
            continue
        pts.append((md, int(m.get("rapidTarget", start_rating)), f"D{md}"))
    if len(pts) == 1:
        pts.extend([(7, 1240, "D7"), (14, 1330, "D14"), (21, 1420, "D21"), (30, 1500, "D30")])

    min_y = min(p[1] for p in pts) - 48
    max_y = max(p[1] for p in pts) + 48
    x0, x1 = 62.0, 494.0
    y0, y1 = 108.0, 22.0

    def map_x(day: int) -> float:
        return x0 + (x1 - x0) * (max(0, min(30, day)) / 30.0)

    def map_y(elo: int) -> float:
        return y0 - (y0 - y1) * ((elo - min_y) / max(1.0, (max_y - min_y)))

    grid_lines: List[str] = []
    for tick in [1100, 1200, 1300, 1400, 1500]:
        if min_y <= tick <= max_y:
            gy = map_y(tick)
            grid_lines.append(
                f'<line x1="{x0 - 4:.1f}" y1="{gy:.1f}" x2="{x1:.1f}" y2="{gy:.1f}" stroke="#e6dfd2" stroke-dasharray="3,3" stroke-width="1"/>'
                f'<text x="{x0 - 10:.1f}" y="{gy + 3.2:.1f}" text-anchor="end" font-family="Liberation Mono, monospace" font-size="8.6" fill="#757b86">{tick}</text>'
            )

    coords = [(map_x(d), map_y(e), d, e, lbl) for d, e, lbl in pts]
    poly = " ".join(f"{cx:.1f},{cy:.1f}" for cx, cy, _, _, _ in coords)
    area = f"{x0:.1f},{y0:.1f} " + poly + f" {coords[-1][0]:.1f},{y0:.1f}"

    dots: List[str] = []
    for cx, cy, d, e, lbl in coords:
        anchor = "middle"
        dots.append(
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.8" fill="#fcfaf5" stroke="#c48520" stroke-width="2.4"/>'
            f'<text x="{cx:.1f}" y="{cy - 11:.1f}" text-anchor="{anchor}" font-family="Liberation Mono, monospace" font-size="8.8" font-weight="700" fill="#16181c">{e}</text>'
            f'<text x="{cx:.1f}" y="{y0 + 15:.1f}" text-anchor="{anchor}" font-family="Liberation Sans, sans-serif" font-size="8.2" font-weight="700" fill="#5e6470">{esc(lbl)}</text>'
        )

    return (
        '<svg viewBox="0 0 520 132" style="width:100%;height:auto;" xmlns="http://www.w3.org/2000/svg">'
        + '<defs><linearGradient id="eloFill" x1="0" y1="0" x2="0" y2="1">'
        + '<stop offset="0%" stop-color="#c48520" stop-opacity="0.28"/>'
        + '<stop offset="100%" stop-color="#c48520" stop-opacity="0.02"/>'
        + "</linearGradient></defs>"
        + "".join(grid_lines)
        + f'<polygon points="{area}" fill="url(#eloFill)"/>'
        + f'<polyline points="{poly}" fill="none" stroke="#c48520" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>'
        + "".join(dots)
        + "</svg>"
    )


def render_opening_bars_html(rows: Sequence[Dict[str, Any]], max_rows: int = 10) -> str:
    items = sorted(rows, key=lambda r: (-int(r.get("games", 0)), -float(r.get("winRate", 0))))[:max_rows]
    if not items:
        return '<p class="muted">No opening rows available.</p>'
    out: List[str] = ['<div class="op-bar-list">']
    for r in items:
        wr = float(r.get("winRate", 0))
        if wr <= 1.0 and int(r.get("wins", 0)) > 0:
            wr = wr * 100.0
        col_cls = "bar-good" if wr >= 55 else ("bar-mid" if wr >= 45 else "bar-bad")
        w, l, d = int(r.get("wins", 0)), int(r.get("losses", 0)), int(r.get("draws", 0))
        g = int(r.get("games", w + l + d))
        out.append(
            f'<div class="op-bar-row">'
            f'  <div class="op-bar-name">{esc(r.get("name", "Unknown"))}</div>'
            f'  <div class="op-bar-track"><div class="op-bar-fill {col_cls}" style="width:{max(3, min(100, wr)):.1f}%"></div></div>'
            f'  <div class="op-bar-stat"><span class="mono bold">{wr:.0f}%</span> <span class="muted small">({w}W-{l}L-{d}D · {g})</span></div>'
            f"</div>"
        )
    out.append("</div>")
    return "\n".join(out)


# ---------------------------------------------------------------------------
# CSS Editorial Print System
# ---------------------------------------------------------------------------

CSS_STYLES = """
@page {
  size: A4 portrait;
  margin: 14mm 13mm 15.5mm 13mm;
  @top-left {
    content: "THE 30-DAY 800 → 1500 CHESS BIBLE";
    font-family: "Liberation Sans", "DejaVu Sans", sans-serif;
    font-size: 6.8pt;
    font-weight: 700;
    letter-spacing: 0.11em;
    color: #827c71;
    border-bottom: 0.6pt solid #dfd8ca;
    padding-bottom: 3pt;
    margin-bottom: 6pt;
    white-space: nowrap;
  }
  @top-right {
    content: "bharatschess · Rapid Sprint Edition";
    font-family: "Liberation Sans", "DejaVu Sans", sans-serif;
    font-size: 6.8pt;
    font-style: italic;
    color: #968f82;
    border-bottom: 0.6pt solid #dfd8ca;
    padding-bottom: 3pt;
    margin-bottom: 6pt;
    white-space: nowrap;
  }
  @bottom-left {
    content: "Strictly Blitz-Analyzed · Zero Bullet · 100% Free Edition";
    font-family: "Liberation Sans", "DejaVu Sans", sans-serif;
    font-size: 6.7pt;
    color: #928b7e;
    border-top: 0.6pt solid #dfd8ca;
    padding-top: 3pt;
    white-space: nowrap;
  }
  @bottom-right {
    content: "Page " counter(page) " of " counter(pages);
    font-family: "Liberation Mono", "DejaVu Sans Mono", monospace;
    font-size: 6.8pt;
    font-weight: 700;
    color: #4f545d;
    border-top: 0.6pt solid #dfd8ca;
    padding-top: 3pt;
    white-space: nowrap;
  }
}

@page fullbleed {
  size: A4 portrait;
  margin: 0;
  @top-left { content: none; border: none; }
  @top-right { content: none; border: none; }
  @bottom-left { content: none; border: none; }
  @bottom-right { content: none; border: none; }
}

@page cheatsheet {
  size: A4 portrait;
  margin: 8.5mm 9mm 10mm 9mm;
  @top-left { content: none; border: none; }
  @top-right { content: none; border: none; }
  @bottom-left {
    content: "PULL-OUT PRE-GAME CHEAT SHEET · Print & keep beside your phone!";
    font-family: "Liberation Sans", sans-serif;
    font-size: 6.6pt;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #827c71;
    border-top: 0.6pt solid #d9d1c0;
    padding-top: 2pt;
  }
  @bottom-right {
    content: "Page " counter(page) " of " counter(pages);
    font-family: "Liberation Mono", monospace;
    font-size: 6.6pt;
    color: #4f545d;
    border-top: 0.6pt solid #d9d1c0;
    padding-top: 2pt;
  }
}

* {
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

html, body {
  margin: 0;
  padding: 0;
  background: #fcfaf5;
  color: #1e2025;
  font-family: "Liberation Sans", "FreeSans", "DejaVu Sans", sans-serif;
  font-size: 9pt;
  line-height: 1.42;
}

h1, h2, h3, h4, .serif {
  font-family: "Liberation Serif", "Bitstream Charter", "DejaVu Serif", Georgia, serif;
  color: #16181c;
  margin: 0;
  break-after: avoid;
}

.mono { font-family: "Liberation Mono", "DejaVu Sans Mono", monospace; }
.bold { font-weight: 700; }
.small { font-size: 7.7pt; }
.muted { color: #666b74; }
.gold { color: #b57714; }
.emerald { color: #2f7249; }
.crimson { color: #b23a32; }

a { color: #8c5d0f; text-decoration: none; }
a:hover { text-decoration: underline; }

.page-break { break-before: page; page-break-before: always; }
.avoid-break { break-inside: avoid; page-break-inside: avoid; }

/* ---------- COVER PAGE ---------- */
.cover-page {
  page: fullbleed;
  width: 210mm;
  height: 296.5mm;
  background: #16181c;
  color: #f6f2e9;
  padding: 16mm 18mm 14mm 18mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  page-break-after: always;
}
.cover-accent-bar {
  height: 4px;
  background: linear-gradient(90deg, #c48520 0%, #e4b457 50%, #c48520 100%);
  margin-bottom: 10mm;
}
.cover-kicker {
  display: inline-block;
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.19em;
  text-transform: uppercase;
  color: #e4b457;
  border: 1px solid rgba(228, 180, 87, 0.45);
  padding: 4px 12px;
  border-radius: 3px;
  margin-bottom: 8mm;
}
.cover-title {
  font-family: "Liberation Serif", "DejaVu Serif", Georgia, serif;
  font-size: 40pt;
  line-height: 1.06;
  font-weight: 700;
  color: #fbf7ef;
  letter-spacing: -0.01em;
  margin: 0 0 5mm 0;
}
.cover-title span.arrow-gold {
  color: #e4b457;
}
.cover-subtitle {
  font-family: "Liberation Serif", "DejaVu Serif", Georgia, serif;
  font-style: italic;
  font-size: 13.8pt;
  line-height: 1.38;
  color: #d6cfc2;
  max-width: 165mm;
  margin: 0 0 9mm 0;
}
.cover-badge-row {
  display: flex;
  gap: 8mm;
  align-items: center;
  margin-bottom: 8mm;
}
.cover-elo-badge {
  background: #c48520;
  color: #16181c;
  font-family: "Liberation Mono", monospace;
  font-weight: 700;
  font-size: 15.5pt;
  padding: 6px 15px;
  border-radius: 4px;
  letter-spacing: 0.02em;
  white-space: nowrap;
  flex-shrink: 0;
}
.cover-stat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cover-stat-pill {
  background: #23272e;
  border: 1px solid rgba(255,244,224,0.14);
  color: #e5dfd3;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 8.2pt;
  font-weight: 700;
}
.cover-board-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10mm;
  margin: 3mm 0 6mm 0;
  padding: 8mm;
  background: #1e2127;
  border: 1px solid rgba(228,180,87,0.28);
  border-radius: 6px;
}
.cover-board-side {
  flex: 1;
  font-size: 8.6pt;
  color: #d5cfc2;
}
.cover-board-side h4 {
  color: #e4b457;
  font-size: 10.5pt;
  margin-bottom: 4px;
}
.cover-pillars {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-top: 6px;
}
.cover-pillar {
  background: #1d2026;
  border-top: 2.5px solid #c48520;
  padding: 8px 9px;
}
.cover-pillar .num {
  font-family: "Liberation Mono", monospace;
  font-size: 7.4pt;
  color: #e4b457;
  font-weight: 700;
}
.cover-pillar .lbl {
  font-size: 8.6pt;
  font-weight: 700;
  color: #fbf7ef;
  margin-top: 2px;
}
.cover-pillar .sub {
  font-size: 7.3pt;
  color: #a9a295;
  margin-top: 1px;
}
.cover-footer {
  border-top: 1px solid rgba(255,244,224,0.16);
  padding-top: 5mm;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  font-size: 8pt;
  color: #a9a295;
}
.cover-footer strong { color: #f6f2e9; }

/* ---------- SECTION DIVIDERS ---------- */
.divider-page {
  page: fullbleed;
  width: 210mm;
  height: 296.5mm;
  background: #16181c;
  color: #f6f2e9;
  padding: 28mm 20mm 22mm 20mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  page-break-before: always;
  page-break-after: always;
}
.div-top {
  border-bottom: 2px solid #c48520;
  padding-bottom: 6mm;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.div-kicker {
  font-family: "Liberation Mono", monospace;
  font-size: 10pt;
  font-weight: 700;
  color: #e4b457;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.div-range {
  font-family: "Liberation Mono", monospace;
  font-size: 9pt;
  color: #a9a295;
}
.div-center {
  margin: auto 0;
}
.div-num {
  font-family: "Liberation Serif", Georgia, serif;
  font-size: 72pt;
  line-height: 0.9;
  color: rgba(228,180,87,0.22);
  font-weight: 700;
  margin-bottom: 4mm;
}
.div-title {
  font-family: "Liberation Serif", Georgia, serif;
  font-size: 32pt;
  line-height: 1.1;
  color: #fbf7ef;
  margin-bottom: 6mm;
}
.div-lead {
  font-size: 11.2pt;
  line-height: 1.5;
  color: #d6cfc2;
  max-width: 155mm;
  margin-bottom: 10mm;
}
.div-mini-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  max-width: 162mm;
}
.div-mini-card {
  background: #21252c;
  border-left: 3px solid #c48520;
  padding: 9px 12px;
}
.div-mini-card .t { font-size: 8.6pt; font-weight: 700; color: #f6f2e9; }
.div-mini-card .s { font-size: 7.7pt; color: #b6afa1; margin-top: 2px; }
.div-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(255,244,224,0.14);
  padding-top: 5mm;
  font-size: 8pt;
  color: #9e978a;
}

/* ---------- SECTION HEADERS ---------- */
.sec-eyebrow {
  font-family: "Liberation Mono", monospace;
  font-size: 7.5pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #b57714;
  margin-bottom: 2px;
}
.sec-title {
  font-family: "Liberation Serif", Georgia, serif;
  font-size: 19pt;
  line-height: 1.15;
  color: #16181c;
  padding-bottom: 4px;
  border-bottom: 2px solid #c48520;
  margin-bottom: 8px;
}
.sec-subtitle {
  font-size: 8.8pt;
  color: #545962;
  margin: 0 0 9px 0;
}

/* ---------- CARDS & CALLOUTS ---------- */
.card {
  background: #ffffff;
  border: 0.8pt solid #e2dacb;
  border-radius: 5px;
  padding: 9px 11px;
  margin-bottom: 8px;
  break-inside: avoid;
}
.card-gold {
  background: #f9f1e1;
  border: 0.8pt solid #e3c88e;
  border-left: 3.5px solid #c48520;
  border-radius: 4px;
  padding: 8px 10px;
  margin-bottom: 7px;
  break-inside: avoid;
}
.card-crimson {
  background: #fdf0ee;
  border: 0.8pt solid #ecc1bc;
  border-left: 3.5px solid #b8433b;
  border-radius: 4px;
  padding: 8px 10px;
  margin-bottom: 7px;
  break-inside: avoid;
}
.card-emerald {
  background: #edf6ef;
  border: 0.8pt solid #bdd9c4;
  border-left: 3.5px solid #3c7c52;
  border-radius: 4px;
  padding: 8px 10px;
  margin-bottom: 7px;
  break-inside: avoid;
}
.card-dark {
  background: #1b1e24;
  color: #f4efe4;
  border-radius: 5px;
  padding: 8px 11px;
  margin-bottom: 7px;
  break-inside: avoid;
}
.card-dark h4, .card-dark .lbl { color: #e4b457; }
.card-label {
  font-family: "Liberation Mono", monospace;
  font-size: 6.9pt;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 3px;
  color: #6f695e;
}

/* ---------- BADGES ---------- */
.badge {
  display: inline-block;
  font-family: "Liberation Mono", monospace;
  font-size: 6.7pt;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 3px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  vertical-align: middle;
}
.badge-dark { background: #16181c; color: #f4efe4; }
.badge-gold { background: #c48520; color: #ffffff; }
.badge-weapon { background: #2f7249; color: #ffffff; }
.badge-keep { background: #4c6c84; color: #ffffff; }
.badge-fix { background: #c87b1e; color: #ffffff; }
.badge-replace, .badge-trap { background: #b8433b; color: #ffffff; }
.badge-soft { background: #ece5d8; color: #3a3d42; }
.badge-win { background: #2f7249; color: #ffffff; }
.badge-draw { background: #3b6998; color: #ffffff; }

/* ---------- TABLES ---------- */
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 8.1pt;
  margin-bottom: 8px;
}
th {
  background: #16181c;
  color: #f6f2e9;
  font-weight: 700;
  text-align: left;
  padding: 5px 7px;
  font-size: 7.4pt;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
td {
  padding: 4.5px 7px;
  border-bottom: 0.6pt solid #e5dfd2;
  vertical-align: top;
}
tr:nth-child(even) td { background: #faf6ee; }
tr { break-inside: avoid; }

/* ---------- GRIDS ---------- */
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
.grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.flex-row { display: flex; gap: 9px; align-items: flex-start; }

/* ---------- KPI TILES ---------- */
.kpi-tile {
  background: #16181c;
  color: #f6f2e9;
  border-radius: 5px;
  padding: 8px 9px;
  text-align: left;
  border-top: 3px solid #c48520;
}
.kpi-tile .k-lbl {
  font-size: 6.8pt;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: #b4ada0;
  font-weight: 700;
}
.kpi-tile .k-val {
  font-family: "Liberation Serif", Georgia, serif;
  font-size: 19pt;
  font-weight: 700;
  line-height: 1.1;
  color: #fbf7ef;
  margin: 2px 0;
}
.kpi-tile .k-sub { font-size: 7.1pt; color: #e4b457; font-family: "Liberation Mono", monospace; }

/* ---------- OPENING WIN-RATE BARS ---------- */
.op-bar-list { display: flex; flex-direction: column; gap: 2.6px; }
.op-bar-row {
  display: grid;
  grid-template-columns: 34% 1fr 30%;
  gap: 6px;
  align-items: center;
  font-size: 7.05pt;
}
.op-bar-name { font-weight: 700; color: #1e2025; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.op-bar-track { height: 7.5px; background: #ebe5d9; border-radius: 2px; overflow: hidden; }
.op-bar-fill { height: 100%; border-radius: 2px; }
.bar-good { background: #3b7f54; }
.bar-mid { background: #d0942b; }
.bar-bad { background: #b8433b; }
.op-bar-stat { text-align: right; white-space: nowrap; }

/* ---------- TOC ---------- */
.toc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px; }
.toc-group { margin-bottom: 7px; break-inside: avoid; }
.toc-group-title {
  font-family: "Liberation Mono", monospace;
  font-size: 7.2pt;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #b57714;
  border-bottom: 1pt solid #c48520;
  padding-bottom: 2px;
  margin-bottom: 4px;
}
.toc-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 7.7pt;
  line-height: 1.48;
  border-bottom: 0.5pt dotted #d8d0c1;
  color: #1e2025;
}
.toc-item .toc-label { padding-right: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.toc-item .toc-pg { font-family: "Liberation Mono", monospace; font-weight: 700; color: #4f545d; font-size: 7.5pt; padding-left: 4px; }

/* ---------- BLUNDER SPREADS ---------- */
.blunder-card {
  background: #ffffff;
  border: 0.9pt solid #dfd7c7;
  border-top: 3px solid #b8433b;
  border-radius: 5px;
  padding: 9px 10px;
  margin-bottom: 9px;
  break-inside: avoid;
}
.blunder-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
  border-bottom: 0.6pt solid #ebe5d9;
  padding-bottom: 4px;
}
.blunder-boards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 5px 0 6px 0;
}
.board-frame {
  text-align: center;
}
.board-caption {
  font-size: 7.3pt;
  color: #4f545d;
  margin-top: 3px;
  line-height: 1.3;
}
.board-caption strong { color: #16181c; }

/* ---------- DAY PAGES ---------- */
.day-header {
  background: #16181c;
  color: #fbf7ef;
  border-radius: 5px;
  padding: 9px 13px;
  border-left: 5px solid #c48520;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 8px;
}
.day-header .d-eyebrow {
  font-family: "Liberation Mono", monospace;
  font-size: 7.1pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #e4b457;
  text-transform: uppercase;
}
.day-header .d-title {
  font-family: "Liberation Serif", Georgia, serif;
  font-size: 16.5pt;
  line-height: 1.12;
  color: #fbf7ef;
  margin: 2px 0 1px 0;
}
.day-header .d-theme { font-size: 8pt; color: #c9c2b5; }
.day-elo-box {
  background: #c48520;
  color: #16181c;
  border-radius: 4px;
  padding: 5px 10px;
  text-align: center;
  min-width: 68px;
}
.day-elo-box .lbl { font-size: 6.2pt; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
.day-elo-box .val { font-family: "Liberation Mono", monospace; font-size: 13pt; font-weight: 700; line-height: 1.1; }

.day-summary {
  background: #f6f0e3;
  border: 0.7pt solid #e2d5bc;
  border-radius: 4px;
  padding: 6.5px 10px;
  font-size: 8.35pt;
  margin-bottom: 8px;
}
.day-two-col {
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  gap: 9px;
  margin-bottom: 7px;
}
.lesson-list {
  margin: 3px 0 0 0;
  padding-left: 15px;
  font-size: 8.05pt;
  line-height: 1.38;
}
.lesson-list li { margin-bottom: 3.5px; }
.rule-list {
  margin: 2px 0 0 0;
  padding-left: 14px;
  font-size: 7.85pt;
  line-height: 1.35;
}
.rule-list li { margin-bottom: 2.5px; }
.chk-box {
  display: inline-block;
  width: 9.5px;
  height: 9.5px;
  border: 1.1pt solid #464a52;
  border-radius: 1.5px;
  vertical-align: middle;
  margin-right: 3px;
  background: #fff;
}
.day-diag-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
  margin-top: 4px;
}
.day-diag-single {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 4px;
}
.task-table td { padding: 3.8px 6px; font-size: 7.75pt; }
.reflection-strip {
  border: 0.8pt dashed #b9ae9b;
  background: #fbf8f1;
  border-radius: 4px;
  padding: 5px 9px;
  font-size: 7.4pt;
  color: #555962;
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.write-line {
  display: inline-block;
  border-bottom: 0.7pt solid #8a8376;
  min-width: 58px;
  height: 9px;
}

/* ---------- OPENINGS ---------- */
.op-head {
  background: #16181c;
  color: #f6f2e9;
  border-radius: 5px;
  padding: 9px 12px;
  border-left: 5px solid #c48520;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.op-head.black-side { border-left-color: #6d9267; }
.op-head .kicker {
  font-family: "Liberation Mono", monospace;
  font-size: 7pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #e4b457;
}
.op-head h2 { color: #fbf7ef; font-size: 16pt; margin: 1px 0; }
.op-head .sub { font-size: 7.8pt; color: #c7c0b3; }
.op-line-card {
  background: #ffffff;
  border: 0.8pt solid #e0d7c7;
  border-radius: 4px;
  padding: 7px 8px;
  break-inside: avoid;
}
.op-line-card.is-trap { border-top: 2.8px solid #b8433b; background: #fffbfa; }
.op-line-card.is-main { border-top: 2.8px solid #c48520; }
.mv-pair { white-space: nowrap; margin-right: 3px; }
.mv-num { color: #7a7469; font-weight: 700; margin-right: 1px; }
.mv-warn { background: #fbe1de; color: #9c251c; font-weight: 700; padding: 0 2px; border-radius: 2px; }
.moves-box {
  font-family: "Liberation Mono", monospace;
  font-size: 7.05pt;
  line-height: 1.42;
  background: #f6f1e6;
  padding: 4px 6px;
  border-radius: 3px;
  margin: 4px 0;
  color: #1c1f24;
}

/* ---------- ENDGAMES ---------- */
.eg-card {
  background: #ffffff;
  border: 0.9pt solid #dfd5c4;
  border-left: 4px solid #8d6745;
  border-radius: 5px;
  padding: 8px 11px;
  margin-bottom: 8px;
  display: grid;
  grid-template-columns: 56mm 1fr;
  gap: 10px;
  align-items: center;
  break-inside: avoid;
}
.eg-card.eg-draw { border-left-color: #3b6998; }
.eg-card.eg-win { border-left-color: #2f7249; }
.eg-meta { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin-bottom: 3px; }
.eg-title { font-family: "Liberation Serif", Georgia, serif; font-size: 12.2pt; line-height: 1.15; color: #16181c; margin-bottom: 3px; }
.eg-hints { margin: 2px 0 0 0; padding-left: 14px; font-size: 7.3pt; color: #3d4149; line-height: 1.3; }
.eg-hints li { margin-bottom: 2px; }
.eg-sol-pill {
  display: inline-block;
  margin-top: 5px;
  background: #f5eee1;
  border: 0.7pt solid #dccca9;
  padding: 2.5px 7px;
  border-radius: 3px;
  font-size: 7.4pt;
}

/* ---------- WORKBOOK ---------- */
.wb-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.wb-card {
  background: #ffffff;
  border: 0.8pt solid #dfd6c6;
  border-radius: 4px;
  padding: 7px 8px;
  break-inside: avoid;
}
.wb-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  border-bottom: 0.6pt solid #ece6da;
  padding-bottom: 2.5px;
}
.wb-body {
  display: flex;
  gap: 8px;
  align-items: center;
}
.wb-side { flex: 1; font-size: 7.3pt; line-height: 1.4; }
.wb-line {
  border-bottom: 0.7pt solid #8b8478;
  height: 13px;
  margin-bottom: 4px;
}
.answer-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px 10px;
  font-size: 6.95pt;
  line-height: 1.32;
}
.answer-row {
  border-bottom: 0.5pt dotted #dad2c3;
  padding: 2px 0;
  break-inside: avoid;
}

/* ---------- CHEAT SHEET ---------- */
.cheat-page {
  page: cheatsheet;
  font-size: 7.3pt;
  line-height: 1.3;
}
.cheat-banner {
  background: #16181c;
  color: #fbf7ef;
  padding: 6px 11px;
  border-bottom: 3px solid #c48520;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.cheat-banner h2 { color: #fbf7ef; font-size: 14pt; }
.cheat-banner .sub { font-size: 7.2pt; color: #e4b457; font-family: "Liberation Mono", monospace; font-weight: 700; }
.cheat-table th { padding: 3px 5px; font-size: 6.5pt; }
.cheat-table td { padding: 2.7px 5px; font-size: 6.8pt; line-height: 1.26; }
.clock-strip {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  margin: 4px 0 6px 0;
}
.clock-chip {
  background: #16181c;
  color: #fbf7ef;
  border-top: 2.5px solid #c48520;
  border-radius: 3px;
  padding: 4px 6px;
  text-align: center;
}
.clock-chip .mv { font-size: 6.3pt; color: #b7b0a3; text-transform: uppercase; font-weight: 700; }
.clock-chip .tm { font-family: "Liberation Mono", monospace; font-size: 10.5pt; font-weight: 700; color: #e4b457; }
.clock-chip .nt { font-size: 6.1pt; color: #d5cfc3; }

.chess-board-svg { display: block; margin: 0 auto; max-width: 100%; height: auto; }
.page-anchor { /* marker only */ }
"""

# ---------------------------------------------------------------------------
# Book Sections
# ---------------------------------------------------------------------------


def render_cover(report: Dict[str, Any], blunders: Sequence[Dict[str, Any]], puzzles: Sequence[Dict[str, Any]]) -> str:
    stats = report.get("stats", {})
    summary = report.get("blitzSummary", {})
    rapid = stats.get("rapidRating", 1157)
    blitz = stats.get("blitzRating", 848)
    tactics = stats.get("tacticsHighest", 1527)
    n_games = summary.get("gamesAnalyzed", 348)

    # Pick a dramatic featured position for the cover (use a real verified blunder or classic tactical gem)
    cover_fen = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4"
    cover_arrows: List[Tuple[str, str, str]] = [("h5", "f7", "red"), ("g8", "h6", "gold")]
    cover_caption = "Stop ≤20-move collapses first: defend f7, develop cleanly, verify CCT every turn."
    cover_orient = "w"
    if blunders:
        # Use a clean blunder with a valid solution
        pick = blunders[0]
        cover_fen = pick.get("fen", cover_fen)
        sol = pick.get("solution") or []
        if sol and len(sol[0]) >= 4:
            cover_arrows = [(sol[0][:2], sol[0][2:4], "gold")]
        lm = pick.get("lastMove")
        if lm and isinstance(lm, dict) and lm.get("from") and lm.get("to"):
            cover_arrows.append((lm["from"], lm["to"], "red"))
        b = safe_board(cover_fen)
        cover_orient = "b" if b.turn == chess.BLACK else "w"
        cover_caption = (
            f"Real bharatschess Blitz moment · Move {pick.get('moveNumber', '?')}: "
            f"{pick.get('title', 'Tactical Turning Point')}"
        )

    cover_svg = render_board_svg(
        cover_fen,
        size_mm=80,
        theme="walnut",
        orientation=cover_orient,
        arrows=cover_arrows,
        show_coords=True,
        show_turn_dot=True,
    )

    return f"""
<section class="cover-page">
  <div>
    <div class="cover-accent-bar"></div>
    <div class="cover-kicker">Personalized 30-Day Rapid Sprint Playbook</div>
    <h1 class="cover-title">The 30-Day<br>800 <span class="arrow-gold">→</span> 1500<br>Chess Bible</h1>
    <p class="cover-subtitle">A Personalized Rapid Sprint Playbook for <strong>bharatschess</strong> — Strictly Blitz-Analyzed, Zero Bullet, 100% Free</p>

    <div class="cover-badge-row">
      <div class="cover-elo-badge">{rapid} → 1500</div>
      <div class="cover-stat-pills">
        <span class="cover-stat-pill">{n_games} Blitz Games Analyzed</span>
        <span class="cover-stat-pill">Blitz {blitz} · Tactics Peak {tactics}</span>
        <span class="cover-stat-pill">10+0 Rapid Target</span>
        <span class="cover-stat-pill">6W + 6B Repertoire</span>
      </div>
    </div>
  </div>

  <div class="cover-board-wrap">
    <div>{cover_svg}</div>
    <div class="cover-board-side">
      <h4>Why 1500 Rapid Is Real</h4>
      <p style="margin:0 0 8px 0;line-height:1.45;">
        Your Chess.com <strong>Tactics peak is {tactics}</strong> — you already possess 1500-caliber pattern vision!
        What held your rating back in Blitz wasn't talent: it was <strong>≤20-move traps</strong>,
        <strong>36.3% checkmate losses</strong>, passive Black 1.d4 setups, and <strong>endgame drift past move 40</strong>.
      </p>
      <div style="border-top:1px solid rgba(255,244,224,0.16);padding-top:6px;font-size:7.6pt;color:#b8b0a1;">
        <span class="mono" style="color:#e4b457;">COVER POSITION:</span> {esc(cover_caption)}
      </div>
    </div>
  </div>

  <div>
    <div class="cover-pillars">
      <div class="cover-pillar">
        <div class="num">WEEK 01 · DAYS 1–7</div>
        <div class="lbl">Stop Bleeding</div>
        <div class="sub">CCT check, kill mates &amp; blunders</div>
      </div>
      <div class="cover-pillar">
        <div class="num">WEEK 02 · DAYS 8–14</div>
        <div class="lbl">12-Slot Repertoire</div>
        <div class="sub">6 White + 6 Black &amp; traps</div>
      </div>
      <div class="cover-pillar">
        <div class="num">WEEK 03 · DAYS 15–21</div>
        <div class="lbl">Plans &amp; Endgames</div>
        <div class="sub">20+ essential winning drills</div>
      </div>
      <div class="cover-pillar">
        <div class="num">WEEK 04 · DAYS 22–30</div>
        <div class="lbl">1500 Execution</div>
        <div class="sub">10+0 clock, workbook &amp; push</div>
      </div>
    </div>

    <div class="cover-footer">
      <div>
        <strong>Prepared exclusively for bharatschess</strong> · Rapid {rapid} → 1500<br>
        Print-ready A4 &amp; phone-readable · Stockfish-verified diagrams
      </div>
      <div style="text-align:right;">
        <strong>{len(puzzles)}+ Verified Puzzles · 12 Openings · 22+ Endgames</strong><br>
        Companion Edition · 100% Free Forever · Dec 2026
      </div>
    </div>
  </div>
</section>
"""


def render_how_to_use(report: Dict[str, Any], curriculum: Sequence[Dict[str, Any]]) -> str:
    stats = report.get("stats", {})
    tactics = stats.get("tacticsHighest", 1527)
    rapid = stats.get("rapidRating", 1157)
    return f"""
<section class="page-break">
  <div class="sec-eyebrow">Front Matter · Field Guide</div>
  <h1 class="sec-title">How to Use This Book &amp; The 3.5-Hour Daily Sprint</h1>
  <p class="sec-subtitle">Read the morning brief, solve diagrams with a covered solution, drill on your companion web app, and play strictly disciplined <strong>10+0 Rapid</strong> games.</p>

  <div class="grid-2" style="margin-bottom:8px;">
    <div class="card-gold">
      <div class="card-label">The Core Promise</div>
      <h3 style="font-size:12pt;margin-bottom:4px;">You Already See Like a 1500 Player</h3>
      <p style="margin:0;font-size:8.2pt;line-height:1.42;">
        With a <strong>{tactics} peak in Tactics</strong> and a starting Rapid rating of <strong>{rapid}</strong>, this 30-day playbook does <em>not</em> waste hours on grandmaster theory or obscure sidelines. Instead, it plugs your exact Blitz leaks: hanging pieces, early checkmates, Black 1.d4 drift, and late-game conversions.
      </p>
    </div>
    <div class="card-emerald">
      <div class="card-label">Phone + Print Workflow</div>
      <h3 style="font-size:12pt;margin-bottom:4px;">Built for Both Screen &amp; Binder</h3>
      <ul class="rule-list" style="font-size:7.9pt;">
        <li><strong>On your phone:</strong> Zoom cleanly into any vector diagram — zero pixelation at 400%.</li>
        <li><strong>Printed on A4:</strong> Check off daily tasks, scribble workbook moves, and keep the final <strong>2-page Pull-Out Cheat Sheet</strong> beside your setup.</li>
        <li><strong>Strict rule:</strong> Pause Bullet completely for 30 days. Play only <strong>10+0 Rapid</strong> when building rating.</li>
      </ul>
    </div>
  </div>

  <div class="card" style="margin-bottom:9px;">
    <div class="card-label">The 3.5-Hour (210-Minute) Daily Sprint Blueprint</div>
    <table style="margin-bottom:4px;">
      <thead>
        <tr>
          <th style="width:11%;">Block</th>
          <th style="width:10%;">Time</th>
          <th style="width:27%;">Training Activity</th>
          <th style="width:52%;">Exact Rule &amp; Purpose</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><span class="badge badge-dark">Block 1</span></td>
          <td class="mono bold">15 min</td>
          <td><strong>Warmup &amp; SM-2 Due Queue</strong></td>
          <td>Review yesterday's missed puzzles &amp; blunders before touching new material. Wakes pattern recall.</td>
        </tr>
        <tr>
          <td><span class="badge badge-replace">Block 2</span></td>
          <td class="mono bold">20 min</td>
          <td><strong>Personal Blunder Surgery</strong></td>
          <td>Drill your real Blitz blunders &amp; saved Rapid errors. Ask: <em>what CCT question did I skip?</em></td>
        </tr>
        <tr>
          <td><span class="badge badge-gold">Block 3</span></td>
          <td class="mono bold">30 min</td>
          <td><strong>Core Opening Repertoire</strong></td>
          <td>1–2 slots per day (6 White + 6 Black). Drill plans &amp; trap refutations — never memorize blindly.</td>
        </tr>
        <tr>
          <td><span class="badge badge-weapon">Block 4</span></td>
          <td class="mono bold">40 min</td>
          <td><strong>Targeted Tactics / Woodpecker</strong></td>
          <td>Theme-focused calculation (calculate full line <em>before</em> moving) or timed Cycle 1–3 pattern reps.</td>
        </tr>
        <tr>
          <td><span class="badge badge-keep">Block 5</span></td>
          <td class="mono bold">25 min</td>
          <td><strong>Essential Endgames</strong></td>
          <td>Practice winning converted positions &amp; holding draws against Stockfish — fixes move 40+ losses.</td>
        </tr>
        <tr>
          <td><span class="badge badge-dark">Block 6</span></td>
          <td class="mono bold">50 min</td>
          <td><strong>3× Serious 10+0 Rapid Games</strong></td>
          <td>Full CCT scan on every move. Respect clock checkpoints below. Take a 2-minute breather after losses.</td>
        </tr>
        <tr>
          <td><span class="badge badge-soft">Block 7</span></td>
          <td class="mono bold">30 min</td>
          <td><strong>No-Engine First → Stockfish Audit</strong></td>
          <td>Pick 1 key moment per game, guess better, verify with engine, log 1 takeaway into your Mistake Log.</td>
        </tr>
      </tbody>
    </table>
    <div style="font-size:7.6pt;color:#555a63;text-align:right;">Total: <strong class="mono">210 minutes (3.5 hours/day)</strong> · Busy day minimum viable sprint: Blocks 1, 4 &amp; 1 focused 10+0 game (65 min).</div>
  </div>

  <div class="card-dark" style="margin-bottom:9px;">
    <div class="lbl mono" style="font-size:7.2pt;letter-spacing:0.1em;font-weight:700;margin-bottom:4px;">NON-NEGOTIABLE 10+0 RAPID CLOCK CHECKPOINTS</div>
    <div class="clock-strip" style="margin-bottom:2px;">
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Move 10</div><div class="tm">≥ 9:00</div><div class="nt">Exit theory briskly</div></div>
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Move 20</div><div class="tm">≥ 5:30</div><div class="nt">Active pieces + castle</div></div>
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Move 30</div><div class="tm">≥ 2:30</div><div class="nt">Endgame reserve</div></div>
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Move 40</div><div class="tm">≥ 0:45</div><div class="nt">Pre-move safe checks</div></div>
      <div class="clock-chip" style="background:#23272e;border-top-color:#d65a52;"><div class="mv">Hard Cap</div><div class="tm">45 sec</div><div class="nt">Max think pre-move 25</div></div>
    </div>
  </div>

  <div class="grid-3">
    <div class="card" style="padding:8px;">
      <div class="card-label gold">Rule 1 · CCT Every Move</div>
      <p style="margin:0;font-size:7.8pt;"><strong>C</strong>hecks, <strong>C</strong>aptures, <strong>T</strong>hreats — first for your opponent, then for yourself. A 3-second check eliminates 80% of sub-1500 blunders.</p>
    </div>
    <div class="card" style="padding:8px;">
      <div class="card-label emerald">Rule 2 · Piece Safety First</div>
      <p style="margin:0;font-size:7.8pt;">After every opponent move, ask: <em>"What is attacked now? What stopped being defended?"</em> Never leave pieces hanging in the center.</p>
    </div>
    <div class="card" style="padding:8px;">
      <div class="card-label crimson">Rule 3 · Stop Tilt Early</div>
      <p style="margin:0;font-size:7.8pt;">Lose 2 Rapid games in a row? Close the board immediately for 2 hours. Rating climbs are protected by your worst sessions, not your best.</p>
    </div>
  </div>

  <div class="card" style="margin-top:4px;background:#f7f2e8;">
    <div class="card-label">About the Data in This Book</div>
    <p style="margin:0;font-size:7.8pt;color:#4a4f57;">
      Every personal statistic, win rate, phase breakdown, and blunder puzzle inside this book comes strictly from
      <strong>bharatschess</strong>'s public Chess.com Blitz archive (<code>time_class == "blitz"</code>, standard rules).
      <strong>Zero Bullet games</strong> are included anywhere in this playbook. Every tactical diagram, opening line,
      and endgame drill has been validated for legality via <code>python-chess</code> and verified with Stockfish.
    </p>
  </div>
</section>
"""


def build_toc_entries(
    curriculum: Sequence[Dict[str, Any]],
    openings: Sequence[Dict[str, Any]],
    endgames: Sequence[Dict[str, Any]],
) -> List[Tuple[str, str, str, str]]:
    """
    Returns list of (group, label, anchor_id, search_marker) for 2-pass exact TOC.
    """
    entries: List[Tuple[str, str, str, str]] = [
        ("Front & Diagnostic", "How to Use This Book & Daily Sprint", "how-to-use", "How to Use This Book"),
        ("Front & Diagnostic", "Part I · Personal Blitz Diagnostic", "sec-diag", "Your Personal Blitz Diagnostic"),
        ("Front & Diagnostic", "White & Black Opening Performance", "sec-op-stats", "Opening Win-Rate Breakdown"),
        ("Front & Diagnostic", "Real Blitz Blunder Hall of Mirrors", "sec-blunders", "Blitz Blunder Hall of Mirrors"),
    ]
    for w_num, w_label, anchor, marker in [
        (1, "Week 1 · Stop Bleeding (Days 1–7)", "div-week-1", "STOP BLEEDING"),
        (2, "Week 2 · Tactics & 12 Openings (Days 8–14)", "div-week-2", "TACTICAL VISION & OPENINGS"),
        (3, "Week 3 · Plans & Endgames (Days 15–21)", "div-week-3", "PLANS & ENDGAMES"),
        (4, "Week 4 · 1500 Execution (Days 22–30)", "div-week-4", "1500 EXECUTION"),
    ]:
        entries.append(("Weeks Overview", w_label, anchor, marker))

    for d in curriculum:
        day_n = int(d["day"])
        wk = int(d["week"])
        title = d.get("title", "")
        short_t = title if len(title) <= 34 else title[:32] + "…"
        entries.append((f"Week {wk} Days", f"Day {day_n:02d} · {short_t}", f"day-{day_n:02d}", f"DAY {day_n:02d} ·"))

    for op in openings:
        side_lbl = "W" if op.get("side") == "white" else "B"
        slot = int(op.get("slot", 0))
        short_n = op.get("shortName") or op.get("name", "")
        entries.append(("12-Slot Repertoire", f"{side_lbl}{slot} · {short_n}", f"op-{op['id']}", f"{op['id'].upper()} · {op.get('eco', '')}"))

    entries.append(("Endgames & Bonus", "Opening Repertoire Matrix Overview", "sec-rep-overview", "The Complete 6 + 6 Repertoire Matrix"))
    entries.append(("Endgames & Bonus", f"Essential Endgame Manual ({len(endgames)} Drills)", "sec-endgames", f"{len(endgames)} Winning & Saving Drills"))
    entries.append(("Endgames & Bonus", "10+0 Clock Rescue & Post-Mortem Sheet", "sec-clock-sheet", "10+0 Clock Rescue Playbook"))
    entries.append(("Endgames & Bonus", "30-Puzzle Graduated Tactics Workbook", "sec-workbook", "Offline Paper Test"))
    entries.append(("Endgames & Bonus", "Workbook Answer Key (Puzzles #1–#30)", "sec-workbook-key", "Workbook Answer Key"))
    entries.append(("Endgames & Bonus", "Curated 100% Free Resource Directory", "sec-resources", "Curated 100% Free Resource Directory"))
    entries.append(("Endgames & Bonus", "1500 Graduation Benchmark", "sec-graduation", "1500 Graduation Benchmark"))
    entries.append(("Endgames & Bonus", "Pull-Out Pre-Game Cheat Sheet (2 pp.)", "sec-cheatsheet", "PRE-GAME CHEAT SHEET"))
    return entries


def render_toc_pages(entries: Sequence[Tuple[str, str, str, str]], page_map: Dict[str, int]) -> str:
    groups: Dict[str, List[Tuple[str, str, str]]] = {}
    group_order = [
        "Front & Diagnostic",
        "Weeks Overview",
        "Week 1 Days",
        "Week 2 Days",
        "Week 3 Days",
        "Week 4 Days",
        "12-Slot Repertoire",
        "Endgames & Bonus",
    ]
    for grp, lbl, anchor, _ in entries:
        groups.setdefault(grp, []).append((lbl, anchor, str(page_map.get(anchor, "—"))))

    def render_grp(name: str) -> str:
        items = groups.get(name, [])
        if not items:
            return ""
        rows = "".join(
            f'<a class="toc-item" href="#{esc(anc)}"><span class="toc-label">{esc(lbl)}</span><span class="toc-pg">{esc(pg)}</span></a>'
            for lbl, anc, pg in items
        )
        return f'<div class="toc-group"><div class="toc-group-title">{esc(name)}</div>{rows}</div>'

    return f"""
<section class="page-break">
  <div class="sec-eyebrow">Contents · Complete Index</div>
  <h1 class="sec-title">Table of Contents</h1>
  <p class="sec-subtitle">Click any entry in PDF readers to jump directly to that chapter, day plan, opening spread, endgame drill, or printable sheet.</p>

  <div class="toc-grid">
    <div>
      {render_grp("Front & Diagnostic")}
      {render_grp("Weeks Overview")}
      {render_grp("Week 1 Days")}
      {render_grp("Week 2 Days")}
    </div>
    <div>
      {render_grp("Week 3 Days")}
      {render_grp("Week 4 Days")}
      {render_grp("12-Slot Repertoire")}
      {render_grp("Endgames & Bonus")}
    </div>
  </div>

  <div class="card-gold" style="margin-top:8px;">
    <div class="card-label">Quick Navigation Tips</div>
    <div class="grid-3" style="font-size:7.6pt;">
      <div><strong>Daily Sprint?</strong> Open today's Day page first, check off Blocks 1–7 in order, and write your 1-line reflection at the bottom.</div>
      <div><strong>Just lost to a trap?</strong> Flip straight to the 12-Slot Repertoire or Pull-Out Cheat Sheet's <em>Top 10 Traps</em> table.</div>
      <div><strong>Testing on paper?</strong> Use the 30-Puzzle Workbook with the Answer Key hidden on the following page!</div>
    </div>
  </div>
</section>
"""


def render_section_divider(
    anchor_id: str,
    part_kicker: str,
    big_num: str,
    title: str,
    range_label: str,
    lead: str,
    cards: Sequence[Tuple[str, str]],
    footer_right: str,
) -> str:
    card_html = "".join(
        f'<div class="div-mini-card"><div class="t">{esc(t)}</div><div class="s">{esc(s)}</div></div>'
        for t, s in cards
    )
    return f"""
<section class="divider-page" id="{esc(anchor_id)}">
  <div class="div-top">
    <span class="div-kicker">{esc(part_kicker)}</span>
    <span class="div-range">{esc(range_label)}</span>
  </div>
  <div class="div-center">
    <div class="div-num">{esc(big_num)}</div>
    <h1 class="div-title">{esc(title)}</h1>
    <p class="div-lead">{esc(lead)}</p>
    <div class="div-mini-grid">{card_html}</div>
  </div>
  <div class="div-bottom">
    <span>THE 30-DAY 800 → 1500 CHESS BIBLE · bharatschess</span>
    <span class="mono" style="color:#e4b457;">{esc(footer_right)}</span>
  </div>
</section>
"""


def render_diagnostic(report: Dict[str, Any], blunders: Sequence[Dict[str, Any]]) -> str:
    stats = report.get("stats", {})
    summary = report.get("blitzSummary", {})
    rapid = stats.get("rapidRating", 1157)
    rapid_best = stats.get("rapidBest", rapid)
    rapid_rd = stats.get("rapidRd", 106)
    blitz = stats.get("blitzRating", 848)
    blitz_best = stats.get("blitzBest", blitz)
    tactics = stats.get("tacticsHighest", 1527)
    rush = stats.get("puzzleRushBest", 0)
    games_n = int(summary.get("gamesAnalyzed", 348))
    wins = int(summary.get("wins", 0))
    losses = int(summary.get("losses", 1))
    draws = int(summary.get("draws", 0))
    wr = float(summary.get("winRate", 0))
    if wr <= 1.0 and wins > 0:
        wr *= 100.0
    acc_w = summary.get("avgAccWhite")
    acc_b = summary.get("avgAccBlack")
    cm_losses = int(summary.get("checkmateLosses", 0))
    le20 = int(summary.get("shortLossesLe20", 0))
    ge40 = int(summary.get("longLossesGe40", 0))
    to_losses = int(summary.get("timeoutLosses", 0))
    avg_lm = summary.get("avgLossMoves", 0)
    avg_wm = summary.get("avgWinMoves", 0)

    cm_pct = 100.0 * cm_losses / max(1, losses)
    le20_pct = 100.0 * le20 / max(1, losses)
    ge40_pct = 100.0 * ge40 / max(1, losses)
    to_pct = 100.0 * to_losses / max(1, losses)

    diagnosis_items = "".join(f"<li>{esc(line)}</li>" for line in report.get("coachDiagnosis", []))
    leaks_rows = "".join(
        f"<tr><td><strong>{esc(lk.get('title', ''))}</strong></td>"
        f"<td class='mono crimson bold'>{esc(lk.get('metric', ''))}</td>"
        f"<td>{esc(lk.get('fix', ''))}</td></tr>"
        for lk in report.get("topLeaks", [])
    )
    tcs = summary.get("timeControls", {}) or {}
    tc_summary = " · ".join(f"{k}: {v}" for k, v in sorted(tcs.items(), key=lambda kv: -kv[1])[:6])

    acc_str = "—"
    if acc_w is not None and acc_b is not None:
        acc_str = f"{acc_w:.1f}% / {acc_b:.1f}%"

    # Page 1: Executive KPIs + Donut/Phase SVGs + Trajectory + Coach Diagnosis
    page1 = f"""
<section class="page-break" id="sec-diag">
  <div class="sec-eyebrow">Part I · Strictly Blitz-Analyzed · Zero Bullet</div>
  <h1 class="sec-title" style="font-size:17.5pt;margin-bottom:4px;">Your Personal Blitz Diagnostic</h1>
  <p class="sec-subtitle" style="font-size:7.9pt;margin-bottom:6px;">Baseline audit of <strong>bharatschess</strong> ({games_n} Chess.com Blitz games, standard chess only; record {wins}W–{losses}L–{draws}D, {wr:.1f}% win rate). Time controls: <span class="mono">{esc(tc_summary or 'Blitz only')}</span>.</p>

  <div class="grid-4" style="margin-bottom:6px;">
    <div class="kpi-tile" style="padding:6px 8px;">
      <div class="k-lbl">Starting Rapid</div>
      <div class="k-val" style="font-size:17pt;">{rapid}</div>
      <div class="k-sub">RD {rapid_rd} · Best {rapid_best}</div>
    </div>
    <div class="kpi-tile" style="padding:6px 8px;">
      <div class="k-lbl">Blitz Baseline</div>
      <div class="k-val" style="font-size:17pt;">{blitz}</div>
      <div class="k-sub">Best {blitz_best} · {games_n} games</div>
    </div>
    <div class="kpi-tile" style="border-top-color:#4ea676;padding:6px 8px;">
      <div class="k-lbl">Tactics Peak</div>
      <div class="k-val" style="color:#a7e0bd;font-size:17pt;">{tactics}</div>
      <div class="k-sub">1500 vision!{f' · Rush {rush}' if rush else ''}</div>
    </div>
    <div class="kpi-tile" style="border-top-color:#d65a52;padding:6px 8px;">
      <div class="k-lbl">Avg Accuracy (W/B)</div>
      <div class="k-val" style="font-size:13.2pt;padding-top:4px;">{acc_str}</div>
      <div class="k-sub">Target: 80%+ in 10+0</div>
    </div>
  </div>

  <div class="grid-2" style="margin-bottom:5px;">
    <div class="card" style="padding:4.5px 7px;margin-bottom:0;">
      <div class="card-label" style="margin-bottom:1px;">Loss Termination Breakdown ({losses} Blitz Losses)</div>
      <div style="max-width:74%;margin:0 auto;">{render_loss_donut_svg(summary)}</div>
      <div style="font-size:6.8pt;color:#555a63;margin-top:1px;">
        <strong>{cm_losses}/{losses} ({cm_pct:.1f}%)</strong> end in checkmate · <strong>{to_losses}/{losses} ({to_pct:.1f}%)</strong> timeouts.
      </div>
    </div>
    <div class="card" style="padding:4.5px 7px;margin-bottom:0;">
      <div class="card-label" style="margin-bottom:1px;">When Losses Happen (Game Length / Phase)</div>
      <div style="max-width:80%;margin:0 auto;">{render_phase_bars_svg(summary)}</div>
      <div style="font-size:6.8pt;color:#555a63;margin-top:1px;">
        <strong>{le20} ({le20_pct:.1f}%)</strong> lost in ≤20 mv · <strong>{ge40} ({ge40_pct:.1f}%)</strong> lost at ≥40 mv · Avg {avg_lm:.1f} vs {avg_wm:.1f} mv.
      </div>
    </div>
  </div>

  <div class="card" style="padding:4px 7px;margin-bottom:5px;">
    <div class="card-label" style="margin-bottom:0;">30-Day Rapid Rating Trajectory (Target Milestones)</div>
    <div style="max-width:70%;margin:0 auto;">{render_trajectory_svg(rapid, report.get("targetMilestones", []))}</div>
  </div>

  <div class="card-gold" style="padding:4.5px 8px;margin-bottom:5px;">
    <div class="card-label gold" style="margin-bottom:1.5px;">Coach's Executive Diagnosis</div>
    <ul class="lesson-list" style="font-size:6.95pt;line-height:1.24;margin-top:1px;">{diagnosis_items.replace('<li>', '<li style="margin-bottom:1.8px;">')}</ul>
  </div>

  <div class="card" style="padding:4.5px 7px;margin-bottom:0;">
    <div class="card-label" style="margin-bottom:2px;">Top Leaks &amp; Where This Book Fixes Each One</div>
    <table style="margin-bottom:0;font-size:6.75pt;line-height:1.22;">
      <thead>
        <tr>
          <th style="width:27%;padding:2.8px 5px;">Identified Leak</th>
          <th style="width:23%;padding:2.8px 5px;">Measured Metric</th>
          <th style="width:50%;padding:2.8px 5px;">30-Day Prescription</th>
        </tr>
      </thead>
      <tbody>{leaks_rows.replace('<td>', '<td style="padding:2.2px 5px;">').replace("<td class='mono crimson bold'>", "<td style='padding:2.2px 5px;' class='mono crimson bold'>")}</tbody>
    </table>
  </div>
</section>
"""

    # Page 2: Opening win-rate charts + Sample Checkmate Loss table
    cm_samples = (report.get("sampleCheckmateLossUrls") or [])[:10]
    cm_rows = "".join(
        f"<tr>"
        f"<td style='padding:2.6px 5px;' class='mono bold'>{'White' if s.get('color') == 'w' else 'Black'}</td>"
        f"<td style='padding:2.6px 5px;'>{esc(s.get('opening', 'Unknown'))}</td>"
        f"<td style='padding:2.6px 5px;' class='mono'>{esc(s.get('moves', '?'))} mv</td>"
        f"<td style='padding:2.6px 5px;' class='mono'>{esc(s.get('opponentRating', '?'))}</td>"
        f"<td style='padding:2.6px 5px;' class='small'><a href='{esc(s.get('url', '#'))}'>{esc(str(s.get('url', '')).replace('https://www.', ''))}</a></td>"
        f"</tr>"
        for s in cm_samples
    )

    page2 = f"""
<section class="page-break" id="sec-op-stats">
  <div class="sec-eyebrow">Part I · Opening Telemetry</div>
  <h1 class="sec-title" style="font-size:17.5pt;margin-bottom:4px;">Opening Win-Rate Breakdown (White &amp; Black)</h1>
  <p class="sec-subtitle" style="font-size:7.9pt;margin-bottom:5px;">Color legend: <span class="emerald bold">■ Green ≥55% (Weapon / Keep)</span> · <span class="gold bold">■ Amber 45–54% (Refine)</span> · <span class="crimson bold">■ Red &lt;45% (Fix / Replace)</span>. Every row is strictly Blitz.</p>

  <div class="card" style="padding:5.5px 9px;margin-bottom:6px;">
    <div class="card-label" style="margin-bottom:3px;">White Openings Performance (bharatschess as White)</div>
    {render_opening_bars_html(report.get("openingsWhite", []), max_rows=10)}
  </div>

  <div class="card" style="padding:5.5px 9px;margin-bottom:6px;">
    <div class="card-label" style="margin-bottom:3px;">Black Openings Performance (bharatschess as Black)</div>
    {render_opening_bars_html(report.get("openingsBlack", []), max_rows=10)}
  </div>

  <div class="grid-2" style="margin-bottom:6px;">
    <div class="card-emerald" style="padding:5.5px 8px;margin-bottom:0;">
      <div class="card-label emerald">Keep &amp; Weaponize</div>
      <p style="margin:0;font-size:7.35pt;line-height:1.32;">
        <strong>Caro-Kann Defense (Black)</strong> is your #1 weapon vs 1.e4 — double down with full Advance/Classical/Fantasy plans. As White, <strong>Queen's Gambit</strong>, <strong>Anti-Englund</strong>, and <strong>Vienna</strong> deliver strong, aggressive structure.
      </p>
    </div>
    <div class="card-crimson" style="padding:5.5px 8px;margin-bottom:0;">
      <div class="card-label crimson">Fix or Retire Immediately</div>
      <p style="margin:0;font-size:7.35pt;line-height:1.32;">
        Replace drift-heavy <strong>generic Queen's Pawn</strong> (White) with a structured London System. Retire low-scoring <strong>Scotch</strong> and chaotic <strong>1...e5 sidelines</strong> as Black, and plug the <strong>Queen's Pawn Defense</strong> leak with QGD!
      </p>
    </div>
  </div>

  <div class="card" style="padding:5px 8px;margin-bottom:0;">
    <div class="card-label" style="margin-bottom:2px;">Sample Blitz Checkmate Losses to Review (10 Shortest Mates)</div>
    <table style="margin-bottom:0;font-size:7.1pt;">
      <thead>
        <tr>
          <th style="width:9%;padding:3px 5px;">Side</th>
          <th style="width:31%;padding:3px 5px;">Opening</th>
          <th style="width:10%;padding:3px 5px;">Length</th>
          <th style="width:11%;padding:3px 5px;">Opp Elo</th>
          <th style="width:39%;padding:3px 5px;">Chess.com Game Link</th>
        </tr>
      </thead>
      <tbody>{cm_rows or '<tr><td colspan="5" class="muted">No sample checkmate games recorded.</td></tr>'}</tbody>
    </table>
  </div>
</section>
"""

    # Pages 3-6: 8 Real Blitz Blunder BEFORE / BEST diagrams (2 per page), curated for maximum variety
    preferred_ids = ["bl01", "bl02", "bl07", "bl13", "bl14", "bl05", "bl21", "bl15"]
    by_id = {b_item.get("id"): b_item for b_item in blunders}
    selected_blunders = [by_id[pid] for pid in preferred_ids if pid in by_id]
    for b_item in blunders:
        if len(selected_blunders) >= 8:
            break
        if b_item not in selected_blunders:
            selected_blunders.append(b_item)
    blunder_pages: List[str] = []
    for idx in range(0, len(selected_blunders), 2):
        chunk = selected_blunders[idx : idx + 2]
        is_first = idx == 0
        cards_html: List[str] = []
        for offset, p in enumerate(chunk):
            b_num = idx + offset + 1
            fen = p.get("fen", chess.STARTING_FEN)
            b = safe_board(fen)
            orient = "b" if b.turn == chess.BLACK else "w"
            turn_lbl = "Black" if b.turn == chess.BLACK else "White"
            lm = p.get("lastMove")
            last_mv_pair = (lm["from"], lm["to"]) if isinstance(lm, dict) and lm.get("from") and lm.get("to") else None

            # Before board: highlight what Bharat played (blunderMoveSan) if legal, else last move
            blunder_san = p.get("blunderMoveSan", "")
            before_arrows: List[Tuple[str, str, str]] = []
            blunder_hl: List[Tuple[str, str]] = []
            if blunder_san:
                try:
                    bm = b.parse_san(blunder_san)
                    before_arrows.append((chess.square_name(bm.from_square), chess.square_name(bm.to_square), "red"))
                    blunder_hl.append((chess.square_name(bm.to_square), "red"))
                except Exception:
                    pass
            if not before_arrows and last_mv_pair:
                before_arrows.append((last_mv_pair[0], last_mv_pair[1], "blue"))

            sol = p.get("solution") or []
            best_arrows: List[Tuple[str, str, str]] = []
            if sol and len(sol[0]) >= 4:
                best_arrows.append((sol[0][:2], sol[0][2:4], "gold"))
            best_san = first_uci_to_san(fen, sol[0]) if sol else "—"
            _, full_san = uci_to_san_line(fen, sol[:4])

            svg_before = render_board_svg(
                fen, size_mm=66, theme="emerald", orientation=orient,
                last_move=last_mv_pair, arrows=before_arrows, highlight_squares=blunder_hl
            )
            svg_best = render_board_svg(
                fen, size_mm=66, theme="emerald", orientation=orient,
                last_move=last_mv_pair, arrows=best_arrows
            )
            swing_txt = format_eval_swing_abs(p.get("evalSwing"))
            url = p.get("gameUrl", "")
            url_html = f'<a href="{esc(url)}">Open game ↗</a>' if url else ""

            cards_html.append(
                f"""
<div class="blunder-card">
  <div class="blunder-head">
    <div>
      <span class="badge badge-replace">BLUNDER #{b_num:02d}</span>
      <span class="badge badge-dark">{esc(p.get('cctCue', 'Threat'))}</span>
      <strong style="margin-left:4px;font-size:10pt;">{esc(p.get('title', 'Real Blitz Moment'))}</strong>
    </div>
    <div class="mono small muted">{turn_lbl} · Move {esc(p.get('moveNumber', '?'))} · {esc(fmt_date(p.get('playedOn')))}</div>
  </div>
  <div class="blunder-boards">
    <div class="board-frame">
      {svg_before}
      <div class="board-caption"><strong class="crimson">WHAT HAPPENED:</strong> <span class="mono bold">{esc(blunder_san or 'Missed tactic')}</span> · Cost: <strong class="crimson">{esc(swing_txt)}</strong></div>
    </div>
    <div class="board-frame">
      {svg_best}
      <div class="board-caption"><strong class="gold">STOCKFISH BEST:</strong> <span class="mono bold">{esc(best_san)}</span> · Line: <span class="mono">{esc(full_san)}</span></div>
    </div>
  </div>
  <div style="font-size:7.9pt;line-height:1.38;background:#f8f3e9;padding:5.5px 8px;border-radius:3px;">
    <strong>Coach Note:</strong> {esc(p.get('explanation', ''))}
    <span style="color:#6d675c;"> (Hint: {esc(p.get('hint', ''))})</span>
    <span style="float:right;font-size:7.2pt;">{url_html}</span>
  </div>
</div>
"""
            )
        hdr_id = ' id="sec-blunders"' if is_first else ""
        hdr_html = (
            '<div class="sec-eyebrow">Part I · Real bharatschess Blitz Positions</div>'
            '<h1 class="sec-title">Blitz Blunder Hall of Mirrors</h1>'
            '<p class="sec-subtitle">These exact positions come straight from your public Blitz archive. Red arrow = the mistake or missed warning; gold arrow = Stockfish\'s winning move.</p>'
            if is_first
            else '<div class="sec-eyebrow">Part I · Real bharatschess Blitz Positions (Continued)</div>'
        )
        blunder_pages.append(f'<section class="page-break"{hdr_id}>{hdr_html}{"".join(cards_html)}</section>')

    return page1 + page2 + "".join(blunder_pages)


# ---------------------------------------------------------------------------
# Dynamic diagram selector for Day 1–30 pages
# ---------------------------------------------------------------------------


def pick_day_diagrams(
    day: Dict[str, Any],
    puzzles: Sequence[Dict[str, Any]],
    blunders: Sequence[Dict[str, Any]],
    openings_by_id: Dict[str, Dict[str, Any]],
    endgames_by_id: Dict[str, Dict[str, Any]],
    used_puzzle_ids: set,
    used_blunder_ids: set,
) -> List[Dict[str, Any]]:
    """Selects up to 2 crisp, relevant SVG diagram specs for a Day page."""
    diags: List[Dict[str, Any]] = []
    day_n = int(day["day"])
    themes = set(day.get("focusThemes") or [])
    op_ids = list(day.get("focusOpeningIds") or [])
    eg_ids = list(day.get("focusEndgameIds") or [])

    # 1) Prioritize an opening tabiya if this day focuses on openings
    if op_ids and len(diags) < 2:
        for oid in op_ids:
            op = openings_by_id.get(oid)
            if not op or not op.get("lines"):
                continue
            line = op["lines"][0]
            board, last_mv, applied = apply_san_line(line.get("moves", []))
            orient = "b" if op.get("side") == "black" else "w"
            diags.append({
                "badge": f"OPENING · {oid.upper()}",
                "badge_cls": "badge-gold",
                "title": f"{op.get('shortName', op.get('name'))} — {line.get('name', 'Main Line')}",
                "svg": render_board_svg(board.fen(), size_mm=41, theme="emerald", orientation=orient, last_move=last_mv),
                "caption": " ".join(applied[:6]) + (" …" if len(applied) > 6 else ""),
                "note": line.get("goalPositionNote") or line.get("keyPlan", ""),
            })
            if len(diags) >= 1 and (eg_ids or themes or blunders):
                break

    # 2) Prioritize a matching endgame if this day focuses on endgames
    if eg_ids and len(diags) < 2:
        for eid in eg_ids:
            eg = endgames_by_id.get(eid)
            if not eg:
                continue
            arrows = [(a["from"], a["to"], a.get("color", "gold")) for a in (eg.get("arrows") or [])]
            san1 = first_uci_to_san(eg["fen"], eg.get("firstBestUci", ""))
            diags.append({
                "badge": f"ENDGAME · {eg.get('goal', 'win').upper()}",
                "badge_cls": "badge-win" if eg.get("goal") == "win" else "badge-draw",
                "title": eg.get("title", "Endgame Drill"),
                "svg": render_board_svg(eg["fen"], size_mm=41, theme="walnut", orientation=eg.get("playerColor", "w"), arrows=arrows),
                "caption": f"Key move: {san1}",
                "note": eg.get("keyRule", ""),
            })
            if len(diags) >= 2:
                break

    # 3) On Week 1 or personal-blunder days, include a real bharat_blunders diagram
    if len(diags) < 2 and (day_n <= 7 or "personal" in themes or day_n in (22, 23, 27)):
        for b_item in blunders:
            bid = b_item.get("id")
            if bid in used_blunder_ids:
                continue
            used_blunder_ids.add(bid)
            fen = b_item.get("fen", chess.STARTING_FEN)
            b = safe_board(fen)
            orient = "b" if b.turn == chess.BLACK else "w"
            lm = b_item.get("lastMove")
            last_mv = (lm["from"], lm["to"]) if isinstance(lm, dict) and lm.get("from") and lm.get("to") else None
            sol = b_item.get("solution") or []
            arrows = []
            if sol and len(sol[0]) >= 4:
                arrows.append((sol[0][:2], sol[0][2:4], "gold"))
            best_san = first_uci_to_san(fen, sol[0]) if sol else "—"
            diags.append({
                "badge": f"BLITZ BLUNDER · {b_item.get('cctCue', 'Threat')}",
                "badge_cls": "badge-replace",
                "title": b_item.get("title", "Spot the Best Move"),
                "svg": render_board_svg(fen, size_mm=41, theme="emerald", orientation=orient, last_move=last_mv, arrows=arrows),
                "caption": f"Best: {best_san} (avoid {b_item.get('blunderMoveSan', '?')})",
                "note": b_item.get("hint", ""),
            })
            break

    # 4) Fill remaining slots from verified puzzles matching dayRef or focusThemes
    while len(diags) < 2:
        chosen = None
        for p in puzzles:
            if p.get("id") in used_puzzle_ids:
                continue
            if p.get("dayRef") == day_n:
                chosen = p
                break
        if chosen is None and themes:
            for p in puzzles:
                if p.get("id") in used_puzzle_ids:
                    continue
                if themes.intersection(p.get("themes") or []):
                    chosen = p
                    break
        if chosen is None:
            for p in puzzles:
                if p.get("id") not in used_puzzle_ids:
                    chosen = p
                    break
        if chosen is None:
            break
        used_puzzle_ids.add(chosen.get("id"))
        fen = chosen.get("fen", chess.STARTING_FEN)
        b = safe_board(fen)
        orient = "b" if b.turn == chess.BLACK else "w"
        lm = chosen.get("lastMove")
        last_mv = (lm["from"], lm["to"]) if isinstance(lm, dict) and lm.get("from") and lm.get("to") else None
        sol = chosen.get("solution") or []
        best_san = first_uci_to_san(fen, sol[0]) if sol else "—"
        t0 = (chosen.get("themes") or ["tactic"])[0]
        diags.append({
            "badge": f"{theme_label(t0).upper()} · {chosen.get('rating', '?')}",
            "badge_cls": "badge-dark",
            "title": chosen.get("title", "Daily Tactical Drill"),
            "svg": render_board_svg(fen, size_mm=41, theme="emerald", orientation=orient, last_move=last_mv),
            "caption": f"{'Black' if orient == 'b' else 'White'} to move · Answer: {best_san}",
            "note": chosen.get("hint", ""),
        })

    return diags


def render_day_page(
    day: Dict[str, Any],
    resources_by_id: Dict[str, Dict[str, Any]],
    diags: Sequence[Dict[str, Any]],
) -> str:
    day_n = int(day["day"])
    wk = int(day["week"])
    def rich(txt: str) -> str:
        return re.sub(r"`([^`]+)`", r"<code class='mono' style='font-size:0.92em;background:#f0eadb;padding:0 2px;border-radius:2px;'>\1</code>", esc(txt))

    lessons = "".join(f"<li>{rich(pt)}</li>" for pt in (day.get("lessonPoints") or []))
    rules = "".join(f"<li>{rich(r)}</li>" for r in (day.get("goldenRules") or []))

    tasks = day.get("tasks") or []
    total_min = sum(int(t.get("minutes", 0)) for t in tasks)
    task_rows_list: List[str] = []
    for t in tasks:
        tc = t.get("targetCount")
        reps_html = f' <span class="muted mono small">({tc} reps)</span>' if tc else ""
        task_rows_list.append(
            f"<tr>"
            f"<td style='width:5%;'><span class='chk-box'></span></td>"
            f"<td style='width:14%;'><span class='badge badge-soft'>{esc(block_type_label(t.get('blockType', '')))}</span></td>"
            f"<td style='width:67%;'>{esc(t.get('label', ''))}{reps_html}</td>"
            f"<td style='width:14%;text-align:right;' class='mono bold'>{int(t.get('minutes', 0))} min</td>"
            f"</tr>"
        )
    task_rows = "".join(task_rows_list)

    diag_cards = []
    for dg in diags:
        note_raw = (dg.get("note") or "").strip()
        if len(note_raw) > 104:
            note_short = note_raw[:102].rsplit(" ", 1)[0] + "…"
        else:
            note_short = note_raw
        diag_cards.append(
            f'<div class="card" style="padding:5px 6px;margin-bottom:0;text-align:center;">'
            f'<div style="margin-bottom:3px;"><span class="badge {dg["badge_cls"]}" style="font-size:5.9pt;">{esc(dg["badge"])}</span></div>'
            f'{dg["svg"]}'
            f'<div style="font-size:6.6pt;font-weight:700;margin-top:3px;line-height:1.2;">{esc(dg["title"])}</div>'
            f'<div class="mono" style="font-size:6.2pt;color:#8c5d0f;margin-top:1.5px;line-height:1.2;">{esc(dg["caption"])}</div>'
            f'<div style="font-size:6.1pt;color:#5a5f68;margin-top:1px;line-height:1.2;">{esc(note_short)}</div>'
            f"</div>"
        )
    diag_html = (
        f'<div class="day-diag-grid">{"".join(diag_cards)}</div>'
        if len(diag_cards) == 2
        else f'<div class="day-diag-single">{"".join(diag_cards)}</div>'
    )

    res_chips = []
    for rid in (day.get("resourceIds") or [])[:4]:
        r = resources_by_id.get(rid)
        if r:
            res_chips.append(f'<a href="{esc(r.get("url", "#"))}" class="badge badge-soft" style="text-transform:none;font-family:Liberation Sans,sans-serif;margin:1px 0;">↗ {esc(r.get("title", rid))}</a>')
    res_line = " ".join(res_chips) if res_chips else '<span class="muted small">Companion Web App + Lichess free puzzles</span>'

    return f"""
<section class="page-break" id="day-{day_n:02d}">
  <div class="day-header">
    <div>
      <div class="d-eyebrow">WEEK {wk} · {esc(day.get("weekTitle", ""))} · DAY {day_n:02d} / 30</div>
      <div class="d-title">DAY {day_n:02d} · {esc(day.get("title", ""))}</div>
      <div class="d-theme">Theme: <strong>{esc(day.get("theme", ""))}</strong> · Key Concept: {esc(day.get("keyConcept", ""))}</div>
    </div>
    <div class="day-elo-box">
      <div class="lbl">Target Elo</div>
      <div class="val">{esc(day.get("targetElo", 1200))}</div>
    </div>
  </div>

  <div class="day-summary">
    <strong>Today's Mission:</strong> {rich(day.get("summary", ""))}
  </div>

  <div class="day-two-col">
    <div>
      <div class="card" style="margin-bottom:7px;">
        <div class="card-label gold">Lesson Points · Read Before You Play</div>
        <ol class="lesson-list">{lessons}</ol>
      </div>
      <div class="card-gold" style="margin-bottom:0;">
        <div class="card-label gold">Golden Rules for Day {day_n:02d}</div>
        <ul class="rule-list">{rules}</ul>
      </div>
    </div>

    <div>
      <div class="card-dark" style="margin-bottom:6px;padding:7px 9px;">
        <div class="card-label" style="color:#e4b457;margin-bottom:2px;">10+0 Rapid Clock Checkpoint</div>
        <div style="font-size:7.65pt;line-height:1.34;">{rich(day.get("clockFocus", ""))}</div>
      </div>
      <div class="card-crimson" style="margin-bottom:6px;padding:6.5px 9px;">
        <div class="card-label crimson" style="margin-bottom:2px;">Common Mistake to Avoid</div>
        <div style="font-size:7.6pt;line-height:1.33;">{rich(day.get("commonMistake", ""))}</div>
      </div>
      {diag_html}
    </div>
  </div>

  <div class="card" style="margin-bottom:6px;padding:7px 9px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
      <span class="card-label" style="margin:0;">Daily 3.5-Hour Sprint Checklist (Print &amp; Check Off)</span>
      <span class="mono bold small gold">Total: {total_min} min ({total_min / 60:.1f} h)</span>
    </div>
    <table class="task-table" style="margin-bottom:0;">
      <tbody>{task_rows}</tbody>
    </table>
  </div>

  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;font-size:7.2pt;">
    <div><strong class="muted" style="text-transform:uppercase;font-size:6.6pt;letter-spacing:0.06em;">Free Resources:</strong> {res_line}</div>
  </div>

  <div class="reflection-strip">
    <span><strong>Rapid Elo:</strong> <span class="write-line" style="min-width:34px;"></span></span>
    <span><strong>Games (W-L-D):</strong> <span class="write-line" style="min-width:44px;"></span></span>
    <span><strong>Biggest Lesson Today:</strong> <span class="write-line" style="min-width:140px;"></span></span>
    <span><strong>Done:</strong> <span class="chk-box"></span></span>
  </div>
</section>
"""


# ---------------------------------------------------------------------------
# Repertoire Matrix & 12 Opening Visual Spreads (2 pages each!)
# ---------------------------------------------------------------------------


def render_repertoire_overview(openings: Sequence[Dict[str, Any]]) -> str:
    white_ops = [o for o in openings if o.get("side") == "white"]
    black_ops = [o for o in openings if o.get("side") == "black"]

    def make_rows(ops: Sequence[Dict[str, Any]]) -> str:
        out = []
        for o in ops:
            bs = o.get("bharatStats") or {}
            verdict = bs.get("verdict", "keep")
            v_cls = {"weapon": "badge-weapon", "keep": "badge-keep", "fix": "badge-fix", "replace": "badge-replace"}.get(verdict, "badge-soft")
            stat_txt = f"{bs.get('wins', 0)}W-{bs.get('losses', 0)}L ({bs.get('winRate', 0):.0f}%)" if bs.get("games") else "New / Core"
            n_lines = len(o.get("lines") or [])
            n_traps = sum(1 for ln in (o.get("lines") or []) if ln.get("isTrap"))
            out.append(
                f"<tr>"
                f"<td class='mono bold'>{esc(o['id'].upper())}</td>"
                f"<td><strong>{esc(o.get('name'))}</strong><div class='small muted'>{esc(o.get('eco'))} · {esc(o.get('badge'))}</div></td>"
                f"<td><span class='badge {v_cls}'>{esc(verdict)}</span><div class='small mono muted'>{esc(stat_txt)}</div></td>"
                f"<td class='mono small'>{n_lines} lines · {n_traps} {'trap' if n_traps == 1 else 'traps'}</td>"
                f"<td class='small'>Day {esc(o.get('dayRef', '?'))}</td>"
                f"</tr>"
            )
        return "".join(out)

    return f"""
<section class="page-break" id="sec-rep-overview">
  <div class="sec-eyebrow">Week 2 · Opening Manual</div>
  <h1 class="sec-title">The Complete 6 + 6 Repertoire Matrix</h1>
  <p class="sec-subtitle">Built directly around <strong>bharatschess</strong>'s real Blitz tendencies — keeping proven weapons, replacing leaks, and disarming every ≤20-move trap.</p>

  <div class="card" style="margin-bottom:9px;">
    <div class="card-label gold">White Repertoire (6 Slots · Play with Purpose)</div>
    <table style="margin-bottom:0;">
      <thead>
        <tr>
          <th style="width:7%;">ID</th>
          <th style="width:40%;">Opening Module</th>
          <th style="width:23%;">Blitz Verdict</th>
          <th style="width:20%;">Coverage</th>
          <th style="width:10%;">Day</th>
        </tr>
      </thead>
      <tbody>{make_rows(white_ops)}</tbody>
    </table>
  </div>

  <div class="card" style="margin-bottom:9px;">
    <div class="card-label emerald">Black Repertoire (6 Slots · Solid, Active, Trap-Proof)</div>
    <table style="margin-bottom:0;">
      <thead>
        <tr>
          <th style="width:7%;">ID</th>
          <th style="width:40%;">Opening Module</th>
          <th style="width:23%;">Blitz Verdict</th>
          <th style="width:20%;">Coverage</th>
          <th style="width:10%;">Day</th>
        </tr>
      </thead>
      <tbody>{make_rows(black_ops)}</tbody>
    </table>
  </div>

  <div class="card-dark">
    <div class="card-label" style="color:#e4b457;">How to Study Each 2-Page Opening Spread</div>
    <div class="grid-3" style="font-size:7.8pt;color:#dfd9cc;">
      <div><strong style="color:#fff;">1. Learn the Tabiya:</strong> Study the large board on Page 1. Memorize <em>pawn structures &amp; piece squares</em>, not move 14 engine lines.</div>
      <div><strong style="color:#fff;">2. Internalize Avoid Moves:</strong> Most 800–1500 opening losses come from 1 terrible move — review the red box every week.</div>
      <div><strong style="color:#fff;">3. Memorize Only Traps:</strong> Page 2 highlights every trap with a red badge and shaded blunder move so you punish cheap tricks instantly.</div>
    </div>
  </div>
</section>
"""


def render_opening_spread(op: Dict[str, Any]) -> str:
    oid = op["id"]
    side = op.get("side", "white")
    orient = "b" if side == "black" else "w"
    side_cls = "black-side" if side == "black" else ""
    lines = list(op.get("lines") or [])
    bs = op.get("bharatStats") or {}
    verdict = bs.get("verdict", "keep")
    v_cls = {"weapon": "badge-weapon", "keep": "badge-keep", "fix": "badge-fix", "replace": "badge-replace"}.get(verdict, "badge-soft")

    stat_line = ""
    if bs.get("games"):
        stat_line = (
            f'<div class="card" style="margin-bottom:7px;padding:6px 9px;background:#f8f3e8;">'
            f'<span class="badge {v_cls}">{esc(verdict.upper())}</span> '
            f'<strong class="mono">{bs.get("wins", 0)}W–{bs.get("losses", 0)}L–{bs.get("draws", 0)}D ({float(bs.get("winRate", 0)):.0f}%)</strong> '
            f'<span class="small muted">in {bs.get("games", 0)} Blitz games · {esc(bs.get("note", ""))}</span>'
            f"</div>"
        )

    # Main line (line 0) large hero tabiya on Page A
    main_line = lines[0] if lines else None
    tabiya_svg = ""
    main_line_notes_html = ""
    if main_line:
        b_main, lm_main, applied_main = apply_san_line(main_line.get("moves", []))
        tabiya_svg = render_board_svg(b_main.fen(), size_mm=68, theme="emerald", orientation=orient, last_move=lm_main)
        notes_dict = main_line.get("notes") or {}
        note_rows = []
        for k_str, txt in sorted(notes_dict.items(), key=lambda kv: int(kv[0])):
            ply = int(k_str)
            mv_num = ply // 2 + 1
            san = applied_main[ply] if ply < len(applied_main) else (main_line["moves"][ply] if ply < len(main_line["moves"]) else "")
            prefix = f"{mv_num}." if ply % 2 == 0 else f"{mv_num}..."
            note_rows.append(f"<li><span class='mono bold'>{prefix}{esc(san)}</span> — {esc(txt)}</li>")
        main_line_notes_html = (
            f'<div class="card" style="margin-bottom:0;">'
            f'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">'
            f'<span class="badge badge-gold">LINE 1 · MAIN LINE</span>'
            f'<span class="small bold">{esc(main_line.get("name", ""))}</span>'
            f"</div>"
            f'<div class="moves-box">{format_san_moves(applied_main, main_line.get("trapWarnPly"))}</div>'
            f'<p style="margin:3px 0;font-size:7.6pt;"><strong>Key Plan:</strong> {esc(main_line.get("keyPlan", ""))}</p>'
            f'<p style="margin:0 0 4px 0;font-size:7.4pt;color:#4f545d;"><strong>Goal Position:</strong> {esc(main_line.get("goalPositionNote", ""))}</p>'
            f'<ul class="lesson-list" style="font-size:7.35pt;columns:2;column-gap:12px;">{"".join(note_rows[:10])}</ul>'
            f"</div>"
        )

    golden_html = "".join(f"<li>{esc(g)}</li>" for g in (op.get("goldenRules") or []))
    ideas_html = "".join(f"<li>{esc(i)}</li>" for i in (op.get("coreIdeas") or []))
    avoid_html = "".join(f"<li>{esc(a)}</li>" for a in (op.get("avoidMoves") or []))

    page_a = f"""
<section class="page-break" id="op-{esc(oid)}">
  <div class="op-head {side_cls}">
    <div>
      <div class="kicker">{esc(oid.upper())} · {esc(op.get('eco', ''))} · {'WHITE' if side == 'white' else 'BLACK'} SLOT #{op.get('slot', '')} · DAY {op.get('dayRef', '')}</div>
      <h2>{esc(op.get('name', ''))}</h2>
      <div class="sub">{esc(op.get('badge', ''))} · {esc(op.get('pdfChapter', ''))}</div>
    </div>
    <span class="badge {v_cls}" style="font-size:7.8pt;padding:4px 9px;">{esc(verdict.upper())}</span>
  </div>

  {stat_line}

  <div class="flex-row" style="margin-bottom:8px;">
    <div style="flex:0 0 70mm;text-align:center;">
      {tabiya_svg}
      <div class="board-caption" style="margin-top:4px;"><strong>Key Tabiya Position</strong> · {esc(main_line.get('name', '') if main_line else '')}</div>
    </div>
    <div style="flex:1;">
      <div class="card-gold" style="margin-bottom:6px;padding:7px 9px;">
        <div class="card-label gold">Why It Works for bharatschess</div>
        <div style="font-size:8pt;line-height:1.38;">{esc(op.get('whyItWorks', ''))}</div>
      </div>
      <div class="card" style="margin-bottom:6px;padding:6.5px 9px;">
        <div class="card-label">Golden Rules</div>
        <ul class="rule-list" style="font-size:7.6pt;">{golden_html}</ul>
      </div>
      <div class="card-crimson" style="margin-bottom:0;padding:6px 9px;">
        <div class="card-label crimson">Avoid These Blunder Habits</div>
        <ul class="rule-list" style="font-size:7.45pt;">{avoid_html}</ul>
      </div>
    </div>
  </div>

  <div class="card-emerald" style="margin-bottom:7px;padding:6px 9px;">
    <div class="card-label emerald">Core Middlegame Ideas &amp; Piece Placement</div>
    <ul class="rule-list" style="font-size:7.55pt;columns:2;column-gap:12px;">{ideas_html}</ul>
  </div>

  {main_line_notes_html}
</section>
"""

    # Page B: Lines 2..N visual gallery with mini SVG boards & trap warnings
    extra_lines = lines[1:]
    if not extra_lines:
        return page_a

    # Dynamically adjust board size if 5 extra lines (Caro-Kann has 6 lines total!)
    is_compact = len(extra_lines) > 4
    b_mm = 34 if is_compact else 43
    line_cards = []
    for li, ln in enumerate(extra_lines, start=2):
        is_trap = bool(ln.get("isTrap"))
        warn_ply = ln.get("trapWarnPly")
        b_ln, lm_ln, applied_ln = apply_san_line(ln.get("moves", []))
        arrows: List[Tuple[str, str, str]] = []
        if is_trap and warn_ply is not None and 0 <= warn_ply < len(ln.get("moves", [])):
            # Highlight the move immediately after trapWarnPly (or warn move itself)
            b_tmp, _, _ = apply_san_line(ln.get("moves", []), max_ply=warn_ply)
            try:
                mv_w = b_tmp.parse_san(ln["moves"][warn_ply])
                arrows.append((chess.square_name(mv_w.from_square), chess.square_name(mv_w.to_square), "red"))
            except Exception:
                pass
        svg_ln = render_board_svg(b_ln.fen(), size_mm=b_mm, theme="emerald", orientation=orient, last_move=lm_ln, arrows=arrows)
        notes_d = ln.get("notes") or {}
        key_note = ""
        if warn_ply is not None and str(warn_ply) in notes_d:
            key_note = notes_d[str(warn_ply)]
        elif notes_d:
            first_k = sorted(notes_d.keys(), key=lambda x: int(x))[-1]
            key_note = notes_d[first_k]

        cls = "is-trap" if is_trap else "is-main"
        badge_h = f'<span class="badge badge-trap">TRAP LINE {li}</span>' if is_trap else f'<span class="badge badge-dark">LINE {li}</span>'

        line_cards.append(
            f"""
<div class="op-line-card {cls}">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
    {badge_h}
    <strong style="font-size:{'7.5pt' if is_compact else '8.2pt'};">{esc(ln.get('name', ''))}</strong>
  </div>
  <div style="display:flex;gap:7px;align-items:center;margin-bottom:3px;">
    <div style="flex:0 0 {b_mm + 1}mm;">{svg_ln}</div>
    <div style="flex:1;font-size:{'6.85pt' if is_compact else '7.25pt'};line-height:1.32;">
      <div style="color:#4f545d;margin-bottom:3px;">{esc(ln.get('description', ''))}</div>
      <div><strong>Plan:</strong> {esc(ln.get('keyPlan', ''))}</div>
    </div>
  </div>
  <div class="moves-box" style="font-size:{'6.55pt' if is_compact else '6.9pt'};">{format_san_moves(applied_ln, warn_ply)}</div>
  <div style="font-size:{'6.65pt' if is_compact else '7.05pt'};color:#3d4149;line-height:1.28;">
    <strong>{'Trap / Refutation:' if is_trap else 'Critical Note:'}</strong> {esc(key_note or ln.get('goalPositionNote', ''))}
  </div>
</div>
"""
        )

    page_b = f"""
<section class="page-break">
  <div class="sec-eyebrow">{esc(oid.upper())} · {esc(op.get('name', ''))} · Variations &amp; Traps</div>
  <h2 class="sec-title" style="font-size:15.5pt;">{esc(op.get('shortName', op.get('name', '')))} — Lines 2 to {len(lines)}</h2>
  <p class="sec-subtitle">Shaded <span class="mv-warn">red moves</span> mark trap warnings or tactical blunders to punish immediately. Drill every trap once a week in the app.</p>
  <div class="grid-2" style="gap:8px;">
    {"".join(line_cards)}
  </div>
  <div class="card-gold" style="margin-top:9px;padding:6.5px 10px;">
    <div class="card-label gold">Spaced-Repetition Drill Target · {esc(oid.upper())}</div>
    <div style="font-size:7.65pt;">
      Complete <strong>3 clean runs</strong> per line without hints in the companion web app (<code>Openings → {esc(oid.upper())} → Drill</code>), then play 2 sparring games from the tabiya position against Stockfish 1300.
      Check off: <span class="chk-box"></span> Line 1 · <span class="chk-box"></span> Line 2 · <span class="chk-box"></span> Line 3 · <span class="chk-box"></span> Line 4 · <span class="chk-box"></span> All Traps
    </div>
  </div>
</section>
"""
    return page_a + page_b


# ---------------------------------------------------------------------------
# Endgame Manual (2 spacious drills per page)
# ---------------------------------------------------------------------------


def render_endgame_manual(endgames: Sequence[Dict[str, Any]]) -> str:
    pages: List[str] = []
    for idx in range(0, len(endgames), 3):
        chunk = endgames[idx : idx + 3]
        is_first = idx == 0
        cards_html: List[str] = []
        for offset, eg in enumerate(chunk):
            en = idx + offset + 1
            goal = eg.get("goal", "win")
            g_cls = "eg-draw" if goal == "draw" else "eg-win"
            b_cls = "badge-draw" if goal == "draw" else "badge-win"
            arrows = [(a["from"], a["to"], a.get("color", "gold")) for a in (eg.get("arrows") or [])]
            svg = render_board_svg(
                eg.get("fen", chess.STARTING_FEN),
                size_mm=53,
                theme="walnut",
                orientation=eg.get("playerColor", "w"),
                arrows=arrows,
                show_coords=True,
                show_turn_dot=True,
            )
            san1 = first_uci_to_san(eg.get("fen", ""), eg.get("firstBestUci", ""))
            hints = "".join(f"<li>{esc(h)}</li>" for h in (eg.get("hints") or []))
            side_txt = "White to move" if eg.get("playerColor", "w") == "w" else "Black to move"

            cards_html.append(
                f"""
<div class="eg-card {g_cls}">
  <div style="text-align:center;">
    {svg}
    <div class="board-caption" style="margin-top:2px;font-size:6.8pt;"><strong>{side_txt}</strong> · Cover Move 1</div>
  </div>
  <div>
    <div class="eg-meta">
      <span class="badge badge-dark">{esc(str(eg.get('id', f'e{en:02d}')).upper())}</span>
      <span class="badge {b_cls}">{esc(goal.upper())}</span>
      <span class="badge badge-soft">{esc(str(eg.get('category', '')).upper())}</span>
      <span class="gold bold" style="font-size:7.8pt;">{render_stars(eg.get('difficulty', 1))}</span>
      <span class="muted mono small" style="margin-left:auto;">Day {eg.get('dayRef', '?')}</span>
    </div>
    <div class="eg-title">{esc(eg.get('title', 'Endgame Drill'))}</div>
    <p style="margin:0 0 4px 0;font-size:7.6pt;line-height:1.3;"><strong>Goal:</strong> {esc(eg.get('goalText', ''))}</p>
    <div class="card-gold" style="margin-bottom:4px;padding:4.5px 7px;">
      <div class="card-label gold" style="margin-bottom:1px;font-size:6.2pt;">Golden Key Rule</div>
      <div style="font-size:7.4pt;line-height:1.3;">{esc(eg.get('keyRule', ''))}</div>
    </div>
    <div class="card-label" style="margin-bottom:1px;font-size:6.2pt;">Step-by-Step Hints</div>
    <ul class="eg-hints">{hints}</ul>
    <div class="eg-sol-pill" style="margin-top:4px;font-size:7.1pt;">
      <strong>Move 1:</strong> <span class="mono bold gold">{esc(san1)}</span>
      {f' · <span class="muted">Target ≤{eg["maxMoves"]} mv</span>' if eg.get("maxMoves") else ''}
      · <span class="chk-box" style="width:7.5px;height:7.5px;margin-left:2px;"></span> Mastered
    </div>
  </div>
</div>
"""
            )
        hdr_id = ' id="sec-endgames"' if is_first else ""
        hdr = (
            '<div class="sec-eyebrow">Week 3 · Essential Endgame Manual</div>'
            '<h1 class="sec-title">ENDGAME MANUAL — ' + f"{len(endgames)} Winning &amp; Saving Drills</h1>"
            '<p class="sec-subtitle">24.2% of bharatschess\'s Blitz losses lasted ≥40 moves. Master these positions to convert winning endgames automatically and save lost-looking ones. Warm walnut theme marks Endgame spreads.</p>'
            if is_first
            else '<div class="sec-eyebrow">Week 3 · Essential Endgame Manual (Continued)</div>'
        )
        pages.append(f'<section class="page-break"{hdr_id}>{hdr}{"".join(cards_html)}</section>')
    return "".join(pages)


# ---------------------------------------------------------------------------
# Week 4 Extras: 10+0 Clock Rescue + Printable Post-Mortem Worksheet
# ---------------------------------------------------------------------------


def render_clock_and_worksheet() -> str:
    blank_rows = "".join(
        "<tr>"
        "<td style='height:17px;'></td><td></td><td></td><td></td><td></td><td></td><td></td>"
        "</tr>"
        for _ in range(12)
    )
    return f"""
<section class="page-break" id="sec-clock-sheet">
  <div class="sec-eyebrow">Week 4 · Tournament Discipline &amp; Self-Analysis</div>
  <h1 class="sec-title">10+0 Clock Rescue Playbook &amp; Post-Mortem Worksheet</h1>
  <p class="sec-subtitle">10.2% of your Blitz losses ended on time. In <strong>10+0 Rapid</strong> there is zero increment — mastering clock pacing is worth <strong>+100 Elo free</strong>.</p>

  <div class="card-dark" style="margin-bottom:8px;">
    <div class="card-label" style="color:#e4b457;">Official 10+0 Rapid Budget by Phase</div>
    <div class="clock-strip" style="margin-bottom:2px;">
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Moves 1–10</div><div class="tm">≤ 1:00</div><div class="nt">Clock left ≥ 9:00</div></div>
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Moves 11–20</div><div class="tm">~3:30</div><div class="nt">Clock left ≥ 5:30</div></div>
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Moves 21–30</div><div class="tm">~3:00</div><div class="nt">Clock left ≥ 2:30</div></div>
      <div class="clock-chip" style="background:#23272e;"><div class="mv">Moves 31–40</div><div class="tm">~1:45</div><div class="nt">Clock left ≥ 0:45</div></div>
      <div class="clock-chip" style="background:#23272e;border-top-color:#d65a52;"><div class="mv">Emergency</div><div class="tm">&lt; 1:30</div><div class="nt">Play safe, trade down</div></div>
    </div>
  </div>

  <div class="grid-3" style="margin-bottom:9px;">
    <div class="card" style="padding:7px 9px;">
      <div class="card-label gold">Yellow Alert · &lt; 3:00 Left</div>
      <ul class="rule-list" style="font-size:7.35pt;">
        <li>Cap every decision at <strong>12 seconds</strong>.</li>
        <li>Favor simple developing / solid moves over dubious sacrifices.</li>
        <li>Stop chasing perfection — +1.0 safe beats +3.5 blundered.</li>
      </ul>
    </div>
    <div class="card-crimson" style="padding:7px 9px;">
      <div class="card-label crimson">Red Alert · &lt; 1:15 Left</div>
      <ul class="rule-list" style="font-size:7.35pt;">
        <li>Make instant <strong>piece-safety</strong> checks (no hanging Q/R!).</li>
        <li>Eliminate counterplay: trade Queens when ahead.</li>
        <li>Watch back-rank mate before every Rook move.</li>
      </ul>
    </div>
    <div class="card-emerald" style="padding:7px 9px;">
      <div class="card-label emerald">When Opp Is Low (&lt; 1:00)</div>
      <ul class="rule-list" style="font-size:7.35pt;">
        <li>Do NOT speed up to match them!</li>
        <li>Keep tension with safe prophylactic checks &amp; threats.</li>
        <li>Use your extra time to punish their inevitable slip.</li>
      </ul>
    </div>
  </div>

  <div class="card" style="margin-bottom:8px;">
    <div class="card-label">Printable 10+0 Rapid Post-Mortem Self-Analysis Worksheet</div>
    <p style="margin:0 0 6px 0;font-size:7.6pt;color:#4f545d;">
      Fill this out <strong>before turning on Stockfish</strong>! One honest row per game beats 100 mindless Blitz games.
      Tag the root cause: <code>H</code> Hanging · <code>M</code> Missed Mate · <code>O</code> Opening · <code>T</code> Time · <code>E</code> Endgame · <code>C</code> Skipped CCT.
    </p>
    <table style="margin-bottom:4px;">
      <thead>
        <tr>
          <th style="width:10%;">Date / Day</th>
          <th style="width:13%;">Color / Op</th>
          <th style="width:9%;">Result</th>
          <th style="width:9%;">M20 Clk</th>
          <th style="width:10%;">Key Move #</th>
          <th style="width:9%;">Tag</th>
          <th style="width:40%;">1-Sentence Rule for Next Game</th>
        </tr>
      </thead>
      <tbody>{blank_rows}</tbody>
    </table>
  </div>

  <div class="card-gold" style="margin-bottom:0;">
    <div class="card-label gold">Weekly Pattern Audit (Fill Out Every Sunday Night)</div>
    <div class="grid-3" style="font-size:7.6pt;">
      <div><strong>Most common tag:</strong> <span class="write-line" style="min-width:65px;"></span></div>
      <div><strong>Avg M20 clock left:</strong> <span class="write-line" style="min-width:55px;"></span></div>
      <div><strong>Rapid rating Δ:</strong> <span class="write-line" style="min-width:55px;"></span></div>
    </div>
  </div>
</section>
"""


# ---------------------------------------------------------------------------
# 30-Puzzle Graduated Tactics Workbook + Answer Key
# ---------------------------------------------------------------------------


def select_workbook_puzzles(puzzles: Sequence[Dict[str, Any]], blunders: Sequence[Dict[str, Any]], used_ids: set) -> List[Dict[str, Any]]:
    """Selects 30 graduated, diverse verified puzzles (sorted easy -> hard ~800 to ~1600)."""
    pool = [p for p in puzzles if p.get("id") not in used_ids]
    if len(pool) < 30:
        pool = list(puzzles)

    # Group by theme for diversity
    by_theme: Dict[str, List[Dict[str, Any]]] = {}
    for p in pool:
        t0 = (p.get("themes") or ["hanging"])[0]
        by_theme.setdefault(t0, []).append(p)
    for lst in by_theme.values():
        lst.sort(key=lambda x: int(x.get("rating", 1100)))

    chosen: List[Dict[str, Any]] = []
    seen = set()
    # Include up to 3 fresh personal blunders if available
    round_robin_keys = sorted(by_theme.keys())
    idx_map = {k: 0 for k in round_robin_keys}
    while len(chosen) < 30 and round_robin_keys:
        progressed = False
        for k in round_robin_keys:
            lst = by_theme[k]
            i = idx_map[k]
            if i < len(lst):
                cand = lst[i]
                idx_map[k] = i + 1
                if cand.get("id") not in seen:
                    chosen.append(cand)
                    seen.add(cand.get("id"))
                    progressed = True
                    if len(chosen) >= 30:
                        break
        if not progressed:
            break

    # Sort ascending by rating so workbook climbs smoothly!
    chosen.sort(key=lambda x: int(x.get("rating", 1100)))
    return chosen[:30]


def render_workbook(workbook_puzzles: Sequence[Dict[str, Any]]) -> str:
    pages: List[str] = []
    for start in range(0, len(workbook_puzzles), 6):
        chunk = workbook_puzzles[start : start + 6]
        is_first = start == 0
        cards: List[str] = []
        for offset, p in enumerate(chunk):
            num = start + offset + 1
            fen = p.get("fen", chess.STARTING_FEN)
            b = safe_board(fen)
            orient = "b" if b.turn == chess.BLACK else "w"
            turn_s = "Black to move" if orient == "b" else "White to move"
            lm = p.get("lastMove")
            last_mv = (lm["from"], lm["to"]) if isinstance(lm, dict) and lm.get("from") and lm.get("to") else None
            svg = render_board_svg(fen, size_mm=43, theme="emerald", orientation=orient, last_move=last_mv)
            t0 = (p.get("themes") or ["tactic"])[0]
            band = int(p.get("rating", 1100))
            band_lbl = "WARMUP" if band < 1050 else ("CORE" if band < 1300 else "1500 PUSH")

            cards.append(
                f"""
<div class="wb-card">
  <div class="wb-head">
    <span><span class="badge badge-dark">#{num:02d}</span> <span class="badge badge-soft">{esc(band_lbl)} · {band}</span></span>
    <span class="mono small bold gold">{esc(p.get('cctCue', 'Threat'))}</span>
  </div>
  <div class="wb-body">
    <div style="flex:0 0 44mm;">{svg}</div>
    <div class="wb-side">
      <div class="bold" style="margin-bottom:2px;">{turn_s}</div>
      <div class="muted" style="font-size:6.7pt;margin-bottom:5px;">Theme clue: {esc(theme_label(t0))}</div>
      <div class="small muted">Move 1:</div><div class="wb-line"></div>
      <div class="small muted">Opp reply / Move 2:</div><div class="wb-line"></div>
      <div style="margin-top:4px;font-size:6.6pt;">
        <span class="chk-box" style="width:8px;height:8px;"></span> Solved &nbsp;
        <span class="chk-box" style="width:8px;height:8px;"></span> Redo
      </div>
    </div>
  </div>
</div>
"""
            )
        hdr_id = ' id="sec-workbook"' if is_first else ""
        hdr = (
            '<div class="sec-eyebrow">Week 4 · Offline Paper Test</div>'
            '<h1 class="sec-title">30-Puzzle Graduated Tactics Workbook</h1>'
            '<p class="sec-subtitle">Solve <strong>6 puzzles per sitting</strong> strictly without a board or engine. Write down Move 1 <em>and</em> the opponent\'s best reply before flipping to the Answer Key!</p>'
            if is_first
            else f'<div class="sec-eyebrow">Week 4 · Tactics Workbook · Puzzles #{start + 1:02d}–#{min(start + 6, len(workbook_puzzles)):02d}</div>'
        )
        pages.append(f'<section class="page-break"{hdr_id}>{hdr}<div class="wb-grid">{"".join(cards)}</div></section>')

    # Answer Key Page
    ans_rows = []
    for i, p in enumerate(workbook_puzzles, start=1):
        _, full_san = uci_to_san_line(p.get("fen", ""), p.get("solution") or [])
        t0 = (p.get("themes") or ["tactic"])[0]
        expl = (p.get("explanation") or "")[:95]
        if len(p.get("explanation") or "") > 95:
            expl += "…"
        ans_rows.append(
            f'<div class="answer-row">'
            f'<span class="badge badge-dark" style="font-size:6pt;">#{i:02d}</span> '
            f'<strong class="mono gold">{esc(full_san or "—")}</strong> '
            f'<span class="muted">({esc(theme_label(t0))} · {p.get("rating", "?")})</span><br>'
            f'<span style="color:#3e424a;">{esc(expl)}</span>'
            f"</div>"
        )

    key_page = f"""
<section class="page-break" id="sec-workbook-key">
  <div class="sec-eyebrow">Week 4 · Tactics Workbook Solutions</div>
  <h1 class="sec-title">Workbook Answer Key (Puzzles #01–#{len(workbook_puzzles):02d})</h1>
  <p class="sec-subtitle">Check full calculating lines. Any puzzle you missed gets circled and re-solved 48 hours later (SM-2 rule!).</p>
  <div class="card" style="padding:8px 10px;">
    <div class="answer-grid">{"".join(ans_rows)}</div>
  </div>
  <div class="card-emerald" style="margin-top:8px;">
    <div class="card-label emerald">Scorecard Benchmark</div>
    <div class="grid-3" style="font-size:7.8pt;">
      <div><strong>15–20 / 30:</strong> Solid 1250 base — repeat missed themes with CCT checks.</div>
      <div><strong>21–25 / 30:</strong> Strong 1400 vision — sharpen speed &amp; 10+0 discipline.</div>
      <div><strong>26–30 / 30:</strong> 1500+ tactical readiness — go convert in Rapid!</div>
    </div>
  </div>
</section>
"""
    return "".join(pages) + key_page


# ---------------------------------------------------------------------------
# Curated 100% Free Resource Directory & Graduation Benchmark
# ---------------------------------------------------------------------------


def render_resources(resources: Sequence[Dict[str, Any]]) -> str:
    by_cat: Dict[str, List[Dict[str, Any]]] = {}
    for r in resources:
        by_cat.setdefault(r.get("category", "tool"), []).append(r)

    cat_order = ["habits", "tactics", "openings", "middlegame", "endgame", "review", "tool"]
    all_cats = [c for c in cat_order if c in by_cat] + [c for c in by_cat if c not in cat_order]

    def render_cat_table(cat: str) -> str:
        rows = "".join(
            f"<tr>"
            f"<td style='width:27%;'><strong>{esc(r.get('title', ''))}</strong><div class='small muted'>{esc(r.get('creator', ''))}</div></td>"
            f"<td style='width:12%;'><span class='badge badge-soft'>{esc(str(r.get('platform', '')).upper())}</span></td>"
            f"<td style='width:12%;' class='mono small'>{esc(r.get('level', ''))}</td>"
            f"<td style='width:49%;font-size:7.45pt;'>{esc(r.get('description', ''))}<br><a href='{esc(r.get('url', '#'))}' class='mono' style='font-size:6.6pt;'>{esc(r.get('url', ''))}</a></td>"
            f"</tr>"
            for r in by_cat[cat]
        )
        return (
            f'<div class="card" style="margin-bottom:5.5px;padding:5px 7px;">'
            f'<div class="card-label gold" style="margin-bottom:2px;">{esc(cat.upper())} · 100% FREE</div>'
            f'<table style="margin-bottom:0;font-size:7.6pt;"><tbody>{rows}</tbody></table>'
            f"</div>"
        )

    half = 3
    p1 = "".join(render_cat_table(c) for c in all_cats[:half])
    p2 = "".join(render_cat_table(c) for c in all_cats[half:])

    return f"""
<section class="page-break" id="sec-resources">
  <div class="sec-eyebrow">Appendix A · Zero Paywalls</div>
  <h1 class="sec-title">Curated 100% Free Resource Directory</h1>
  <p class="sec-subtitle">Every single link below is genuinely free — zero paid Chess.com memberships, zero Chessable courses required. Click directly from the PDF on phone or desktop.</p>
  {p1}
</section>
<section class="page-break">
  <div class="sec-eyebrow">Appendix A · Curated 100% Free Resource Directory (Continued)</div>
  {p2}
  <div class="card-dark" style="margin-top:8px;">
    <div class="card-label" style="color:#e4b457;">Golden Anti-Hoarding Rule</div>
    <p style="margin:0;font-size:7.9pt;color:#dfd9cc;">
      Do <strong>not</strong> binge 4 hours of YouTube passively. Watch <em>one</em> 15-minute video tied to your active Day's focus, then immediately solve 10 positions or play one 10+0 Rapid game using that exact idea.
    </p>
  </div>
</section>
"""


def render_graduation(report: Dict[str, Any]) -> str:
    rapid = report.get("stats", {}).get("rapidRating", 1157)
    return f"""
<section class="page-break" id="sec-graduation">
  <div class="sec-eyebrow">Appendix B · Day 30 Milestone</div>
  <h1 class="sec-title">1500 Graduation Benchmark &amp; Next Phase</h1>
  <p class="sec-subtitle">Congratulations on finishing the 30-day sprint from <strong>{rapid} → 1500 Rapid</strong>. Use this final audit checklist to verify you didn't just spike — you genuinely play at 1500 strength.</p>

  <div class="card" style="margin-bottom:9px;">
    <div class="card-label gold">Official 1500 Graduation Checklist (Tick All 10!)</div>
    <table>
      <tbody>
        <tr><td style="width:6%;"><span class="chk-box"></span></td><td><strong>10+0 Rapid Rating ≥ 1500</strong> (or peak ≥ 1475 with positive 7-day trend).</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Zero ≤20-move checkmate losses</strong> across your last 10 Rapid games.</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Checkmate loss share cut from 36.3% → under 18%.</strong></td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Average 10+0 Rapid Accuracy ≥ 78–80%</strong> across a 10-game rolling sample.</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Timeout losses under 3%</strong> (meeting M10 ≥ 9:00, M20 ≥ 5:30, M30 ≥ 2:30).</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>All 6 White &amp; 6 Black openings mastered</strong> through ply 10 + trap refutations.</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Core Endgames automated:</strong> K+Q, K+R box/ladder, Opposition, Square, Lucena, Philidor.</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Woodpecker Cycles 1–3 complete</strong> with faster time &amp; ≥85% accuracy on Cycle 3.</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>30-Puzzle Workbook scored ≥ 24/30</strong> without an engine.</td></tr>
        <tr><td><span class="chk-box"></span></td><td><strong>Personal Mistake Log active:</strong> you review every loss before queueing the next game.</td></tr>
      </tbody>
    </table>
  </div>

  <div class="grid-2" style="margin-bottom:9px;">
    <div class="card-emerald">
      <div class="card-label emerald">Starting Snapshot (Day 0)</div>
      <div style="font-size:8.4pt;line-height:1.5;">
        Rapid Rating: <span class="mono bold">{rapid}</span><br>
        Blitz Rating: <span class="mono bold">{report.get("stats", {}).get("blitzRating", 848)}</span><br>
        Tactics Peak: <span class="mono bold">{report.get("stats", {}).get("tacticsHighest", 1527)}</span><br>
        Checkmate Losses: <span class="mono bold crimson">36.3%</span> · ≤20 mv: <span class="mono bold crimson">26.8%</span>
      </div>
    </div>
    <div class="card-gold">
      <div class="card-label gold">Final Graduation Entry (Day 30)</div>
      <div style="font-size:8.4pt;line-height:1.7;">
        Rapid Rating: <span class="write-line" style="min-width:65px;"></span><br>
        Avg Accuracy (last 10): <span class="write-line" style="min-width:50px;"></span> %<br>
        ≤20 mv Losses (last 10): <span class="write-line" style="min-width:45px;"></span><br>
        Date Signed: <span class="write-line" style="min-width:85px;"></span>
      </div>
    </div>
  </div>

  <div class="card-dark">
    <div class="card-label" style="color:#e4b457;">Road Beyond 1500 (1500 → 1800 Roadmap)</div>
    <ul class="rule-list" style="color:#e0dad0;font-size:8pt;">
      <li>Shift time control to <strong>15+10 Rapid</strong> once/week for deep candidate-move calculation (3 candidates per critical turn).</li>
      <li>Add a second opening reply for Black against 1.e4 only after reaching 1650+ — master depth before width!</li>
      <li>Study annotated classical games (Morphy, Capablanca, Rubinstein, Fischer) on Lichess Studies — 1 game every Sunday.</li>
      <li>Start solving <strong>Rook endgame</strong> theory systematically (Vancura, seventh-rank pawns, building a bridge under pressure).</li>
    </ul>
  </div>
</section>
"""


# ---------------------------------------------------------------------------
# Final 2-Page Pull-Out Printable Pre-Game Cheat Sheet
# ---------------------------------------------------------------------------


def render_cheat_sheet(openings: Sequence[Dict[str, Any]]) -> str:
    white_ops = [o for o in openings if o.get("side") == "white"]
    black_ops = [o for o in openings if o.get("side") == "black"]

    def op_rows(ops: Sequence[Dict[str, Any]]) -> str:
        out = []
        for o in ops:
            first_moves = ""
            if o.get("lines"):
                first_moves = " ".join((o["lines"][0].get("moves") or [])[:6])
            verdict = (o.get("bharatStats") or {}).get("verdict", "keep").upper()
            v_cls = {"WEAPON": "badge-weapon", "KEEP": "badge-keep", "FIX": "badge-fix", "REPLACE": "badge-replace"}.get(verdict, "badge-soft")
            plan = (o.get("goldenRules") or [""])[0]
            out.append(
                f"<tr>"
                f"<td class='mono bold' style='width:6%;'>{esc(o['id'].upper())}</td>"
                f"<td style='width:24%;'><strong>{esc(o.get('shortName', o.get('name')))}</strong> <span class='badge {v_cls}' style='font-size:5.3pt;padding:1px 4px;'>{esc(verdict)}</span></td>"
                f"<td class='mono' style='width:28%;font-size:6.3pt;'>{esc(first_moves)}</td>"
                f"<td style='width:42%;'>{esc(plan)}</td>"
                f"</tr>"
            )
        return "".join(out)

    top_traps = [
        ("1. Scholar's Mate (1.e4 e5 2.Qh5)", "…Nc6 3.Bc4 g6! 4.Qf3 Nf6!", "Hit Q twice, castle safe."),
        ("2. Wayward Queen (2.Qf3 / Qh5)", "Don't play …Nf6?? 3.Qxf7#!", "Play …Nc6, …g6, …Bg7, …Nf6."),
        ("3. Fried Liver (1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5)", "Avoid 1...e5 → Caro-Kann! Or 4...d5 5.exd5 Na5!", "Never play 5...Nxd5?? 6.Nxf7!"),
        ("4. Englund Gambit (1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7)", "4.Bf4! Qb4+ 5.Bd2 Qxb2 6.Nc3!", "Refute greed; develop with tempo."),
        ("5. Legal's Mate (Bg5 pins N, Nxe5)", "Watch …d6 + …Bg4 + …Nxe5!", "Never take pinned Q blindly; guard d7/f7."),
        ("6. Back-Rank Mate (…Re1# / Rd8#)", "Give King luft (h3 / h6 or g3 / g6)!", "Check back rank BEFORE every Rook move."),
        ("7. Caro-Kann Fantasy / Hillbilly", "vs 3.f3 → 3...dxe4 4.fxe4 e5! 5.Nf3 Bg4", "Strike center fast against f3 weakness."),
        ("8. Vienna Copycat (1.e4 e5 2.Nc3 Nf6 3.f4 d5!)", "As White: 2...Nc6 3.Bc4 Nf6 4.d3", "Don't push f4 without knowing …d5!"),
        ("9. Damiano / Early f6 Blunder", "NEVER play …f6?? against e5+Qh5", "3.Nxe5! fxe5?? 4.Qh5+ wins Rook/mate."),
        ("10. Fishing Pole / Greek Gift", "Never take …hxg5?? opening h-file!", "Check attacker count on h7 before castling."),
    ]
    trap_rows = "".join(
        f"<tr><td style='width:33%;'><strong>{esc(a)}</strong></td><td class='mono' style='width:36%;font-size:6.35pt;color:#9a271f;'>{esc(b)}</td><td style='width:31%;'>{esc(c)}</td></tr>"
        for a, b, c in top_traps
    )

    eg_rules = [
        ("K+Q vs K", "Push enemy King to the edge with a knight's-move box. Avoid stalemate on move before mate!"),
        ("K+R vs K", "Cut off King rank/file with Rook; bring your King in. Opposition wins the box."),
        ("Opposition", "Kings facing 1 square apart (same color): side NOT to move holds opposition!"),
        ("Key Squares", "Pawn on 2nd–4th: 2 ranks ahead. Pawn on 5th: 1 rank ahead. Pawn on 6th: King in front wins."),
        ("Rule of Square", "Count squares pawn→promotion vs King distance. If King steps inside square, it catches it."),
        ("Rook Behind", "Always put Rooks BEHIND passed pawns (yours AND the opponent's!)."),
        ("Lucena (Win)", "Pawn on 7th + King in front: raise Rook to 4th rank, then build the shield bridge!"),
        ("Philidor (Draw)", "Keep Rook passive on 6th rank until pawn pushes to 6th — then check infinitely from behind."),
        ("Wrong R-Pawn", "Corner square must match your Bishop's color! Otherwise King in corner = dead draw."),
        ("Opp. Bishops", "Put King + pawns to blockade on the OPPOSITE color of enemy Bishop = fortress draw."),
    ]
    eg_html = "".join(
        f'<div style="border-bottom:0.5pt dotted #cfc6b5;padding:2.5px 0;"><strong>{esc(t)}:</strong> {esc(r)}</div>'
        for t, r in eg_rules
    )

    return f"""
<section class="page-break cheat-page" id="sec-cheatsheet">
  <div class="cheat-banner">
    <div>
      <h2>PRE-GAME CHEAT SHEET (PULL-OUT · PAGE 1 OF 2)</h2>
      <div style="font-size:7pt;color:#d6cfc2;">Print these final 2 pages &amp; keep beside your phone before every 10+0 Rapid session.</div>
    </div>
    <div class="sub">bharatschess · 1157 → 1500</div>
  </div>

  <div class="grid-2" style="gap:6px;margin-bottom:6px;">
    <div class="card-gold" style="margin:0;padding:6px 8px;">
      <div class="card-label gold" style="font-size:6.6pt;">3-Second Pre-Move CCT Blunder Check (EVERY MOVE!)</div>
      <ol style="margin:2px 0 0 0;padding-left:14px;font-size:7.1pt;line-height:1.36;">
        <li><strong>C — Checks:</strong> Does opponent have a forcing check after my move? Do I?</li>
        <li><strong>C — Captures:</strong> What just became <em>undefended</em> or hanging after last move?</li>
        <li><strong>T — Threats:</strong> Mate-in-1? Fork? Back-rank? Trapped Queen/Bishop?</li>
        <li><strong>S — Safety:</strong> Did I just leave my Queen, King, or back rank exposed?</li>
      </ol>
    </div>
    <div class="card-dark" style="margin:0;padding:6px 8px;">
      <div class="card-label" style="color:#e4b457;font-size:6.6pt;">The 4-Step Pre-Game Ritual (90 Seconds)</div>
      <ol style="margin:2px 0 0 0;padding-left:14px;font-size:7.1pt;line-height:1.36;color:#ebe6dc;">
        <li>Deep breath. Close Bullet. Queue strictly <strong>10+0 Rapid</strong>.</li>
        <li>Solve <strong>3 warm-up puzzles</strong> before Game 1 (zero cold starts!).</li>
        <li>Pick today's <strong>ONE habit goal</strong> (e.g., "No move faster than 3s").</li>
        <li>Stop after <strong>2 consecutive losses</strong> — walk away &amp; review calmly.</li>
      </ol>
    </div>
  </div>

  <div class="card" style="margin-bottom:6px;padding:5px 7px;">
    <div class="card-label" style="font-size:6.5pt;">10+0 Rapid Clock Checkpoints (Zero Increment!)</div>
    <div class="clock-strip" style="margin:2px 0 0 0;">
      <div class="clock-chip"><div class="mv">Move 10</div><div class="tm">≥ 9:00</div><div class="nt">Developed &amp; safe</div></div>
      <div class="clock-chip"><div class="mv">Move 20</div><div class="tm">≥ 5:30</div><div class="nt">Middlegame plan</div></div>
      <div class="clock-chip"><div class="mv">Move 30</div><div class="tm">≥ 2:30</div><div class="nt">Endgame reserve</div></div>
      <div class="clock-chip"><div class="mv">Move 40</div><div class="tm">≥ 0:45</div><div class="nt">No flags! Trade safe</div></div>
      <div class="clock-chip" style="border-top-color:#d65a52;"><div class="mv">Max Think</div><div class="tm">45 sec</div><div class="nt">Cap before move 25</div></div>
    </div>
  </div>

  <div class="card" style="margin-bottom:6px;padding:5px 7px;">
    <div class="card-label gold" style="font-size:6.5pt;">All 6 White Openings At-a-Glance</div>
    <table class="cheat-table" style="margin-bottom:0;">
      <thead><tr><th>ID</th><th>Opening &amp; Verdict</th><th>Core Moves</th><th>#1 Golden Rule</th></tr></thead>
      <tbody>{op_rows(white_ops)}</tbody>
    </table>
  </div>

  <div class="card" style="margin-bottom:0;padding:5px 7px;">
    <div class="card-label emerald" style="font-size:6.5pt;">All 6 Black Openings At-a-Glance</div>
    <table class="cheat-table" style="margin-bottom:0;">
      <thead><tr><th>ID</th><th>Opening &amp; Verdict</th><th>Core Moves</th><th>#1 Golden Rule</th></tr></thead>
      <tbody>{op_rows(black_ops)}</tbody>
    </table>
  </div>
</section>

<section class="page-break cheat-page">
  <div class="cheat-banner">
    <div>
      <h2>PRE-GAME CHEAT SHEET (PULL-OUT · PAGE 2 OF 2)</h2>
      <div style="font-size:7pt;color:#d6cfc2;">Traps Killer Table · Endgame Golden Rules · Rapid Milestone Tracker</div>
    </div>
    <div class="sub">100% Free · Zero Bullet</div>
  </div>

  <div class="card" style="margin-bottom:7px;padding:5.5px 7px;">
    <div class="card-label crimson" style="font-size:6.6pt;">Top 10 Opening Traps — Recognize &amp; Crush Instantly</div>
    <table class="cheat-table" style="margin-bottom:0;">
      <thead><tr><th>Trap Name</th><th>Refutation / Exact Shield</th><th>Golden Cue</th></tr></thead>
      <tbody>{trap_rows}</tbody>
    </table>
  </div>

  <div class="grid-2" style="gap:7px;margin-bottom:7px;">
    <div class="card" style="margin:0;padding:6px 8px;">
      <div class="card-label" style="color:#8d6745;font-size:6.6pt;">10 Endgame Golden Rules (Stop Move 40+ Bleed!)</div>
      <div style="font-size:6.85pt;line-height:1.33;">{eg_html}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:7px;">
      <div class="card-emerald" style="margin:0;padding:6px 8px;">
        <div class="card-label emerald" style="font-size:6.6pt;">5-Question Post-Game Ritual (5 Min)</div>
        <ol style="margin:2px 0 0 0;padding-left:14px;font-size:7pt;line-height:1.42;">
          <li>Where did the eval swing by <strong>≥ 2.0 pawns</strong>?</li>
          <li>Which <strong>CCT question</strong> did I skip on that move?</li>
          <li>Was I ahead or behind on the <strong>10+0 clock</strong>?</li>
          <li>Did I know the opening plan out to <strong>move 8–10</strong>?</li>
          <li>Write <strong>1 rule</strong> → add position to <em>My Blunders</em>!</li>
        </ol>
      </div>
      <div class="card-gold" style="margin:0;padding:6px 8px;">
        <div class="card-label gold" style="font-size:6.6pt;">3 Golden Positional Checks (Quiet Positions)</div>
        <ul style="margin:2px 0 0 0;padding-left:14px;font-size:7pt;line-height:1.42;">
          <li><strong>Worst piece:</strong> Which piece is doing nothing? Improve it!</li>
          <li><strong>Opponent's plan:</strong> If they had 2 free moves, what would they do?</li>
          <li><strong>Pawn breaks:</strong> Trade down when ahead; open files for Rooks when castled!</li>
        </ul>
      </div>
      <div class="card" style="margin:0;padding:6px 8px;background:#f7f2e8;">
        <div class="card-label" style="font-size:6.6pt;">Cut-Out Rapid Climb Tracker</div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:Liberation Mono,monospace;font-size:7.6pt;font-weight:700;padding:4px 0;">
          <span><span class="chk-box"></span> 1157</span>
          <span><span class="chk-box"></span> 1250</span>
          <span><span class="chk-box"></span> 1350</span>
          <span><span class="chk-box"></span> 1425</span>
          <span class="gold"><span class="chk-box"></span> 1500!</span>
        </div>
        <div style="font-size:6.4pt;color:#626770;margin-top:2px;">Date hit 1500: _______________ &nbsp; Avg Accuracy: _______%</div>
      </div>
    </div>
  </div>

  <div class="card-dark" style="padding:6px 10px;text-align:center;">
    <span style="font-family:Liberation Serif,Georgia,serif;font-style:italic;font-size:9.2pt;color:#f4efe4;">
      "Check. Capture. Threat. Safe? Slow down on move 12 so you never hang a piece on move 18."
    </span>
    <span style="display:block;font-family:Liberation Mono,monospace;font-size:6.5pt;color:#e4b457;margin-top:2px;">
      THE 30-DAY 800 → 1500 CHESS BIBLE · bharatschess · COMPANION PDF EDITION
    </span>
  </div>
</section>
"""


# ---------------------------------------------------------------------------
# Full HTML Assembler + 2-Pass Chrome PDF Build
# ---------------------------------------------------------------------------


def build_html(
    data: Dict[str, Any],
    toc_entries: Sequence[Tuple[str, str, str, str]],
    page_map: Dict[str, int],
) -> str:
    report = data["report"]
    blunders = data["blunders"]
    openings = data["openings"]
    endgames = data["endgames"]
    puzzles = data["puzzles"]
    curriculum = data["curriculum"]
    resources = data["resources"]

    openings_by_id = {o["id"]: o for o in openings}
    endgames_by_id = {e["id"]: e for e in endgames}
    resources_by_id = {r["id"]: r for r in resources}

    used_puzzle_ids: set = set()
    used_blunder_ids: set = {"bl01", "bl02", "bl07", "bl13", "bl14", "bl05", "bl21", "bl15"}

    # Pre-split curriculum by week
    by_week: Dict[int, List[Dict[str, Any]]] = {1: [], 2: [], 3: [], 4: []}
    for d in curriculum:
        by_week.setdefault(int(d.get("week", 1)), []).append(d)
    for w in by_week:
        by_week[w].sort(key=lambda x: int(x["day"]))

    def week_days_html(week_num: int) -> str:
        out = []
        for d in by_week.get(week_num, []):
            diags = pick_day_diagrams(d, puzzles, blunders, openings_by_id, endgames_by_id, used_puzzle_ids, used_blunder_ids)
            out.append(render_day_page(d, resources_by_id, diags))
        return "".join(out)

    parts: List[str] = [
        render_cover(report, blunders, puzzles),
        render_how_to_use(report, curriculum),
        render_toc_pages(toc_entries, page_map),
        # Part I Divider + Diagnostic + Blunder Hall of Mirrors
        render_section_divider(
            "div-part-1",
            "Part I · Telemetry & Truth",
            "01",
            "YOUR PERSONAL BLITZ DIAGNOSTIC",
            "348 Blitz Games · Zero Bullet",
            "Before fixing your chess, we expose the exact numbers — every opening win rate, early checkmate collapse, timeout share, and 8 real blunders pulled straight from your public Chess.com Blitz archive.",
            [
                ("1527 Tactics Peak", "Proves your tactical ceiling is already 1500+ Rapid."),
                ("36.3% Checkmate Losses", "Biggest instant Elo gain: plug hanging pieces & mates."),
                ("26.8% Lost ≤20 Moves", "Solved with Caro-Kann, QGD & trap-killing Week 1."),
                ("24.2% Lost ≥40 Moves", "Solved with 22+ walnut-themed Endgame drills in Week 3."),
            ],
            "bharatschess · Baseline Audit",
        ),
        render_diagnostic(report, blunders),
        # Week 1
        render_section_divider(
            "div-week-1",
            "Part II · Week 1 of 4",
            "W1",
            "STOP BLEEDING",
            "Days 01 – 07 · Target 1157 → 1240",
            "Seven ruthless days devoted to cutting one-move blunders, early checkmates, and hanging pieces. Zero complicated theory — just CCT discipline, safety scans, and killing the leaks in your own Blitz archive.",
            [
                ("CCT Check Protocol", "Checks, Captures, Threats — every single turn."),
                ("Kill Early Mates", "Scholar's Mate, Wayward Queen, back-rank luft."),
                ("Personal Blunder Rehab", "Turn your own Blitz losses into reflex drills."),
                ("10+0 Rapid Pacing", "Hit Move 10 ≥ 9:00 and Move 20 ≥ 5:30 every game."),
            ],
            "Week 1 · Days 1–7",
        ),
        week_days_html(1),
        # Week 2 + Complete 6+6 Opening Repertoire
        render_section_divider(
            "div-week-2",
            "Part III · Week 2 of 4",
            "W2",
            "TACTICAL VISION & OPENINGS",
            "Days 08 – 14 · Target 1240 → 1330",
            "Double your tactical sharpness (forks, pins, skewers, discovered attacks, deflection) while installing a rock-solid 6 White + 6 Black opening repertoire built specifically around your real win rates.",
            [
                ("6 White Weapons", "QGD, London, Anti-Englund, Vienna, Alapin, Anti-Caro/French."),
                ("6 Black Shields", "Caro-Kann 67%, QGD, Anti-London, Anti-English/Reti, Traps & Gambits."),
                ("Trap Refutations", "Every red trap move shaded & answered visually."),
                ("24 Illustrated Spreads", "2 dedicated magazine-grade pages for every single opening."),
            ],
            "Week 2 · Days 8–14 + 12 Openings",
        ),
        week_days_html(2),
        render_repertoire_overview(openings),
        "".join(render_opening_spread(op) for op in openings),
        # Week 3 + Complete Endgame Manual
        render_section_divider(
            "div-week-3",
            "Part IV · Week 3 of 4",
            "W3",
            "PLANS & ENDGAMES",
            "Days 15 – 21 · Target 1330 → 1420",
            "Stop throwing winning positions away after move 40! Learn simple middlegame planning (worst piece, pawn breaks, imbalances) followed by a complete illustrated Endgame Manual featuring 22+ must-know drills.",
            [
                ("Checkmate Basics", "K+Q and K+R ladder/box mates in seconds flat."),
                ("King & Pawn Mastery", "Opposition, key squares, Rule of the Square, breakthrough."),
                ("Rook Endgame Pillars", "Lucena bridge win & Philidor 6th-rank draw."),
                ("Minor Pieces & Fortress", "Wrong rook pawn & opposite-colored bishop saves."),
            ],
            "Week 3 · Days 15–21 + Endgame Manual",
        ),
        week_days_html(3),
        render_endgame_manual(endgames),
        # Week 4 + Clock Rescue + 30-Puzzle Workbook + Answer Key + Resources + Graduation
        render_section_divider(
            "div-week-4",
            "Part V · Week 4 of 4",
            "W4",
            "1500 EXECUTION",
            "Days 22 – 30 · Target 1420 → 1500+",
            "Peak push week: Woodpecker speed cycles, time-scramble composure, zero-tilt recovery, printable post-mortem self-analysis, a 30-Puzzle Graduated Tactics Workbook, curated free resources, and your Day 30 Graduation Test.",
            [
                ("10+0 Clock Rescue", "Yellow/Red alert playbooks when under 3 minutes."),
                ("Post-Mortem Worksheet", "Printable 12-game tracker to diagnose real leaks."),
                ("30-Puzzle Workbook", "Paper-ready test climbing 800 → 1600 + Answer Key."),
                ("100% Free Directory", "Zero paywalls — Lichess, Naroditsky, Chessbrah & more."),
            ],
            "Week 4 · Days 22–30 + Appendices",
        ),
        week_days_html(4),
        render_clock_and_worksheet(),
        render_workbook(select_workbook_puzzles(puzzles, blunders, used_puzzle_ids)),
        render_resources(resources),
        render_graduation(report),
        render_cheat_sheet(openings),
    ]

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>The 30-Day 800 → 1500 Chess Bible — bharatschess</title>
  <style>{CSS_STYLES}</style>
</head>
<body>
{"".join(parts)}
</body>
</html>
"""


def render_pdf_with_chrome(html_path: Path, pdf_path: Path) -> None:
    cmd = [
        "google-chrome",
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=20000",
        f"--print-to-pdf={pdf_path}",
        html_path.resolve().as_uri(),
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0 or not pdf_path.exists() or pdf_path.stat().st_size == 0:
        raise RuntimeError(f"Chrome PDF export failed (rc={proc.returncode}):\n{proc.stderr[:1200]}")


def extract_toc_page_map(pdf_path: Path, entries: Sequence[Tuple[str, str, str, str]]) -> Dict[str, int]:
    proc = subprocess.run(["pdftotext", str(pdf_path), "-"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        print(f"[warn] pdftotext failed: {proc.stderr}", file=sys.stderr)
        return {}
    pages = proc.stdout.split("\x0c")
    # Skip cover + how-to-use + TOC (pages 1..3) when searching body markers
    start_idx = min(3, len(pages))
    normalized = [re.sub(r"\s+", " ", p) for p in pages]
    page_map: Dict[str, int] = {}
    for _, _, anchor, marker in entries:
        m_norm = re.sub(r"\s+", " ", marker).strip()
        search_from = 1 if anchor == "how-to-use" else start_idx
        found_page: Optional[int] = None
        for idx in range(search_from, len(normalized)):
            if m_norm.lower() in normalized[idx].lower():
                found_page = idx + 1
                break
        if found_page is None:
            # Fallback scan full doc after page 3
            for idx in range(start_idx, len(normalized)):
                if m_norm.lower() in normalized[idx].lower():
                    found_page = idx + 1
                    break
        if found_page is not None:
            page_map[anchor] = found_page
    return page_map


def main() -> int:
    print("[build_pdf] Loading JSON data files from", DATA_DIR)
    data = {
        "report": load_json("bharat_report.json"),
        "blunders": load_json("bharat_blunders.json"),
        "openings": load_json("openings.json"),
        "endgames": load_json("endgames.json"),
        "puzzles": load_json("puzzles.json"),
        "curriculum": load_json("curriculum.json"),
        "resources": load_json("resources.json"),
    }
    print(
        f"[build_pdf] Loaded: {len(data['blunders'])} blunders, {len(data['openings'])} openings, "
        f"{len(data['endgames'])} endgames, {len(data['puzzles'])} puzzles, "
        f"{len(data['curriculum'])} days, {len(data['resources'])} resources."
    )

    OUTPUT_PDF.parent.mkdir(parents=True, exist_ok=True)
    toc_entries = build_toc_entries(data["curriculum"], data["openings"], data["endgames"])

    with tempfile.TemporaryDirectory(prefix="chess_bible_") as tmpdir:
        tmp = Path(tmpdir)
        html1 = tmp / "book_pass1.html"
        pdf1 = tmp / "book_pass1.pdf"
        html2 = tmp / "book_final.html"

        print("[build_pdf] Pass 1: generating draft HTML & PDF to compute exact TOC page numbers...")
        html1.write_text(build_html(data, toc_entries, {}), encoding="utf-8")
        render_pdf_with_chrome(html1, pdf1)

        page_map = extract_toc_page_map(pdf1, toc_entries)
        print(f"[build_pdf] Matched {len(page_map)}/{len(toc_entries)} TOC entries to exact page numbers.")

        print("[build_pdf] Pass 2: rendering final HTML & print-grade PDF...")
        html2.write_text(build_html(data, toc_entries, page_map), encoding="utf-8")
        render_pdf_with_chrome(html2, OUTPUT_PDF)

    size_kb = OUTPUT_PDF.stat().st_size / 1024.0
    print(f"[build_pdf] DONE -> {OUTPUT_PDF} ({size_kb:.1f} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
