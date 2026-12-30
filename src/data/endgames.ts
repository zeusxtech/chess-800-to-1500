import type { EndgameDrill } from '../lib/types';

// Auto-generated & verified via python-chess + Stockfish — do not hand-edit moves.
export const ENDGAMES: EndgameDrill[] = [
  {
    "id": "e01",
    "title": "K+Q vs K: Shrink the Box",
    "category": "mate",
    "difficulty": 1,
    "fen": "8/8/8/3k4/8/2K5/8/Q7 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Cut the Black king off cleanly with the Queen (shrinking its box) instead of giving careless checks.",
    "keyRule": "Box Method: use your Queen to slice off ranks and files systematically toward the edge, then march your King in to mate!",
    "firstBestUci": "a1e1",
    "hints": [
      "Avoid random checks that push the king back toward open space.",
      "Slice off the e-file right beside Black's king with Qe1!"
    ],
    "arrows": [
      {
        "from": "a1",
        "to": "e1",
        "color": "gold"
      }
    ],
    "dayRef": 6,
    "maxMoves": 14
  },
  {
    "id": "e02",
    "title": "K+Q vs K: Don't Stalemate!",
    "category": "mate",
    "difficulty": 1,
    "fen": "k7/8/1Q6/8/8/2K5/8/8 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Black's king is pinned to the corner! Keep at least two legal edge squares open while bringing your King closer.",
    "keyRule": "Before playing ANY move near a trapped king, verify it still has at least one legal square—never throw away a win to stalemate!",
    "firstBestUci": "b6b3",
    "hints": [
      "Wait—check Qc7?? or Kc6?? carefully so you don't cut off every escape square.",
      "Pull the Queen smoothly back down the b-file (Qb3) to hold the fence without stalemating!"
    ],
    "arrows": [
      {
        "from": "b6",
        "to": "b3",
        "color": "gold"
      }
    ],
    "dayRef": 6,
    "maxMoves": 10
  },
  {
    "id": "e03",
    "title": "K+R vs K: Bring the King Up",
    "category": "mate",
    "difficulty": 1,
    "fen": "8/8/8/4k3/8/8/4K3/R7 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "In K+R vs K, your King is half the checkmate! Advance your King to contest the center cleanly.",
    "keyRule": "Box Method for K+R: wait until kings face each other in opposition, then deliver a Rook check to force the enemy king back one rank!",
    "firstBestUci": "e2e3",
    "hints": [
      "Pointless checks let Black's king dance back to the center.",
      "Step straight up to e3 confronting Black's king!"
    ],
    "arrows": [
      {
        "from": "e2",
        "to": "e3",
        "color": "gold"
      }
    ],
    "dayRef": 6,
    "maxMoves": 18
  },
  {
    "id": "e04",
    "title": "Two Rooks: Ladder Mate Finish",
    "category": "mate",
    "difficulty": 1,
    "fen": "6k1/R7/1R6/8/8/8/8/6K1 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Deliver immediate ladder checkmate in 1 move!",
    "keyRule": "Ladder Mate: one rook seals off the 7th rank escape lane while the second rook slides past it to mate on the 8th rank!",
    "firstBestUci": "b6b8",
    "hints": [
      "Your rook on a7 already controls the entire 7th rank.",
      "Slide the b6-rook straight up to b8#!"
    ],
    "arrows": [
      {
        "from": "b6",
        "to": "b8",
        "color": "gold"
      }
    ],
    "dayRef": 5,
    "maxMoves": 3
  },
  {
    "id": "e05",
    "title": "Two Bishops Mate: Squeeze to h8",
    "category": "mate",
    "difficulty": 3,
    "fen": "6k1/8/6K1/8/8/8/3BB3/8 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Find the clinical two-bishop forcing move that seals mate in 3!",
    "keyRule": "Adjacent bishops slice parallel diagonals like scissors—drive the enemy king to the corner, then drop the mating net!",
    "firstBestUci": "d2h6",
    "hints": [
      "Cutting off f8 traps Black on g8 and h8 forever.",
      "Swing the dark-squared bishop to h6! (Threat: Be6+ and Bg7#/Bf7#.)"
    ],
    "arrows": [
      {
        "from": "d2",
        "to": "h6",
        "color": "gold"
      }
    ],
    "dayRef": 21,
    "maxMoves": 6
  },
  {
    "id": "e06",
    "title": "Direct Opposition: Seize the 6th Rank",
    "category": "pawn",
    "difficulty": 1,
    "fen": "4k3/8/8/4K3/4P3/8/8/8 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "NEVER push e5 right away! Step your King straight onto the winning 6th-rank key square!",
    "keyRule": "King IN FRONT of the pawn! Reach the 6th rank (e6/f6/d6) ahead of your pawn and the win is forced regardless of whose turn it is.",
    "firstBestUci": "e5e6",
    "hints": [
      "If you rush e4-e5 first, Black steps in front and fights for a draw.",
      "March directly to e6 keeping your King ahead of the pawn!"
    ],
    "arrows": [
      {
        "from": "e5",
        "to": "e6",
        "color": "gold"
      }
    ],
    "dayRef": 17,
    "maxMoves": 14
  },
  {
    "id": "e07",
    "title": "Direct Opposition: Hold the Draw!",
    "category": "defense",
    "difficulty": 1,
    "fen": "4k3/8/8/4K3/4P3/8/8/8 b - - 0 1",
    "playerColor": "b",
    "goal": "draw",
    "goalText": "White threatens Ke6/Kf6! Take direct opposition RIGHT NOW to guarantee a rock-solid draw.",
    "keyRule": "Defending K+P vs K: mirror the attacking king straight onto the pawn's file with one empty square between kings—blocking entry to the 6th rank!",
    "firstBestUci": "e8e7",
    "hints": [
      "Stepping off to d8 or f8 lets White invade on d6 or f6!",
      "Take direct opposition straight on e7!"
    ],
    "arrows": [
      {
        "from": "e8",
        "to": "e7",
        "color": "blue"
      }
    ],
    "dayRef": 17,
    "maxMoves": 14
  },
  {
    "id": "e08",
    "title": "Distant Opposition: Outflank to Win",
    "category": "pawn",
    "difficulty": 2,
    "fen": "4k3/8/8/8/4K3/4P3/8/8 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Kings are 3 squares apart on the e-file! Step forward decisively to take the opposition and key squares!",
    "keyRule": "When kings face each other separated by an odd number of squares (1, 3, 5), the side that JUST moved into opposition holds the advantage.",
    "firstBestUci": "e4e5",
    "hints": [
      "Never waste tempi pushing the pawn while your king can advance!",
      "Step straight up to e5 claiming the 5th rank key-square zone!"
    ],
    "arrows": [
      {
        "from": "e4",
        "to": "e5",
        "color": "gold"
      }
    ],
    "dayRef": 17,
    "maxMoves": 16
  },
  {
    "id": "e09",
    "title": "Key Squares: The 6th-Rank Rule",
    "category": "pawn",
    "difficulty": 1,
    "fen": "3k4/8/3K4/8/4P3/8/8/8 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Your King ALREADY owns the 6th rank in front of the pawn—seize direct opposition on e6 and promote!",
    "keyRule": "6th-Rank Rule: when your King stands on the 6th rank in front of a non-rook pawn, the win is automatic no matter who moves next!",
    "firstBestUci": "d6e6",
    "hints": [
      "Step right in front of your e-pawn on e6 keeping maximum control of e7/d7/f7.",
      "Remember: pushing e5 also wins, and Ke6 is the cleanest textbook finish!"
    ],
    "arrows": [
      {
        "from": "d6",
        "to": "e6",
        "color": "gold"
      }
    ],
    "dayRef": 18,
    "maxMoves": 12
  },
  {
    "id": "e10",
    "title": "Rule of the Square: Catch or Queen?",
    "category": "pawn",
    "difficulty": 1,
    "fen": "8/8/8/P7/4k3/8/8/7K w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Black's king on e4 is ONE step from stepping inside the square! Find the ONLY winning move!",
    "keyRule": "Rule of the Square: draw a square from the pawn to its promotion square. If the enemy king CANNOT enter the square after your push, run straight to queen!",
    "firstBestUci": "a5a6",
    "hints": [
      "Any slow King move lets 1...Kd5 enter the a5-d5-d8-a8 square and draw!",
      "Push 1.a6! — shrinking the square to a6-c6-c8-a8 so Black's king can never catch it!"
    ],
    "arrows": [
      {
        "from": "a5",
        "to": "a6",
        "color": "gold"
      }
    ],
    "dayRef": 18,
    "maxMoves": 8
  },
  {
    "id": "e11",
    "title": "Classic 3 vs 3 Pawn Breakthrough",
    "category": "pawn",
    "difficulty": 2,
    "fen": "8/5ppp/8/5PPP/8/2k5/8/K7 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Black's king is miles closer to the battle, yet White wins immediately with a textbook 3-vs-3 sacrifice!",
    "keyRule": "3-vs-3 Breakthrough: push the MIDDLE pawn (g6!) first. After ...fxg6 push h6!; after ...hxg6 push f6! — deflecting Black's defenders so one pawn queens!",
    "firstBestUci": "g5g6",
    "hints": [
      "Passive King moves lose straight to Black's centralized king.",
      "Sacrifice the center pawn immediately with g5-g6!"
    ],
    "arrows": [
      {
        "from": "g5",
        "to": "g6",
        "color": "gold"
      }
    ],
    "dayRef": 18,
    "maxMoves": 10
  },
  {
    "id": "e12",
    "title": "Outside Passed Pawn Decoy",
    "category": "pawn",
    "difficulty": 2,
    "fen": "8/5ppp/8/P3k3/8/8/5PPP/5K2 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Drive your distant a-pawn forward to pull Black's king off the kingside!",
    "keyRule": "An outside passed pawn acts as a magnet: force the enemy king far across the board to stop it while your king devours the opposite wing!",
    "firstBestUci": "a5a6",
    "hints": [
      "Even if Black chases down the a-pawn, pushing a6 drags Black's king hopelessly wide.",
      "Push a5-a6! forcing immediate panic toward the a-file!"
    ],
    "arrows": [
      {
        "from": "a5",
        "to": "a6",
        "color": "gold"
      }
    ],
    "dayRef": 18,
    "maxMoves": 16
  },
  {
    "id": "e13",
    "title": "Wrong-Colored Rook Pawn Fortress",
    "category": "defense",
    "difficulty": 2,
    "fen": "7k/8/8/6K1/4B3/7P/8/8 b - - 0 1",
    "playerColor": "b",
    "goal": "draw",
    "goalText": "White has a Bishop and pawn up—hold the 100% unbreakable corner fortress draw!",
    "keyRule": "Wrong-Colored Bishop + Rook Pawn: h8 is a DARK square, and White's e4-bishop is LIGHT-squared! It can NEVER kick your king off h8/g7—instant draw!",
    "firstBestUci": "h8g7",
    "hints": [
      "Stay glued to the corner defense squares (g7/h8/g8).",
      "Step to g7 (blocking h-pawn progress) or bounce peacefully inside the dark-square h8 corner!"
    ],
    "arrows": [
      {
        "from": "h8",
        "to": "g7",
        "color": "blue"
      }
    ],
    "dayRef": 20,
    "maxMoves": 10
  },
  {
    "id": "e14",
    "title": "Philidor Defense: 3rd-Rank Fortress",
    "category": "defense",
    "difficulty": 2,
    "fen": "4k3/8/8/4PK2/8/8/r7/7R b - - 0 1",
    "playerColor": "b",
    "goal": "draw",
    "goalText": "Build the famous Philidor fortress denying White's king the 6th rank—guaranteed draw!",
    "keyRule": "Philidor Defense: keep your King directly in front of the pawn (e8/e7) and park your Rook on your 3rd rank (6th rank for White). When White pushes e6, drop behind and check forever!",
    "firstBestUci": "a2a6",
    "hints": [
      "Never allow White's king onto e6/f6 while the pawn sits on e5!",
      "Lift the rook straight to the 6th rank (Ra6) OR step to f7—both hold 0.00 cleanly!"
    ],
    "arrows": [
      {
        "from": "a2",
        "to": "a6",
        "color": "blue"
      }
    ],
    "dayRef": 19,
    "maxMoves": 14
  },
  {
    "id": "e15",
    "title": "Lucena Position: Force Out & Build Bridge",
    "category": "rook",
    "difficulty": 3,
    "fen": "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Drive Black's king away from the promotion square with a sharp rook check—setting up the classic Lucena win!",
    "keyRule": "Lucena Technique: push the enemy king back from the pawn first (Rd1+!), then step your king out and build the 4th-rank Rook Bridge to shield vertical checks!",
    "firstBestUci": "c1d1",
    "hints": [
      "If you leave Black's king hugging d8, your own king stays trapped on b8.",
      "Force Black's king away with Rd1+ immediately!"
    ],
    "arrows": [
      {
        "from": "c1",
        "to": "d1",
        "color": "gold"
      }
    ],
    "dayRef": 19,
    "maxMoves": 14
  },
  {
    "id": "e16",
    "title": "Cut Off the Enemy King!",
    "category": "rook",
    "difficulty": 2,
    "fen": "8/8/8/4k3/4P3/8/3K4/2R5 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Protect your passed e4-pawn and keep Black's king completely boxed out!",
    "keyRule": "In rook-and-pawn endings, bring your King up alongside the pawn while your Rook slices off the opponent's king.",
    "firstBestUci": "d2e3",
    "hints": [
      "Black threatens ...Kxe4 next move!",
      "Centralize your King onto e3 defending e4 and dominating the center!"
    ],
    "arrows": [
      {
        "from": "d2",
        "to": "e3",
        "color": "gold"
      }
    ],
    "dayRef": 19,
    "maxMoves": 14
  },
  {
    "id": "e17",
    "title": "Rook Endgame: Stop the Back-Rank Threat!",
    "category": "defense",
    "difficulty": 2,
    "fen": "r7/5ppp/5k2/8/8/4R3/5PPP/6K1 w - - 0 1",
    "playerColor": "w",
    "goal": "draw",
    "goalText": "Black threatens ...Ra1+ BACK-RANK CHECKMATE!! Make safe luft immediately!",
    "keyRule": "ALWAYS create king luft (h3/g3) in rook endgames before letting your rook wander off the 1st rank—kills move-40+ back-rank blunders cold!",
    "firstBestUci": "h2h3",
    "hints": [
      "Any careless rook move allows ...Ra1+ Re1 Rxe1#!",
      "Give your king a clean escape hatch with h3 (or f3/Kf1)!"
    ],
    "arrows": [
      {
        "from": "h2",
        "to": "h3",
        "color": "blue"
      }
    ],
    "dayRef": 20,
    "maxMoves": 10
  },
  {
    "id": "e18",
    "title": "Tarrasch Rule: Seal Off the King!",
    "category": "rook",
    "difficulty": 2,
    "fen": "8/P7/6k1/8/8/1K6/8/2R5 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Convert your 7th-rank passed a-pawn cleanly in 4 moves by cutting off Black's king!",
    "keyRule": "Use your Rook to freeze the enemy king on the edge of the board while your passed pawn races straight to promotion.",
    "firstBestUci": "c1f1",
    "hints": [
      "Black hopes to run toward the a8 square.",
      "Seal the f-file immediately with Rf1—then simply queen the pawn!"
    ],
    "arrows": [
      {
        "from": "c1",
        "to": "f1",
        "color": "gold"
      }
    ],
    "dayRef": 20,
    "maxMoves": 8
  },
  {
    "id": "e19",
    "title": "Opposite-Colored Bishop Fortress",
    "category": "defense",
    "difficulty": 2,
    "fen": "8/8/3kb3/3p4/3Pp3/4K3/5B2/8 w - - 0 1",
    "playerColor": "w",
    "goal": "draw",
    "goalText": "You're down a clean pawn—build an unbreakable opposite-colored bishop blockade on the dark squares!",
    "keyRule": "Opposite-colored bishop endgames are the draw kings of chess: park your king and bishop on one color complex and Black can never break through!",
    "firstBestUci": "e3d2",
    "hints": [
      "Don't allow Black's king to infiltrate uncontested.",
      "Keep your king flexible on d2/e3 while guarding the dark-square blockade!"
    ],
    "arrows": [
      {
        "from": "e3",
        "to": "d2",
        "color": "blue"
      }
    ],
    "dayRef": 21,
    "maxMoves": 10
  },
  {
    "id": "e20",
    "title": "Bishop Traps the Rim Knight!",
    "category": "minor",
    "difficulty": 2,
    "fen": "8/8/8/5k2/8/4K3/4B1P1/7n w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Push Black's king back with check while your Bishop and pawn seal off the trapped knight on h1!",
    "keyRule": "A knight on the rim (a1/h1/a8/h8) has only TWO escape squares—combine check tempo with King + Bishop control to trap and win it!",
    "firstBestUci": "g2g4",
    "hints": [
      "Checking Black's king with the g-pawn stops ...Kg4/Kf4 counterplay immediately.",
      "Play g4+! (Kf3 also wins, and g4+ is the cleanest forcing move keeping the knight caged on h1!)"
    ],
    "arrows": [
      {
        "from": "g2",
        "to": "g4",
        "color": "gold"
      }
    ],
    "dayRef": 21,
    "maxMoves": 12
  },
  {
    "id": "e21",
    "title": "Knight Fork Endgame Conversion",
    "category": "minor",
    "difficulty": 2,
    "fen": "r3k3/8/8/3N4/7P/8/8/6K1 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "Spot the royal knight fork winning Black's rook AND converting the h-pawn straight to victory!",
    "keyRule": "ALWAYS check Checks-Captures-Threats first—even in simple endgames, one knight fork flips everything into a forced win!",
    "firstBestUci": "d5c7",
    "hints": [
      "Without a fork, Black's rook crushes your lone knight and h-pawn.",
      "Jump to c7+ forking Black's king on e8 and rook on a8!"
    ],
    "arrows": [
      {
        "from": "d5",
        "to": "c7",
        "color": "gold"
      }
    ],
    "dayRef": 21,
    "maxMoves": 6
  },
  {
    "id": "e22",
    "title": "Queen vs 7th-Rank Bishop Pawn (Draw!)",
    "category": "defense",
    "difficulty": 3,
    "fen": "8/8/8/8/3Q4/8/5p2/2K3k1 b - - 0 1",
    "playerColor": "b",
    "goal": "draw",
    "goalText": "Save the game against a Queen! Step into the famous h1 stalemate corner without allowing Qxf2+!",
    "keyRule": "Queen vs 7th-Rank Bishop Pawn (f2/c2): NEVER step blindly to h2?? (drops f2 without stalemate!). Hide in the h1 corner—taking Qxf2 is stalemate!",
    "firstBestUci": "g1h1",
    "hints": [
      "Kh2?? allows Qxf2+ winning cleanly with zero stalemate!",
      "Tuck straight into the magic h1 corner (or g2) to lock in the stalemate fortress!"
    ],
    "arrows": [
      {
        "from": "g1",
        "to": "h1",
        "color": "blue"
      }
    ],
    "dayRef": 25,
    "maxMoves": 10
  },
  {
    "id": "e23",
    "title": "Queen vs 7th-Rank Center Pawn (Win!)",
    "category": "pawn",
    "difficulty": 3,
    "fen": "8/8/8/8/8/1Q4K1/4p3/4k3 w - - 0 1",
    "playerColor": "w",
    "goal": "win",
    "goalText": "No stalemate corner saves a center pawn! Force mate in 2 right now!",
    "keyRule": "Against a center pawn (d/e) on the 7th rank, there is NO stalemate corner escape—trap the king in front of its pawn and finish the mate!",
    "firstBestUci": "b3d5",
    "hints": [
      "Black wants ...e1=Q—wait: check Qb1+ or Qd5!",
      "Play Qd5 covering e1 and setting up forced mate next move!"
    ],
    "arrows": [
      {
        "from": "b3",
        "to": "d5",
        "color": "gold"
      }
    ],
    "dayRef": 25,
    "maxMoves": 4
  },
  {
    "id": "e24",
    "title": "Perpetual/Stalemate Save: Down a Queen!",
    "category": "defense",
    "difficulty": 2,
    "fen": "6k1/6p1/6K1/8/8/8/5r2/4Q3 b - - 0 1",
    "playerColor": "b",
    "goal": "draw",
    "goalText": "White threatens Qe8+ / Qe8# mate in 1! Find the ONLY defensive check saving the game to a 0.00 draw!",
    "keyRule": "Down a Queen and facing mate-in-1? NEVER play passive moves—always scan every desperado check (`Rf6+` / `Rg2+`) for a miraculous draw!",
    "firstBestUci": "f2f6",
    "hints": [
      "Passive moves like Kf8?? allow immediate Qe8# mate!",
      "Throw in the cold-blooded Rf6+! (or Rg2+!) — forcing White's king away from the mating net!"
    ],
    "arrows": [
      {
        "from": "f2",
        "to": "f6",
        "color": "blue"
      }
    ],
    "dayRef": 25,
    "maxMoves": 8
  }
];
