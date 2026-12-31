import { Chess } from 'chess.js';
import { OPENINGS } from '../data/openings';

interface BookEntry {
  uci: string;
  san: string;
  weight: number;
  name: string;
}

let cachedBook: Map<string, BookEntry[]> | null = null;

function fenKey(fen: string): string {
  // Position + turn + castling + ep (ignore move counters for transposition matches!)
  return fen.split(' ').slice(0, 4).join(' ');
}

function addMove(map: Map<string, BookEntry[]>, fen: string, san: string, weight: number, name: string) {
  const key = fenKey(fen);
  let uci = '';
  try {
    const chess = new Chess(fen);
    const m = chess.move(san);
    if (!m) return;
    uci = `${m.from}${m.to}${m.promotion || ''}`;
  } catch {
    return;
  }
  const list = map.get(key) || [];
  const existing = list.find((e) => e.uci === uci);
  if (existing) {
    existing.weight += weight;
  } else {
    list.push({ uci, san, weight, name });
    map.set(key, list);
  }
}

function buildBook(): Map<string, BookEntry[]> {
  const map = new Map<string, BookEntry[]>();

  // 1. Seed popular human Chess.com Rapid opening choices at root & early replies
  const seedLines: Array<{ moves: string[]; weight: number; name: string }> = [
    { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6'], weight: 8, name: 'Italian Game' },
    { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'], weight: 6, name: 'Ruy Lopez' },
    { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Bc5'], weight: 5, name: 'Scotch Game' },
    { moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'], weight: 9, name: 'Caro-Kann Classical' },
    { moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6'], weight: 9, name: 'Caro-Kann Advance' },
    { moves: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5', 'Bd3', 'Nc6'], weight: 7, name: 'Caro-Kann Exchange' },
    { moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6'], weight: 6, name: 'Sicilian Open' },
    { moves: ['e4', 'c5', 'c3', 'd5', 'exd5', 'Qxd5', 'd4', 'Nf6'], weight: 7, name: 'Sicilian Alapin' },
    { moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7'], weight: 6, name: 'French Defense' },
    { moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6'], weight: 5, name: 'Scandinavian' },
    { moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7'], weight: 9, name: "Queen's Gambit Declined" },
    { moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'e6'], weight: 8, name: 'Slav Defense' },
    { moves: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'e6'], weight: 6, name: "Queen's Gambit Accepted" },
    { moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'c5', 'c3', 'Nc6'], weight: 8, name: 'London System' },
    { moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'], weight: 5, name: "King's Indian Defense" },
    { moves: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5', 'cxd5', 'Nxd5'], weight: 5, name: 'English Opening' },
    { moves: ['Nf3', 'd5', 'd4', 'Nf6', 'c4', 'e6', 'Nc3', 'Be7'], weight: 5, name: 'Reti / QGD' },
    { moves: ['e4', 'e5', 'Nc3', 'Nf6', 'Bc4', 'Nxe4', 'Qh5', 'Nd6'], weight: 4, name: 'Vienna Game' },
  ];

  for (const line of seedLines) {
    const chess = new Chess();
    for (const san of line.moves) {
      addMove(map, chess.fen(), san, line.weight, line.name);
      try {
        chess.move(san);
      } catch {
        break;
      }
    }
  }

  // 2. Also fold in every non-trap line from our verified 6W + 6B repertoire
  for (const mod of OPENINGS) {
    for (const line of mod.lines) {
      if (line.isTrap) continue;
      const chess = new Chess();
      for (let i = 0; i < Math.min(line.moves.length, 10); i++) {
        const san = line.moves[i];
        addMove(map, chess.fen(), san, 3, mod.shortName);
        try {
          chess.move(san);
        } catch {
          break;
        }
      }
    }
  }

  return map;
}

export function pickBookMove(fen: string, plyCount: number): { uci: string; san: string; name: string } | null {
  if (plyCount >= 10) return null;
  if (!cachedBook) cachedBook = buildBook();
  const entries = cachedBook.get(fenKey(fen));
  if (!entries || entries.length === 0) return null;
  const total = entries.reduce((acc, e) => acc + e.weight, 0);
  let r = Math.random() * total;
  for (const e of entries) {
    r -= e.weight;
    if (r <= 0) return { uci: e.uci, san: e.san, name: e.name };
  }
  const first = entries[0];
  return { uci: first.uci, san: first.san, name: first.name };
}
