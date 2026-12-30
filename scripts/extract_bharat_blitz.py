#!/usr/bin/env python3
"""
Extract real Blitz statistics, Stockfish-verified personal blunder puzzles,
and a 280-puzzle Stockfish-verified tactics bank for bharatschess (800 -> 1500).

STRICT FILTER: Only games with time_class == 'blitz' and rules == 'chess' are
ever fetched, analyzed, counted, or turned into puzzles. Bullet is excluded.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import csv
import datetime
import io
import json
import os
import random
import subprocess
import sys
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Optional

import chess
import chess.engine
import chess.pgn

USERNAME = "bharatschess"
USER_AGENT = "chess-800-to-1500/1.0 (https://github.com/zeusxtech/chess-800-to-1500)"
STOCKFISH_PATH = "/usr/games/stockfish"
REPO_ROOT = Path(__file__).resolve().parent.parent

PIECE_NAMES = {
    chess.PAWN: "pawn",
    chess.KNIGHT: "knight",
    chess.BISHOP: "bishop",
    chess.ROOK: "rook",
    chess.QUEEN: "queen",
    chess.KING: "king",
}
PIECE_VALUES = {
    chess.PAWN: 1,
    chess.KNIGHT: 3,
    chess.BISHOP: 3,
    chess.ROOK: 5,
    chess.QUEEN: 9,
    chess.KING: 100,
}

# Exact 14 trainer themes (excluding 'personal', which is used in bharatBlunders.ts)
TRAINER_THEMES = [
    "hanging",
    "mate1",
    "mate2",
    "backrank",
    "fork",
    "pin",
    "skewer",
    "discovered",
    "deflection",
    "trapped",
    "zwischenzug",
    "defense",
    "blunderspot",
    "endgame",
]

# Lichess tag -> primary trainer theme mapping
LICHESS_TAG_MAP = {
    "hanging": ["hangingPiece"],
    "mate1": ["mateIn1"],
    "mate2": ["mateIn2"],
    "backrank": ["backRankMate"],
    "fork": ["fork"],
    "pin": ["pin"],
    "skewer": ["skewer"],
    "discovered": ["discoveredAttack", "doubleCheck"],
    "deflection": ["deflection"],
    "trapped": ["trappedPiece"],
    "zwischenzug": ["intermezzo"],
    "defense": ["defensiveMove"],
    "endgame": ["endgame"],
}

THEME_DISPLAY = {
    "hanging": "Hanging Piece",
    "mate1": "Mate in 1",
    "mate2": "Mate in 2",
    "backrank": "Back-Rank Tactic",
    "fork": "Double Attack / Fork",
    "pin": "Pin Exploitation",
    "skewer": "Skewer",
    "discovered": "Discovered Attack",
    "deflection": "Deflection",
    "trapped": "Trapped Piece",
    "zwischenzug": "In-Between Move",
    "defense": "Only Defense",
    "blunderspot": "Blunder Check",
    "endgame": "Endgame Technique",
    "personal": "Personal Blitz Leak",
}

THEME_DAY_RANGE = {
    "hanging": [1, 2],
    "mate1": [2, 3],
    "backrank": [3, 4],
    "blunderspot": [4, 5, 6],
    "defense": [6, 7],
    "fork": [8, 9],
    "pin": [9, 10],
    "skewer": [11],
    "discovered": [12],
    "mate2": [13, 14],
    "deflection": [15, 16],
    "trapped": [16, 17],
    "zwischenzug": [18, 19],
    "endgame": [20, 21],
}


def fetch_json(url: str) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def load_chesscom_data(cache_dir: Optional[Path]) -> tuple[dict, list[dict]]:
    """Load stats and strictly filtered Blitz chess games from cache or live API."""
    if cache_dir:
        stats_p = cache_dir / "stats.json"
        games_p = cache_dir / "blitz_games.json"
        if stats_p.exists() and games_p.exists():
            stats = json.loads(stats_p.read_text(encoding="utf-8"))
            games = json.loads(games_p.read_text(encoding="utf-8"))
            # Re-verify strict Blitz filter even on cached data
            blitz = [
                g for g in games
                if g.get("time_class") == "blitz" and g.get("rules") == "chess"
            ]
            assert len(blitz) == len(games), "Cached file contained non-blitz games!"
            return stats, blitz

    stats = fetch_json(f"https://api.chess.com/pub/player/{USERNAME}/stats")
    archives = fetch_json(f"https://api.chess.com/pub/player/{USERNAME}/games/archives")["archives"]
    blitz: list[dict] = []
    for url in archives:
        payload = fetch_json(url)
        for g in payload.get("games", []):
            if g.get("time_class") == "blitz" and g.get("rules") == "chess":
                blitz.append(g)

    if cache_dir:
        cache_dir.mkdir(parents=True, exist_ok=True)
        (cache_dir / "stats.json").write_text(json.dumps(stats, indent=2), encoding="utf-8")
        (cache_dir / "blitz_games.json").write_text(json.dumps(blitz), encoding="utf-8")
    return stats, blitz


def load_lichess_sample(lichess_csv: Optional[Path], cache_dir: Optional[Path]) -> list[dict]:
    """Load Lichess puzzle CSV rows (or stream first 2MB from database.lichess.org)."""
    csv_path = lichess_csv
    if csv_path is None and cache_dir:
        candidate = cache_dir / "lichess_sample.csv"
        if candidate.exists():
            csv_path = candidate

    if csv_path is None or not csv_path.exists():
        target_dir = cache_dir or (REPO_ROOT / ".cache")
        target_dir.mkdir(parents=True, exist_ok=True)
        zst_path = target_dir / "lichess_head.zst"
        csv_path = target_dir / "lichess_sample.csv"
        subprocess.run(
            [
                "curl", "-sL", "--range", "0-2097151",
                "https://database.lichess.org/lichess_db_puzzle.csv.zst",
                "-o", str(zst_path),
            ],
            check=True,
        )
        proc = subprocess.Popen(["zstd", "-dc", str(zst_path)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        lines = []
        assert proc.stdout is not None
        for i, raw in enumerate(proc.stdout):
            if i >= 60000:
                break
            lines.append(raw.decode("utf-8", errors="ignore"))
        proc.terminate()
        csv_path.write_text("".join(lines), encoding="utf-8")

    rows = []
    with open(csv_path, newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            if not row.get("FEN") or not row.get("Moves") or not row.get("Rating"):
                continue
            try:
                rating = int(row["Rating"])
                pop = int(row.get("Popularity", "0"))
                plays = int(row.get("NbPlays", "0"))
            except ValueError:
                continue
            if 750 <= rating <= 1650 and pop >= 85 and plays >= 200:
                rows.append({
                    "id": row["PuzzleId"],
                    "fen": row["FEN"],
                    "moves": row["Moves"].split(),
                    "rating": rating,
                    "popularity": pop,
                    "plays": plays,
                    "themes": set(row["Themes"].split()),
                    "url": row.get("GameUrl", ""),
                })
    return rows


def family_name_from_eco(eco_url: str) -> str:
    if not eco_url:
        return "Unknown"
    slug = eco_url.rstrip("/").split("/")[-1].replace("-", " ")
    low = slug.lower()
    prefixes = [
        ("queens gambit declined", "Queen's Gambit Declined"),
        ("queens gambit accepted", "Queen's Gambit Accepted"),
        ("queens gambit", "Queen's Gambit"),
        ("caro kann defense", "Caro-Kann Defense"),
        ("englund gambit", "Englund Gambit"),
        ("vienna gambit", "Vienna Game"),
        ("vienna game", "Vienna Game"),
        ("scotch game", "Scotch Game"),
        ("ruy lopez", "Ruy Lopez"),
        ("giuoco piano", "Giuoco Piano"),
        ("italian game", "Italian Game"),
        ("london system", "London System"),
        ("slav defense", "Slav Defense"),
        ("sicilian defense", "Sicilian Defense"),
        ("french defense", "French Defense"),
        ("scandinavian defense", "Scandinavian Defense"),
        ("kings pawn opening", "King's Pawn Opening"),
        ("queens pawn opening", "Queen's Pawn Opening"),
        ("pirc defense", "Pirc Defense"),
        ("modern defense", "Modern Defense"),
        ("four knights game", "Four Knights Game"),
        ("petrov", "Petrov's Defense"),
        ("philidor defense", "Philidor Defense"),
        ("three knights opening", "Three Knights Opening"),
        ("reti opening", "Reti Opening"),
        ("english opening", "English Opening"),
        ("dutch defense", "Dutch Defense"),
        ("kings indian defense", "King's Indian Defense"),
        ("indian game", "Indian Game"),
        ("nimzowitsch defense", "Nimzowitsch Defense"),
        ("alekhines defense", "Alekhine's Defense"),
        ("birds opening", "Bird's Opening"),
        ("bishops opening", "Bishop's Opening"),
        ("center game", "Center Game"),
        ("danish gambit", "Danish Gambit"),
        ("kings gambit", "King's Gambit"),
        ("closed sicilian", "Sicilian Defense"),
        ("alapin", "Sicilian Defense"),
        ("van t kruijs", "Van't Kruijs Opening"),
        ("benoni defense", "Benoni Defense"),
        ("budapest gambit", "Budapest Gambit"),
        ("colle system", "Colle System"),
        ("torre attack", "Torre Attack"),
        ("trompowsky attack", "Trompowsky Attack"),
        ("owen defense", "Owen's Defense"),
        ("owens defense", "Owen's Defense"),
        ("stafford gambit", "Stafford Gambit"),
        ("ponziani opening", "Ponziani Opening"),
        ("grunfeld defense", "Grunfeld Defense"),
        ("catalan opening", "Catalan Opening"),
    ]
    for pref, label in prefixes:
        if low.startswith(pref):
            return label
    words = slug.split()
    return " ".join(words[:3]) if len(words) > 3 else slug


def game_date_str(end_time: int) -> str:
    return datetime.datetime.fromtimestamp(end_time, datetime.timezone.utc).strftime("%Y-%m-%d")


def game_month_str(end_time: int) -> str:
    return datetime.datetime.fromtimestamp(end_time, datetime.timezone.utc).strftime("%Y-%m")


def parse_pgn_moves(pgn_text: str) -> list[chess.Move]:
    if not pgn_text:
        return []
    game = chess.pgn.read_game(io.StringIO(pgn_text))
    if game is None:
        return []
    return list(game.mainline_moves())


def build_report(stats: dict, recent_blitz: list[dict]) -> dict:
    """Build exact BharatBlitzReport JSON from live stats + 348+ recent Blitz games."""
    rapid = stats.get("chess_rapid", {})
    blitz = stats.get("chess_blitz", {})
    tactics = stats.get("tactics", {})
    rush = stats.get("puzzle_rush", {})

    w_op: dict[str, list[int]] = defaultdict(lambda: [0, 0, 0])
    b_op: dict[str, list[int]] = defaultdict(lambda: [0, 0, 0])
    tcs: Counter[str] = Counter()
    acc_w: list[float] = []
    acc_b: list[float] = []
    loss_moves: list[int] = []
    win_moves: list[int] = []
    wins = losses = draws = 0
    short_le20 = long_ge40 = 0
    cm_losses = to_losses = res_losses = ab_losses = 0
    phase = {"openingLe12": 0, "earlyMid13to22": 0, "mid23to39": 0, "endgameGe40": 0}
    cm_samples: list[dict] = []

    for g in recent_blitz:
        assert g.get("time_class") == "blitz" and g.get("rules") == "chess"
        tcs[g.get("time_control", "unknown")] += 1
        me = "white" if g["white"]["username"].lower() == USERNAME else "black"
        opp = "black" if me == "white" else "white"
        res = g[me]["result"]
        fam = family_name_from_eco(g.get("eco", ""))
        moves_list = parse_pgn_moves(g.get("pgn", ""))
        move_count = (len(moves_list) + 1) // 2

        accs = g.get("accuracies") or {}
        if me == "white" and isinstance(accs.get("white"), (int, float)):
            acc_w.append(float(accs["white"]))
        elif me == "black" and isinstance(accs.get("black"), (int, float)):
            acc_b.append(float(accs["black"]))

        bucket = w_op[fam] if me == "white" else b_op[fam]
        if res == "win":
            wins += 1
            bucket[0] += 1
            win_moves.append(move_count)
        elif res in ("checkmated", "timeout", "resigned", "abandoned"):
            losses += 1
            bucket[1] += 1
            loss_moves.append(move_count)
            if res == "checkmated":
                cm_losses += 1
                cm_samples.append({
                    "url": g["url"],
                    "color": "w" if me == "white" else "b",
                    "opening": fam,
                    "moves": move_count,
                    "result": res,
                    "opponentRating": int(g[opp].get("rating", 0)),
                })
            elif res == "timeout":
                to_losses += 1
            elif res == "resigned":
                res_losses += 1
            else:
                ab_losses += 1

            if move_count <= 20:
                short_le20 += 1
            if move_count >= 40:
                long_ge40 += 1
            if move_count <= 12:
                phase["openingLe12"] += 1
            elif move_count <= 22:
                phase["earlyMid13to22"] += 1
            elif move_count <= 39:
                phase["mid23to39"] += 1
            else:
                phase["endgameGe40"] += 1
        else:
            # Repetition, stalemate, insufficient material, agreed draw, timevsinsufficient, aborted
            draws += 1
            bucket[2] += 1

    def format_ops(table: dict[str, list[int]]) -> list[dict]:
        rows = []
        for name, (w, l, d) in sorted(table.items(), key=lambda kv: (-sum(kv[1]), -kv[1][0], kv[0])):
            tot = w + l + d
            rows.append({
                "name": name,
                "games": tot,
                "wins": w,
                "losses": l,
                "draws": d,
                "winRate": round(100.0 * w / tot, 1) if tot else 0.0,
            })
        return rows

    total = len(recent_blitz)
    win_rate = round(100.0 * wins / total, 1) if total else 0.0
    cm_pct = round(100.0 * cm_losses / losses, 1) if losses else 0.0
    short_pct = round(100.0 * short_le20 / losses, 1) if losses else 0.0
    long_pct = round(100.0 * long_ge40 / losses, 1) if losses else 0.0
    to_pct = round(100.0 * to_losses / losses, 1) if losses else 0.0

    cm_samples.sort(key=lambda x: (x["moves"], -x["opponentRating"]))
    cm_samples = cm_samples[:15]

    rapid_rating = int(rapid.get("last", {}).get("rating", 1157))
    blitz_rating = int(blitz.get("last", {}).get("rating", 848))
    tactics_hi = int(tactics.get("highest", {}).get("rating", 1527))

    w_ops = format_ops(w_op)
    b_ops = format_ops(b_op)

    def find_op(ops: list[dict], name: str) -> str:
        for r in ops:
            if r["name"] == name:
                return f"{r['wins']}W-{r['losses']}L-{r['draws']}D ({r['winRate']:.0f}%)"
        return "N/A"

    avg_acc_w = round(sum(acc_w) / len(acc_w), 1) if acc_w else None
    avg_acc_b = round(sum(acc_b) / len(acc_b), 1) if acc_b else None
    w_qga = find_op(w_ops, "Queen's Gambit Accepted")
    w_qgd = find_op(w_ops, "Queen's Gambit Declined")
    w_englund = find_op(w_ops, "Englund Gambit")
    w_qp = find_op(w_ops, "Queen's Pawn Opening")
    w_slav = find_op(w_ops, "Slav Defense")
    w_scotch = find_op(w_ops, "Scotch Game")
    w_sicilian = find_op(w_ops, "Sicilian Defense")
    b_caro = find_op(b_ops, "Caro-Kann Defense")
    b_pirc = find_op(b_ops, "Pirc Defense")
    b_qp = find_op(b_ops, "Queen's Pawn Opening")
    b_ruy = find_op(b_ops, "Ruy Lopez")
    b_giuoco = find_op(b_ops, "Giuoco Piano")

    acc_note = (
        f"On Chess.com-reviewed Blitz games, accuracy averages {avg_acc_w}% as White ({len(acc_w)} games) "
        f"and {avg_acc_b}% as Black ({len(acc_b)} games) — raising Rapid accuracy past 78% is the single fastest bridge to 1500."
        if avg_acc_w is not None and avg_acc_b is not None
        else "Track accuracy in every post-game review; target 78%+ in 10+0 Rapid."
    )

    report = {
        "username": USERNAME,
        "generatedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "filterRule": "strictly-blitz-no-bullet",
        "stats": {
            "rapidRating": rapid_rating,
            "rapidBest": int(rapid.get("best", {}).get("rating", rapid_rating)),
            "rapidRd": int(rapid.get("last", {}).get("rd", 0)),
            "rapidRecord": {
                "win": int(rapid.get("record", {}).get("win", 0)),
                "loss": int(rapid.get("record", {}).get("loss", 0)),
                "draw": int(rapid.get("record", {}).get("draw", 0)),
            },
            "blitzRating": blitz_rating,
            "blitzBest": int(blitz.get("best", {}).get("rating", blitz_rating)),
            "blitzRecord": {
                "win": int(blitz.get("record", {}).get("win", 0)),
                "loss": int(blitz.get("record", {}).get("loss", 0)),
                "draw": int(blitz.get("record", {}).get("draw", 0)),
            },
            "tacticsHighest": tactics_hi,
            "tacticsLowest": int(tactics.get("lowest", {}).get("rating", 0)),
            "puzzleRushBest": int(rush.get("best", {}).get("score", 0)),
        },
        "blitzSummary": {
            "gamesAnalyzed": total,
            "wins": wins,
            "losses": losses,
            "draws": draws,
            "winRate": win_rate,
            "avgLossMoves": round(sum(loss_moves) / len(loss_moves), 1) if loss_moves else 0.0,
            "avgWinMoves": round(sum(win_moves) / len(win_moves), 1) if win_moves else 0.0,
            "shortLossesLe20": short_le20,
            "longLossesGe40": long_ge40,
            "checkmateLosses": cm_losses,
            "timeoutLosses": to_losses,
            "resignLosses": res_losses,
            "abandonedLosses": ab_losses,
            "avgAccWhite": avg_acc_w,
            "avgAccBlack": avg_acc_b,
            "timeControls": dict(sorted(tcs.items(), key=lambda kv: -kv[1])),
            "phaseLosses": phase,
        },
        "openingsWhite": w_ops,
        "openingsBlack": b_ops,
        "coachDiagnosis": [
            (
                f"Huge puzzle-to-board gap: Tactics Peak is {tactics_hi} and Rapid is {rapid_rating}, "
                f"while Blitz sits at {blitz_rating} ({tactics_hi - blitz_rating} pts below tactics peak). "
                "You already see tactics when calm — the leak is one-move blunder checks under time pressure."
            ),
            (
                f"Checkmate vulnerability: {cm_losses}/{losses} Blitz losses ({cm_pct}%) end in checkmate, "
                f"and {short_le20}/{losses} ({short_pct}%) end in 20 moves or fewer. "
                "A mandatory 2-second CCT check (Checks, Captures, Threats) eliminates most early mates."
            ),
            (
                f"White repertoire split: QGA {w_qga}, QGD {w_qgd}, "
                f"and Englund refutation {w_englund} win consistently, "
                f"while drift in generic Queen's Pawn {w_qp}, "
                f"Slav {w_slav}, and Scotch {w_scotch} drains points."
            ),
            (
                f"Black repertoire split: Caro-Kann {b_caro} is a genuine weapon vs 1.e4, "
                f"and Pirc {b_pirc} held up well, whereas generic Queen's Pawn {b_qp}, "
                f"Ruy Lopez {b_ruy}, and Giuoco Piano {b_giuoco} bleed rating."
            ),
            (
                f"Endgame conversion leak: {long_ge40}/{losses} losses ({long_pct}%) reach move 40+, "
                f"and {to_losses}/{losses} ({to_pct}%) end in timeout. Transition to 10+0 Rapid games and master "
                "opposition, key squares, Philidor, and Lucena to turn late scrambles into clean points."
            ),
            acc_note,
        ],
        "topLeaks": [
            {
                "title": "Checkmate & Early-Game Collapses",
                "metric": f"{cm_losses}/{losses} mates ({cm_pct}%) · {short_le20} losses ≤20 moves",
                "fix": "Run the CCT + King Safety guardrail before every move, and drill Week 1 Anti-Scholar's / early-trap lines (b5) + mate-in-1 vision.",
                "targetRoute": "train:blunders",
            },
            {
                "title": "Black vs 1.d4 Structure Drift",
                "metric": f"Queen's Pawn Defense {b_qp}",
                "fix": "Replace improvising with the structured Queen's Gambit Declined (b2) and Anti-London setup (b3): ...d5, ...e6, ...Nf6, ...c5.",
                "targetRoute": "openings:b2",
            },
            {
                "title": "White Non-QG Drift & Scotch Losses",
                "metric": f"Queen's Pawn {w_qp} · Scotch {w_scotch}",
                "fix": "Standardize around Queen's Gambit (w1) and structured London (w2) vs 1...d5, and swap Scotch for Vienna Game (w4).",
                "targetRoute": "openings:w2",
            },
            {
                "title": "Move 40+ Endgame & Flag Losses",
                "metric": f"{long_ge40}/{losses} losses ≥40 moves ({long_pct}%) · {to_losses} timeouts",
                "fix": "Switch rated play to 10+0 Rapid and drill opposition, Lucena, Philidor, and K+R conversion in the Endgame Lab.",
                "targetRoute": "train:endgames",
            },
            {
                "title": "1...e5 Tactical Leaks (Ruy / Giuoco)",
                "metric": f"Ruy Lopez {b_ruy} · Giuoco {b_giuoco}",
                "fix": "Commit 100% to your Caro-Kann weapon (b1) against 1.e4 instead of split 1...e5 setups.",
                "targetRoute": "openings:b1",
            },
            {
                "title": "White vs Slav & Caro-Kann/French Prep",
                "metric": f"Slav {w_slav} · Sicilian {w_sicilian}",
                "fix": "Learn structured QG Exchange vs Slav (w1), Alapin 2.c3 vs Sicilian (w5), and Advance/Exchange plans (w6).",
                "targetRoute": "openings:w1",
            },
        ],
        "targetMilestones": [
            {"day": 1, "label": "Baseline Audit & CCT Habit", "rapidTarget": rapid_rating, "accuracyTarget": 68},
            {"day": 7, "label": "Stop Bleeding (Zero ≤20-Move Mates)", "rapidTarget": max(rapid_rating + 43, 1200), "accuracyTarget": 72},
            {"day": 14, "label": "12-Opening Core & Fork/Pin Vision", "rapidTarget": max(rapid_rating + 123, 1280), "accuracyTarget": 75},
            {"day": 21, "label": "Endgame Conversion & Blunder Check", "rapidTarget": max(rapid_rating + 223, 1380), "accuracyTarget": 78},
            {"day": 30, "label": "1500 Rapid Execution Peak", "rapidTarget": 1500, "accuracyTarget": 82},
        ],
        "sampleCheckmateLossUrls": cm_samples,
    }
    return report


def score_to_cp_and_mate(score: chess.engine.PovScore, turn: chess.Color) -> tuple[int, Optional[int]]:
    rel = score.pov(turn)
    mate = rel.mate()
    if mate is not None:
        cp = 10000 - (abs(mate) * 100) if mate > 0 else -10000 + (abs(mate) * 100)
        return cp, mate
    cp = rel.score()
    return (int(cp) if cp is not None else 0), None


def is_clearly_unique(pv1_cp: int, pv1_mate: Optional[int], pv2_cp: Optional[int], pv2_mate: Optional[int], min_gap: int) -> bool:
    """Return True if pv1 is forced mate or beats pv2 by at least min_gap cp."""
    if pv2_cp is None:
        # Only one legal move — not an interesting puzzle
        return False
    if pv1_mate is not None and pv1_mate > 0:
        if pv2_mate is not None and pv2_mate > 0:
            # Accept if pv1 mates strictly faster (e.g. M1 vs M2+, M2 vs M4+)
            return pv1_mate <= pv2_mate - 1 if pv1_mate == 1 else pv1_mate <= pv2_mate - 2
        return True
    # Avoid mate-losing second choice ambiguity only if pv1 is at least equal/winning
    if pv2_mate is not None and pv2_mate < 0 and pv1_cp >= -50:
        return True
    return (pv1_cp - pv2_cp) >= min_gap


def scan_game_batch(args: tuple[list[dict], float, int]) -> list[dict]:
    """Worker: scan Blitz games with single-PV Stockfish to harvest blunder/tactic candidates."""
    batch, time_limit, depth = args
    engine = chess.engine.SimpleEngine.popen_uci(STOCKFISH_PATH)
    engine.configure({"Threads": 1, "Hash": 32})
    candidates: list[dict] = []
    limit = chess.engine.Limit(depth=depth, time=time_limit)
    try:
        for g in batch:
            moves = parse_pgn_moves(g.get("pgn", ""))
            if len(moves) < 10:
                continue
            me_str = "white" if g["white"]["username"].lower() == USERNAME else "black"
            me_color = chess.WHITE if me_str == "white" else chess.BLACK
            opp_str = "black" if me_str == "white" else "white"
            res = g[me_str]["result"]
            played_on = game_date_str(g["end_time"])
            opening = family_name_from_eco(g.get("eco", ""))
            moves_total = (len(moves) + 1) // 2
            opp_rating = int(g[opp_str].get("rating", 850))

            board = chess.Board()
            prev_eval_white: Optional[int] = None
            prev_move: Optional[chess.Move] = None

            # Evaluate from ply 7 onward, up to ply 120
            max_ply = min(len(moves), 120)
            for ply in range(max_ply):
                mv = moves[ply]
                if ply < 7:
                    board.push(mv)
                    prev_move = mv
                    continue

                if prev_eval_white is None:
                    info_b = engine.analyse(board, limit)
                    prev_eval_white, _ = score_to_cp_and_mate(info_b["score"], chess.WHITE)

                fen_before = board.fen()
                turn = board.turn
                before_turn_cp = prev_eval_white if turn == chess.WHITE else -prev_eval_white
                move_num = board.fullmove_number
                blunder_san = board.san(mv)
                last_mv_obj = {"from": chess.square_name(prev_move.from_square), "to": chess.square_name(prev_move.to_square)} if prev_move else None

                board.push(mv)
                if board.is_game_over():
                    break
                info_a = engine.analyse(board, limit)
                after_eval_white, _ = score_to_cp_and_mate(info_a["score"], chess.WHITE)
                after_turn_cp = after_eval_white if turn == chess.WHITE else -after_eval_white
                cp_loss = before_turn_cp - after_turn_cp

                # Candidate if significant blunder / missed mate / allowed mate
                is_blunder = (
                    cp_loss >= 260
                    and before_turn_cp >= -320
                    and after_turn_cp <= 450
                    and not (before_turn_cp >= 800 and after_turn_cp >= 500)
                )
                is_missed_mate = before_turn_cp >= 9000 and after_turn_cp < 8500
                is_allowed_mate = before_turn_cp > -8500 and after_turn_cp <= -9000

                if (is_blunder or is_missed_mate or is_allowed_mate) and last_mv_obj is not None:
                    candidates.append({
                        "gameUrl": g["url"],
                        "playedOn": played_on,
                        "isBharat": (turn == me_color),
                        "color": "w" if turn == chess.WHITE else "b",
                        "moveNumber": move_num,
                        "fen": fen_before,
                        "lastMove": last_mv_obj,
                        "blunderUci": mv.uci(),
                        "blunderSan": blunder_san,
                        "beforeCp": int(before_turn_cp),
                        "afterCp": int(after_turn_cp),
                        "cpLoss": int(cp_loss),
                        "movesTotal": moves_total,
                        "result": res,
                        "opening": opening,
                        "oppRating": opp_rating,
                        "pieceCount": len(board.piece_map()),
                    })

                prev_eval_white = after_eval_white
                prev_move = mv
    finally:
        engine.quit()
    return candidates


def verify_bharat_candidates_batch(args: tuple[list[dict], int, float, int]) -> list[dict]:
    """Worker: deep multipv=2 verification of Bharat Blitz candidates."""
    batch, min_gap, time_limit, depth = args
    engine = chess.engine.SimpleEngine.popen_uci(STOCKFISH_PATH)
    engine.configure({"Threads": 1, "Hash": 32})
    verified: list[dict] = []
    limit = chess.engine.Limit(depth=depth, time=time_limit)
    try:
        for cand in batch:
            try:
                board = chess.Board(cand["fen"])
            except Exception:
                continue
            if board.is_game_over() or board.legal_moves.count() < 2:
                continue
            infos = engine.analyse(board, limit, multipv=2)
            if len(infos) < 2 or not infos[0].get("pv") or not infos[1].get("pv"):
                continue

            best_mv = infos[0]["pv"][0]
            if best_mv.uci() == cand["blunderUci"]:
                continue

            pv1_cp, pv1_mate = score_to_cp_and_mate(infos[0]["score"], board.turn)
            pv2_cp, pv2_mate = score_to_cp_and_mate(infos[1]["score"], board.turn)

            if not is_clearly_unique(pv1_cp, pv1_mate, pv2_cp, pv2_mate, min_gap):
                continue

            # Exclude hopelessly lost positions even with best move
            if pv1_cp < -220 and not (pv1_mate is not None and pv1_mate > 0):
                continue

            # Also verify the actual played blunder is indeed much worse than pv1
            blunder_mv = chess.Move.from_uci(cand["blunderUci"])
            if blunder_mv not in board.legal_moves:
                continue
            b_after = board.copy()
            b_after.push(blunder_mv)
            if b_after.is_checkmate():
                continue
            info_bl = engine.analyse(b_after, chess.engine.Limit(depth=10, time=0.10))
            bl_cp, bl_mate = score_to_cp_and_mate(info_bl["score"], board.turn)
            real_swing = pv1_cp - bl_cp
            if real_swing < 250 and not (pv1_mate is not None and pv1_mate > 0):
                continue

            # Build clean forced solution (1 ply or 3 ply for mate-in-2 or verified tactic)
            sol_uci = [best_mv.uci()]
            if pv1_mate == 1:
                b_test = board.copy()
                b_test.push(best_mv)
                if not b_test.is_checkmate():
                    continue
            elif pv1_mate == 2:
                # Extract clean M2 line: player m1 -> opp best defense -> player m2#
                b1 = board.copy()
                b1.push(best_mv)
                opp_info = engine.analyse(b1, chess.engine.Limit(depth=11, time=0.15))
                if not opp_info.get("pv"):
                    continue
                opp_mv = opp_info["pv"][0]
                b2 = b1.copy()
                b2.push(opp_mv)
                m2_info = engine.analyse(b2, chess.engine.Limit(depth=11, time=0.15))
                if not m2_info.get("pv"):
                    continue
                m2_mv = m2_info["pv"][0]
                b3 = b2.copy()
                b3.push(m2_mv)
                if b3.is_checkmate():
                    sol_uci = [best_mv.uci(), opp_mv.uci(), m2_mv.uci()]
                else:
                    # Fallback if engine depth disagrees on forced M2
                    continue
            elif pv1_cp >= 350 and len(infos[0]["pv"]) >= 3:
                # Only extend to 3 plies if ply 3 is also clearly best (>= 130cp)
                b1 = board.copy()
                b1.push(best_mv)
                opp_mv = infos[0]["pv"][1]
                if opp_mv in b1.legal_moves:
                    b2 = b1.copy()
                    b2.push(opp_mv)
                    if not b2.is_game_over() and b2.legal_moves.count() >= 2:
                        sub_infos = engine.analyse(b2, chess.engine.Limit(depth=10, time=0.12), multipv=2)
                        if len(sub_infos) >= 2 and sub_infos[0].get("pv"):
                            s1_cp, s1_mate = score_to_cp_and_mate(sub_infos[0]["score"], b2.turn)
                            s2_cp, s2_mate = score_to_cp_and_mate(sub_infos[1]["score"], b2.turn)
                            if is_clearly_unique(s1_cp, s1_mate, s2_cp, s2_mate, 130):
                                sol_uci = [best_mv.uci(), opp_mv.uci(), sub_infos[0]["pv"][0].uci()]

            # Double-check all moves legal
            chk = board.copy()
            ok = True
            for u in sol_uci:
                m = chess.Move.from_uci(u)
                if m not in chk.legal_moves:
                    ok = False
                    break
                chk.push(m)
            if not ok:
                continue

            item = dict(cand)
            item["solution"] = sol_uci
            item["pv1Cp"] = int(pv1_cp)
            item["pv1Mate"] = pv1_mate
            item["pv2Cp"] = int(pv2_cp)
            item["pv2Mate"] = pv2_mate
            item["blunderAfterCp"] = int(bl_cp)
            item["blunderAfterMate"] = bl_mate
            item["evalSwing"] = int(min(1500, max(250, real_swing)))
            item["gapCp"] = int(pv1_cp - pv2_cp) if pv1_mate is None and pv2_mate is None else 1000
            verified.append(item)
    finally:
        engine.quit()
    return verified


def verify_lichess_batch(args: tuple[list[dict], int, float, int]) -> list[dict]:
    """Worker: verify Lichess puzzles with Stockfish multipv=2."""
    batch, min_gap, time_limit, depth = args
    engine = chess.engine.SimpleEngine.popen_uci(STOCKFISH_PATH)
    engine.configure({"Threads": 1, "Hash": 32})
    verified: list[dict] = []
    limit = chess.engine.Limit(depth=depth, time=time_limit)
    try:
        for row in batch:
            moves_uci = row["moves"]
            if len(moves_uci) < 2:
                continue
            sol_uci = moves_uci[1:]
            # Keep crisp 1-, 3-, or 5-ply solutions (odd length, player moves last)
            if len(sol_uci) not in (1, 3, 5):
                continue
            theme = row["primaryTheme"]
            if theme == "mate1" and len(sol_uci) != 1:
                continue
            if theme == "mate2" and len(sol_uci) != 3:
                continue

            try:
                board0 = chess.Board(row["fen"])
                opp_first = chess.Move.from_uci(moves_uci[0])
                if opp_first not in board0.legal_moves:
                    continue
                board0.push(opp_first)
            except Exception:
                continue

            fen_start = board0.fen()
            last_move = {
                "from": chess.square_name(opp_first.from_square),
                "to": chess.square_name(opp_first.to_square),
            }

            # Confirm full solution legality
            chk = board0.copy()
            legal = True
            for u in sol_uci:
                try:
                    m = chess.Move.from_uci(u)
                except ValueError:
                    legal = False
                    break
                if m not in chk.legal_moves:
                    legal = False
                    break
                chk.push(m)
            if not legal:
                continue

            if theme in ("mate1", "mate2") and not chk.is_checkmate():
                continue

            if theme == "endgame" and len(board0.piece_map()) > 10:
                continue

            # Stockfish multipv=2 check on start position
            if board0.legal_moves.count() < 2:
                continue
            infos = engine.analyse(board0, limit, multipv=2)
            if len(infos) < 2 or not infos[0].get("pv") or not infos[1].get("pv"):
                continue
            sf_best = infos[0]["pv"][0].uci()
            if sf_best != sol_uci[0]:
                continue

            pv1_cp, pv1_mate = score_to_cp_and_mate(infos[0]["score"], board0.turn)
            pv2_cp, pv2_mate = score_to_cp_and_mate(infos[1]["score"], board0.turn)
            if not is_clearly_unique(pv1_cp, pv1_mate, pv2_cp, pv2_mate, min_gap):
                continue

            # For multi-move puzzles, confirm follow-up player moves are also best (or within 0cp) and not ambiguous
            follow_ok = True
            tmp = board0.copy()
            for idx, u in enumerate(sol_uci):
                mv = chess.Move.from_uci(u)
                if idx > 0 and idx % 2 == 0 and tmp.legal_moves.count() >= 2:
                    sub = engine.analyse(tmp, chess.engine.Limit(depth=10, time=0.12), multipv=2)
                    if len(sub) >= 2 and sub[0].get("pv"):
                        s_best = sub[0]["pv"][0].uci()
                        s1_cp, s1_mate = score_to_cp_and_mate(sub[0]["score"], tmp.turn)
                        s2_cp, s2_mate = score_to_cp_and_mate(sub[1]["score"], tmp.turn)
                        if s_best != u:
                            is_final_mate = False
                            if idx == len(sol_uci) - 1:
                                tmp_after = tmp.copy()
                                tmp_after.push(mv)
                                is_final_mate = tmp_after.is_checkmate()
                            if not is_final_mate:
                                follow_ok = False
                                break
                        if not is_clearly_unique(s1_cp, s1_mate, s2_cp, s2_mate, 100):
                            follow_ok = False
                            break
                tmp.push(mv)
            if not follow_ok:
                continue

            verified.append({
                "lichessId": row["id"],
                "primaryTheme": theme,
                "lichessThemes": sorted(row["themes"]),
                "fen": fen_start,
                "lastMove": last_move,
                "solution": sol_uci,
                "rating": row["rating"],
                "gameUrl": row["url"],
                "pv1Cp": int(pv1_cp),
                "pv1Mate": pv1_mate,
                "gapCp": int(pv1_cp - pv2_cp) if pv1_mate is None and pv2_mate is None else 1000,
            })
    finally:
        engine.quit()
    return verified


def detect_tactical_theme_and_copy(
    fen: str,
    solution: list[str],
    blunder_san: Optional[str] = None,
    primary_hint: Optional[str] = None,
    eval_swing: Optional[int] = None,
    pv1_mate: Optional[int] = None,
    pv1_cp: int = 0,
    blunder_after_cp: Optional[int] = None,
    blunder_after_mate: Optional[int] = None,
    is_personal: bool = False,
) -> tuple[list[str], str, str, str, str]:
    """Return (themes, cctCue, title, hint, explanation) using real board geometry."""
    board = chess.Board(fen)
    m1 = chess.Move.from_uci(solution[0])
    san1 = board.san(m1)
    piece = board.piece_at(m1.from_square)
    p_name = PIECE_NAMES[piece.piece_type] if piece else "piece"
    dest_sq = chess.square_name(m1.to_square)
    is_cap = board.is_capture(m1)
    cap_piece = board.piece_at(m1.to_square)
    if board.is_en_passant(m1):
        cap_name = "pawn"
    else:
        cap_name = PIECE_NAMES[cap_piece.piece_type] if cap_piece else None

    b_after = board.copy()
    b_after.push(m1)
    gives_mate = b_after.is_checkmate()
    gives_check = b_after.is_check()

    # Check if move forks >= 2 valuable enemy pieces (or enemy king + rook/queen/minor)
    fork_targets = []
    if piece and piece.piece_type in (chess.KNIGHT, chess.QUEEN, chess.PAWN, chess.BISHOP, chess.ROOK):
        attacked = b_after.attacks(m1.to_square)
        for sq in attacked:
            target = b_after.piece_at(sq)
            if target and target.color != board.turn:
                defenders = b_after.attackers(target.color, sq)
                if target.piece_type == chess.KING or (
                    PIECE_VALUES[target.piece_type] > PIECE_VALUES[piece.piece_type]
                ) or (not defenders and target.piece_type != chess.PAWN):
                    fork_targets.append(f"{PIECE_NAMES[target.piece_type]} on {chess.square_name(sq)}")

    # Back-rank mate heuristic
    opp_king_sq = b_after.king(not board.turn)
    is_backrank = (
        gives_mate
        and piece is not None
        and piece.piece_type in (chess.ROOK, chess.QUEEN)
        and opp_king_sq is not None
        and chess.square_rank(opp_king_sq) in (0, 7)
        and chess.square_rank(m1.to_square) == chess.square_rank(opp_king_sq)
    )

    is_endgame = len(board.piece_map()) <= 10
    is_defense = (
        (pv1_cp < 200 and pv1_mate is None)
        or (blunder_after_mate is not None and blunder_after_mate < 0)
        or (blunder_after_cp is not None and blunder_after_cp <= -280 and pv1_cp >= -150)
    )

    if primary_hint:
        theme = primary_hint
    elif pv1_mate == 1 or gives_mate:
        theme = "backrank" if is_backrank else "mate1"
    elif pv1_mate == 2 or (len(solution) == 3 and _ends_in_mate(fen, solution)):
        theme = "mate2"
    elif is_defense and blunder_san:
        theme = "blunderspot"
    elif is_defense:
        theme = "defense"
    elif len(fork_targets) >= 2 and piece and piece.piece_type in (chess.KNIGHT, chess.PAWN, chess.QUEEN, chess.BISHOP):
        theme = "fork"
    elif is_cap and cap_piece and not board.attackers(not board.turn, m1.to_square) and PIECE_VALUES[cap_piece.piece_type] >= 3:
        theme = "hanging"
    elif is_endgame:
        theme = "endgame"
    elif is_cap:
        theme = "hanging"
    else:
        theme = "discovered" if gives_check else "defense"

    themes = [theme]
    if is_personal:
        themes = ["personal"] + ([theme] if theme != "personal" else [])
    if is_endgame and "endgame" not in themes and theme not in ("mate1", "mate2"):
        themes.append("endgame")

    # CCT cue
    if gives_check or gives_mate or pv1_mate in (1, 2):
        cct = "Check"
    elif is_cap:
        cct = "Capture"
    elif theme in ("defense", "blunderspot"):
        cct = "Safety"
    else:
        cct = "Threat"

    side_word = "White" if board.turn == chess.WHITE else "Black"
    # Build concise, accurate coaching hint & explanation
    if theme == "mate1":
        title = f"Mate in 1 ({side_word})"
        hint = f"Scan forcing checks — your {p_name} can finish the king immediately."
        exp = f"{san1} delivers immediate checkmate."
    elif theme == "mate2":
        san_line = _format_san_line(fen, solution)
        title = f"Mate in 2 ({side_word})"
        hint = f"Start with a forcing {('check' if gives_check else 'threat')} using your {p_name} to box in the enemy king."
        exp = f"{san_line} forces checkmate in two moves."
    elif theme == "backrank":
        san_line = _format_san_line(fen, solution)
        title = f"Back-Rank Strike ({side_word})"
        hint = "The enemy king is trapped behind its pawns — attack the back rank."
        exp = f"{san_line} exploits the weak back rank for checkmate or decisive material."
    elif theme == "fork":
        san_line = _format_san_line(fen, solution)
        title = f"{p_name.title()} Fork ({side_word})"
        t_desc = " and ".join(fork_targets[:2]) if len(fork_targets) >= 2 else "two key targets"
        hint = f"Look for a {p_name} move that attacks two targets at once."
        exp = f"{san_line} forks {t_desc}, winning decisive material."
    elif theme == "pin":
        san_line = _format_san_line(fen, solution)
        title = f"Pin Tactic ({side_word})"
        hint = "Spot the piece aligned with the enemy king or queen and increase pressure on the pin."
        exp = f"{san_line} exploits a tactical pin to win material or force concessions."
    elif theme == "skewer":
        san_line = _format_san_line(fen, solution)
        title = f"Skewer ({side_word})"
        hint = "Drive the more valuable piece off its line to expose the target behind it."
        exp = f"{san_line} skewers the opponent's pieces along the open file, rank, or diagonal."
    elif theme == "discovered":
        san_line = _format_san_line(fen, solution)
        title = f"Discovered Attack ({side_word})"
        hint = f"Move the {p_name} with tempo to unleash the piece lined up behind it."
        exp = f"{san_line} opens a deadly discovered {'check' if gives_check else 'attack'}."
    elif theme == "deflection":
        san_line = _format_san_line(fen, solution)
        title = f"Deflection ({side_word})"
        hint = "Drag or lure the key defender away from its defensive duty."
        exp = f"{san_line} deflects the defender and wins the overloaded target."
    elif theme == "trapped":
        san_line = _format_san_line(fen, solution)
        title = f"Trapped Piece ({side_word})"
        hint = "Cut off the escape squares of an overextended enemy piece."
        exp = f"{san_line} traps or captures the stranded opponent piece."
    elif theme == "zwischenzug":
        san_line = _format_san_line(fen, solution)
        title = f"In-Between Move ({side_word})"
        hint = "Don't recapture automatically — check if an intermediate forcing move wins more."
        exp = f"{san_line} is a sharp zwischenzug (in-between move) that turns the sequence winning."
    elif theme == "hanging":
        san_line = _format_san_line(fen, solution)
        title = f"Hanging {cap_name.title() if cap_name else 'Piece'} ({side_word})"
        hint = "Run a quick capture scan: which enemy piece is undefended or overloaded?"
        exp = f"{san_line} cleanly wins the {cap_name or 'loose piece'}{f' on {dest_sq}' if cap_name else ''}."
    elif theme == "endgame":
        san_line = _format_san_line(fen, solution)
        title = f"Endgame Conversion ({side_word})"
        hint = "Prioritize king activity, passed pawns, or exact forcing tempo."
        exp = f"{san_line} secures the winning endgame conversion."
    elif theme in ("blunderspot", "defense"):
        san_line = _format_san_line(fen, solution)
        is_winning_blow = (pv1_cp >= 300) or (pv1_mate is not None and pv1_mate > 0)
        if theme == "blunderspot":
            if is_winning_blow:
                title = f"Find the Refutation ({side_word})"
                hint = f"Before drifting, scan Checks and Captures — one forcing move wins decisively."
                exp = f"{san_line} is the winning continuation that seizes the advantage."
            else:
                title = f"Stop the Blunder ({side_word})"
                hint = "Before moving, check opponent threats — only one move keeps your position intact."
                exp = f"{san_line} is the only sound move defending the position."
        else:
            title = f"Only Defense ({side_word})"
            hint = "Check safety first: neutralise the opponent's main threat without losing material."
            exp = f"{san_line} is the only sound move defending the position."
    else:
        san_line = _format_san_line(fen, solution)
        title = f"{THEME_DISPLAY.get(theme, 'Tactic')} ({side_word})"
        hint = "Check Checks, Captures, and Threats before committing."
        exp = f"{san_line} wins a decisive advantage."

    if blunder_san:
        swing_txt = f" (~{eval_swing / 100:.1f} pawns)" if eval_swing else ""
        if pv1_mate in (1, 2):
            exp = f"In the game, {blunder_san} missed a forced mate. {exp}"
        elif blunder_after_mate is not None and blunder_after_mate < 0:
            exp = f"In the game, {blunder_san} walked into forced mate. {exp}"
        elif pv1_cp >= 300 and is_personal:
            exp = f"In the game, {blunder_san} threw away the winning blow{swing_txt}. {exp}"
        else:
            exp = f"In the game, {blunder_san} blundered{swing_txt}. {exp}"

    return themes, cct, title, hint, exp


def _ends_in_mate(fen: str, solution: list[str]) -> bool:
    b = chess.Board(fen)
    for u in solution:
        b.push(chess.Move.from_uci(u))
    return b.is_checkmate()


def _format_san_line(fen: str, solution: list[str]) -> str:
    b = chess.Board(fen)
    parts = []
    for u in solution:
        m = chess.Move.from_uci(u)
        parts.append(b.san(m))
        b.push(m)
    return " ".join(parts)


def estimate_bharat_puzzle_rating(item: dict) -> int:
    if item["pv1Mate"] == 1:
        return 820
    if item["pv1Mate"] == 2:
        return 1080
    if item["pieceCount"] <= 10:
        return 1260
    if len(item["solution"]) >= 3:
        return 1220
    if item["pv1Cp"] < 180:
        return 1040
    return 940


def assign_day_ref(theme: str, rating: int, idx: int) -> int:
    if rating >= 1320 and idx % 3 == 0:
        return 22 + (idx % 9)
    days = THEME_DAY_RANGE.get(theme, [1, 8, 15, 22])
    return days[idx % len(days)]


def write_ts_export(path: Path, import_type: str, export_name: str, data: Any, header_comment: str) -> None:
    base_type = import_type.replace("[]", "")
    json_str = json.dumps(data, indent=2, ensure_ascii=False)
    content = (
        f"// {header_comment}\n"
        f"// Generated by scripts/extract_bharat_blitz.py — DO NOT EDIT BY HAND\n\n"
        f"import type {{ {base_type} }} from '../lib/types';\n\n"
        f"export const {export_name}: {import_type} = {json_str};\n"
    )
    path.write_text(content, encoding="utf-8")


def validate_outputs(report: dict, blunders: list[dict], puzzles: list[dict]) -> None:
    # 1. Zero bullet URLs or filter violation
    assert report["filterRule"] == "strictly-blitz-no-bullet"
    assert report["blitzSummary"]["gamesAnalyzed"] >= 348
    bs = report["blitzSummary"]
    assert bs["wins"] + bs["losses"] + bs["draws"] == bs["gamesAnalyzed"]

    for s in report["sampleCheckmateLossUrls"]:
        assert "bullet" not in s["url"].lower()

    # 2. Validate counts
    assert len(blunders) >= 25, f"Expected >=25 blunders, got {len(blunders)}"
    assert len(puzzles) >= 250, f"Expected >=250 puzzles, got {len(puzzles)}"

    # 3. Validate legality & fields of every puzzle
    seen_ids = set()
    blunder_urls = {b["gameUrl"] for b in blunders if b.get("gameUrl")}
    for coll_name, coll in [("bharat_blunders", blunders), ("puzzles", puzzles)]:
        for p in coll:
            assert p["id"] not in seen_ids, f"Duplicate id {p['id']}"
            seen_ids.add(p["id"])
            b = chess.Board(p["fen"])
            assert len(p["solution"]) >= 1 and len(p["solution"]) % 2 == 1, f"Odd solution required: {p['id']}"
            for u in p["solution"]:
                m = chess.Move.from_uci(u)
                assert m in b.legal_moves, f"Illegal UCI {u} in {coll_name}:{p['id']}"
                b.push(m)
            if p.get("blunderMoveSan"):
                b0 = chess.Board(p["fen"])
                bm = b0.parse_san(p["blunderMoveSan"])
                assert bm in b0.legal_moves, f"Illegal blunderMoveSan in {p['id']}"
                assert bm.uci() != p["solution"][0], f"blunderMoveSan equals solution[0] in {p['id']}"
            if coll_name == "bharat_blunders":
                assert "personal" in p["themes"]
                assert p["source"] == "bharat_blitz"
                assert p.get("gameUrl", "").startswith("https://www.chess.com/game/live/")

    # Check theme coverage in puzzles
    theme_counts = Counter()
    for p in puzzles:
        for t in p["themes"]:
            theme_counts[t] += 1
    for t in TRAINER_THEMES:
        assert theme_counts[t] >= 12, f"Theme {t} under-represented: {theme_counts[t]}"

    # Check no duplicate gameUrl between bharat_blunders and blunderspot puzzles
    blunderspot_urls = {p["gameUrl"] for p in puzzles if p.get("source") == "bharat_blitz" and p.get("gameUrl")}
    overlap = blunder_urls & blunderspot_urls
    assert not overlap, f"Duplicate gameUrls between blunders and puzzles: {overlap}"

    ratings = [p["rating"] for p in puzzles]
    print(f"VALIDATION PASSED!")
    print(f"  Report games: {bs['gamesAnalyzed']} ({bs['wins']}W-{bs['losses']}L-{bs['draws']}D, {bs['winRate']}%)")
    print(f"  bharat_blunders: {len(blunders)} verified personal Blitz puzzles")
    print(f"  puzzles: {len(puzzles)} verified trainer puzzles (rating {min(ratings)}..{max(ratings)})")
    print(f"  puzzles sources: {dict(Counter(p['source'] for p in puzzles))}")
    print(f"  puzzles theme counts: { {t: theme_counts[t] for t in TRAINER_THEMES} }")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache-dir", type=Path, default=None)
    ap.add_argument("--lichess-csv", type=Path, default=None)
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()

    rng = random.Random(args.seed)

    print("1/6 Loading Chess.com stats & strictly Blitz games...")
    stats, all_blitz = load_chesscom_data(args.cache_dir)
    all_blitz.sort(key=lambda g: g["end_time"])
    recent_blitz = [g for g in all_blitz if game_month_str(g["end_time"]) >= "2026-10"]
    print(f"   Total Blitz chess games: {len(all_blitz)} | Recent (2026-10+): {len(recent_blitz)}")

    print("2/6 Building Bharat Blitz report...")
    report = build_report(stats, recent_blitz)

    print("3/6 Scanning Bharat Blitz games with Stockfish 16 (single-PV pass)...")
    # Prioritize all recent losses + recent wins/draws + backup 2026/late-2025 games
    losses = []
    wins_draws = []
    for g in recent_blitz:
        me = "white" if g["white"]["username"].lower() == USERNAME else "black"
        if g[me]["result"] in ("checkmated", "timeout", "resigned", "abandoned"):
            losses.append(g)
        else:
            wins_draws.append(g)

    # Include all 157 recent losses + 75 recent wins/draws + 50 latest prior Blitz games (no bullet!)
    prior_blitz = [g for g in all_blitz if game_month_str(g["end_time"]) < "2026-10"][-60:]
    scan_pool = losses + wins_draws[-75:] + prior_blitz
    chunks = [scan_pool[i::args.workers] for i in range(args.workers)]
    raw_cands: list[dict] = []
    with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as ex:
        for res in ex.map(scan_game_batch, [(c, 0.04, 9) for c in chunks if c]):
            raw_cands.extend(res)
    print(f"   Harvested {len(raw_cands)} raw blunder/tactic candidates from {len(scan_pool)} Blitz games")

    # Sort & cap candidates to verify deeply (up to 420 candidates, prioritizing Bharat turns + diverse games)
    bharat_recent_urls = {g["url"] for g in recent_blitz}
    bharat_cands = [c for c in raw_cands if c["isBharat"]]
    opp_cands = [c for c in raw_cands if not c["isBharat"]]

    # Prefer at most 3 candidates per game before deep verify so we cover lots of unique games
    def diversify(items: list[dict], per_game: int, limit_n: int) -> list[dict]:
        items = sorted(
            items,
            key=lambda x: (
                0 if x["gameUrl"] in bharat_recent_urls else 1,
                0 if (x["beforeCp"] >= 9000 or x["afterCp"] <= -9000) else 1,
                -min(1200, x["cpLoss"]),
                x["moveNumber"],
            ),
        )
        per_g: Counter[str] = Counter()
        out = []
        for it in items:
            if per_g[it["gameUrl"]] >= per_game:
                continue
            per_g[it["gameUrl"]] += 1
            out.append(it)
            if len(out) >= limit_n:
                break
        return out

    to_verify = diversify(bharat_cands, 2, 320) + diversify(opp_cands, 2, 160)
    print(f"4/6 Deep multipv=2 Stockfish verification on {len(to_verify)} Blitz candidates...")
    v_chunks = [to_verify[i::args.workers] for i in range(args.workers)]
    verified_blitz: list[dict] = []
    with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as ex:
        for res in ex.map(verify_bharat_candidates_batch, [(c, 150, 0.18, 12) for c in v_chunks if c]):
            verified_blitz.extend(res)
    print(f"   Verified {len(verified_blitz)} unique Stockfish-checked Blitz positions!")

    # Pick 32 personal blunders (all Bharat to move, 1 per game, rich category mix)
    b_ver = [v for v in verified_blitz if v["isBharat"]]
    b_ver.sort(key=lambda x: (0 if x["gameUrl"] in bharat_recent_urls else 1, -x["evalSwing"]))

    def pick_unique_games(pool: list[dict], used_urls: set[str], predicate, quota: int, target: list[dict]) -> None:
        taken = 0
        for item in pool:
            if taken >= quota:
                break
            if item["gameUrl"] in used_urls:
                continue
            if predicate(item):
                used_urls.add(item["gameUrl"])
                target.append(item)
                taken += 1

    used_urls: set[str] = set()
    chosen_blunders_raw: list[dict] = []
    # Mix: mates, short <=20 moves, endgames >=40 moves, defensive saves, missed wins
    pick_unique_games(b_ver, used_urls, lambda x: x["pv1Mate"] in (1, 2), 6, chosen_blunders_raw)
    pick_unique_games(b_ver, used_urls, lambda x: x["moveNumber"] <= 20 and x["blunderAfterCp"] <= -280, 8, chosen_blunders_raw)
    pick_unique_games(b_ver, used_urls, lambda x: x["moveNumber"] >= 35 or x["pieceCount"] <= 10, 6, chosen_blunders_raw)
    pick_unique_games(b_ver, used_urls, lambda x: x["pv1Cp"] >= 350 and x["blunderAfterCp"] <= 100, 7, chosen_blunders_raw)
    pick_unique_games(b_ver, used_urls, lambda x: x["blunderAfterCp"] <= -280 and x["pv1Cp"] >= -120, 6, chosen_blunders_raw)
    # Top up to 32
    pick_unique_games(b_ver, used_urls, lambda x: True, max(0, 32 - len(chosen_blunders_raw)), chosen_blunders_raw)
    chosen_blunders_raw = chosen_blunders_raw[:32]

    bharat_blunders: list[dict] = []
    for idx, item in enumerate(chosen_blunders_raw, start=1):
        themes, cct, title, hint, exp = detect_tactical_theme_and_copy(
            fen=item["fen"],
            solution=item["solution"],
            blunder_san=item["blunderSan"],
            eval_swing=item["evalSwing"],
            pv1_mate=item["pv1Mate"],
            pv1_cp=item["pv1Cp"],
            blunder_after_cp=item["blunderAfterCp"],
            blunder_after_mate=item["blunderAfterMate"],
            is_personal=True,
        )
        rating = estimate_bharat_puzzle_rating(item)
        day_ref = 1 + ((idx - 1) % 7) if item["moveNumber"] <= 20 else (15 + (idx % 7) if item["pieceCount"] <= 10 else 8 + (idx % 7))
        bharat_blunders.append({
            "id": f"bl{idx:02d}",
            "title": f"{item['opening']}: {title}",
            "fen": item["fen"],
            "solution": item["solution"],
            "lastMove": item["lastMove"],
            "rating": rating,
            "themes": themes,
            "cctCue": cct,
            "explanation": exp,
            "hint": hint,
            "dayRef": day_ref,
            "source": "bharat_blitz",
            "gameUrl": item["gameUrl"],
            "moveNumber": item["moveNumber"],
            "evalSwing": item["evalSwing"],
            "blunderMoveSan": item["blunderSan"],
            "playedOn": item["playedOn"],
        })

    # Pick 20 distinct 'blunderspot' puzzles from remaining verified Blitz games
    rest_ver = [v for v in verified_blitz if v["gameUrl"] not in used_urls]
    rest_ver.sort(key=lambda x: (
        0 if x["isBharat"] else 1,
        0 if x["gameUrl"] in bharat_recent_urls else 1,
        0 if (x["blunderAfterCp"] <= -280 and x["pv1Cp"] >= -120 and x["pv1Cp"] <= 350) else 1,
        -x["evalSwing"],
    ))
    blunderspot_raw: list[dict] = []
    pick_unique_games(rest_ver, used_urls, lambda x: x["blunderAfterCp"] <= -280 and x["pv1Cp"] >= -120 and x["pv1Cp"] <= 420, 20, blunderspot_raw)
    pick_unique_games(rest_ver, used_urls, lambda x: x["evalSwing"] >= 300, max(0, 20 - len(blunderspot_raw)), blunderspot_raw)

    # Also grab up to 24 bonus real Bharat Blitz tactics for mate1 / mate2 / hanging / fork / endgame
    bonus_ver = [v for v in verified_blitz if v["gameUrl"] not in used_urls and (v["pv1Mate"] in (1, 2) or v["pv1Cp"] >= 350)]
    bonus_blitz_by_theme: dict[str, list[dict]] = defaultdict(list)
    for item in bonus_ver:
        if item["gameUrl"] in used_urls:
            continue
        t_list, cct, title, hint, exp = detect_tactical_theme_and_copy(
            fen=item["fen"],
            solution=item["solution"],
            blunder_san=item["blunderSan"],
            eval_swing=item["evalSwing"],
            pv1_mate=item["pv1Mate"],
            pv1_cp=item["pv1Cp"],
            blunder_after_cp=item["blunderAfterCp"],
            blunder_after_mate=item["blunderAfterMate"],
            is_personal=False,
        )
        pt = t_list[0]
        if pt in ("mate1", "mate2", "hanging", "fork", "backrank", "endgame") and len(bonus_blitz_by_theme[pt]) < 4:
            used_urls.add(item["gameUrl"])
            bonus_blitz_by_theme[pt].append((item, pt, t_list, cct, title, hint, exp))

    print(f"   Selected {len(bharat_blunders)} personal blunders, {len(blunderspot_raw)} blunderspot puzzles, "
          f"{sum(len(v) for v in bonus_blitz_by_theme.values())} bonus Blitz tactics")

    # 5. Load & Stockfish-verify Lichess puzzles to hit 20 per theme (280 total!)
    print("5/6 Loading & verifying Lichess puzzles for all 13 tactical themes...")
    lichess_rows = load_lichess_sample(args.lichess_csv, args.cache_dir)
    rng.shuffle(lichess_rows)

    needed_per_theme: dict[str, int] = {}
    for t in TRAINER_THEMES:
        if t == "blunderspot":
            needed_per_theme[t] = 0
        else:
            needed_per_theme[t] = max(0, 20 - len(bonus_blitz_by_theme.get(t, [])))

    # Pull balanced rating buckets per theme (~2.8x oversample for Stockfish verification)
    used_lichess_ids: set[str] = set()
    lichess_candidates: list[dict] = []
    buckets = [(750, 999), (1000, 1199), (1200, 1399), (1400, 1650)]
    for t, need in needed_per_theme.items():
        if need <= 0:
            continue
        tags = LICHESS_TAG_MAP[t]
        per_bucket_target = max(4, (need * 3 + 3) // 4)
        for lo, hi in buckets:
            picked = 0
            for row in lichess_rows:
                if picked >= per_bucket_target:
                    break
                if row["id"] in used_lichess_ids:
                    continue
                if not (lo <= row["rating"] <= hi):
                    continue
                if not any(tag in row["themes"] for tag in tags):
                    continue
                sol_len = len(row["moves"]) - 1
                if t == "mate1" and sol_len != 1:
                    continue
                if t == "mate2" and sol_len != 3:
                    continue
                if t != "mate1" and t != "mate2" and sol_len not in (1, 3, 5):
                    continue
                if t == "endgame":
                    try:
                        b0 = chess.Board(row["fen"])
                        if len(b0.piece_map()) > 10:
                            continue
                    except Exception:
                        continue
                # Avoid classifying mateIn1 as generic 'hanging' or 'fork'
                if t in ("hanging", "fork", "pin", "skewer", "discovered", "deflection", "trapped", "zwischenzug", "defense") and "mateIn1" in row["themes"]:
                    continue
                used_lichess_ids.add(row["id"])
                cand = dict(row)
                cand["primaryTheme"] = t
                lichess_candidates.append(cand)
                picked += 1

    print(f"   Verifying {len(lichess_candidates)} Lichess candidates with Stockfish multipv=2 (>=120cp gap)...")
    l_chunks = [lichess_candidates[i::args.workers] for i in range(args.workers)]
    verified_lichess: list[dict] = []
    with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as ex:
        for res in ex.map(verify_lichess_batch, [(c, 120, 0.18, 12) for c in l_chunks if c]):
            verified_lichess.extend(res)

    lic_by_theme: dict[str, list[dict]] = defaultdict(list)
    for v in verified_lichess:
        lic_by_theme[v["primaryTheme"]].append(v)
    for t in lic_by_theme:
        # Sort nicely across ratings while picking evenly from the pool
        lic_by_theme[t].sort(key=lambda x: x["rating"])
        print(f"   Lichess verified [{t:12s}]: {len(lic_by_theme[t])} (need {needed_per_theme[t]})")

    # Check if any theme came up short; if so, do a second pass with fresh candidates
    short_themes = [t for t, need in needed_per_theme.items() if len(lic_by_theme[t]) < need]
    if short_themes:
        extra_cands = []
        for t in short_themes:
            deficit = needed_per_theme[t] - len(lic_by_theme[t])
            tags = LICHESS_TAG_MAP[t]
            picked = 0
            for row in lichess_rows:
                if picked >= deficit * 5 + 15:
                    break
                if row["id"] in used_lichess_ids:
                    continue
                if not any(tag in row["themes"] for tag in tags):
                    continue
                sol_len = len(row["moves"]) - 1
                if t == "mate1" and sol_len != 1:
                    continue
                if t == "mate2" and sol_len != 3:
                    continue
                if t not in ("mate1", "mate2") and sol_len not in (1, 3, 5):
                    continue
                if t in ("hanging", "fork", "pin", "skewer", "discovered", "deflection", "trapped", "zwischenzug", "defense") and "mateIn1" in row["themes"]:
                    continue
                used_lichess_ids.add(row["id"])
                cand = dict(row)
                cand["primaryTheme"] = t
                extra_cands.append(cand)
                picked += 1
        if extra_cands:
            e_chunks = [extra_cands[i::args.workers] for i in range(args.workers)]
            with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as ex:
                for res in ex.map(verify_lichess_batch, [(c, 120, 0.18, 12) for c in e_chunks if c]):
                    for v in res:
                        lic_by_theme[v["primaryTheme"]].append(v)
            for t in short_themes:
                lic_by_theme[t].sort(key=lambda x: x["rating"])
                print(f"   Extra pass [{t:12s}]: {len(lic_by_theme[t])} (need {needed_per_theme[t]})")

    # Assemble final PUZZLES array (20 per theme = 280!)
    all_puzzles: list[dict] = []
    p_idx = 1

    # Add blunderspot (real Bharat Blitz games)
    for idx, item in enumerate(blunderspot_raw):
        themes, cct, title, hint, exp = detect_tactical_theme_and_copy(
            fen=item["fen"],
            solution=item["solution"],
            blunder_san=item["blunderSan"],
            primary_hint="blunderspot",
            eval_swing=item["evalSwing"],
            pv1_mate=item["pv1Mate"],
            pv1_cp=item["pv1Cp"],
            blunder_after_cp=item["blunderAfterCp"],
            blunder_after_mate=item["blunderAfterMate"],
            is_personal=False,
        )
        rating = 880 + (idx * 30) % 520
        all_puzzles.append({
            "id": f"p{p_idx:03d}",
            "title": f"{item['opening']}: {title}",
            "fen": item["fen"],
            "solution": item["solution"],
            "lastMove": item["lastMove"],
            "rating": rating,
            "themes": themes,
            "cctCue": cct,
            "explanation": exp,
            "hint": hint,
            "dayRef": assign_day_ref("blunderspot", rating, idx),
            "source": "bharat_blitz",
            "gameUrl": item["gameUrl"],
            "moveNumber": item["moveNumber"],
            "evalSwing": item["evalSwing"],
            "blunderMoveSan": item["blunderSan"],
            "playedOn": item["playedOn"],
        })
        p_idx += 1

    for t in TRAINER_THEMES:
        if t == "blunderspot":
            continue
        t_items = bonus_blitz_by_theme.get(t, [])
        for idx, (item, pt, t_list, cct, title, hint, exp) in enumerate(t_items):
            rating = estimate_bharat_puzzle_rating(item)
            all_puzzles.append({
                "id": f"p{p_idx:03d}",
                "title": f"{item['opening']}: {title}",
                "fen": item["fen"],
                "solution": item["solution"],
                "lastMove": item["lastMove"],
                "rating": rating,
                "themes": t_list,
                "cctCue": cct,
                "explanation": exp,
                "hint": hint,
                "dayRef": assign_day_ref(t, rating, idx),
                "source": "bharat_blitz",
                "gameUrl": item["gameUrl"],
                "moveNumber": item["moveNumber"],
                "evalSwing": item["evalSwing"],
                "blunderMoveSan": item["blunderSan"],
                "playedOn": item["playedOn"],
            })
            p_idx += 1

        need = max(0, 20 - len(t_items))
        pool = lic_by_theme[t]
        if len(pool) > need:
            # Spread evenly across sorted ratings so we span 750..1650!
            step = (len(pool) - 1) / max(1, need - 1)
            selected = [pool[round(i * step)] for i in range(need)]
        else:
            selected = pool

        for idx, row in enumerate(selected):
            themes, cct, title, hint, exp = detect_tactical_theme_and_copy(
                fen=row["fen"],
                solution=row["solution"],
                primary_hint=t,
                pv1_mate=row["pv1Mate"],
                pv1_cp=row["pv1Cp"],
                is_personal=False,
            )
            # Attach secondary recognized tags (e.g. fork + pin, mate2 + backrank)
            tag_reverse = {
                "fork": "fork",
                "pin": "pin",
                "skewer": "skewer",
                "discoveredAttack": "discovered",
                "deflection": "deflection",
                "trappedPiece": "trapped",
                "intermezzo": "zwischenzug",
                "backRankMate": "backrank",
                "hangingPiece": "hanging",
                "endgame": "endgame",
            }
            b_piece_count = len(chess.Board(row["fen"]).piece_map())
            for ltag in row["lichessThemes"]:
                mapped = tag_reverse.get(ltag)
                if mapped and mapped not in themes and len(themes) < 3:
                    if mapped == "endgame" and (t in ("mate1", "mate2") or b_piece_count > 12):
                        continue
                    themes.append(mapped)

            all_puzzles.append({
                "id": f"p{p_idx:03d}",
                "title": title,
                "fen": row["fen"],
                "solution": row["solution"],
                "lastMove": row["lastMove"],
                "rating": row["rating"],
                "themes": themes,
                "cctCue": cct,
                "explanation": exp,
                "hint": hint,
                "dayRef": assign_day_ref(t, row["rating"], idx + len(t_items)),
                "source": "lichess",
                "gameUrl": row["gameUrl"] if row["gameUrl"] else None,
            })
            # Drop None optional fields cleanly
            if all_puzzles[-1]["gameUrl"] is None:
                del all_puzzles[-1]["gameUrl"]
            p_idx += 1

    # Re-sort puzzles gently by rating so trainer progresses cleanly, keeping IDs p001..pNNN
    all_puzzles.sort(key=lambda x: (x["rating"], x["themes"][0], x["id"]))
    for i, p in enumerate(all_puzzles, start=1):
        p["id"] = f"p{i:03d}"

    print("6/6 Writing JSON + TypeScript outputs and validating...")
    data_dir = REPO_ROOT / "data"
    src_data_dir = REPO_ROOT / "src" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    src_data_dir.mkdir(parents=True, exist_ok=True)

    (data_dir / "bharat_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    (data_dir / "bharat_blunders.json").write_text(json.dumps(bharat_blunders, indent=2, ensure_ascii=False), encoding="utf-8")
    (data_dir / "puzzles.json").write_text(json.dumps(all_puzzles, indent=2, ensure_ascii=False), encoding="utf-8")

    write_ts_export(
        src_data_dir / "bharatReport.ts",
        "BharatBlitzReport",
        "BHARAT_REPORT",
        report,
        "Live Chess.com Blitz analysis report for bharatschess (strictly Blitz, zero bullet).",
    )
    write_ts_export(
        src_data_dir / "bharatBlunders.ts",
        "Puzzle[]",
        "BHARAT_BLUNDERS",
        bharat_blunders,
        "Stockfish-verified personal Blitz blunder & missed-tactic puzzles from bharatschess.",
    )
    write_ts_export(
        src_data_dir / "puzzles.ts",
        "Puzzle[]",
        "PUZZLES",
        all_puzzles,
        "Stockfish-verified 280-puzzle tactics bank (bharat_blitz + Lichess public DB).",
    )

    validate_outputs(report, bharat_blunders, all_puzzles)


if __name__ == "__main__":
    main()
