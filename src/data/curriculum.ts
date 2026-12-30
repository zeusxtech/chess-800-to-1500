import type { CurriculumDay } from '../lib/types';

// Auto-generated & verified via python-chess + Stockfish — do not hand-edit moves.
export const CURRICULUM: CurriculumDay[] = [
  {
    "day": 1,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "Baseline Audit & The 3-Step CCT Guardrail",
    "theme": "Anti-Blunder Protocol",
    "targetElo": 1175,
    "pdfSection": "Ch. 1–2 · Diagnosis & CCT Checklist",
    "summary": "Your 1527 tactics peak proves you already see tactics—your 348 Blitz games prove you just rush moves! Today installs the mandatory Checks-Captures-Threats pause before every move.",
    "keyConcept": "Before clicking ANY move, ask: (1) What is my opponent threatening? (2) Are any of my pieces hanging? (3) Check all Checks, Captures, and Threats.",
    "lessonPoints": [
      "Audit reality: 1157 Rapid, 848 Blitz, 1527 Tactics Peak = a massive 370-point execution gap, NOT a talent gap.",
      "57 of 157 Blitz losses (36.3%) ended in checkmate, and 42 (26.8%) ended in 20 moves or fewer—fixing safety alone buys +150 Elo.",
      "Switch from Blitz impulse to 10+0 Rapid: Blitz trains bad speed habits right now; Rapid lets your 1527 brain actually think.",
      "Never play 'hope chess' (moves that only work if the opponent misses a mate or hanging piece).",
      "Sit on your hands for 5 full seconds after every opponent move, even when a recapture looks 'automatic'.",
      "Track every single loss cause in a 1-line note: Hanging piece, Mate missed, Opening trap, Endgame slip, or Timeout."
    ],
    "goldenRules": [
      "No Blitz games during the 30-day sprint—10+0 Rapid only.",
      "Run the opponent's-threat check before falling in love with your own move.",
      "Every time you hang a piece, pause 30 seconds after the game and write what attacked it."
    ],
    "clockFocus": "10+0 Rapid Pacing: spend 5–8s on moves 1–8 (book/safe), 15–25s on sharp middlegame moves, and NEVER rush below 5s/move with >5:00 left on your clock!",
    "commonMistake": "Recapturing or attacking instantly in 1–2 seconds and missing a back-rank check, fork, or hanging queen.",
    "tasks": [
      {
        "id": "d1-t1",
        "label": "Warmup: 10 easy hanging-piece puzzles (zero rushing)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d1-t2",
        "label": "Read Ch. 1–2: Bharatschess Blitz Diagnosis & CCT System",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "reader"
        }
      },
      {
        "id": "d1-t3",
        "label": "Study 5 real blunders from your Blitz archive",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d1-t4",
        "label": "Timed Tactical Vision: 15 hanging/mate-in-1 drills",
        "minutes": 30,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d1-t5",
        "label": "Play 2 focused 10+0 Rapid games (CCT ON every move)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d1-t6",
        "label": "Post-game review: inspect every >=150cp swing with Stockfish",
        "minutes": 45,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d1-t7",
        "label": "Coordinate & safety drill: verify 0 hung pieces",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "bartholomew-fundamentals",
      "chessbrah-habits",
      "lichess-puzzles",
      "lichess-streak",
      "lichess-coordinates",
      "lichess-basics",
      "lichess-analysis"
    ],
    "focusOpeningIds": [
      "w1",
      "b1"
    ],
    "focusThemes": [
      "hanging",
      "blunderspot",
      "personal"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 2,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "Undefended Pieces (LPDO) & Blunder-Spotting",
    "theme": "Loose Pieces Drop Off",
    "targetElo": 1190,
    "pdfSection": "Ch. 2 · Undefended Pieces & LPDO",
    "summary": "John Nunn's golden rule: 'Loose Pieces Drop Off.' Today trains your eyes to spot every undefended piece—both yours and your opponent's—every single turn.",
    "keyConcept": "Before moving a piece, count defenders vs attackers on BOTH its old square (what did it stop guarding?) and its new square (is it safe?).",
    "lessonPoints": [
      "An undefended piece is a tactical bomb waiting for a fork, pin, or discovered attack.",
      "Always check 'what did I stop defending?' before moving a knight, bishop, or queen off its square.",
      "Ask 'is my knight/bishop safe if attacked by a pawn next move?' before parking it deep.",
      "When two pieces are loose at once, one check steals them both—keep pieces connected by pawns.",
      "Treat every opponent move as an attack until you prove it threatens nothing.",
      "Target zero 1-move hangs across all 10+0 Rapid games today—even if it means trading evenly."
    ],
    "goldenRules": [
      "Defend loose pieces with pawns whenever possible instead of tying down your queen.",
      "Never leave your Queen on the same file/diagonal as an enemy Rook or Bishop.",
      "Verify every square you move to is NOT covered by a pawn or retreating knight."
    ],
    "clockFocus": "Use a mandatory 5-second 'Blunder Check' right BEFORE you release the piece on moves 8–30. Aim to enter move 20 with ~6:30+ remaining.",
    "commonMistake": "Tunnel vision: planning a 3-move attack while leaving a bishop or rook hanging on the opposite side of the board.",
    "tasks": [
      {
        "id": "d2-t1",
        "label": "Warmup: 12 hanging-piece & blunderspot puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 12
      },
      {
        "id": "d2-t2",
        "label": "Review 6 personal Blitz blunders (find why piece dropped)",
        "minutes": 30,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 6
      },
      {
        "id": "d2-t3",
        "label": "Targeted drills: 20 hanging/deflection puzzles",
        "minutes": 30,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 20
      },
      {
        "id": "d2-t4",
        "label": "Read LPDO Safety Checklist & cheat sheet",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "cheatsheet"
        }
      },
      {
        "id": "d2-t5",
        "label": "Play 2 slow 10+0 Rapid games (max 1 hang total target)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d2-t6",
        "label": "Analyze both games: flag every undefended piece moment",
        "minutes": 45,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d2-t7",
        "label": "Evening watch/study: Chess Fundamentals #1 concepts",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "bartholomew-fundamentals",
      "chessbrah-habits",
      "lichess-puzzles",
      "lichess-themes",
      "lichess-basics",
      "chesscom-analysis"
    ],
    "focusOpeningIds": [
      "w2",
      "b2"
    ],
    "focusThemes": [
      "hanging",
      "blunderspot",
      "defense"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 3,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "Anti-Scholar's Mate, Fried Liver & Early Traps",
    "theme": "Kill <=20-Move Losses",
    "targetElo": 1205,
    "pdfSection": "Ch. 3 · Stopping <=20-Move Mates",
    "summary": "42 of your 157 Blitz losses (26.8%) ended in 20 moves or fewer! Today permanently destroys Scholar's Mate, Wayward Queen, Fried Liver, Legal's Trap, and Damiano blunders.",
    "keyConcept": "Every early queen sortie or cheesy gambit is a gift—protect e5/f7 FIRST, develop pieces with tempo, and castle before move 8.",
    "lessonPoints": [
      "On 1.e4 e5 2.Qh5: play 2...Nc6! FIRST (never 2...g6?? losing e5 and Rh8!). After 3.Bc4 play 3...g6! 4.Qf3 Nf6!.",
      "On 4.Ng5 (Fried Liver): ALWAYS play 4...d5! 5.exd5 Na5! (NEVER 5...Nxd5?? walking into 6.Nxf7!).",
      "On Legal's Trap: NEVER grab a 'free' queen on d1 without checking Bxf7+ Ke7 Nd5#!",
      "Never push ...f6?? while your king sits on e8 (weakens e8-h5 fatally).",
      "Your #1 long-term shield vs all 1.e4 traps is simply playing 1...c6 (Caro-Kann, your 67% weapon!).",
      "Castle before move 8 in 90%+ of games—uncastled kings are why 57/157 losses were checkmates."
    ],
    "goldenRules": [
      "Protect f7/f2 and e5/e4 before chasing queens or grabbing extra pawns.",
      "Castle BEFORE starting ANY attack.",
      "Never accept more than 1 gambit pawn with an uncastled king."
    ],
    "clockFocus": "Opening discipline: finish moves 1–8 in under 60–90 seconds total—but take 15s instantly the moment you see Qh5, Ng5, Qf3, or a weird bishop sac!",
    "commonMistake": "Panicking on move 3 against Qh5/Bc4 or grabbing a poisoned queen/pawn while f7 is undefended.",
    "tasks": [
      {
        "id": "d3-t1",
        "label": "Warmup: 10 mate-in-1 defensive awareness puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d3-t2",
        "label": "Drill Opening Module b5: Anti-Scholar's Mate & Early Traps (all 5 lines)",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b5"
        }
      },
      {
        "id": "d3-t3",
        "label": "Blunder Clinic: 5 early-game Blitz losses (<=20 moves)",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d3-t4",
        "label": "Tactics: 15 mate1/mate2/defense puzzles",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d3-t5",
        "label": "Play 2 Rapid 10+0 games (castle by move 8 goal!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d3-t6",
        "label": "Analyze games: check move number of castling & f7 safety",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d3-t7",
        "label": "Read Ch. 3 early-trap checklist in PDF Handbook",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "pdf"
        }
      }
    ],
    "resourceIds": [
      "bartholomew-fundamentals",
      "lichess-puzzles",
      "lichess-themes",
      "lichess-basics",
      "lichess-analysis",
      "chesstempo-motifs"
    ],
    "focusOpeningIds": [
      "b5",
      "b1"
    ],
    "focusThemes": [
      "mate1",
      "defense",
      "blunderspot"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 4,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "Forks, Pins & Skewer Vision",
    "theme": "Double Attacks",
    "targetElo": 1220,
    "pdfSection": "Ch. 6 · Core Tactical Motifs I",
    "summary": "Between 800 and 1400, 70% of decisive swings come from knight forks, absolute pins, and back-rank/file skewers. Today sharpens both spotting them AND dodging them.",
    "keyConcept": "Whenever two enemy pieces stand on the same color (knight fork alert!), same rank/file (rook skewer alert!), or lined up with the King (pin alert!), STOP and look for tactics.",
    "lessonPoints": [
      "Two-piece alignment rule: check knight forks whenever enemy King+Queen or King+Rook share square colors.",
      "PP (Put Pressure on the Pinned Piece): never trade a pinned piece early—pile on pawns/knights until it falls!",
      "Avoid stepping your Queen onto the same diagonal or file as your King.",
      "Always look for the 'in-between' pin break (e.g. counter-check or ...h6/...a6) before losing material.",
      "Practice spotting forks for BOTH colors: ask 'what square does my opponent's knight want next turn?'",
      "Run a quick 3-minute speed sprint AFTER slow, accurate solving—never before."
    ],
    "goldenRules": [
      "Pin it, pile on it, win it—don't rush trading the pinned piece.",
      "Check square colors when guarding against knights in time trouble.",
      "Always defend back-rank skewers when trading queens into a rook endgame."
    ],
    "clockFocus": "Reserve 30–45 seconds when you sense a tactical cluster (2+ undefended pieces or exposed king). A single 30s pause avoids blowing a winning game.",
    "commonMistake": "Grabbing a pawn on b7/f2 with your queen while allowing a royal knight fork on c7/e2.",
    "tasks": [
      {
        "id": "d4-t1",
        "label": "Warmup: 10 fast fork recognition puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d4-t2",
        "label": "Deep Drills: 25 fork, pin & skewer puzzles",
        "minutes": 45,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 25
      },
      {
        "id": "d4-t3",
        "label": "Blunder Review: 5 personal fork/pin misses",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d4-t4",
        "label": "Reference Study: ChessTempo motifs (Fork/Pin/Skewer)",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      },
      {
        "id": "d4-t5",
        "label": "Play 2 Rapid 10+0 games (hunt 1 clean tactic per game)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d4-t6",
        "label": "Analyze both games for missed forks & pins",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d4-t7",
        "label": "Cooldown: 2 Lichess Puzzle Storm sprints (6 min)",
        "minutes": 20,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      }
    ],
    "resourceIds": [
      "lichess-themes",
      "lichess-storm",
      "chessbrah-habits",
      "chesstempo-motifs"
    ],
    "focusOpeningIds": [
      "w4",
      "b5"
    ],
    "focusThemes": [
      "fork",
      "pin",
      "skewer"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 5,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "Back-Rank Mates, Mate-in-1 & Mate-in-2 Shield",
    "theme": "Checkmate Radar",
    "targetElo": 1235,
    "pdfSection": "Ch. 3 & 6 · Mating Nets & Back-Rank Luft",
    "summary": "Kill the remaining chunk of your 57/157 checkmate losses! Master back-rank luft timing, ladder mates, smothered nets, and instant mate-in-2 calculation.",
    "keyConcept": "In every middlegame with Rooks or Queens on the board, ask: 'If my rook leaves the 1st rank, am I mated on e1/d1/a1?' Make luft (h3/g3/h6) before launching attacks.",
    "lessonPoints": [
      "Back-rank mate rule: 3 pawns trapped on f2-g2-h2 (or f7-g7-h7) turn your king into a sitting duck.",
      "Always build luft (h3 or g3) with one quiet move before doubling rooks on open files.",
      "Scan mate-in-2 patterns systematically: Check #1 -> check ALL king escape squares -> find Check #2.",
      "Defend opponent mate threats with forcing counter-checks ONLY after checking they aren't blocked.",
      "Drill Ladder Mate (`e04`) until it takes under 3 seconds cleanly in time trouble.",
      "Never miss a winning mate-in-2 by grabbing a rook or queen out of habit."
    ],
    "goldenRules": [
      "Always make luft before entering a rook-and-queen endgame.",
      "When you see a good move (win a rook), look for a better one (checkmate!).",
      "Check every legal king check first on both sides of the board."
    ],
    "clockFocus": "If your opponent threatens mate, ignore the clock for up to 45 seconds (as long as you have >2:00) to find the exact mate defense. Mate ends the game immediately.",
    "commonMistake": "Chasing an extra pawn on move 28 and forgetting to create luft—getting hit by ...Rd1#/Re1#.",
    "tasks": [
      {
        "id": "d5-t1",
        "label": "Warmup: 10 mate-in-1 flash drills",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d5-t2",
        "label": "Endgame Drill e04: Ladder Mate Finish",
        "minutes": 20,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e04"
        }
      },
      {
        "id": "d5-t3",
        "label": "Tactics Block: 20 backrank & mate-in-2 puzzles",
        "minutes": 40,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 20
      },
      {
        "id": "d5-t4",
        "label": "Personal Blunder Lab: 5 checkmate losses analyzed",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d5-t5",
        "label": "Play 2 Rapid 10+0 games (luft check after move 18!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d5-t6",
        "label": "Analyze both games specifically for missed mates",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d5-t7",
        "label": "Lichess Puzzle Streak session (zero-blunder finish)",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      }
    ],
    "resourceIds": [
      "lichess-streak",
      "lichess-practice-mates",
      "bartholomew-fundamentals",
      "lichess-analysis"
    ],
    "focusOpeningIds": [
      "w1",
      "b2"
    ],
    "focusThemes": [
      "mate1",
      "mate2",
      "backrank"
    ],
    "focusEndgameIds": [
      "e04"
    ]
  },
  {
    "day": 6,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "K+Q & K+R Box Checkmates (Zero Stalemates!)",
    "theme": "Basic Mates",
    "targetElo": 1250,
    "pdfSection": "Ch. 8 · Essential Checkmates",
    "summary": "Nothing hurts more than winning a 40-move game and stalemating with 20 seconds left! Drill the automatic Queen and Rook Box methods until your hand plays them asleep.",
    "keyConcept": "Use the Box Method: shrink the enemy king's cage rank-by-rank without random checks, bring YOUR king close, and ALWAYS verify at least 1 legal square before finishing.",
    "lessonPoints": [
      "K+Q vs K: place your queen a knight's jump away from the lone king to shrink its cage effortlessly.",
      "STOP advancing the queen once the king touches the edge—freeze it on 2 squares and walk your King in!",
      "K+R vs K: use the Rook as a wall and your King as the push; check only when kings face in opposition!",
      "Under 15 seconds left? Ladder-mate with Rook+Queen or promote a second queen—never try tricky stalemating patterns.",
      "Learn the Stalemate Alarm: before moving near a cornered king, trace ALL 8 adjacent squares around it.",
      "Practice both White and Black sides so you never panic when flipped."
    ],
    "goldenRules": [
      "Random checks waste precious seconds—cut off ranks and files instead.",
      "Never trap a lone king on the corner with just 1 piece before your own king arrives.",
      "On every move up a Queen, verify: 'Does my opponent still have 1 legal move?'"
    ],
    "clockFocus": "Practice delivering K+Q mate in <15 seconds and K+R mate in <25 seconds cleanly—removing late-game panic from your 10+0 clock.",
    "commonMistake": "Playing Qc7?? or Kc6?? while the Black king sits on a8, gifting an instant stalemate draw.",
    "tasks": [
      {
        "id": "d6-t1",
        "label": "Warmup: 10 quick tactical mate-in-1 drills",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d6-t2",
        "label": "Endgame Drill e01: K+Q vs K Shrink the Box",
        "minutes": 20,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e01"
        }
      },
      {
        "id": "d6-t3",
        "label": "Endgame Drill e02: Avoid the Corner Stalemate",
        "minutes": 20,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e02"
        }
      },
      {
        "id": "d6-t4",
        "label": "Endgame Drill e03: K+R vs K Opposition & Cut-Off",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e03"
        }
      },
      {
        "id": "d6-t5",
        "label": "Play 2 Rapid 10+0 games (convert every material edge!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d6-t6",
        "label": "Review endgames from today's matches",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d6-t7",
        "label": "Extra reps on Lichess Piece Checkmates I + Coordinate drill",
        "minutes": 45,
        "blockType": "endgame",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-practice-mates",
      "lichess-coordinates",
      "chessbrah-habits",
      "chesscom-analysis"
    ],
    "focusOpeningIds": [
      "w2",
      "b1"
    ],
    "focusThemes": [
      "endgame",
      "mate1",
      "mate2"
    ],
    "focusEndgameIds": [
      "e01",
      "e02",
      "e03"
    ]
  },
  {
    "day": 7,
    "week": 1,
    "weekTitle": "Stop Bleeding (Kill Blunders & Mates)",
    "title": "10+0 Rapid Clock Mastery & Week 1 Reset",
    "theme": "Clock Discipline",
    "targetElo": 1265,
    "pdfSection": "Ch. 1 · 10+0 Rapid Time-Management Blueprint",
    "summary": "16 of your 157 Blitz losses (10.2%) were timeouts—and frantic moves cause even more blunders. Today calibrates your exact 10+0 clock checkpoints and resets Week 1 mistakes.",
    "keyConcept": "Use the 10+0 Rule of Thirds: ~1:30 for moves 1–10, ~5:30 for moves 11–30 (critical middlegame), ~3:00+ left for moves 31+ (endgame conversion).",
    "lessonPoints": [
      "Checkpoint 1 (move 10): have >=8:30 remaining by playing your trusted opening lines briskly.",
      "Checkpoint 2 (move 20): have >=5:30 remaining—spend real 20–40s thinks on tactical forks, NOT routine recaptures.",
      "Checkpoint 3 (move 30): have >=2:30 remaining so you never rush mate/rook conversions.",
      "Anti-Tilt Rule: lose 2 Rapid games in a row? Mandatory 30-minute break or stop playing for the day.",
      "Danger Zone (<1:30): simplify immediately, play solid developing/king-safe moves, and stop calculating 5-ply lines.",
      "Audit all Week 1 blunders: re-solve every missed puzzle cleanly before moving into Week 2."
    ],
    "goldenRules": [
      "Never spend >90 seconds on one move in 10+0 Rapid—pick the safest sound candidate and play!",
      "Stop playing Rapid on tilt—protect your Elo like a tournament player.",
      "Every time you reach move 25 with <2:00 left, review WHY you burned time."
    ],
    "clockFocus": "Check your clock EXACTLY at moves 10, 20, and 30 today: target 8:30 / 5:30 / 2:30+. Log any game where you dipped below 1:00.",
    "commonMistake": "Spending 3 minutes calculating a middlegame move on move 12 and blundering mate with 0:18 left on move 35.",
    "tasks": [
      {
        "id": "d7-t1",
        "label": "Warmup: 10 mixed Week 1 review puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d7-t2",
        "label": "Week 1 Blunder Reset: re-solve 10 personal Blitz blunders",
        "minutes": 35,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 10
      },
      {
        "id": "d7-t3",
        "label": "SM-2 Spaced Review: clear all due items in queue",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d7-t4",
        "label": "Read Week 1 Scorecard & adjust Rapid rating check-in",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "today"
        }
      },
      {
        "id": "d7-t5",
        "label": "Play 2 disciplined 10+0 Rapid games (log move 10/20/30 clocks)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d7-t6",
        "label": "Deep analysis: inspect clock + blunders together",
        "minutes": 45,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d7-t7",
        "label": "Study IM John Bartholomew Rating Ladder mindset",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "bartholomew-ladder",
      "lichess-analysis",
      "lichess-explorer",
      "lichess-practice-key-squares"
    ],
    "focusOpeningIds": [
      "w1",
      "b1",
      "b5"
    ],
    "focusThemes": [
      "hanging",
      "backrank",
      "personal"
    ],
    "focusEndgameIds": [
      "e01",
      "e03",
      "e04"
    ]
  },
  {
    "day": 8,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "Woodpecker Cycle 1 Launch: Pattern Imprinting",
    "theme": "Woodpecker Method",
    "targetElo": 1285,
    "pdfSection": "Ch. 6 · The Woodpecker Method Protocol",
    "summary": "Time to turn your 1527 tactical ceiling into INSTANT board vision! Today kicks off Cycle 1 of the Woodpecker Method—solving a fixed set carefully now, then faster every cycle.",
    "keyConcept": "Deep pattern imprinting beats endless random puzzles: repeating the same high-quality tactical set across 3 shrinking cycles wires patterns straight into intuition.",
    "lessonPoints": [
      "Cycle 1 goal: ACCURACY FIRST (no time panic)—read every explanation after finishing each puzzle.",
      "Log your Cycle 1 completion time and exact accuracy so Cycles 2 & 3 can crush that benchmark.",
      "Never guess move 1 hoping it hits—visualize the full sequence (including the opponent's reply) before clicking!",
      "Focus motifs: forks, pins, skewers, back-rank mates, and hanging pieces—90% of <1500 wins.",
      "Keep a separate 1-line note on any motif that tricked you twice.",
      "Warm up with 2 minutes of coordinate drills to speed up board scanning."
    ],
    "goldenRules": [
      "Visualize the opponent's BEST reply before touching a piece.",
      "Repeat motifs you missed—never chase new harder puzzles while core patterns lag.",
      "Trust Cycle 1 slowness: speed arrives naturally in Cycles 2 and 3."
    ],
    "clockFocus": "Take up to 60s per Woodpecker puzzle today (accuracy > speed), then keep Rapid moves crisp with 5:30+ at move 20.",
    "commonMistake": "Clicking candidate moves randomly in puzzle mode instead of calculating the full 2–3 move forcing line first.",
    "tasks": [
      {
        "id": "d8-t1",
        "label": "Coordinate warmup + 5 easy mate drills",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 5
      },
      {
        "id": "d8-t2",
        "label": "Woodpecker Cycle 1: Solve core puzzle set accurately!",
        "minutes": 65,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "woodpecker"
        },
        "targetCount": 30
      },
      {
        "id": "d8-t3",
        "label": "Review missed Woodpecker solutions & motifs",
        "minutes": 20,
        "blockType": "review",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d8-t4",
        "label": "Preview Repertoire Map (6 White + 6 Black slots)",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "cheatsheet"
        }
      },
      {
        "id": "d8-t5",
        "label": "Play 2 Rapid 10+0 games looking for Woodpecker motifs",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d8-t6",
        "label": "Analyze both games with Stockfish",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d8-t7",
        "label": "Quick video/study note on tactical calculation",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-puzzles",
      "lichess-themes",
      "lichess-coordinates",
      "naroditsky-speedrun",
      "gotham-openings",
      "lichess-explorer"
    ],
    "focusOpeningIds": [
      "w1",
      "b1"
    ],
    "focusThemes": [
      "fork",
      "pin",
      "skewer",
      "hanging"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 9,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "White Weapon #1: Queen's Gambit (w1)",
    "theme": "QGD / QGA / Slav / Albin",
    "targetElo": 1300,
    "pdfSection": "Ch. 4 · White #1: Queen's Gambit",
    "summary": "Your combined Queen's Gambit scores 62% (QGD 56%, QGA 70%)! Lock down all 5 lines—including the minority attack plan and punishing Albin & early ...b5 traps.",
    "keyConcept": "In QGD Exchange, your automatic plan is Rb1-b4-b5 creating a weak c6/d5 target. Against QGA ...b5?, punish instantly with 4.a4! c6 5.axb5 cxb5 6.Qf3!.",
    "lessonPoints": [
      "Play 2.c4 vs 1...d5 every time—stop drifting into passive generic Queen's Pawn setups (44%).",
      "QGD Exchange (`w1-l1`): castle first, clamp h7 with Bd3+Qc2, then roll Rab1-b4-b5.",
      "QGA Accepted (`w1-l2`): 3.Nf3 stops ...e5 and reclaims c4 smoothly with e3+Bxc4.",
      "Slav (`w1-l3`): meet ...dxc4 with 4.a4! immediately stopping ...b5.",
      "Albin (`w1-l4`): 3.dxe5 d4 4.Nf3! — NEVER play 4.e3?? (Lasker underpromotion trap!).",
      "QGA ...b5? (`w1-l5`): 3.e3 b5 4.a4 c6 5.axb5 cxb5 6.Qf3! wins a full piece!"
    ],
    "goldenRules": [
      "Castle before pushing queenside pawns.",
      "Always meet 2...d5 3.c4? with structured central pressure—never random flank moves.",
      "Memorize the Albin & QGA ...b5? trap refutations for free points."
    ],
    "clockFocus": "Drill `w1` until moves 1–7 take <45 seconds total with zero hesitation—freeing 2 extra minutes for your middlegame!",
    "commonMistake": "Falling for Lasker's Albin trap (4.e3??) or blindly ignoring ...c5 counterplay in QGA.",
    "tasks": [
      {
        "id": "d9-t1",
        "label": "Warmup: 10 tactical puzzles (pins & deflection)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d9-t2",
        "label": "Opening Trainer w1: Master ALL 5 Queen's Gambit lines!",
        "minutes": 50,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w1"
        }
      },
      {
        "id": "d9-t3",
        "label": "Blunder Clinic: 5 QGD/d4 personal Blitz mistakes",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d9-t4",
        "label": "Tactics: 15 positional/zwischenzug drills",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d9-t5",
        "label": "Play 2 Rapid 10+0 games (play 1.d4 d5 2.c4 as White!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d9-t6",
        "label": "Review opening deviation ply in both games",
        "minutes": 30,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d9-t7",
        "label": "Explore Hanging Pawns / Lichess QGD model games",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "hanging-pawns",
      "lichess-explorer",
      "lichess-studies",
      "gotham-openings",
      "lichess-puzzles",
      "lichess-themes"
    ],
    "focusOpeningIds": [
      "w1"
    ],
    "focusThemes": [
      "pin",
      "deflection",
      "hanging"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 10,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "White #2 & #3: Structured London (w2) & Anti-Englund (w3)",
    "theme": "Fix 44% d4 Drift",
    "targetElo": 1315,
    "pdfSection": "Ch. 4 · White #2 London & #3 Anti-Englund",
    "summary": "Replace generic Queen's Pawn drift (44% win rate) with structured London plans (`w2`), and upgrade your strong 71% Englund defense (`w3`) into a 95% trap killer!",
    "keyConcept": "London = flexible triangle (d4-Bf4-e3-c3-Nf3-Nbd2) targeting e5—NEVER premove against ...c5 + ...Qb6! And vs Englund: 5.Bd2 Qxb2 6.Nc3! Bb4 7.Rb1! Qa3 8.Nd5!.",
    "lessonPoints": [
      "Play Nbd2 (NOT Nc3!) in the London so c3 stays defended and supports e4.",
      "On ...Qb6 attacking b2, answer Qb3! On ...c4 Qc2 Bf5, retreat Qc1! (NEVER Qxf5?? Qxb2!).",
      "On ...Bd6, pull back Bg3! (if ...Bxg3 hxg3 opens the h-file for your rook!).",
      "Against Englund 1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+, play 5.Bd2! Qxb2 6.Nc3! — NEVER 6.Bc3??.",
      "Against Budapest (2.c4 e5 3.dxe5 Ng4), watch for ...Nd3# smothered mate traps!",
      "Against Benoni (1.d4 c5), claim space instantly with 2.d5!; vs Dutch (1...f5), fianchetto with g3+Bg2."
    ],
    "goldenRules": [
      "Never premove the London if Black plays ...c5 or ...Bf5.",
      "Keep h3 ready against ...Nh5 attacks on your f4-bishop.",
      "Simplify and castle whenever up a clean pawn against gambiteers."
    ],
    "clockFocus": "Use your fast opening prep (~60s total for moves 1–7) so you save brainpower specifically when Black deviates with ...Qb6 or ...e5.",
    "commonMistake": "Blindly premoving Bf4-e3-Nf3-Bd3 and dropping the b2 pawn or b2+a1 rook fork to ...Qb6/Bf5.",
    "tasks": [
      {
        "id": "d10-t1",
        "label": "Warmup: Puzzle Storm sprint (pattern speed)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d10-t2",
        "label": "Opening Trainer w2: All 4 Structured London lines",
        "minutes": 35,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w2"
        }
      },
      {
        "id": "d10-t3",
        "label": "Opening Trainer w3: All 5 Anti-Englund/Budapest/Benoni lines",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w3"
        }
      },
      {
        "id": "d10-t4",
        "label": "Tactics: 15 trapped-piece & defense puzzles",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d10-t5",
        "label": "Play 2 Rapid 10+0 games using London or QG",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d10-t6",
        "label": "Analyze games vs book lines (moves 1–10)",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d10-t7",
        "label": "Quick recap of Englund refutation move order",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "cheatsheet"
        }
      }
    ],
    "resourceIds": [
      "naroditsky-speedrun",
      "hanging-pawns",
      "lichess-explorer",
      "lichess-storm",
      "lichess-puzzles"
    ],
    "focusOpeningIds": [
      "w2",
      "w3"
    ],
    "focusThemes": [
      "trapped",
      "defense",
      "blunderspot"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 11,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "White #4 & #5: Vienna (w4) & Alapin Anti-Sicilian (w5)",
    "theme": "Replace 38% Scotch!",
    "targetElo": 1330,
    "pdfSection": "Ch. 4 · White #4 Vienna & #5 Alapin 2.c3",
    "summary": "Retire your 37.5%-win Scotch Game permanently! Double down on your 54.5% Vienna weapon (`w4`) and kill 90% of Sicilian theory with the solid 2.c3 Alapin (`w5`).",
    "keyConcept": "Vienna: 2.Nc3 Nf6 3.f4! (if 3...exf4? 4.e5!; if 3...d5! 4.fxe5 Nxe4 5.Nf3!). Alapin: 1.e4 c5 2.c3! forcing a clean e4+d4 center or IQP activity.",
    "lessonPoints": [
      "Play 2.Nc3 vs 1...e5 every time—your Vienna scores 54.5% (6W-5L) vs Scotch 37.5% (3W-4L-1D).",
      "On 2...Nf6 3.f4 exf4??: push 4.e5! sending Black's knight home to g8.",
      "On 2...Nc6, play 3.Bc4! first (if copycat 3...Bc5? strike with 4.Qg4! targeting g7!).",
      "On 2...Nf6 3.f4 d5!: answer 4.fxe5 Nxe4 5.Nf3! stopping ...Qh4+ checks instantly.",
      "Alapin (`w5`): 1.e4 c5 2.c3! — on 2...d5 3.exd5 Qxd5 4.d4; on 2...Nf6 3.e5 Nd5 4.d4.",
      "Embrace dynamic IQP play in the Alapin: Nf3, Bd3, O-O, Nc3 (tempo on Queen!), Re1."
    ],
    "goldenRules": [
      "Never play 3.f4 against 2...Nc6 before 3.Bc4 (keeps f-file safer).",
      "In the Alapin, recapture cxd4 with the c-pawn whenever possible to keep the full center.",
      "Castle kingside early in both openings before launching f-file or e5 attacks."
    ],
    "clockFocus": "Take a 15-second pause ONLY if Black plays the rare 3...d5 Vienna Gambit Declined or 2...e6 Alapin sideline—otherwise cruise into move 8 with 8:45+.",
    "commonMistake": "Playing 4.d4? too early vs 3...d5 in the Vienna allowing annoying ...Qh4+ checks.",
    "tasks": [
      {
        "id": "d11-t1",
        "label": "Warmup: 10 discovered-attack & pin puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d11-t2",
        "label": "Opening Trainer w4: All 5 Vienna Game & Gambit lines",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w4"
        }
      },
      {
        "id": "d11-t3",
        "label": "Opening Trainer w5: All 4 Alapin Anti-Sicilian lines",
        "minutes": 35,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w5"
        }
      },
      {
        "id": "d11-t4",
        "label": "Tactics: 15 fork/discovered/zwischenzug puzzles",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d11-t5",
        "label": "Play 2 Rapid 10+0 games using 1.e4 (Vienna/Alapin)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d11-t6",
        "label": "Review Vienna/Alapin accuracy & blunders",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d11-t7",
        "label": "Browse Lichess Studies for 1 model Vienna & Alapin game",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "gotham-openings",
      "hanging-pawns",
      "lichess-explorer",
      "lichess-studies",
      "lichess-themes",
      "lichess-practice",
      "chesstempo-motifs"
    ],
    "focusOpeningIds": [
      "w4",
      "w5"
    ],
    "focusThemes": [
      "discovered",
      "fork",
      "zwischenzug"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 12,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "White #6: Anti-Caro-Kann, French & Scandi (w6)",
    "theme": "Complete White Repertoire",
    "targetElo": 1345,
    "pdfSection": "Ch. 4 · White #6 Anti-c6/e6/d5",
    "summary": "You are already 4W-0L (100%) playing White against the Caro-Kann! Today completes ALL 6 White slots by locking in French Advance/Exchange and Scandinavian 3.Nc3!.",
    "keyConcept": "Use clean, principled structures that keep your central space without crazy memorization: Short Advance/Exchange vs Caro-Kann, Advance/Exchange vs French, 3.Nc3! vs Scandi.",
    "lessonPoints": [
      "Anti-Caro-Kann Short Advance: 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 — super safe against ...Qb6.",
      "Anti-Caro-Kann Exchange: Bd3 + c3 + Bf4 + Nd2 + Ngf3 — feels like a dream London!",
      "Anti-French Advance: lock the c8-bishop in with 3.e5, ALWAYS defend d4 with c3 + Nf3.",
      "Anti-French Exchange: 3.exd5 exd5 gives open files, fast castling, and zero French traps.",
      "Anti-Scandinavian: 2.exd5 Qxd5 3.Nc3! kicks the queen with free tempo, followed by d4+Nf3+Bc4+Bd2.",
      "Congratulate yourself—your entire 6-slot White playbook is now 100% covered!"
    ],
    "goldenRules": [
      "Defend d4 with c3+Nf3 in the French Advance—don't drop it to ...Qb6!",
      "In the Scandinavian, never push reckless g4/h4 chasing the queen before castling.",
      "Keep your White repertoire locked: QG/London/Vienna/Alapin/Anti-c6-e6-d5."
    ],
    "clockFocus": "With ALL 6 White slots ready, practice finishing moves 1–8 as White in <60s total during Rapid games—zero wasted clock on openings!",
    "commonMistake": "Trading pawns too early in the French Advance and accidentally freeing Black's bad c8-bishop.",
    "tasks": [
      {
        "id": "d12-t1",
        "label": "Warmup: 10 back-rank & discovered-check drills",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d12-t2",
        "label": "Opening Trainer w6: All 5 Anti-Caro/French/Scandi lines",
        "minutes": 45,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w6"
        }
      },
      {
        "id": "d12-t3",
        "label": "Rapid Recall Quiz: review 1 key trap from w1–w5",
        "minutes": 30,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w1"
        }
      },
      {
        "id": "d12-t4",
        "label": "Tactics: 15 mate-in-2 & deflection drills",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d12-t5",
        "label": "Play 2 Rapid 10+0 games testing your White playbook",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d12-t6",
        "label": "Post-game opening check & blunder audit",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d12-t7",
        "label": "Read White Cheat Sheet in Book tab",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "cheatsheet"
        }
      }
    ],
    "resourceIds": [
      "naroditsky-speedrun",
      "lichess-studies",
      "lichess-themes",
      "lichess-explorer",
      "gotham-openings",
      "chesstempo-motifs"
    ],
    "focusOpeningIds": [
      "w6",
      "w1",
      "w4"
    ],
    "focusThemes": [
      "mate2",
      "deflection",
      "discovered"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 13,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "Black #1 & #2: Caro-Kann (b1) & QGD Fix (b2)",
    "theme": "Black Core Weapons",
    "targetElo": 1360,
    "pdfSection": "Ch. 5 · Black #1 Caro-Kann & #2 QGD",
    "summary": "Caro-Kann is your 67% Black superweapon—stop playing 1...e5 (29% Ruy Lopez, 43% Giuoco)! And fix your #1 Black leak—generic Queen's Pawn (36%)—with rock-solid QGD!",
    "keyConcept": "Against 1.e4 play 1...c6 every time (get c8-bishop outside before ...e6!). Against 1.d4 play 1...d5 + 2...e6 + 3...Nf6 + 4...Be7 + 5...O-O every single game.",
    "lessonPoints": [
      "Caro-Kann Advance (`b1-l1`): answer 4.h4 with 4...h5! (or ...h6!) so your f5-bishop is NEVER trapped!",
      "Caro-Kann Classical (`b1-l2`): play 4...Bf5 5.Ng3 Bg6 6.h4 h6! tucking safely onto h7.",
      "Caro-Kann Fantasy (`b1-l4`): crush 3.f3 immediately with 3...dxe4 4.fxe4 e5! 5.Nf3 Bg4!.",
      "QGD Black (`b2-l1`): castle by move 5 every time before considering ...c5 or ...dxc4.",
      "Know the Elephant Trap (`b2-l3`)! After ...Nbd7, greedy Nxd5?? loses a full piece to ...Nxd5 Bxd8 Bb4+!.",
      "In QGD Exchange (`b2-l2`), stay active with ...Bf5 (or ...Be7 + ...O-O + ...Re8)."
    ],
    "goldenRules": [
      "ALWAYS answer 1.e4 with 1...c6 (Caro-Kann)—retire Ruy Lopez/Giuoco/Modern!",
      "Never play ...e6 before developing your light-squared bishop in Caro-Kann.",
      "Castle before move 6 as Black in QGD to stop tactical raids dead."
    ],
    "clockFocus": "Your Black games lose fewer early blunders when moves 1–6 take <45s cleanly—stay alert on move 4 for Fantasy 3.f3 and h4 bishop-traps!",
    "commonMistake": "Getting distracted by h4-h5 trapping your Caro-Kann bishop on f5, or improvising random ...Nc6/...g6 against 1.d4.",
    "tasks": [
      {
        "id": "d13-t1",
        "label": "Warmup: Lichess Puzzle Streak (calm accuracy)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d13-t2",
        "label": "Opening Trainer b1: Master ALL 5 Caro-Kann lines!",
        "minutes": 45,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b1"
        }
      },
      {
        "id": "d13-t3",
        "label": "Opening Trainer b2: Master ALL 4 QGD Black lines (incl. Elephant Trap!)",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b2"
        }
      },
      {
        "id": "d13-t4",
        "label": "Blunder Clinic: 5 Black Queen's Pawn / 1...e5 losses",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d13-t5",
        "label": "Play 2 Rapid 10+0 games (strictly 1...c6 / 1...d5+2...e6!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d13-t6",
        "label": "Analyze both Black games for move-1-to-12 accuracy",
        "minutes": 25,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d13-t7",
        "label": "Study Hanging Pawns Caro-Kann/QGD plan notes",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "hanging-pawns",
      "naroditsky-speedrun",
      "lichess-streak",
      "lichess-explorer",
      "lichess-studies",
      "lichess-practice",
      "gotham-openings"
    ],
    "focusOpeningIds": [
      "b1",
      "b2"
    ],
    "focusThemes": [
      "trapped",
      "defense",
      "personal"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 14,
    "week": 2,
    "weekTitle": "Tactical Vision & 12-Opening Repertoire",
    "title": "Black #3, #4 & #6: Anti-London, Flank & Anti-Gambits",
    "theme": "Complete 12-Opening Repertoire",
    "targetElo": 1375,
    "pdfSection": "Ch. 5 · Black #3, #4 & #6 Complete!",
    "summary": "Finish ALL 12 opening modules today! Knock London premovers off autopilot (`b3`), use one QGD shell vs 1.c4/1.Nf3/1.b3 (`b4`), and neutralize cheap gambits with ...d5! (`b6`).",
    "keyConcept": "Universal Black Gambit Shield: strike back in the center with ...d5! and castle safely instead of greedily grabbing extra flank pawns.",
    "lessonPoints": [
      "Anti-London (`b3`): hit d4 immediately with ...c5 + ...Nc6 + ...Qb6! (on Qb3 play ...c4!).",
      "Trade off White's prized dark-squared bishop with ...Bd6 or kick early Bd3 (without c3) with ...c4!.",
      "Anti-English (`b4`): answer 1.c4 with 1...e6! and 2...d5—instant transpose to your trusted QGD!",
      "Anti-Reti/Larsen/Bird (`b4`): occupy the center with ...d5 + ...e6 + ...Nf6 + ...Bf5/Be7 + ...O-O.",
      "Anti-Gambits (`b6`): meet King's Gambit (2.f4), Danish Gambit, and Vienna Gambit ALL with ...d5!.",
      "Anti-Jobava London: play 3...a6! (or ...c6) stopping Nb5-c7+ forks cold!"
    ],
    "goldenRules": [
      "Give back 1 pawn with ...d5! to kill any opponent's wild gambit attack.",
      "Stop Jobava Nb5 tricks by checking c7 on move 3.",
      "By Day 14 you own ALL 12 openings—stop shopping for new openings until you hit 1500+!"
    ],
    "clockFocus": "Use your final Week 2 checkpoint: verify moves 1–8 take <60–75s across BOTH White and Black without guessing.",
    "commonMistake": "Switching openings every time you lose 1 game—stick to your 12-slot repertoire for the rest of the 30 days!",
    "tasks": [
      {
        "id": "d14-t1",
        "label": "Warmup: 2 Puzzle Storm sprints",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d14-t2",
        "label": "Opening Trainer b3: All 4 Anti-London lines",
        "minutes": 35,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b3"
        }
      },
      {
        "id": "d14-t3",
        "label": "Opening Trainer b4: All 4 Anti-English/Reti/Flank lines",
        "minutes": 30,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b4"
        }
      },
      {
        "id": "d14-t4",
        "label": "Opening Trainer b6: All 5 Anti-Gambit lines",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b6"
        }
      },
      {
        "id": "d14-t5",
        "label": "Play 2 Rapid 10+0 games defending with full Black toolkit",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d14-t6",
        "label": "Week 2 Review: verify >=10/12 opening modules started cleanly",
        "minutes": 30,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d14-t7",
        "label": "Log Day 14 Rapid Rating Check-In",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "today"
        }
      }
    ],
    "resourceIds": [
      "chessbrah-habits",
      "gotham-openings",
      "lichess-explorer",
      "lichess-studies",
      "lichess-storm"
    ],
    "focusOpeningIds": [
      "b3",
      "b4",
      "b6"
    ],
    "focusThemes": [
      "defense",
      "fork",
      "hanging"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 15,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Golden Transition: Opening -> Middlegame Plans",
    "theme": "What Do I Do After Move 10?",
    "targetElo": 1390,
    "pdfSection": "Ch. 7 · Middlegame Planning Framework",
    "summary": "Once castled with pieces connected, club players freeze and shuffle pieces aimlessly. Today teaches the 3-step positional radar: Worst Piece, Weakest Square, Pawn Break.",
    "keyConcept": "When no tactic exists, improve your WORST-placed piece (usually a passive rook or trapped bishop) before launching any flank attack.",
    "lessonPoints": [
      "Ask 'which of my pieces is doing the least?' — reroute it toward the center or an open file.",
      "Rooks belong on OPEN files, half-open files aimed at backward pawns, and the 7th rank!",
      "Avoid aimless pawn pushes in front of your own castled king (g4/h4/f4 weaken your king permanently!).",
      "Find ONE pawn break per position (e.g., ...c5 in Caro-Kann/QGD, e4 or b4-b5 in QG/London).",
      "Play prophylactically: stop the opponent's best break BEFORE executing your own.",
      "Review John Bartholomew / Building Habits habit: 'Do I have any undefended pieces or idle rooks?'"
    ],
    "goldenRules": [
      "Improve your worst piece before pushing flank pawns.",
      "Control the center first—flank attacks only work when the center is stable.",
      "Connect your rooks by move 12–14."
    ],
    "clockFocus": "This is where 10+0 shines: spend 20–35 seconds right after move 10–12 picking your 1 clear middlegame plan, then execute moves 13–20 smoothly!",
    "commonMistake": "Pushing random h3/a3/g4 moves when you don't know what to do instead of centralizing your rooks.",
    "tasks": [
      {
        "id": "d15-t1",
        "label": "Warmup: 10 adaptive puzzles + coordinate check",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d15-t2",
        "label": "Study Ch. 7 Middlegame Planning Framework in Reader",
        "minutes": 30,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "reader"
        }
      },
      {
        "id": "d15-t3",
        "label": "Blunder Audit: find 5 middlegame drift mistakes from Blitz",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d15-t4",
        "label": "Tactics: 20 mixed middlegame puzzles (deflection/zwischenzug)",
        "minutes": 35,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 20
      },
      {
        "id": "d15-t5",
        "label": "Play 2 Rapid 10+0 games (name your plan aloud at move 10!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d15-t6",
        "label": "Review move 10–25 rook placement & pawn breaks",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d15-t7",
        "label": "Study 1 Bartholomew Ladder positional game",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "bartholomew-ladder",
      "chessbrah-habits",
      "lichess-puzzles",
      "lichess-coordinates",
      "lichess-analysis",
      "chesscom-analysis"
    ],
    "focusOpeningIds": [
      "w1",
      "w2",
      "b1"
    ],
    "focusThemes": [
      "deflection",
      "zwischenzug",
      "pin"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 16,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Pawn Structures, Outposts & Good vs Bad Trades",
    "theme": "Smart Piece Exchanges",
    "targetElo": 1400,
    "pdfSection": "Ch. 7 · Trades, Outposts & Weak Squares",
    "summary": "STOP trading pieces blindly just to 'reduce complexity'! Learn when trades win you games (when ahead, killing attacks, bad bishop for good knight) and when they lose.",
    "keyConcept": "To take is a mistake! Maintain tension unless trading accomplishes a concrete job (winning material, simplifying when up material, fixing pawn weaknesses, or removing a key defender).",
    "lessonPoints": [
      "Trade pieces when you are UP material (shrinks opponent counterplay!); trade PAWNS when down material.",
      "Keep your Knight on a permanent outpost (like e5 in London or d4 vs IQP) where NO enemy pawn can kick it.",
      "Good vs Bad Bishop: count how many of your pawns sit on the bishop's square color!",
      "Avoid voluntarily doubling your pawns unless it opens a juicy rook file (like London hxg3!) or cements the center.",
      "Trade off your opponent's most active attacking piece when defending.",
      "Never help your opponent develop by taking a piece they wanted to recapture with a rook/queen anyway."
    ],
    "goldenRules": [
      "Ask 'WHO benefits from this trade?' before EVERY exchange!",
      "Up material = trade queens & pieces; down material = keep complexity and trade pawns.",
      "An unassailable knight outpost on the 5th/6th rank beats a sleepy bishop."
    ],
    "clockFocus": "Pause 15 seconds on every trade offer—don't reflexively snap Qxd4?? or Bxf6?? in 0.5 seconds!",
    "commonMistake": "Offering needless exchanges that improve the opponent's position or activate their rook onto an open file.",
    "tasks": [
      {
        "id": "d16-t1",
        "label": "Warmup: 10 tactical removal-of-defender puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d16-t2",
        "label": "Tactics: 20 deflection/pin/trapped drills",
        "minutes": 35,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 20
      },
      {
        "id": "d16-t3",
        "label": "Review 5 personal Blitz games: grade every piece trade",
        "minutes": 30,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d16-t4",
        "label": "Watch/read Naroditsky or Fundamentals #5 Trades ideas",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      },
      {
        "id": "d16-t5",
        "label": "Play 2 Rapid 10+0 games (no lazy autopilot trades!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d16-t6",
        "label": "Analyze games: spot 1 missed outpost or bad trade",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d16-t7",
        "label": "Quick Opening refresher: b2 QGD & w1 Carlsbad trade plan",
        "minutes": 20,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b2"
        }
      }
    ],
    "resourceIds": [
      "naroditsky-speedrun",
      "bartholomew-fundamentals",
      "lichess-themes",
      "lichess-studies"
    ],
    "focusOpeningIds": [
      "w1",
      "b2",
      "b1"
    ],
    "focusThemes": [
      "deflection",
      "trapped",
      "pin"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 17,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Pawn Endgames I: Direct & Distant Opposition",
    "theme": "Fix Move 40+ Losses I",
    "targetElo": 1410,
    "pdfSection": "Ch. 8 · Pawn Endgames: Opposition Mastery",
    "summary": "38 of your 157 Blitz losses (24.2%) reached move 40+! Pawn endgames are pure math—master direct and distant opposition once and win dozens of 'drawn' games.",
    "keyConcept": "In K+P vs K, keep your King IN FRONT of the pawn! When kings face each other with 1, 3, or 5 squares between them, the player NOT to move holds the opposition.",
    "lessonPoints": [
      "Direct Opposition (`e06`): step ahead of your pawn to the 6th rank—NEVER push the pawn prematurely!",
      "Defensive Opposition (`e07`): step directly onto the pawn's file mirroring the enemy king to seal the draw.",
      "Distant Opposition (`e08`): count odd squares (1, 3, 5) between kings to reserve opposition until contact!",
      "Remember reserve pawn moves ('spare tempi') to pass zugzwang to your opponent.",
      "Shouldering: block the enemy king diagonally so it can never slip back in front of your pawn.",
      "If you trade into a K+P endgame, STOP and calculate opposition BEFORE making the final trade!"
    ],
    "goldenRules": [
      "King in front of the pawn = win; pawn in front of the king = draw.",
      "Never enter a pawn endgame on autopilot without counting opposition.",
      "Keep spare pawn moves for zugzwang moments."
    ],
    "clockFocus": "In pure pawn endgames with >1:30 left, spend 25–40s calculating the EXACT final race and opposition square—one tempo changes win to loss!",
    "commonMistake": "Pushing e4-e5+?? checking the king back directly in front of the pawn and gifting a draw.",
    "tasks": [
      {
        "id": "d17-t1",
        "label": "Warmup: 10 endgame tactical puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d17-t2",
        "label": "Endgame Drill e06: Direct Opposition (Win!)",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e06"
        }
      },
      {
        "id": "d17-t3",
        "label": "Endgame Drill e07: Direct Opposition (Hold Draw!)",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e07"
        }
      },
      {
        "id": "d17-t4",
        "label": "Endgame Drill e08: Distant Opposition Outflank",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e08"
        }
      },
      {
        "id": "d17-t5",
        "label": "Play 2 Rapid 10+0 games (activate king ASAP in endgame!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d17-t6",
        "label": "Review move 30+ moves in Stockfish",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d17-t7",
        "label": "Extra drills: Lichess Key Squares & Opposition + STLCC",
        "minutes": 40,
        "blockType": "endgame",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-practice-key-squares",
      "lichess-practice-mates",
      "lichess-themes",
      "stlcc"
    ],
    "focusOpeningIds": [
      "b1",
      "b2"
    ],
    "focusThemes": [
      "endgame",
      "defense"
    ],
    "focusEndgameIds": [
      "e06",
      "e07",
      "e08"
    ]
  },
  {
    "day": 18,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Pawn Endgames II: Key Squares, Square Rule & Breakthrough",
    "theme": "Fix Move 40+ Losses II",
    "targetElo": 1420,
    "pdfSection": "Ch. 8 · Rule of the Square & Passed Pawns",
    "summary": "Today adds 4 instant endgame superpowers: 6th-Rank Key Squares (`e09`), Rule of the Square (`e10`), the jaw-dropping 3v3 Breakthrough (`e11`), and Outside Passed Pawn Decoy (`e12`).",
    "keyConcept": "Count the Square instantaneously (pawn distance to promotion = square side length). If outside the square, push without looking back!",
    "lessonPoints": [
      "6th-Rank Rule (`e09`): for any non-rook pawn, owning the 6th rank in front of the pawn wins automatically.",
      "Rule of the Square (`e10`): draw the square diagonally from pawn to rank 8—if the enemy king can't enter on its move, run straight to Queen!",
      "3-vs-3 Breakthrough (`e11`): push the MIDDLE pawn (g6!) first! Whichever wing recaptures, push the opposite pawn to deflect and promote!",
      "Outside Passed Pawn (`e12`): treat a wide a/h-pawn as a decoy magnet dragging the enemy king away from the main pawn pile.",
      "Always activate your king toward the center right after queens come off the board!",
      "Never assume a pawn endgame is 'dead drawn' until you verify there is no breakthrough!"
    ],
    "goldenRules": [
      "Use the Rule of the Square to calculate pawn races in 2 seconds flat.",
      "Outside passed pawn = decoy weapon; let it die if your king wins 2+ pawns on the other wing.",
      "Activate your king immediately once queens are traded."
    ],
    "clockFocus": "With the Square Rule memorized, pawn races take 3 seconds instead of 40—saving massive clock equity in late Rapid games!",
    "commonMistake": "Chasing a pawn with your king when you are already outside the square instead of creating a counter-passed pawn.",
    "tasks": [
      {
        "id": "d18-t1",
        "label": "Warmup: Lichess Puzzle Streak (calm calculation)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d18-t2",
        "label": "Endgame Drill e09: Key Squares 6th-Rank Rule",
        "minutes": 20,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e09"
        }
      },
      {
        "id": "d18-t3",
        "label": "Endgame Drill e10: Rule of the Square",
        "minutes": 20,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e10"
        }
      },
      {
        "id": "d18-t4",
        "label": "Endgame Drill e11: 3-vs-3 Pawn Breakthrough",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e11"
        }
      },
      {
        "id": "d18-t5",
        "label": "Endgame Drill e12: Outside Passed Pawn Decoy",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e12"
        }
      },
      {
        "id": "d18-t6",
        "label": "Play 2 Rapid 10+0 games (push passed pawns purposefully!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d18-t7",
        "label": "Analyze endgame transitions from both games",
        "minutes": 60,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      }
    ],
    "resourceIds": [
      "lichess-practice-key-squares",
      "lichess-streak",
      "naroditsky-speedrun",
      "hanging-pawns"
    ],
    "focusOpeningIds": [
      "w1",
      "b1"
    ],
    "focusThemes": [
      "endgame",
      "zwischenzug"
    ],
    "focusEndgameIds": [
      "e09",
      "e10",
      "e11",
      "e12"
    ]
  },
  {
    "day": 19,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Rook Endgames I: Philidor Draw & Lucena Bridge",
    "theme": "Most Common Club Endgame",
    "targetElo": 1430,
    "pdfSection": "Ch. 8 · Philidor & Lucena Mastery",
    "summary": "Half of all move-40+ games are Rook Endgames! Master the #1 drawing technique (Philidor `e14`), the #1 winning technique (Lucena `e15`), and cutting off the king (`e16`).",
    "keyConcept": "Philidor = Rook on your 3rd rank denying entry, then drop behind to check forever. Lucena = force king away, lift Rook to 4th rank, shield vertical checks with the Bridge.",
    "lessonPoints": [
      "Philidor Defense (`e14`): keep your king in front of the pawn and wait with Rook on your 3rd rank (6th rank for attacker).",
      "The instant the enemy pawn steps onto your 3rd rank, drop your Rook to the back rank and give endless checks from behind!",
      "Lucena Position (`e15`): drive the defending king away first (`Rd1+!`), lift your Rook to the 4th rank, walk your king out, and block checks with the rook.",
      "Cut Off the King (`e16`): keeping the enemy king just 1 file away from a passed pawn turns draws into effortless wins.",
      "Never go passive with your Rook guarding a pawn on the 1st/2nd rank—counter-attack instead!",
      "Remember: 'All rook endgames are drawn' only applies when you actually know Philidor!"
    ],
    "goldenRules": [
      "Defending R+P vs R: get your King in front of the pawn FIRST, then use Philidor.",
      "Attacking R+P vs R: cut the enemy king off by at least 1–2 files.",
      "Activity beats passive pawn-babysitting 9 times out of 10 in rook endings."
    ],
    "clockFocus": "Rook endgames chew clock if you improvise! Drilling `e14`–`e16` today gives instant muscle memory on move 45+ with <2:00 left.",
    "commonMistake": "Dropping your rook to the 8th/1st rank TOO EARLY in Philidor—letting the enemy king invade the 6th rank with mate threats!",
    "tasks": [
      {
        "id": "d19-t1",
        "label": "Warmup: 10 rook-endgame/back-rank puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d19-t2",
        "label": "Endgame Drill e14: Philidor 3rd-Rank Fortress",
        "minutes": 30,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e14"
        }
      },
      {
        "id": "d19-t3",
        "label": "Endgame Drill e15: Lucena Force-Out & Bridge",
        "minutes": 30,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e15"
        }
      },
      {
        "id": "d19-t4",
        "label": "Endgame Drill e16: Cut Off the Enemy King",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e16"
        }
      },
      {
        "id": "d19-t5",
        "label": "Play 2 Rapid 10+0 games (prioritize active rooks!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d19-t6",
        "label": "Analyze rook moves in both games",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d19-t7",
        "label": "Complete Lichess Basic Rook Endgames module",
        "minutes": 30,
        "blockType": "endgame",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-practice-rooks",
      "lichess-practice",
      "stlcc",
      "bartholomew-ladder"
    ],
    "focusOpeningIds": [
      "w1",
      "b2"
    ],
    "focusThemes": [
      "endgame",
      "backrank",
      "defense"
    ],
    "focusEndgameIds": [
      "e14",
      "e15",
      "e16"
    ]
  },
  {
    "day": 20,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Rook Endgames II: Luft, Tarrasch Rule & Wrong Rook Pawn",
    "theme": "Active Rook Habits",
    "targetElo": 1440,
    "pdfSection": "Ch. 8 · Tarrasch Rule & Saving Lost Endgames",
    "summary": "Finish your rook-endgame toolkit with back-rank luft (`e17`), Tarrasch's golden passed-pawn rule (`e18`), and the miracle Wrong-Colored Rook Pawn draw (`e13`)!",
    "keyConcept": "Tarrasch Rule: rooks ALWAYS belong behind passed pawns (yours AND theirs!). And memorize h8=DARK, a8=LIGHT to save wrong-color bishop rook-pawn draws!",
    "lessonPoints": [
      "Back-Rank Luft (`e17`): ALWAYS give your king h3/g3/f3 before leaving the back rank in a rook endgame!",
      "Tarrasch Rule (`e18`): never trap your rook in front of a passed pawn—seal the king away or push from behind.",
      "Wrong-Colored Rook Pawn (`e13`): check the corner square color! h8 is DARK, a8 is LIGHT. Wrong-color bishop = instant fortress draw!",
      "In 4-on-4 rook endings, push your king toward the center and target opponent pawns from BEHIND/7th rank.",
      "If losing a rook pawn endgame, sac/trade into a wrong-colored bishop rook pawn whenever possible.",
      "Know Rook vs pawn races: active king + Tarrasch placement wins or draws magically."
    ],
    "goldenRules": [
      "Rooks belong BEHIND passed pawns—both yours and your opponent's!",
      "Build luft before activating your rook past rank 3.",
      "Memorize: a1/h8 = DARK; h1/a8 = LIGHT."
    ],
    "clockFocus": "Use automatic luft checks on moves 25, 30, and 35 in Rapid—prevents shocking ...Ra1# timeouts and mates!",
    "commonMistake": "Sticking your rook passively in front of your own passed pawn waiting to get squeezed into zugzwang.",
    "tasks": [
      {
        "id": "d20-t1",
        "label": "Warmup: 10 rook/back-rank/defense puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d20-t2",
        "label": "Endgame Drill e13: Wrong-Colored Rook Pawn Draw",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e13"
        }
      },
      {
        "id": "d20-t3",
        "label": "Endgame Drill e17: Back-Rank Luft Safety",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e17"
        }
      },
      {
        "id": "d20-t4",
        "label": "Endgame Drill e18: Tarrasch Cut-Off Conversion",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e18"
        }
      },
      {
        "id": "d20-t5",
        "label": "Play 2 Rapid 10+0 games",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d20-t6",
        "label": "Analyze endgame accuracy & missed Tarrasch spots",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d20-t7",
        "label": "Study STLCC / Hanging Pawns rook-endgame clips",
        "minutes": 35,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-practice-rooks",
      "lichess-practice",
      "stlcc",
      "hanging-pawns"
    ],
    "focusOpeningIds": [
      "w2",
      "b3"
    ],
    "focusThemes": [
      "endgame",
      "backrank",
      "defense"
    ],
    "focusEndgameIds": [
      "e13",
      "e17",
      "e18"
    ]
  },
  {
    "day": 21,
    "week": 3,
    "weekTitle": "Positional Plans & Endgame Conversion",
    "title": "Minor-Piece Endings, Two Bishops & Woodpecker Cycle 2!",
    "theme": "Speed Up Patterns!",
    "targetElo": 1450,
    "pdfSection": "Ch. 8 & 6 · Minor Pieces + Cycle 2 Benchmark",
    "summary": "Master opposite-color bishop fortresses (`e19`), bishop-vs-rim-knight domination (`e20`), endgame forks (`e21`), and Two Bishops mate (`e05`)—then SMASH your Woodpecker Cycle 1 time!",
    "keyConcept": "In Cycle 2 of the Woodpecker Method, aim to cut Cycle 1 time by 35–45% while pushing accuracy ABOVE 85%.",
    "lessonPoints": [
      "Opposite-Color Bishops (`e19`): even down 1–2 pawns, blockade strictly on your bishop's color complex for a fortress draw.",
      "Bishop vs Rim Knight (`e20`): seal both escape squares of a corner/edge knight—total domination!",
      "Endgame Tactics (`e21`): never switch off CCT just because only 4 pieces remain on the board!",
      "Two Bishops Mate (`e05`): squeeze the king with adjacent diagonal walls straight into the corner.",
      "Same-color bishop endings favor the side with pawns on the OPPOSITE color of its bishop.",
      "Run Woodpecker Cycle 2 briskly and watch how fast forks, pins, and mates jump off the board now!"
    ],
    "goldenRules": [
      "Down material? Trade into opposite-colored bishops whenever legally possible!",
      "Bishops dominate open two-wing endgames; knights dominate closed single-wing battles.",
      "Keep CCT active until checkmate or handshake."
    ],
    "clockFocus": "Target beating Cycle 1's total time by 35%+ today—building pure Rapid intuition that keeps your clock above 4:00 at move 25!",
    "commonMistake": "Relaxing tactically in minor-piece endgames and walking into a royal knight fork.",
    "tasks": [
      {
        "id": "d21-t1",
        "label": "Warmup: 1 Puzzle Storm sprint",
        "minutes": 10,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d21-t2",
        "label": "Endgames e05, e19, e20, e21 (Minor Pieces + 2B Mate)",
        "minutes": 45,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e19"
        }
      },
      {
        "id": "d21-t3",
        "label": "Woodpecker Cycle 2: Beat Cycle 1 time by 35%!",
        "minutes": 55,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "woodpecker"
        },
        "targetCount": 30
      },
      {
        "id": "d21-t4",
        "label": "Play 2 Rapid 10+0 games",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d21-t5",
        "label": "Review games + compare Week 3 blunder rate vs Week 1",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d21-t6",
        "label": "Log Day 21 Rapid Rating Check-In",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "today"
        }
      }
    ],
    "resourceIds": [
      "lichess-storm",
      "lichess-practice",
      "naroditsky-speedrun",
      "stlcc"
    ],
    "focusOpeningIds": [
      "w4",
      "b4"
    ],
    "focusThemes": [
      "endgame",
      "fork",
      "mate2"
    ],
    "focusEndgameIds": [
      "e05",
      "e19",
      "e20",
      "e21"
    ]
  },
  {
    "day": 22,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Candidate Moves & 3-Ply Calculation",
    "theme": "Think Like a 1500",
    "targetElo": 1460,
    "pdfSection": "Ch. 9 · Candidate Moves & Visualization",
    "summary": "Welcome to Week 4! To break 1500 Rapid cleanly, stop locking onto your FIRST idea—pick 2–3 candidate moves, calculate forcing lines first, and compare final positions honestly.",
    "keyConcept": "Kotov Lite for 10+0 Rapid: pick 2–3 candidate moves (checks, captures, threats first), visualize 2–3 plies ahead for EACH, and eliminate any move with a blunder reply.",
    "lessonPoints": [
      "Never play the FIRST good-looking move without testing if 1 better forcing move exists!",
      "Calculate forcing moves FIRST (checks -> captures -> threats) because they restrict opponent replies.",
      "Always look at the position AFTER the sequence stops: 'Is anything left hanging at the end?'",
      "Practice blind-fold check: don't trace squares with your mouse—visualize in your head cleanly.",
      "Look for your opponent's STRONGEST reply (not wishful thinking!).",
      "Re-audit your weakest opening slot via Lichess Opening Explorer for 15 min."
    ],
    "goldenRules": [
      "Pick 2–3 candidates on every critical turn; choose the one with NO refutation.",
      "Always assume your opponent will find the best reply.",
      "Stop over-calculating after 45–60s in 10+0 Rapid—trust your safest candidate."
    ],
    "clockFocus": "Spend 25–50s ONLY on 3–4 critical turning points per game; spend 5–10s on routine moves so you preserve 3:30+ for the finale!",
    "commonMistake": "Tunneling 5 moves deep on a bad move while skipping a simple 1-move knight fork or capture.",
    "tasks": [
      {
        "id": "d22-t1",
        "label": "Warmup: 10 adaptive Lichess-style tactics",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d22-t2",
        "label": "Deep Calculation: 20 multi-move puzzles (1300–1600)",
        "minutes": 45,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 20
      },
      {
        "id": "d22-t3",
        "label": "Blunder Audit: spot 5 missed 2-move forcing wins",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d22-t4",
        "label": "Opening Explorer tune-up on your lowest-win-rate line",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      },
      {
        "id": "d22-t5",
        "label": "Play 2 focused 10+0 Rapid games (3-candidate habit!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d22-t6",
        "label": "Analyze games: check critical moments >=100cp swing",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d22-t7",
        "label": "Read Ch. 9 Execution Playbook in PDF Handbook",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "pdf"
        }
      }
    ],
    "resourceIds": [
      "lichess-puzzles",
      "lichess-explorer",
      "lichess-analysis",
      "bartholomew-ladder"
    ],
    "focusOpeningIds": [
      "w1",
      "w4",
      "b1",
      "b2"
    ],
    "focusThemes": [
      "zwischenzug",
      "discovered",
      "deflection"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 23,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "1350–1550 Tactics: Discovered Attacks & Zwischenzug",
    "theme": "Intermediate Killer Shots",
    "targetElo": 1468,
    "pdfSection": "Ch. 6 & 9 · Zwischenzug, Deflection & Overload",
    "summary": "This is the EXACT weapon that separates 1200 players from 1500 players: the in-between move (zwischenzug), overloading, deflection, and discovered checks!",
    "keyConcept": "Before making an 'automatic recapture', STOP for 3 seconds and ask: 'Do I have a CHECK or stronger capture FIRST?'",
    "lessonPoints": [
      "Zwischenzug (in-between move): disrupt an obvious recapture with a check or queen attack winning a full piece!",
      "Discovered Attack: align a Rook/Bishop/Queen behind a Knight/Bishop aimed at the enemy King or Queen.",
      "Overloading: identify pieces doing TWO defensive jobs simultaneously—attack one to collapse both!",
      "Deflection: lure a guardian away from a mating square (or hanging queen) with a cheap forcing sac.",
      "Double Check: the King MUST move—the piece cannot be captured or blocked!",
      "Check your SM-2 queue so zero older motifs decay."
    ],
    "goldenRules": [
      "Before recapturing automatically, scan EVERY legal check first!",
      "Always look for overloaded pieces guarding both a mate threat and a piece.",
      "When you spot a discovered check, ask where the front piece can steal the most material."
    ],
    "clockFocus": "Keep a sharp 3-second 'Wait—is there a check first?' pause on EVERY capture sequence—even when down below 3:00!",
    "commonMistake": "Recapturing instantaneously in a tactic trade and missing a crushing intermediate check.",
    "tasks": [
      {
        "id": "d23-t1",
        "label": "Warmup: Lichess Puzzle Streak (stay spotless!)",
        "minutes": 20,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d23-t2",
        "label": "Deep Tactics: 25 discovered/deflection/zwischenzug drills",
        "minutes": 50,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 25
      },
      {
        "id": "d23-t3",
        "label": "Blunder Clinic: 5 missed tactic/zwischenzug games",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d23-t4",
        "label": "Read ChessTempo motif examples (Overload/Interference)",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      },
      {
        "id": "d23-t5",
        "label": "Play 2 Rapid 10+0 games",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d23-t6",
        "label": "Analyze both games for missed intermediate moves",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d23-t7",
        "label": "Quick SM-2 review sweep",
        "minutes": 15,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      }
    ],
    "resourceIds": [
      "lichess-streak",
      "chesstempo-motifs",
      "chessbrah-habits"
    ],
    "focusOpeningIds": [
      "w5",
      "w6",
      "b5"
    ],
    "focusThemes": [
      "zwischenzug",
      "discovered",
      "deflection"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 24,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Converting Winning Positions (Zero Throws!)",
    "theme": "Killer Conversion",
    "targetElo": 1475,
    "pdfSection": "Ch. 9 · Converting +3 Without Throwing",
    "summary": "Winning a queen or rook on move 18 means nothing if you throw it away on move 34! Today teaches ruthless, boring, unstoppable conversion technique.",
    "keyConcept": "Up +3 or more? Switch straight into 'DENY COUNTERPLAY' mode: stop opponent checks, trade queens/pieces evenly, make luft, and win cleanly without fireworks.",
    "lessonPoints": [
      "STOP grabbing extra risky pawns when already up a rook or piece—bring your remaining pieces out!",
      "Offer queen trades aggressively once ahead a full minor piece or more.",
      "Eliminate the opponent's ONE active counter-piece (usually a dangerous knight or rook on the 7th).",
      "Play luft (h3/g3) and guard your king completely before advancing pawns.",
      "Don't get arrogant: treat a +5 position with MORE tactical respect than an equal one!",
      "Finish cleanly with ladder mate or Queen+King box—zero showboating promotions."
    ],
    "goldenRules": [
      "When ahead a piece: trade pieces, stop checks, make luft, keep it boring!",
      "Refuse poisoned flank pawns when you already have a winning advantage.",
      "Never rush moves when winning—spend your clock ensuring zero blunders."
    ],
    "clockFocus": "If you are +4 with >3:00 left, SLOW DOWN to 10–15 seconds per move until the game ends! Almost every blown +5 win happens from speeding up.",
    "commonMistake": "Relaxing after winning a piece, speeding up moves, and blundering back-rank mate or a queen fork.",
    "tasks": [
      {
        "id": "d24-t1",
        "label": "Warmup: 1 Puzzle Storm sprint",
        "minutes": 10,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d24-t2",
        "label": "Tactics: 20 defensive & conversion puzzles",
        "minutes": 40,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 20
      },
      {
        "id": "d24-t3",
        "label": "Blunder Audit: find thrown winning positions from Blitz",
        "minutes": 30,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d24-t4",
        "label": "Re-practice 3 winning endgames cleanly (e01, e03, e18)",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e18"
        }
      },
      {
        "id": "d24-t5",
        "label": "Play 2 Rapid 10+0 games (boring ruthless conversion!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d24-t6",
        "label": "Post-game review: verify eval never dropped once ahead +3",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d24-t7",
        "label": "Naroditsky conversion study video/notes",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-storm",
      "lichess-analysis",
      "naroditsky-speedrun",
      "chesscom-analysis"
    ],
    "focusOpeningIds": [
      "w1",
      "w2",
      "b1"
    ],
    "focusThemes": [
      "defense",
      "backrank",
      "endgame"
    ],
    "focusEndgameIds": [
      "e01",
      "e03",
      "e18"
    ]
  },
  {
    "day": 25,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Defense, Swindles & Queen vs 7th-Rank Pawns",
    "theme": "Never Resign Early!",
    "targetElo": 1480,
    "pdfSection": "Ch. 8 & 9 · Fortresses & Miraculous Saves",
    "summary": "Resigning too early kills dozens of rating points! Today masters the classic stalemate corner (`e22`), winning Queen vs center pawn (`e23`), and miraculous desperado saves (`e24`).",
    "keyConcept": "When worse or down material, trade pawns (NOT pieces!), keep your queen active looking for perpetual checks, and ALWAYS scan for stalemate traps before resigning.",
    "lessonPoints": [
      "Queen vs 7th-Rank Bishop Pawn (`e22`): tuck into the h1/a1 corner—Qxf2?? is immediate STALEMATE!",
      "Queen vs 7th-Rank Center Pawn (`e23`): NO stalemate corner exists—drive king onto e1/d1 and close the net!",
      "Down a Queen & facing mate (`e24`): NEVER resign before scanning every desperado check (`Rf6+` / `Rg2+`)!",
      "Defending against an attack: attack back or blockade, keep pieces defending the king, and stay calm.",
      "Rule against club opponents (<1600): NEVER resign while queens remain or pawns are close to promotion.",
      "Track every half-point saved by tenacious defense—those draws push you across 1500!"
    ],
    "goldenRules": [
      "In a bad position, complicate gently and trade pawns toward fortress draws.",
      "Know the magic stalemate squares: c2/f2 + a1/h1, a7/h7 + wrong-colored bishop.",
      "Never resign at 1000–1500 just for dropping 1 piece—play resilient chess!"
    ],
    "clockFocus": "When defending a lost/worse game, make the opponent PROVE they know the win—stay calm and keep finding checks/threats without burning under 1:00.",
    "commonMistake": "Emotionally resigning down a bishop on move 19 when your opponent still hangs queens and blunders back-rank mate.",
    "tasks": [
      {
        "id": "d25-t1",
        "label": "Warmup: 10 defensive puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d25-t2",
        "label": "Endgame Drill e22: Q vs 7th-Rank Bishop Pawn Draw",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e22"
        }
      },
      {
        "id": "d25-t3",
        "label": "Endgame Drill e23: Q vs 7th-Rank Center Pawn Win",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e23"
        }
      },
      {
        "id": "d25-t4",
        "label": "Endgame Drill e24: Perpetual/Stalemate Save Down a Q!",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e24"
        }
      },
      {
        "id": "d25-t5",
        "label": "Play 2 Rapid 10+0 games (zero early resigns!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d25-t6",
        "label": "Review toughest defensive moments with Stockfish",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d25-t7",
        "label": "Browse Lichess Key Squares & STLCC defense lessons",
        "minutes": 35,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-practice-key-squares",
      "stlcc",
      "bartholomew-ladder"
    ],
    "focusOpeningIds": [
      "b5",
      "b6"
    ],
    "focusThemes": [
      "defense",
      "endgame",
      "mate1"
    ],
    "focusEndgameIds": [
      "e22",
      "e23",
      "e24"
    ]
  },
  {
    "day": 26,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Full 12-Opening Clean-Streak Audit",
    "theme": "Repertoire Lock-In",
    "targetElo": 1485,
    "pdfSection": "Ch. 4–5 · Full 12-Opening Audit",
    "summary": "No weak links left! Today rapidly tests every single opening weapon (`w1`–`w6`, `b1`–`b6`) and plugs any forgotten trap or move-order slip before your final rating climb.",
    "keyConcept": "Mastery = hitting your key trap refutations (Albin, Englund, Vienna Gambit, QGA ...b5, Scholar's Mate, Fried Liver, Elephant Trap, Danish ...d5) with ZERO hesitations.",
    "lessonPoints": [
      "Audit all 6 White weapons: QG (`w1`), London (`w2`), Anti-Englund (`w3`), Vienna (`w4`), Alapin (`w5`), Anti-c6/e6/d5 (`w6`).",
      "Audit all 6 Black weapons: Caro-Kann (`b1`), QGD (`b2`), Anti-London (`b3`), Anti-c4/Nf3 (`b4`), Anti-Traps (`b5`), Anti-Gambits (`b6`).",
      "Any line you slip on today goes straight back into SM-2 spaced review.",
      "Focus strictly on IDEAS (plans + pawn breaks), not blind move-12 rote memorization.",
      "Revisit the printable Opening Cheat Sheet in the Book tab right before your Rapid games.",
      "Play strictly inside your 12-slot system from here to 1500!"
    ],
    "goldenRules": [
      "Zero experimental openings during a rating push!",
      "Know the ONE golden idea of every line even if the opponent deviates on move 4.",
      "Trust your Caro-Kann and QG—they win 62–67% for a reason."
    ],
    "clockFocus": "Check your Rapid move-10 clock today—target entering move 11 with 8:40–9:15 left on the clock!",
    "commonMistake": "Freestyling 1...e5 or 2.d4 e5? nonsense after mastering a 67% Caro-Kann and 62% Queen's Gambit.",
    "tasks": [
      {
        "id": "d26-t1",
        "label": "Warmup: 10 adaptive puzzles",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d26-t2",
        "label": "Opening Audit: White slots w1–w6 trap lines clean sweep",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "w3"
        }
      },
      {
        "id": "d26-t3",
        "label": "Opening Audit: Black slots b1–b6 trap lines clean sweep",
        "minutes": 40,
        "blockType": "opening",
        "route": {
          "tab": "openings",
          "id": "b1"
        }
      },
      {
        "id": "d26-t4",
        "label": "Tactics: 15 mixed high-rating drills",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 15
      },
      {
        "id": "d26-t5",
        "label": "Play 2 Rapid 10+0 games (strictly repertoire lines)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d26-t6",
        "label": "Review opening accuracy + endgame conversion",
        "minutes": 30,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d26-t7",
        "label": "Print/skim Opening Cheat Sheet",
        "minutes": 15,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "cheatsheet"
        }
      }
    ],
    "resourceIds": [
      "lichess-puzzles",
      "lichess-practice-rooks",
      "chesstempo-motifs"
    ],
    "focusOpeningIds": [
      "w1",
      "w2",
      "w3",
      "w4",
      "w5",
      "w6",
      "b1",
      "b2",
      "b3",
      "b4",
      "b5",
      "b6"
    ],
    "focusThemes": [
      "trapped",
      "fork",
      "hanging"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 27,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Time-Trouble Poise & Zero-Panic Protocol",
    "theme": "Beat the Clock!",
    "targetElo": 1490,
    "pdfSection": "Ch. 1 & 9 · Under-2-Minute Survival",
    "summary": "Eliminate your 10.2% timeout rate forever! Learn practical under-2-minute discipline: safe forcing moves, keeping pieces protected, no hallucinated sacrifices.",
    "keyConcept": "Below 2:00 on the 10+0 clock, aim for 80%-good SAFE moves in 2–4 seconds instead of hunting 100%-perfect moves in 30 seconds.",
    "lessonPoints": [
      "Play 'low-complexity' chess in time trouble: safe checks, simple recaptures, king tucked, pieces defended.",
      "NEVER sacrifice a piece under 1:30 unless you can literally SEE checkmate in 1–2 moves.",
      "When ahead on the clock while winning, burn the opponent's clock with safe improving moves.",
      "Use Puzzle Streak for calm focus—one blunder ends the run, mirroring time-trouble stakes!",
      "Avoid random mouse-slip premoves in tactical positions; only premove obvious recaptures.",
      "Take one deep exhale if your clock flashes red—panic causes 90% of flag blunders."
    ],
    "goldenRules": [
      "Good move played fast > perfect move that flags you.",
      "At <1:30 left: defend, check, trade safely, keep your king off the open file.",
      "Zero wild sacrifices with under 90 seconds on the clock."
    ],
    "clockFocus": "Review your clock curve in every game today: NEVER let >60s tick away on a single middlegame move!",
    "commonMistake": "Freezing for 90 seconds in an equal position and collapsing into 0:15 blitz panic.",
    "tasks": [
      {
        "id": "d27-t1",
        "label": "Warmup: Lichess Puzzle Streak (calm pressure)",
        "minutes": 20,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d27-t2",
        "label": "Tactics: 25 practical mixed puzzles (30s soft limit)",
        "minutes": 40,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 25
      },
      {
        "id": "d27-t3",
        "label": "Blunder Clinic: inspect your timeout & <1:00 Blitz games",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d27-t4",
        "label": "Quick Endgame Safety Drills (e04, e17, e21)",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e17"
        }
      },
      {
        "id": "d27-t5",
        "label": "Play 2 Rapid 10+0 games (strict 60s max per move!)",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d27-t6",
        "label": "Analyze games: verify clock >=2:00 at move 30",
        "minutes": 35,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d27-t7",
        "label": "STLCC / Analysis Board deep dive on 1 complex game",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-streak",
      "lichess-analysis",
      "stlcc"
    ],
    "focusOpeningIds": [
      "w2",
      "b3"
    ],
    "focusThemes": [
      "hanging",
      "backrank",
      "mate1"
    ],
    "focusEndgameIds": [
      "e04",
      "e17",
      "e21"
    ]
  },
  {
    "day": 28,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Woodpecker Cycle 3: Match Your 1527 Tactics Peak!",
    "theme": "Peak Pattern Speed",
    "targetElo": 1495,
    "pdfSection": "Ch. 6 · Woodpecker Cycle 3 Benchmark",
    "summary": "Your Chess.com Tactics Peak is already 1527! Today's Woodpecker Cycle 3 turns every key fork, pin, mate, and deflection into instant reflex—closing the gap between puzzle rating and live Rapid Elo.",
    "keyConcept": "Cycle 3 target: fly through the entire set in under HALF your Cycle 1 time at 90%+ accuracy!",
    "lessonPoints": [
      "Notice how patterns that took 45 seconds on Day 8 now scream off the screen in 3–5 seconds!",
      "Pair Cycle 3 with 2 crisp Puzzle Storm sprints to verify fast visual scanning.",
      "Translate that exact instant radar straight into your 2 Rapid 10+0 games today.",
      "Focus on calm confidence: you have drilled 250+ tactics, 24 endgames, 12 openings, and your own Blitz blunders!",
      "Avoid overplaying when hot—stop after 2 quality Rapid games so you peak fresh.",
      "Review any remaining single-digit SM-2 lapses cleanly."
    ],
    "goldenRules": [
      "Instant pattern recognition frees your 10+0 clock for deep endgame & defense thinking.",
      "Stop playing when tired—protect your focus and peak form.",
      "Trust the patterns you wired over the past 28 days."
    ],
    "clockFocus": "Use your lightning pattern vision to play routine tactics in 5–8s and invest saved minutes into checking opponent counterplay.",
    "commonMistake": "Confusing fast recognition with sloppy guessing—verify mate/hanging pieces with a 2-second sanity check!",
    "tasks": [
      {
        "id": "d28-t1",
        "label": "Warmup: 2 Puzzle Storm sprints (beat personal best!)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d28-t2",
        "label": "Woodpecker Cycle 3: Crush Cycle 1 time (<50%!) at 90%+",
        "minutes": 45,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "woodpecker"
        },
        "targetCount": 30
      },
      {
        "id": "d28-t3",
        "label": "Blunder Check: re-solve your 5 toughest personal blunders",
        "minutes": 25,
        "blockType": "blunder",
        "route": {
          "tab": "train",
          "sub": "blunders"
        },
        "targetCount": 5
      },
      {
        "id": "d28-t4",
        "label": "Play 2 Rapid 10+0 peak-push games",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d28-t5",
        "label": "Deep analysis + log Day 28 Rapid Check-In",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d28-t6",
        "label": "Watch 1 high-level Naroditsky Rapid thought-process clip",
        "minutes": 40,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "resources"
        }
      }
    ],
    "resourceIds": [
      "lichess-storm",
      "naroditsky-speedrun"
    ],
    "focusOpeningIds": [
      "w4",
      "b1"
    ],
    "focusThemes": [
      "fork",
      "mate2",
      "zwischenzug",
      "discovered"
    ],
    "focusEndgameIds": []
  },
  {
    "day": 29,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Championship Simulation & Deep Self-Audit",
    "theme": "Tournament Discipline",
    "targetElo": 1498,
    "pdfSection": "Ch. 9 · Pre-1500 Dress Rehearsal",
    "summary": "Simulate a real 3-game tournament session (with short 5-min resets between games!). Full CCT protocol, strict opening repertoire, clock checks, and honest self-review.",
    "keyConcept": "Treat each Rapid 10+0 game like a real classical match: zero distractions, phone face-down, 5-minute reset between games, no instant rage-rematching!",
    "lessonPoints": [
      "Play at most 3 high-quality Rapid games today (with a mandatory 5-minute reset between games).",
      "Log your accuracy, castling move, clock at move 20/30, and biggest swing for ALL 3 games.",
      "Compare today's checkmate-loss % and <=20-move-loss % against your Day 1 baseline (36.3% / 26.8%)!",
      "Drill your 1 favorite White endgame (`e15` Lucena) and 1 Black save (`e14` Philidor) before queuing.",
      "Close every remaining due card inside your SM-2 spaced review queue.",
      "Sleep well and stay calm before Day 30!"
    ],
    "goldenRules": [
      "No instant rematch button—take 5 minutes to breathe and reset.",
      "Quiet room, zero side tabs, zero Blitz distractions.",
      "Win or lose, grade every game by decision quality (CCT + clock), NOT just Elo +/-."
    ],
    "clockFocus": "Hit your golden 10+0 benchmarks across all 3 simulation games: 8:30+ at move 10, 5:30+ at move 20, 2:30+ at move 30!",
    "commonMistake": "Queueing game #3 immediately while frustrated after a tough loss in game #2.",
    "tasks": [
      {
        "id": "d29-t1",
        "label": "Warmup: Lichess Puzzle Streak (calm focus)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d29-t2",
        "label": "Endgame Tune-Up: e14 Philidor & e15 Lucena sharp reps",
        "minutes": 25,
        "blockType": "endgame",
        "route": {
          "tab": "train",
          "sub": "endgames",
          "id": "e14"
        }
      },
      {
        "id": "d29-t3",
        "label": "Play 3 Tournament-Style 10+0 Rapid games (5-min breaks!)",
        "minutes": 70,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 3
      },
      {
        "id": "d29-t4",
        "label": "Deep Stockfish audit of all 3 games (log every swing)",
        "minutes": 55,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d29-t5",
        "label": "Clear full SM-2 review queue",
        "minutes": 25,
        "blockType": "tactics",
        "route": {
          "tab": "train",
          "sub": "tactics"
        }
      },
      {
        "id": "d29-t6",
        "label": "Update Rapid Rating Check-In & inspect progress chart",
        "minutes": 20,
        "blockType": "read",
        "route": {
          "tab": "today"
        }
      }
    ],
    "resourceIds": [
      "lichess-streak",
      "lichess-practice-rooks",
      "bartholomew-ladder"
    ],
    "focusOpeningIds": [
      "w1",
      "w2",
      "b1",
      "b2"
    ],
    "focusThemes": [
      "hanging",
      "endgame",
      "defense",
      "personal"
    ],
    "focusEndgameIds": [
      "e14",
      "e15"
    ]
  },
  {
    "day": 30,
    "week": 4,
    "weekTitle": "1500 Execution & Peak Push",
    "title": "Day 30 Graduation: 1500 Calibration & Maintenance",
    "theme": "Play Like 1500 Every Day",
    "targetElo": 1500,
    "pdfSection": "Ch. 10 · 1500 Benchmark & Maintenance Plan",
    "summary": "You completed the full 30-day structured roadmap from 800-Blitz chaos to disciplined 1500-Rapid execution! Lock in your final rating check-in and ongoing 35-min/day maintenance routine.",
    "keyConcept": "Sustaining 1500+ (and climbing toward 1700!) only takes a tight daily habit: 10 min tactics, 1 Rapid 10+0 game with CCT, 10 min honest analysis—NO Blitz spam.",
    "lessonPoints": [
      "Record your Day 30 metrics: Rapid rating, average accuracy, <=20-move loss %, checkmate-loss %, and timeout %.",
      "Import your newest 10+0 Rapid games into the Analyze tab to generate fresh personal blunder puzzles!",
      "Ongoing Maintenance Plan (35 min/day): 5 warmup puzzles + 1 focused 10+0 Rapid game + 10 min Stockfish review.",
      "Weekly tune-up (once/week): 1 Woodpecker sprint + 2 endgame drills + review weakest opening slot.",
      "Only re-introduce 5+0 Blitz AFTER your Rapid stabilizes comfortably above 1500 for 2+ weeks.",
      "Download/archive your printable PDF Study Handbook for future reference before every tournament."
    ],
    "goldenRules": [
      "Quality beats volume forever: 1 analyzed Rapid game > 20 tilted Blitz games.",
      "Keep your 12-opening repertoire locked until 1700+—deepen plans instead of switching!",
      "Every time you reach a plateau, re-run a 10-day Personal Blunder + Woodpecker cycle."
    ],
    "clockFocus": "Final exam pacing: enter move 10 at 8:40+, move 20 at 5:30+, move 30 at 2:30+, and keep zero timeouts!",
    "commonMistake": "Celebrating Day 30 by sliding straight back into 3+0/3+2 tilted Blitz marathons!",
    "tasks": [
      {
        "id": "d30-t1",
        "label": "Warmup: 10 crisp tactical puzzles (CCT sharp!)",
        "minutes": 15,
        "blockType": "warmup",
        "route": {
          "tab": "train",
          "sub": "tactics"
        },
        "targetCount": 10
      },
      {
        "id": "d30-t2",
        "label": "Graduation Match: 2 focused 10+0 Rapid games",
        "minutes": 45,
        "blockType": "games",
        "route": {
          "tab": "train",
          "sub": "coach"
        },
        "targetCount": 2
      },
      {
        "id": "d30-t3",
        "label": "Full Stockfish Post-Game Review of both games",
        "minutes": 40,
        "blockType": "review",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d30-t4",
        "label": "Import your latest games & refresh personal blunder bank",
        "minutes": 30,
        "blockType": "blunder",
        "route": {
          "tab": "analyze"
        }
      },
      {
        "id": "d30-t5",
        "label": "Review 30-Day Progress Scorecard & log final rating",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "today"
        }
      },
      {
        "id": "d30-t6",
        "label": "Download/bookmark Printable PDF Handbook & Cheat Sheet",
        "minutes": 25,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "pdf"
        }
      },
      {
        "id": "d30-t7",
        "label": "Pick next 30-day goal (1500 -> 1700 Maintenance plan)",
        "minutes": 30,
        "blockType": "read",
        "route": {
          "tab": "book",
          "sub": "reader"
        }
      }
    ],
    "resourceIds": [
      "lichess-analysis",
      "chesscom-analysis"
    ],
    "focusOpeningIds": [
      "w1",
      "w4",
      "b1",
      "b2"
    ],
    "focusThemes": [
      "hanging",
      "fork",
      "backrank",
      "endgame",
      "personal"
    ],
    "focusEndgameIds": [
      "e06",
      "e14",
      "e15",
      "e17"
    ]
  }
];
