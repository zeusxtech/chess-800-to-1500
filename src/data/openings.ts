import type { OpeningModule } from '../lib/types';

// Auto-generated & verified via python-chess + Stockfish — do not hand-edit moves.
export const OPENINGS: OpeningModule[] = [
  {
    "id": "w1",
    "side": "white",
    "slot": 1,
    "name": "Queen's Gambit",
    "shortName": "QGD/QGA",
    "eco": "D06–D63",
    "badge": "Weapon · 56–70% Win",
    "bharatStats": {
      "games": 26,
      "wins": 16,
      "losses": 9,
      "draws": 1,
      "winRate": 62,
      "verdict": "weapon",
      "note": "Combined QGD (9W-7L, 56%) + QGA (7W-2L-1D, 70%) is your #1 White scoring engine."
    },
    "whyItWorks": "2.c4 immediately fights Black's d5 anchor without leaving White passive. Even in quiet structures, White keeps central space, clear plans (Exchange minority attack or e4 center), and minimal early mate risk.",
    "goldenRules": [
      "Play 2.c4 against 1...d5 every time—never drift into aimless 2.Nf3/3.e3 Queen's Pawn setups.",
      "In QGA (2...dxc4), recover c4 smoothly with e3+Bxc4 or 3.Nf3/3.e4 without panic.",
      "In QGD Exchange, lock down the minority attack plan: Rb1, b4, b5 creating a weak c6/d5 target.",
      "Always play ...h3 or tuck the king with O-O before launching queenside pawns."
    ],
    "coreIdeas": [
      "Trade c-pawn for Black's center pawn d5 to build an e4+d4 majority or open the c-file.",
      "Use Bf4 or Bg5 pinning the f6 knight to pressure d5 indirectly.",
      "Connect rooks on d1/c1 or prepare a timely e4 break when Black plays passively."
    ],
    "avoidMoves": [
      "Hanging the c4 pawn without a concrete tactic or delaying O-O past move 10.",
      "Mindless early Queen excursions (e.g., Qa4+ before Black commits).",
      "Allowing ...e5 uncontested when your king is still stuck on e1."
    ],
    "dayRef": 9,
    "pdfChapter": "Ch. 4 — White Weapon #1: Queen's Gambit",
    "freeResourceIds": [
      "lichess-explorer",
      "hanging-pawns",
      "naroditsky-speedrun"
    ],
    "lines": [
      {
        "id": "w1-l1",
        "name": "QGD Exchange: Minority Attack Blueprint",
        "description": "The cleanest, lowest-theory way to crush passive QGD setups with a permanent structural plan.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "e6",
          "Nc3",
          "Nf6",
          "cxd5",
          "exd5",
          "Bg5",
          "c6",
          "e3",
          "Be7",
          "Bd3",
          "O-O",
          "Qc2",
          "Nbd7",
          "Nf3",
          "Re8",
          "O-O"
        ],
        "notes": {
          "0": "Claim central space immediately and open the dark-squared bishop.",
          "1": "Black stakes a classical central claim on d5.",
          "2": "The Queen's Gambit: attack Black's d5 anchor to earn central control.",
          "3": "Solid Queen's Gambit Declined—keeps d5 defended.",
          "4": "Develop naturally and add pressure to d5.",
          "5": "Black completes classical kingside knight development.",
          "6": "Exchange Variation! Fix the pawn structure early so you always know your exact plan.",
          "7": "If Black recaptures Nxd5, play 5.e4! seizing the full center.",
          "8": "Pin the f6 knight—remember Black's d5 pawn and e6 structure make the pin annoying.",
          "9": "Typical QGD reinforcement, creating the exact c6 target our minority attack hits later.",
          "10": "Solidify d4 and open the f1-bishop to d3.",
          "12": "Aim straight at h7—classic Carlsbad formation.",
          "14": "Connect the bishop and queen along the b1-h7 diagonal to discourage ...Bf5.",
          "16": "Finish kingside development; Nge2+f3+e4 is an advanced alternative.",
          "18": "King tucked safely! Next plan: Rab1, b4-b5 to fracture Black's c6 pawn."
        },
        "keyPlan": "Play Rab1, b4, and b5 to create an isolated/backward pawn on c6 or d5 while keeping your king safe.",
        "goalPositionNote": "Ideal Carlsbad tabiya after 10.O-O: zero tactical holes, active pieces, automatic plan."
      },
      {
        "id": "w1-l2",
        "name": "QGA Accepted: 3.Nf3 Main & Quick Recovery",
        "description": "Your 70% Blitz weapon—Black takes the pawn, White reclaims it easily with a strong center.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "dxc4",
          "Nf3",
          "Nf6",
          "e3",
          "e6",
          "Bxc4",
          "c5",
          "O-O",
          "a6",
          "Qe2",
          "b5",
          "Bd3",
          "Bb7",
          "Rd1"
        ],
        "notes": {
          "3": "Queen's Gambit Accepted: Black releases the center temporarily for the c4 pawn.",
          "4": "Smartest anti-trap order: prevents 3...e5 counterstrike and prepares e3+Bxc4.",
          "5": "Developing toward the center.",
          "6": "Immediately targets the c4 pawn—Black cannot profitably hold it with ...b5 (4.a4!).",
          "8": "Pawn regained cleanly with a lead in development and open kingside castling.",
          "9": "Black's standard strike against White's d4 pawn.",
          "10": "Castle before playing tricks! Safety kills <=20-move losses.",
          "12": "Protects c4, prepares Rd1 X-raying Black's queen, and supports e4.",
          "14": "Drop back to the prime diagonal aimed at h7 and supporting e4.",
          "16": "Huge positional edge in development: Black's king is still uncastled on e8."
        },
        "keyPlan": "Castle by move 6, put the rook on d1 against Black's queen, and expand with e4 or dxc5.",
        "goalPositionNote": "Ahead in development with central control and Rd1 staring down Black's queen."
      },
      {
        "id": "w1-l3",
        "name": "Slav Defense: Quiet 4.e3 / Exchange Solid",
        "description": "Stops Black's Slav from getting free counterplay while keeping an effortless structure.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "c6",
          "Nf3",
          "Nf6",
          "Nc3",
          "dxc4",
          "a4",
          "Bf5",
          "e3",
          "e6",
          "Bxc4",
          "Bb4",
          "O-O",
          "O-O",
          "Qe2"
        ],
        "notes": {
          "3": "Slav Defense: defends d5 while keeping the light-squared bishop free to reach f5.",
          "4": "Flexible development; avoids early tactical surprises.",
          "7": "Main Slav capture threatening ...b5 to defend c4.",
          "8": "Crucial Slav move! Stops ...b5 cold before recapturing the pawn.",
          "9": "Black's best square for the light-squared bishop.",
          "10": "Prepare Bxc4 and castle smoothly.",
          "12": "Material equal with balanced development.",
          "14": "Safe castling before any central skirmishes.",
          "16": "Prevents tactics on c3 and gets ready to play e4 with central space!"
        },
        "keyPlan": "Meet ...dxc4 with a4 immediately, castle quickly, then prepare the e4 central push.",
        "goalPositionNote": "Classic equal-plus Slav setup with e4 ready and both bishops active."
      },
      {
        "id": "w1-l4",
        "name": "Albin Countergambit Trap (REFUTATION!)",
        "description": "Punish 2...e5?! without falling for the infamous Lasker knight-underpromotion trap!",
        "moves": [
          "d4",
          "d5",
          "c4",
          "e5",
          "dxe5",
          "d4",
          "Nf3",
          "Nc6",
          "Nbd2",
          "Bg4",
          "h3",
          "Bxf3",
          "Nxf3",
          "Bb4+",
          "Bd2",
          "Qe7",
          "g3",
          "O-O-O",
          "Bg2"
        ],
        "isTrap": true,
        "trapWarnPly": 6,
        "notes": {
          "3": "Albin Countergambit: Black sacrifices a pawn hoping for a chaotic kingside attack or trap.",
          "4": "Simply take the central pawn—never play 3.e3?! passively.",
          "5": "Black tries to cramp White; NEVER play 4.e3?? allowing 4...Bb4+ 5.Bd2 dxe3! (Lasker Trap: 6.Bxb4 exf2+ 7.Ke2 fxg1=N+!).",
          "6": "Safe refutation! Attack d4 with Nf3 instead of touching the e-pawn.",
          "7": "Black guards e5 and prepares ...Bb4+ or ...Bg4.",
          "8": "Solid move preparing Nb3 to round up d4 and side-stepping awkward pins.",
          "10": "Immediately ask the bishop the question and secure the bishop pair.",
          "12": "Clean recapture keeping both bishops and an extra pawn.",
          "14": "Block calmly—no need to expose the king.",
          "16": "Prepare Bg2 fianchetto eyeing the queenside where Black's king wants to hide.",
          "18": "Up a clean pawn with a monster g2-bishop pointing straight at Black's castled king!"
        },
        "keyPlan": "Against 2...e5, take dxe5 and develop Nf3 + Nbd2 + g3 + Bg2. NEVER play 4.e3??.",
        "goalPositionNote": "White is solidly up a pawn with the bishop pair and devastating Bg2 pressure."
      },
      {
        "id": "w1-l5",
        "name": "QGA Early ...b5? Greedy Trap Punished",
        "description": "What to do immediately when a 900–1300 opponent tries to cling to the c4 pawn.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "dxc4",
          "e3",
          "b5",
          "a4",
          "c6",
          "axb5",
          "cxb5",
          "Qf3",
          "Nc6",
          "Qxc6+",
          "Bd7",
          "Qb7"
        ],
        "isTrap": true,
        "trapWarnPly": 5,
        "notes": {
          "4": "Opening the light-squared bishop immediately targets the c4 pawn.",
          "5": "TRAP / GREED! Black tries to hang onto the c4 pawn with ...b5 instead of developing.",
          "6": "Immediate punishment! Strike the base of the pawn chain right away.",
          "7": "Black compounds the mistake trying to support b5 with c6 (...a6 runs into axb5 axb5 Rxa8!).",
          "8": "Crack open the a-file and clear the h1-a8 diagonal!",
          "10": "CRUSHING FORK! Unstoppable attack straight down the diagonal at Black's rook on a8!",
          "11": "Black sacrifices the knight on c6 just to avoid losing the full rook immediately.",
          "12": "Free knight with check!",
          "14": "White is up a clean piece with total queenside domination (+2.5+ and winning)."
        },
        "keyPlan": "Against 3...b5, strike instantly with 4.a4! c6 5.axb5 cxb5 6.Qf3! — winning a piece or full rook on a8.",
        "goalPositionNote": "White wins a full piece cleanly right out of the opening!"
      }
    ]
  },
  {
    "id": "w2",
    "side": "white",
    "slot": 2,
    "name": "Structured London System",
    "shortName": "London",
    "eco": "D02",
    "badge": "Fix · Replaces 44% Drift",
    "bharatStats": {
      "games": 39,
      "wins": 17,
      "losses": 21,
      "draws": 1,
      "winRate": 44,
      "verdict": "fix",
      "note": "Generic Queen's Pawn (17W-21L-1D, 44%) bled Elo from passive play. Use structured London plans instead."
    },
    "whyItWorks": "Gives you an ultra-safe, repeatable pyramid (d4-Bf4-e3-Nf3-c3) against almost any Black setup—fixing your aimless Queen's Pawn middlegame drift while teaching concrete outpost control on e5.",
    "goldenRules": [
      "Never play on autopilot if Black hits b2 with ...c5 and ...Qb6—meet it with Qb3 or Qc1/c3!",
      "Always tuck the bishop onto h2 after ...h6 or ...Nh5/Bd6; never drop it carelessly.",
      "Land your knight on e5 supported by f4/d4 pawns and fight for the kingside.",
      "Castle before pushing h4-h5 or throwing pawns forward."
    ],
    "coreIdeas": [
      "Build the d4-e3-c3 stone triangle freeing the dark-squared bishop on f4 BEFORE e3.",
      "Plant a knight on e5, supported by d4 and f4 (after Nd2-f3 or Bd3-g3).",
      "Play Nbd2 (NOT Nc3!) so you can support c3 and recapture on c3 or e4."
    ],
    "avoidMoves": [
      "Playing 2.e3?? locking in the dark-squared bishop on c1.",
      "Blindly premoving Bf4-e3-Nf3-Bd3 while leaving b2 hanging to ...Qb6.",
      "Accepting a passive position after ...Bd6 without contesting the e-file or e5."
    ],
    "dayRef": 10,
    "pdfChapter": "Ch. 4 — White System #2: Structured London",
    "freeResourceIds": [
      "naroditsky-speedrun",
      "hanging-pawns",
      "gotham-openings"
    ],
    "lines": [
      {
        "id": "w2-l1",
        "name": "Classical London vs ...d5/...Nf6/...e6",
        "description": "The clean textbook London pyramid seizing the permanent e5 outpost.",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "Nf6",
          "e3",
          "e6",
          "Nf3",
          "c5",
          "c3",
          "Nc6",
          "Nbd2",
          "Bd6",
          "Bg3",
          "O-O",
          "Bd3",
          "Re8",
          "Ne5"
        ],
        "notes": {
          "2": "Develop the dark-squared bishop OUTSIDE the pawn chain before playing e3!",
          "4": "Reinforce d4 and prepare Bd3.",
          "6": "Solid development protecting d5 and controlling e5.",
          "7": "Black's most natural counter-strike attacking d4.",
          "8": "The London triangle! Keep d4 rock solid (dxc5 is rarely necessary).",
          "10": "Much better than Nc3 here—c3 stays supported and protects the e4/c4 squares.",
          "12": "Don't take Bxd6 unless tactical! Pull back to g3: if Bxg3 hxg3 opens the h-file for our rook!",
          "14": "Aim at h7 and prepare Ne5.",
          "16": "The signature London clamp! Next ideas: f4 cement, Qf3, and a direct kingside attack."
        },
        "keyPlan": "Drop Bf4-g3 on ...Bd6 (if ...Bxg3, hxg3 opens the h-file!), then plant Ne5 backed by f4.",
        "goalPositionNote": "Textbook London outpost on e5 with safe center and clear attacking plan."
      },
      {
        "id": "w2-l2",
        "name": "Meeting Early ...c5 & ...Qb6 Counterplay",
        "description": "Stop premoving! Here is the exact antidote when Black targets b2 with ...Qb6.",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "c5",
          "e3",
          "Nc6",
          "c3",
          "Qb6",
          "Qb3",
          "c4",
          "Qc2",
          "Bf5",
          "Qc1",
          "Nf6",
          "Nd2",
          "e6",
          "Ngf3",
          "Be7"
        ],
        "isTrap": true,
        "trapWarnPly": 11,
        "notes": {
          "7": "Black tests whether you are premoving! Both d4 and b2 are eyed.",
          "8": "Exact answer: offer the queen trade! If Qxb3 axb3 opens the a-file for White's rook.",
          "10": "Calm retreat staying safe and eyeing e4.",
          "11": "TRAP ALERT! 6...Bf5? tries to deflect your queen from b2! NEVER play 7.Qxf5?? Qxb2! losing your a1-rook.",
          "12": "Calm, exact defense! Retreating to c1 keeps b2 glued shut—and wait: b5/Nf3/e4 prepares counterplay.",
          "14": "Solid knight development keeping c3 and e4 backed up.",
          "16": "Safe, harmonious London setup with zero hanging pawns—castle next!"
        },
        "keyPlan": "Against ...Qb6, always answer with Qb3! After ...c4 Qc2 Bf5, play Qc1 (protecting b2!) — NEVER grab Qxf5?? Qxb2.",
        "goalPositionNote": "Solid queen retreat keeps b2 defended with zero tactical disasters."
      },
      {
        "id": "w2-l3",
        "name": "London vs King's Indian Setup (...Nf6/...g6)",
        "description": "Solidify with h3 and c3, stop ...Nh5 trades, and expand in the center.",
        "moves": [
          "d4",
          "Nf6",
          "Bf4",
          "g6",
          "e3",
          "Bg7",
          "Nf3",
          "O-O",
          "h3",
          "d6",
          "Be2",
          "Nbd7",
          "O-O",
          "b6",
          "c3",
          "Bb7",
          "Nbd2"
        ],
        "notes": {
          "3": "Black prepares a kingside fianchetto aiming down the h8-a1 diagonal.",
          "8": "Super smart London habit! Gives the f4-bishop a safe retreat on h2 against ...Nh5.",
          "10": "Solid bishop placement avoiding ...Nh5 tactics and keeping e5/d4 flexible.",
          "12": "Castle cleanly before starting central or queenside expansion.",
          "14": "Lock the center triangle and leave zero hanging pawns.",
          "16": "Complete harmony—next plan is a4/Bh2/Re1 pushing for e4 or queenside space."
        },
        "keyPlan": "Play h3 early to preserve the dark-squared bishop on h2, keep c3 solid, and castle safely.",
        "goalPositionNote": "Rock-solid anti-KID London shell with zero tactical vulnerabilities."
      },
      {
        "id": "w2-l4",
        "name": "Symmetric ...Bf5 London: Seize the e5 Square",
        "description": "Beat mirror-image London players by targeting b7 early with c4 and Qb3!",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "Bf5",
          "c4",
          "e6",
          "Nc3",
          "c6",
          "Qb3",
          "Qb6",
          "c5",
          "Qxb3",
          "axb3",
          "Nd7",
          "b4",
          "Ngf6",
          "b5"
        ],
        "notes": {
          "3": "Black mirrors your bishop development—so b7 is immediately undefended!",
          "4": "Punish early ...Bf5! Transpose into a sharp Queen's Gambit style attack on b7.",
          "6": "Put maximum pressure on d5 while keeping b7 in mind.",
          "8": "Direct attack on b7—most club players feel instant discomfort here.",
          "10": "Gain space, close the diagonal, and offer a favorable queen trade.",
          "12": "Recapture opening the a-file straight toward Black's a7 pawn!",
          "14": "Launch the automatic minority attack on the queenside.",
          "16": "Huge positional pressure with b5 cracking open the queenside files."
        },
        "keyPlan": "Don't sleepwalk after 2...Bf5! Hit the weakened b7 square immediately with 3.c4 and Qb3.",
        "goalPositionNote": "White owns the open a-file and a rolling b4-b5 queenside attack."
      }
    ]
  },
  {
    "id": "w3",
    "side": "white",
    "slot": 3,
    "name": "Anti-Englund & Early d4 Traps",
    "shortName": "Anti-d4 Traps",
    "eco": "A40–A52 / A80",
    "badge": "Weapon · 71% vs Englund",
    "bharatStats": {
      "games": 7,
      "wins": 5,
      "losses": 2,
      "draws": 0,
      "winRate": 71,
      "verdict": "weapon",
      "note": "Strong 71% vs Englund already—memorize the exact Qb4+ refutation to make it 95%!"
    },
    "whyItWorks": "Club players between 800 and 1500 constantly try cheap 1.d4 gambits (Englund, Budapest, Benoni, Dutch). Knowing just 6 clean moves kills their trick completely and leaves you up a pawn or huge space.",
    "goldenRules": [
      "Against Englund 1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+, ALWAYS block with 5.Bd2! Qxb2 6.Nc3!",
      "Never play 6.Bc3?? allowing 6...Bb4 winning your bishop and rook!",
      "Against Budapest 1.d4 Nf6 2.c4 e5 3.dxe5 Ng4, develop Nf3 + Bf4 + e3 calmly.",
      "Against 1.d4 c5 (Benoni), push 2.d5 immediately claiming a free space edge."
    ],
    "coreIdeas": [
      "Defend calmly instead of desperately hanging onto extra garbage pawns.",
      "Trade into open positions where your lead in development crushes the gambiteer.",
      "Exploit premature Queen moves (Qe7/Qb4) with Nc3-Rb1 or Nd5 tempi."
    ],
    "avoidMoves": [
      "6.Bc3?? vs Englund (runs straight into 6...Bb4!).",
      "Getting greedy with f4/g4 weakening your king before castling.",
      "Ignoring ...Nb4 threats when Black's queen visits b2."
    ],
    "dayRef": 10,
    "pdfChapter": "Ch. 4 — White Weapon #3: Anti-Englund & d4 Tricks",
    "freeResourceIds": [
      "lichess-explorer",
      "gotham-openings"
    ],
    "lines": [
      {
        "id": "w3-l1",
        "name": "Englund Gambit Main Trap (REFUTED!)",
        "description": "The single most famous club trap after 1.d4—completely busted by 6.Nc3! and 8.Rb1!.",
        "moves": [
          "d4",
          "e5",
          "dxe5",
          "Nc6",
          "Nf3",
          "Qe7",
          "Bf4",
          "Qb4+",
          "Bd2",
          "Qxb2",
          "Nc3",
          "Bb4",
          "Rb1",
          "Qa3",
          "Nd5",
          "Bxd2+",
          "Qxd2",
          "Kd8",
          "Ng5"
        ],
        "isTrap": true,
        "trapWarnPly": 9,
        "notes": {
          "1": "Englund Gambit! Black hopes to trick you into dropping the b2 pawn or mating on c1.",
          "2": "Accept the free pawn confidently.",
          "5": "Preparing ...Qb4+ double-attacking King, f4-bishop, and b2.",
          "6": "Develop naturally—don't panic at the check!",
          "7": "The famous fork! Check + attack f4 + attack b2.",
          "8": "Safe retreat saving the bishop. NEVER block passively with Qd2 if worried, Bd2 is even better!",
          "9": "TRAP TRIGGER: Black greedily snatches b2. NEVER play 6.Bc3?? (6...Bb4! wins on the spot!).",
          "10": "The crushing refutation! Defends nothing on b2? Actually protects a1 via Rb1 threat and prepares Nb5/Nd5!",
          "11": "Black tries to pin the knight—right into the buzzsaw!",
          "12": "Attack the queen with tempo!",
          "14": "Threatening Nxc7+ forking King and Rook AND Bxd2 is useless!",
          "16": "Threatening Qg5+ and Nxc7+ with total devastation.",
          "18": "Black's king is stranded on d8, development zero—White is completely winning (+4.5)!"
        },
        "keyPlan": "Memorize: 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Nc3! Bb4 7.Rb1! Qa3 8.Nd5! — you crush the Englund every time.",
        "goalPositionNote": "Total domination: Black's king loses castling rights and White attacks f7/c7 simultaneously."
      },
      {
        "id": "w3-l2",
        "name": "Englund 2...Nc6 / 3...d6 Alternative",
        "description": "Calm solid development when Black skips ...Qb4+ and just plays for open lines.",
        "moves": [
          "d4",
          "e5",
          "dxe5",
          "d6",
          "Nf3",
          "Nc6",
          "Bf4",
          "Bg4",
          "Nbd2",
          "dxe5",
          "Nxe5",
          "Nxe5",
          "Bxe5"
        ],
        "notes": {
          "3": "Black offers a second pawn to open the d-file.",
          "4": "Just develop normally—no need to be greedy with exd6.",
          "6": "Put the bishop outside the chain and control e5.",
          "8": "Solid defense of f3 avoiding doubled f-pawns.",
          "10": "Simplifies straight into a clean pawn-up position with zero threats.",
          "12": "Up a healthy pawn with active bishop and easy e3-Be2-O-O."
        },
        "keyPlan": "Stay calm, develop pieces, simplify when ahead a pawn.",
        "goalPositionNote": "Clean extra pawn with zero tactical headaches."
      },
      {
        "id": "w3-l3",
        "name": "Budapest Gambit Refuted (1.d4 Nf6 2.c4 e5)",
        "description": "Take the pawn, sidestep cheap ...Ng4/...Bc5 tricks, and seize total central control.",
        "moves": [
          "d4",
          "Nf6",
          "c4",
          "e5",
          "dxe5",
          "Ng4",
          "Bf4",
          "Nc6",
          "Nf3",
          "Bb4+",
          "Nbd2",
          "Qe7",
          "a3",
          "Ngxe5",
          "Nxe5",
          "Nxe5",
          "e3"
        ],
        "notes": {
          "3": "Budapest Gambit: Black sacrifices e5 to jump into g4.",
          "4": "Always take the pawn—keeping tension isn't needed.",
          "6": "Best move! Protects e5 comfortably and develops a piece.",
          "9": "Typical check forcing a block.",
          "10": "Solid block—remember NEVER allow ...Nxf2 or lose the bishop pair cheaply.",
          "12": "Ask the bishop immediately! Note 14.axb4?? Nd3# smothered mate—WATCH OUT!",
          "14": "CRITICAL TRAP AVOIDED: Never take axb4 if Nd3# is hanging! Capture Nxe5 cleanly first.",
          "16": "Now b4 is unpinned and Black has no tricks; White develops Be2 + O-O with huge harmony."
        },
        "keyPlan": "Meet 2...e5 3.dxe5 Ng4 with Bf4, Nf3, Nbd2. Watch out for the classic ...Nd3# smothered-mate motif!",
        "goalPositionNote": "Safe center, bishop pair threat, zero mate traps left for Black."
      },
      {
        "id": "w3-l4",
        "name": "Early Benoni (1.d4 c5): Claim Free Space",
        "description": "Push 2.d5 immediately and punish Black's cramped position.",
        "moves": [
          "d4",
          "c5",
          "d5",
          "e6",
          "c4",
          "exd5",
          "cxd5",
          "d6",
          "Nc3",
          "g6",
          "e4",
          "Bg7",
          "Nf3",
          "Nf6",
          "h3",
          "O-O",
          "Bd3"
        ],
        "notes": {
          "2": "Golden rule vs 1...c5: grab space with d5 right away!",
          "4": "Build the mighty Benoni pawn wedge c4-d5.",
          "6": "Modern Benoni structure: White owns a huge central majority and e4 push.",
          "10": "Full dream center (e4 + d5)! Black is cramped.",
          "14": "Classic prophylactic move stopping ...Bg4 pins against your d5 pawn.",
          "16": "Ready to castle and roll e5 in the center."
        },
        "keyPlan": "Push d5, build c4+e4+Nc3+Nf3+h3+Bd3, and squeeze Black out of the center.",
        "goalPositionNote": "Massive space advantage in the Modern Benoni with full center control."
      },
      {
        "id": "w3-l5",
        "name": "Dutch Defense (1.d4 f5): Active Piece Play",
        "description": "Exploit Black's weakened e8-h5 diagonal and e6/e5 holes right away.",
        "moves": [
          "d4",
          "f5",
          "c4",
          "Nf6",
          "Nc3",
          "e6",
          "Nf3",
          "Bb4",
          "g3",
          "O-O",
          "Bg2",
          "d6",
          "O-O"
        ],
        "notes": {
          "1": "Dutch Defense grabs e4 but permanently weakens Black's king.",
          "2": "Fight for the center immediately with c4.",
          "4": "Control e4 and develop harmoniously.",
          "8": "The absolute best setup vs the Dutch: fianchetto Bg2 staring across the board.",
          "10": "Dominates the long diagonal and prepares d5/Qc2/e4 later.",
          "12": "Fast, ultra-safe castling while Black struggles to justify ...f5."
        },
        "keyPlan": "Play c4, Nc3, Nf3, g3, Bg2, and O-O—the fianchetto wrecks every Dutch variation.",
        "goalPositionNote": "Super safe king and long-diagonal pressure vs Black's loosened kingside."
      }
    ]
  },
  {
    "id": "w4",
    "side": "white",
    "slot": 4,
    "name": "Vienna Game & Gambit",
    "shortName": "Vienna",
    "eco": "C25–C29",
    "badge": "Weapon · 55% (Replaces Scotch!)",
    "bharatStats": {
      "games": 11,
      "wins": 6,
      "losses": 5,
      "draws": 0,
      "winRate": 55,
      "verdict": "weapon",
      "note": "Your Vienna scores 54.5% (6W-5L) while your Scotch limps at 37.5% (3W-4L-1D). Go all-in on 2.Nc3!"
    },
    "whyItWorks": "Replaces your leaking Scotch Game while keeping fast, logical development. It avoids dry Ruy Lopez theory, scores 54.5% for you already, and sets deadly yet completely sound traps via f4.",
    "goldenRules": [
      "Play 2.Nc3 against 1...e5 every time—retire the Scotch.",
      "Against 2...Nf6, strike immediately with 3.f4! (the Vienna Gambit!).",
      "Against 2...Nc6, play 3.Bc4 aiming for f4 (or Max Lange / Copycat trap if Black copies!).",
      "If Black takes 3...exf4 in the Vienna Gambit, push 4.e5! sending the knight back to g8."
    ],
    "coreIdeas": [
      "Open the f-file early for the rook after castling kingside.",
      "Control d5 and e4 with Nc3 + Bc4 before striking with f4.",
      "Punish premature ...Qh4+? or ...exf4 greed cleanly with Nf3/d4."
    ],
    "avoidMoves": [
      "Playing 3.f4 against 2...Nc6? (allows 3...exf4 4.Nf3 g5! sharper—use 3.Bc4 first!).",
      "Leaving your king exposed if Black strikes with ...d5—counter carefully with exd5/d3.",
      "Getting trapped by Copycat 3...Nf6 4.d3 Na5 (just retreat Bb3 or play a3)."
    ],
    "dayRef": 11,
    "pdfChapter": "Ch. 4 — White Weapon #4: Vienna Game & Gambit",
    "freeResourceIds": [
      "gotham-openings",
      "lichess-explorer",
      "naroditsky-speedrun"
    ],
    "lines": [
      {
        "id": "w4-l1",
        "name": "Vienna Gambit Accepted (3...exf4?? Crushed!)",
        "description": "Every 800–1400 Black player grabs the pawn—and immediately loses the knight's dignity.",
        "moves": [
          "e4",
          "e5",
          "Nc3",
          "Nf6",
          "f4",
          "exf4",
          "e5",
          "Qe7",
          "Qe2",
          "Ng8",
          "Nf3",
          "Nc6",
          "d4",
          "d6",
          "Bxf4"
        ],
        "isTrap": true,
        "trapWarnPly": 5,
        "notes": {
          "2": "The Vienna! Keeps d4/f4 options wide open and avoids boring Italian/Scotch lines.",
          "3": "Black's most natural-looking reply—walking straight into the Vienna Gambit!",
          "4": "Hit the e5 anchor right away while Nc3 holds e4.",
          "5": "BIG MISTAKE at club level! Accepting the gambit allows e5 kicking the f6 knight.",
          "6": "The killer push! The knight on f6 has NO safe forward square.",
          "7": "Best try pinning the e5 pawn to White's king.",
          "8": "Unpin immediately and threaten exf6 winning the knight or queen.",
          "9": "Back to the starting square! Total humiliation.",
          "10": "Bring out every piece rapidly while Black's pieces are glued to the 8th rank.",
          "12": "Claim the entire center and open the c1-bishop.",
          "14": "Material recovered with a monster center and massive lead in development!"
        },
        "keyPlan": "3...exf4? runs into 4.e5! — if 4...Ng8, build d4 + Nf3 + Bxf4 + O-O-O/O-O with overwhelming advantage.",
        "goalPositionNote": "White owns the full center, open f-file, and a huge lead in development."
      },
      {
        "id": "w4-l2",
        "name": "Vienna Gambit Declined (3...d5 Mainline)",
        "description": "Black's only truly sound reply—know this exact sequence so you never blink.",
        "moves": [
          "e4",
          "e5",
          "Nc3",
          "Nf6",
          "f4",
          "d5",
          "fxe5",
          "Nxe4",
          "Nf3",
          "Be7",
          "d4",
          "O-O",
          "Bd3",
          "f5",
          "exf6",
          "Nxf6",
          "O-O"
        ],
        "notes": {
          "5": "The engine's #1 reply to the Vienna Gambit: counter in the center immediately!",
          "6": "Take the e5 pawn attacking the knight on f6.",
          "7": "Strong knight jump eyeing c3 and h4+.",
          "8": "Important! Prevent ...Qh4+ checks instantly and develop smoothly.",
          "9": "Developing safely while renewing ...Qh4+ ideas only in theory.",
          "10": "Grab the center and prepare Bd3 attacking e4.",
          "12": "Challenge Black's pride and joy knight on e4.",
          "14": "En passant! Keep the position open and damage Black's e6/d5 structure.",
          "16": "Safe king, open f-file, active bishop on d3—classic Vienna middlegame!"
        },
        "keyPlan": "Never allow ...Qh4+ tricks: play Nf3 before d4, develop Bd3 challenging e4, take exf6 en passant, castle.",
        "goalPositionNote": "Active, balanced-plus position with an open f-file and clear central pressure."
      },
      {
        "id": "w4-l3",
        "name": "Vienna vs 2...Nc6: Copycat Trap (3.Bc4 Bc5 4.Qg4!)",
        "description": "Punish opponents who blindly copy your moves with a crushing double threat on g7 and e4!",
        "moves": [
          "e4",
          "e5",
          "Nc3",
          "Nc6",
          "Bc4",
          "Bc5",
          "Qg4",
          "Qf6",
          "Nd5",
          "Qxf2+",
          "Kd1",
          "Kf8",
          "Nh3",
          "Qd4",
          "d3"
        ],
        "isTrap": true,
        "trapWarnPly": 5,
        "notes": {
          "3": "If Black plays Nc6 instead of Nf6, do NOT rush f4—switch to 3.Bc4!",
          "5": "Blindly mirroring! Now g7 is completely unguarded.",
          "6": "Famous Vienna laser! Attacks g7 immediately while keeping f2 safer than it looks.",
          "7": "Defending g7 and threatening ...Qxf2+... WAIT, 5.Nd5! attacks both f2 and c7!",
          "8": "Hitting c7 (fork threat!) and blocking Black's queen? Actually deflects f2 attack.",
          "9": "Looks scary—stay totally calm! Your king slides safely to d1.",
          "10": "Kd1 is rock solid—no mate exists! And Black's king must guard c7 with Kf8.",
          "12": "Trap Black's queen! Next move c3 traps it on the spot!",
          "14": "White threatens c3 + Rf1 winning the trapped queen—complete blowout!"
        },
        "keyPlan": "Against 2...Nc6 3.Bc4 Bc5, strike with 4.Qg4! — after 4...Qf6 5.Nd5 Qxf2+ 6.Kd1, White dominates.",
        "goalPositionNote": "Black's king loses castling rights and White's pieces swarm the trapped queen."
      },
      {
        "id": "w4-l4",
        "name": "Vienna vs 2...Nc6 3.Bc4 Nf6 (Quiet f4 Plan)",
        "description": "When Black stays solid with ...Nf6, transition into a super-pleasant attacking Italian/Vienna hybrid.",
        "moves": [
          "e4",
          "e5",
          "Nc3",
          "Nc6",
          "Bc4",
          "Nf6",
          "d3",
          "Bc5",
          "f4",
          "d6",
          "Nf3",
          "Bg4",
          "Na4",
          "Bb6",
          "Nxb6",
          "axb6",
          "c3"
        ],
        "notes": {
          "6": "Safe, logical move stopping ...Nxe4 fork tricks.",
          "8": "Now f4 comes with maximum safety and hits Black's center.",
          "10": "Develops and controls d4/e5 while defending against ...Nd4 tricks.",
          "12": "Classic positional move! Either eliminate Black's strong dark-squared bishop or disrupt the pawn structure.",
          "14": "Secure the bishop pair cleanly.",
          "16": "Ready to castle and open the center with d4 or f5—great strategic edge!"
        },
        "keyPlan": "Play d3 first (avoiding ...Nxe4), then f4, Nf3, and trade Na4xb6 to claim the bishop pair.",
        "goalPositionNote": "White owns the bishop pair, healthy center, and open f-file attack."
      },
      {
        "id": "w4-l5",
        "name": "Vienna vs 2...Bc5 (Anti-Copycat Setup)",
        "description": "Take control right away with 3.Nf3 or 3.Bc4 and punish lazy setups.",
        "moves": [
          "e4",
          "e5",
          "Nc3",
          "Bc5",
          "Nf3",
          "d6",
          "Na4",
          "Bb6",
          "Nxb6",
          "axb6",
          "d4",
          "exd4",
          "Qxd4"
        ],
        "notes": {
          "3": "Black skips Nf6/Nc6 trying to control d4 with the bishop.",
          "4": "Immediately attacks e5 and forces Black to defend.",
          "6": "Hunt down the active dark-squared bishop before Black hides it!",
          "8": "Grab the bishop pair on move 5!",
          "10": "Crack open the center while owning both bishops.",
          "12": "White's queen dominates the center and eyes g7—no tactical worries!"
        },
        "keyPlan": "Against 2...Bc5, play 3.Nf3 d6 4.Na4! grabbing the bishop pair and ripping open the center with d4.",
        "goalPositionNote": "Two bishops, central queen, and easy development (Bc4/O-O/Bg5)."
      }
    ]
  },
  {
    "id": "w5",
    "side": "white",
    "slot": 5,
    "name": "Anti-Sicilian: Alapin Variation",
    "shortName": "Alapin 2.c3",
    "eco": "B22",
    "badge": "Core · Zero Sicilian Fear",
    "whyItWorks": "Kills 90% of Sicilian theory in one move (2.c3). You threaten an immediate 3.d4 center steamroller against Dragon, Najdorf, and Sveshnikov players—forcing them onto YOUR turf.",
    "goldenRules": [
      "Play 2.c3 against 1...c5 every single time—no Open Sicilian memorizing!",
      "Against 2...d5, answer 3.exd5 Qxd5 4.d4 and enjoy easy development + kicking the queen.",
      "Against 2...Nf6, push 3.e5 Nd5 4.d4 claiming a clean central space advantage.",
      "Always look to land Bc4/Bd3, O-O, Re1, and pressure an isolated d5 pawn (IQP)."
    ],
    "coreIdeas": [
      "Establish an uncontested d4+e4 pawn center whenever Black plays passively.",
      "Punish premature ...Qxd5 with Nf3, Bc4, or Nc3 tempo moves.",
      "Play harmonious piece development around the center—no crazy sacrifices."
    ],
    "avoidMoves": [
      "Allowing ...cxd4 with Nc3 instead of cxd4 (don't miss the whole point of 2.c3!).",
      "Overextending pawns before castling kingside.",
      "Trading your strong d4-c3 center too early without a clear positional win."
    ],
    "dayRef": 11,
    "pdfChapter": "Ch. 4 — White System #5: Alapin Anti-Sicilian",
    "freeResourceIds": [
      "hanging-pawns",
      "lichess-explorer",
      "naroditsky-speedrun"
    ],
    "lines": [
      {
        "id": "w5-l1",
        "name": "Alapin vs 2...d5 Mainline",
        "description": "Black's most ambitious reply—answer calmly and punish the early Queen.",
        "moves": [
          "e4",
          "c5",
          "c3",
          "d5",
          "exd5",
          "Qxd5",
          "d4",
          "Nf6",
          "Nf3",
          "e6",
          "Bd3",
          "Nc6",
          "O-O",
          "cxd4",
          "cxd4",
          "Be7",
          "Nc3",
          "Qd6",
          "Re1"
        ],
        "notes": {
          "2": "The Alapin! Threatens d4 immediately creating a huge classical center.",
          "3": "Black strikes back right away before White plays d4.",
          "4": "Open the center; don't push 3.e5? allowing a comfortable French setup.",
          "6": "Claim the center with natural space.",
          "8": "Safe developing move supporting d4 and preparing O-O.",
          "10": "Aims down the b1-h7 diagonal and prepares castling.",
          "12": "King safety first! Notice Black's queen on d5 is a convenient target.",
          "14": "Typical Alapin IQP (Isolated Queen's Pawn): in exchange for d4, White gets screaming piece activity!",
          "16": "Develop WITH tempo attacking the queen!",
          "18": "Rooks centralized, bishops active, easy attacking plans (Bg5, Ne5, Qe2)!"
        },
        "keyPlan": "Build Nf3 + Bd3 + O-O + Nc3 (tempo on queen!) + Re1. Play actively with your IQP!",
        "goalPositionNote": "Dynamic Alapin IQP middlegame with a development edge and clear attacking targets."
      },
      {
        "id": "w5-l2",
        "name": "Alapin vs 2...Nf6 Mainline",
        "description": "Gain free space with e5 and clamp Black's kingside knight.",
        "moves": [
          "e4",
          "c5",
          "c3",
          "Nf6",
          "e5",
          "Nd5",
          "d4",
          "cxd4",
          "Nf3",
          "Nc6",
          "cxd4",
          "d6",
          "Bc4",
          "Nb6",
          "Bb5",
          "dxe5",
          "Nxe5",
          "Bd7",
          "Nxd7",
          "Qxd7",
          "O-O"
        ],
        "notes": {
          "3": "Attacks e4 right away—an aggressive Scandinavian-like approach.",
          "4": "Push immediately! Free tempo gaining huge central space.",
          "6": "Build the classic center while preparing to recapture on d4.",
          "8": "Smart move order: prevents ...Qxd4?? traps and develops rapidly.",
          "10": "Full Alapin pawn duo standing tall in the center.",
          "12": "Develop with tempo attacking the knight on d5!",
          "14": "Pin the c6 knight maintaining central initiative.",
          "16": "Strike back immediately eyeing c6 and f7.",
          "18": "Claim the bishop pair cleanly!",
          "20": "White owns the bishop pair, safer king, and effortless open-board play."
        },
        "keyPlan": "Answer 2...Nf6 with 3.e5 Nd5 4.d4 cxd4 5.Nf3! then hit d5 with Bc4/Bb5.",
        "goalPositionNote": "Clean bishop pair advantage and safe castled king."
      },
      {
        "id": "w5-l3",
        "name": "Alapin vs 2...Nc6: Full Dream Center",
        "description": "When Black skips d5/Nf6, take the full center effortlessly with 3.d4!.",
        "moves": [
          "e4",
          "c5",
          "c3",
          "Nc6",
          "d4",
          "cxd4",
          "cxd4",
          "d5",
          "exd5",
          "Qxd5",
          "Nf3",
          "e6",
          "Nc3",
          "Bb4",
          "Bd2",
          "Bxc3",
          "Bxc3"
        ],
        "notes": {
          "3": "Solid development, but lets White execute the Alapin dream.",
          "4": "Take the full center immediately!",
          "6": "Textbook center duo e4+d4 controlling d5/c5/e5.",
          "8": "Don't let Black clamp the center—trade exd5 bringing the queen out as a target.",
          "12": "Gain tempo hitting Black's queen!",
          "14": "Break the pin immediately avoiding doubled c-pawns.",
          "16": "Bishop pair advantage on an open board with a rock-solid center!"
        },
        "keyPlan": "Meet passive 2...Nc6 with 3.d4 cxd4 4.cxd4. After ...d5 exd5 Qxd5, hunt the queen with Nc3.",
        "goalPositionNote": "White owns the bishop pair and effortless piece coordination."
      },
      {
        "id": "w5-l4",
        "name": "Alapin vs 2...e6: Smooth Space Advantage",
        "description": "Simple French-transposition antidote with easy development and no headaches.",
        "moves": [
          "e4",
          "c5",
          "c3",
          "e6",
          "d4",
          "d5",
          "exd5",
          "exd5",
          "Nf3",
          "Nf6",
          "Bb5+",
          "Nc6",
          "O-O",
          "Be7",
          "dxc5",
          "O-O",
          "Be3"
        ],
        "notes": {
          "4": "Grab the center cleanly.",
          "6": "Exchange to leave Black with a permanent Isolated Queen's Pawn (d5).",
          "10": "Smart check disrupting Black's natural development.",
          "12": "Castle quickly before chasing pawns.",
          "14": "Leave Black fighting to defend d5 while White enjoys the d4 blockade square!",
          "16": "Guard c5 and plan Nbd2-b3-Bd4 pinning down the weak d5 pawn."
        },
        "keyPlan": "Against 2...e6, play d4 + exd5 + Bb5+ + O-O + dxc5 and blockade d4/d5 permanently.",
        "goalPositionNote": "Textbook blockade against Black's isolated d5 pawn."
      }
    ]
  },
  {
    "id": "w6",
    "side": "white",
    "slot": 6,
    "name": "Anti-Caro-Kann, French & Scandi",
    "shortName": "Anti-c6/e6/d5",
    "eco": "B12 / C02 / B01",
    "badge": "Core · 100% vs Caro-Kann",
    "bharatStats": {
      "games": 4,
      "wins": 4,
      "losses": 0,
      "draws": 0,
      "winRate": 100,
      "verdict": "weapon",
      "note": "4W-0L (100%) playing against Caro-Kann! Keep it clean with Exchange/Advance plans."
    },
    "whyItWorks": "Closes every remaining 1.e4 gap in one compact module. You get clean, low-theory systems against Caro-Kann, French, AND Scandinavian—zero surprises, high win rate.",
    "goldenRules": [
      "Against Caro-Kann (1...c6) use the Exchange or Advance Short plan—your Caro-Kann instincts already know Black's weaknesses!",
      "Against French (1...e6), play 3.e5 locking in Black's c8-bishop, then defend d4 with c3 + Nf3.",
      "Against Scandinavian (1...d5), take 2.exd5 Qxd5 3.Nc3! hitting the queen for free tempo.",
      "Always protect d4 and castle kingside safely before launching flank pawn storms."
    ],
    "coreIdeas": [
      "Exploit Black's cramped light-squared bishop in the French (locked on c8 behind e6).",
      "Use your own Caro-Kann mastery to outplay Caro-Kann opponents from the White side.",
      "Punish Scandinavian queen moves with harmonic minor piece development."
    ],
    "avoidMoves": [
      "Trading your active d4 pawn blindly in the French Advance (don't let Black's c8 bishop free!).",
      "Chasing the Scandinavian queen carelessly with g4/h4 weakening your king.",
      "Leaving d4 undefended against ...c5 + ...Nc6 + ...Qb6."
    ],
    "dayRef": 12,
    "pdfChapter": "Ch. 4 — White System #6: Anti-Caro, French & Scandi",
    "freeResourceIds": [
      "hanging-pawns",
      "naroditsky-speedrun",
      "lichess-studies"
    ],
    "lines": [
      {
        "id": "w6-l1",
        "name": "Anti-Caro-Kann: Advance Short Variation",
        "description": "Cramp Black's space cleanly without walking into tactical chaos.",
        "moves": [
          "e4",
          "c6",
          "d4",
          "d5",
          "e5",
          "Bf5",
          "Nf3",
          "e6",
          "Be2",
          "c5",
          "Be3",
          "Qb6",
          "Nc3",
          "Nc6",
          "O-O"
        ],
        "notes": {
          "4": "Seize central space and kick Black's knight off its favorite f6 square!",
          "5": "Caro-Kann's trademark bishop move outside the chain.",
          "6": "Short Variation: develops cleanly preparing Be2 and O-O—much safer than crazy h4 traps.",
          "8": "Ultra-solid prophylactic bishop ready to castle next.",
          "10": "Reinforce d4 solidly before Black adds ...Nc6 and ...Qb6.",
          "12": "Dynamic defense! If 12...Qxb2 13.Nb5! threatens Nc7+ trapping everything.",
          "14": "Safe castling with a huge space lead and strong central grip."
        },
        "keyPlan": "Advance with 3.e5, develop calmly (Nf3, Be2, Be3, O-O), keep d4 rock solid against ...c5.",
        "goalPositionNote": "Strong space edge, castled king, ready to punish any greedy ...Qxb2."
      },
      {
        "id": "w6-l2",
        "name": "Anti-Caro-Kann: Exchange Variation Blueprint",
        "description": "Simple, symmetrical-plus structure with an easy e5 outpost plan.",
        "moves": [
          "e4",
          "c6",
          "d4",
          "d5",
          "exd5",
          "cxd5",
          "Bd3",
          "Nc6",
          "c3",
          "Nf6",
          "Bf4",
          "Bg4",
          "Qb3",
          "Qd7",
          "Nd2",
          "e6",
          "Ngf3"
        ],
        "notes": {
          "4": "Exchange Variation! Super easy to learn and zero sharp traps.",
          "6": "Keep the bishop pointed at h7 right away—forces Black to watch Bf4/Ne5.",
          "8": "Anchor d4 cleanly so Black's knight never lands on b4 attacking Bd3.",
          "10": "Reverse London feel! Blocks Black's queenside plans and eyes e5.",
          "12": "Instant counter-attack on the undefended b7 pawn!",
          "14": "Develop harmoniously supporting f3 and keeping b7 tied down.",
          "16": "Ready to castle and plant a knight on e5—textbook positional edge."
        },
        "keyPlan": "Set up Bd3 + c3 + Bf4 + Nd2 + Ngf3 + O-O—essentially a dream London where c3/d4 dominate.",
        "goalPositionNote": "Harmonious piece coordination with an easy e5 outpost and target on b7."
      },
      {
        "id": "w6-l3",
        "name": "Anti-French: Advance Variation Clamp",
        "description": "Keep Black's light-squared bishop entombed behind its own e6 pawn.",
        "moves": [
          "e4",
          "e6",
          "d4",
          "d5",
          "e5",
          "c5",
          "c3",
          "Nc6",
          "Nf3",
          "Qb6",
          "a3",
          "c4",
          "Nbd2",
          "Na5",
          "g3",
          "Bd7",
          "Bg2"
        ],
        "notes": {
          "4": "French Advance: take space immediately and shut out Black's c8-bishop forever.",
          "5": "Black's required strike against the base of the pawn chain (d4).",
          "6": "Guard the d4 anchor! Classic French chain.",
          "9": "Black heaps pressure onto d4 and b2.",
          "10": "Practical prophylactic move stopping ...Bb4 and preparing b4 expansion!",
          "12": "Flexible knight preparing b4 or swinging toward the kingside.",
          "16": "Safe castling next while Black's light-squared bishop struggles to find a job."
        },
        "keyPlan": "Defend d4 with c3+Nf3 (never let it drop!), expand queenside or attack the kingside safely.",
        "goalPositionNote": "Space advantage with Black's light-squared bishop cramped on d7/c8."
      },
      {
        "id": "w6-l4",
        "name": "Anti-French: Exchange Variation Fast Development",
        "description": "Ultra-safe alternative if you prefer open files and fast kingside attacks.",
        "moves": [
          "e4",
          "e6",
          "d4",
          "d5",
          "exd5",
          "exd5",
          "Nf3",
          "Nf6",
          "Bd3",
          "Bd6",
          "O-O",
          "O-O",
          "Bg5",
          "Bg4",
          "Nbd2",
          "Nbd7",
          "c3"
        ],
        "notes": {
          "4": "Kills all heavy French theory in one snap.",
          "8": "Active bishop diagonal straight toward h7.",
          "10": "Fast castling guarantees zero <=20-move disasters!",
          "12": "Develop actively pinning the knight and opening the e-file for Re1.",
          "16": "Rock-solid structure—play Qc2, Re1, and fight for the e-file!"
        },
        "keyPlan": "Castle fast, pin with Bg5, take the e-file with Re1, and never hang pieces.",
        "goalPositionNote": "Simple open game with active bishops and effortless plans."
      },
      {
        "id": "w6-l5",
        "name": "Anti-Scandinavian: 3.Nc3! Tempo Steamroller",
        "description": "Turn Black's early queen excursion into 3+ free developing moves.",
        "moves": [
          "e4",
          "d5",
          "exd5",
          "Qxd5",
          "Nc3",
          "Qa5",
          "d4",
          "Nf6",
          "Nf3",
          "Bf5",
          "Bc4",
          "e6",
          "Bd2",
          "c6",
          "Nd5",
          "Qd8",
          "Nxf6+",
          "Qxf6",
          "Qe2"
        ],
        "notes": {
          "2": "Always take! Leaving the pawn gives Black easy equality.",
          "4": "Free developing move attacking the queen!",
          "6": "Claim the full center immediately while Black's queen sidesteps.",
          "8": "Harmonic kingside development preparing O-O.",
          "10": "Aim at f7 with tempo possibilities.",
          "12": "Unleash a nasty X-ray aimed straight at Black's queen on a5!",
          "14": "Classic tactical jump hitting the queen AND threatening Nxf6+/discovered checks!",
          "18": "Total development domination—White is ready to castle either side and crash through."
        },
        "keyPlan": "Grab d5, chase the queen with Nc3, build d4 + Nf3 + Bc4 + Bd2, and watch for Nd5/Ne5 discoveries!",
        "goalPositionNote": "Huge lead in development with Black's queen pushed back to d8."
      }
    ]
  },
  {
    "id": "b1",
    "side": "black",
    "slot": 1,
    "name": "Caro-Kann Defense",
    "shortName": "Caro-Kann",
    "eco": "B10–B19",
    "badge": "Superweapon · 67% Win!",
    "bharatStats": {
      "games": 18,
      "wins": 12,
      "losses": 6,
      "draws": 0,
      "winRate": 67,
      "verdict": "weapon",
      "note": "Your #1 Black opening (12W-6L, 67%)! Ditch Ruy Lopez/Giuoco (29–43%) and answer 1.e4 with 1...c6 every game."
    },
    "whyItWorks": "Gives you an ironclad pawn structure, almost zero early checkmates (killing your 36% mate-loss rate!), and a bishop outside the pawn chain—it already wins 67% of your Blitz games.",
    "goldenRules": [
      "Play 1...c6 against 1.e4 EVERY time—retire 1...e5 setups (29% Ruy Lopez, 43% Giuoco) immediately.",
      "Get your light-squared bishop to f5 or g4 BEFORE playing ...e6.",
      "In the Advance (3.e5), strike immediately with ...c5 after ...Bf5 + ...e6!",
      "Against the Fantasy (3.f3), hit the center instantly with 3...dxe4! 4.fxe4 e5!."
    ],
    "coreIdeas": [
      "Build a rock-solid d5 anchor supported by c6 without trapping your c8-bishop.",
      "Target White's overextended d4 pawn with ...c5, ...Nc6, and ...Qb6.",
      "Aim for superior endgame pawn structures after trading queens or heavy pieces."
    ],
    "avoidMoves": [
      "Playing ...e6 before developing your light-squared bishop (turns it into a bad French bishop!).",
      "Ignoring ...h6/Bh7 escape square in the Advance (watch out for h4-h5 trapping your bishop!).",
      "Getting greedy with ...Qxb2 when White develops fast with Nb5/Nc3."
    ],
    "dayRef": 13,
    "pdfChapter": "Ch. 5 — Black Superweapon #1: Caro-Kann",
    "freeResourceIds": [
      "naroditsky-speedrun",
      "hanging-pawns",
      "gotham-openings"
    ],
    "lines": [
      {
        "id": "b1-l1",
        "name": "Caro-Kann Advance: 3...Bf5 & ...c5 Strike",
        "description": "The core Advance blueprint—watch out for White's h4-h5 bishop trap!",
        "moves": [
          "e4",
          "c6",
          "d4",
          "d5",
          "e5",
          "Bf5",
          "h4",
          "h5",
          "Bd3",
          "Bxd3",
          "Qxd3",
          "e6",
          "Nf3",
          "c5",
          "c3",
          "Nc6",
          "O-O",
          "Qb6"
        ],
        "notes": {
          "1": "Your 67% fortress! Kills Scholar's Mate, Fried Liver, and Ruy Lopez theory in one move.",
          "3": "Claim d5 immediately backed by the c6 pawn.",
          "5": "Get the light-squared bishop outside the chain BEFORE ...e6!",
          "6": "Watch out! White threatens h5 trapping the f5 bishop if you play ...e6?? blindly!",
          "7": "PROPHYLACTIC STOP! Or play 4...h6 giving the bishop a safe retreat on h7.",
          "9": "Happily trade off White's attacking light-squared bishop!",
          "11": "Lock the structure cleanly—now your dark-squared bishop awakens.",
          "13": "Signature Caro-Kann break! Attack the base of White's pawn chain immediately.",
          "17": "Target d4 and b2 simultaneously with effortless play!"
        },
        "keyPlan": "Always answer 4.h4 with 4...h5 (or ...h6!), trade ...Bxd3 if offered, and break with ...c5 + ...Nc6 + ...Qb6.",
        "goalPositionNote": "Classic dream Caro-Kann structure with active queenside pressure against d4."
      },
      {
        "id": "b1-l2",
        "name": "Caro-Kann Classical: 4...Bf5 Mainline",
        "description": "Ultra-reliable answer to 3.Nc3—trade cleanly and neutralize every threat.",
        "moves": [
          "e4",
          "c6",
          "d4",
          "d5",
          "Nc3",
          "dxe4",
          "Nxe4",
          "Bf5",
          "Ng3",
          "Bg6",
          "h4",
          "h6",
          "Nf3",
          "Nd7",
          "h5",
          "Bh7",
          "Bd3",
          "Bxd3",
          "Qxd3",
          "e6"
        ],
        "notes": {
          "5": "Simplify the center right away so White has zero sharp gambit tricks.",
          "7": "Develop with tempo attacking the knight on e4!",
          "9": "Slide smoothly back—remember this diagonal is super safe.",
          "11": "Essential escape hatch! Stops 6.h5 trapping the bishop.",
          "13": "Smart move order stopping 8.Ne5 tactics and preparing ...e6 + ...Ngf6.",
          "15": "Tuck the bishop safely into the golden h7 pocket.",
          "17": "Trade off White's best attacking piece.",
          "19": "Rock-solid! Next: ...Ngf6, ...Be7/Bd6, ...O-O, ...c5."
        },
        "keyPlan": "After 4...Bf5 5.Ng3 Bg6, ALWAYS play ...h6 on h4! Then tuck on h7, trade Bxd3, develop ...Nd7/...Ngf6/...e6.",
        "goalPositionNote": "Zero weaknesses, safe king, superior endgame pawn structure."
      },
      {
        "id": "b1-l3",
        "name": "Caro-Kann Exchange: Equal & Easy",
        "description": "Calm, structured answer to 3.exd5 cxd5—perfect for grinding out 1500+ players.",
        "moves": [
          "e4",
          "c6",
          "d4",
          "d5",
          "exd5",
          "cxd5",
          "Bd3",
          "Nc6",
          "c3",
          "Nf6",
          "Bf4",
          "Bg4",
          "Qb3",
          "Qc8",
          "Nd2",
          "e6",
          "Ngf3",
          "Be7",
          "O-O",
          "O-O"
        ],
        "notes": {
          "5": "Natural recapture opening the c-file for your rooks!",
          "7": "Develop actively and put pressure on White's d4 pawn.",
          "9": "Control e4 and get ready to answer Bf4 with ...Bg4!",
          "11": "Pin the knight or prepare ...e6 without trapping the bishop.",
          "13": "Simple solid defense of b7 keeping the queenside intact (or 7...Qd7).",
          "15": "Now close the chain cleanly with your light-squared bishop already outside!",
          "19": "Total parity with safe kings—next plan: minority attack with ...b5-b4!"
        },
        "keyPlan": "Get the c8-bishop to g4 (or f5) before ...e6, defend b7 calmly on Qb3, castle, then prepare ...b5-b4!",
        "goalPositionNote": "Ironclad Carlsbad structure reversed—zero mate risk, ideal grinding endgame."
      },
      {
        "id": "b1-l4",
        "name": "Caro-Kann Fantasy Refutation (3.f3 dxe4!)",
        "description": "Punish aggressive players who push 3.f3 leaving their king wide open on the e1-h4 diagonal!",
        "moves": [
          "e4",
          "c6",
          "d4",
          "d5",
          "f3",
          "dxe4",
          "fxe4",
          "e5",
          "Nf3",
          "Bg4",
          "Bc4",
          "Nd7",
          "c3",
          "Ngf6",
          "O-O",
          "Bd6"
        ],
        "isTrap": true,
        "trapWarnPly": 4,
        "notes": {
          "4": "Fantasy Variation: tries to build a big center, but fatally weakens the e1-h4 diagonal!",
          "5": "Snap it off right away!",
          "7": "THE CRUSHING BREAK! Threatening 5...Qh4+ winning the e4 pawn or ripping open White's king!",
          "8": "Note 5.dxe5? Qh4+! forks king and e4!",
          "9": "Active pin immediately challenging White's f3-knight defending e5 and d4!",
          "11": "Flexible defense shielding f7 from Bc4+Qb3 tricks while keeping d5/e5 rock solid.",
          "13": "Harmonic kingside development preparing safe castling.",
          "15": "Dead-equal, ultra-comfortable setup (+0.1!)—Black castles next with active pieces!"
        },
        "keyPlan": "Hit 3.f3 instantly with 3...dxe4 4.fxe4 e5! 5.Nf3 Bg4! — never play passively against Fantasy.",
        "goalPositionNote": "Balanced dynamic setup exposing White's loosened f-pawn diagonal."
      },
      {
        "id": "b1-l5",
        "name": "Caro-Kann Two Knights: Active ...Bg4 Pin",
        "description": "Simple reliable system when White avoids d4 early with 2.Nf3 + 3.Nc3.",
        "moves": [
          "e4",
          "c6",
          "Nf3",
          "d5",
          "Nc3",
          "Bg4",
          "h3",
          "Bxf3",
          "Qxf3",
          "e6",
          "d4",
          "Nf6",
          "Bd3",
          "dxe4",
          "Nxe4",
          "Qxd4"
        ],
        "notes": {
          "2": "Two Knights Attack—flexible setup trying to skip d4.",
          "5": "Strong active move! Pins White's knight and pressures e4 indirectly.",
          "7": "Happily trade to simplify and damage White's coordination.",
          "9": "Ultra-solid center anchor protecting d5 and opening the dark-squared bishop.",
          "11": "Attacks e4 while finishing kingside development.",
          "13": "Sharp tactical check! Wait—White just dropped d4! Grabbing ...Qxd4 wins a clean pawn!",
          "15": "Always check if d4 is hanging after Nxe4 when f3 is gone!"
        },
        "keyPlan": "Play 2...d5 3.Nc3 Bg4! trading on f3, follow with ...e6 + ...Nf6, and keep eyes open for a loose d4 pawn.",
        "goalPositionNote": "Solid, mistake-free equality or up a pawn if White slips tactically."
      }
    ]
  },
  {
    "id": "b2",
    "side": "black",
    "slot": 2,
    "name": "Queen's Gambit Declined (Black)",
    "shortName": "QGD Black",
    "eco": "D30–D55",
    "badge": "Fix · Replaces 36% Leak!",
    "bharatStats": {
      "games": 22,
      "wins": 8,
      "losses": 13,
      "draws": 1,
      "winRate": 36,
      "verdict": "fix",
      "note": "Generic Queen's Pawn Defense (8W-13L-1D, 36%) is your biggest Black leak. Lock in exact QGD moves!"
    },
    "whyItWorks": "Gives you mirror familiarity with your #1 White weapon (Queen's Gambit). Solid d5+e6+Nf6+Be7+O-O guarantees zero early mates and clean central counterbreaks (...c5 or ...e5).",
    "goldenRules": [
      "Answer 1.d4 with 1...d5 and 2.c4 with 2...e6—stop improvising random ...Nc6/...g6 moves!",
      "Castle on move 5–6 every single game before starting queenside play.",
      "Know the Elephant Trap (Nxd5??) and Lasker/Tartakower liberating ...c5 break.",
      "Against the QGD Exchange, trade dark-squared bishops with ...Bf5 or ...h6/...Nh5 to ease cramping."
    ],
    "coreIdeas": [
      "Protect d5 solidly with ...e6 and ...Nf6, preparing ...Be7 + ...O-O.",
      "Free your position with the timed break ...c5 (or ...e5 after ...Nbd7).",
      "Trade pieces when slightly cramped so your king stays safe and endgames stay comfortable."
    ],
    "avoidMoves": [
      "Playing ...b6 or ...c5 too early while your king is still uncastled on e8.",
      "Forgetting ...d5 is pinned against your queen/c8-bishop tactics.",
      "Taking ...dxc4 carelessly before developing unless playing QGA properly."
    ],
    "dayRef": 13,
    "pdfChapter": "Ch. 5 — Black Fix #2: Queen's Gambit Declined",
    "freeResourceIds": [
      "hanging-pawns",
      "naroditsky-speedrun",
      "lichess-explorer"
    ],
    "lines": [
      {
        "id": "b2-l1",
        "name": "Orthodox QGD: Safe Castling & ...c5 Break",
        "description": "The rock-solid fortress that shuts down your 36% Queen's Pawn leak overnight.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "e6",
          "Nc3",
          "Nf6",
          "Bg5",
          "Be7",
          "e3",
          "O-O",
          "Nf3",
          "Nbd7",
          "Rc1",
          "c6",
          "Bd3",
          "dxc4",
          "Bxc4",
          "Nd5"
        ],
        "notes": {
          "3": "Solid anchor! Avoids all crazy QGA traps and Englund nonsense.",
          "5": "Develop toward the center and control e4.",
          "7": "Breaks the pin instantly so White can never exploit d5!",
          "9": "Castle first! Kills early tactical losses cold.",
          "11": "Flexible knight preparing ...c6 and ...dxc4/...Nd5 liberating exchanges.",
          "13": "Reinforce d5 rock solidly.",
          "15": "Smart timing: only take dxc4 AFTER White moves Bd3 (making White spend two tempi!).",
          "17": "Classic Capablanca freeing maneuver! Trades down comfortably to complete equality."
        },
        "keyPlan": "Play 1...d5 2...e6 3...Nf6 4...Be7 5...O-O, then ...Nbd7, ...c6, wait for Bd3, then ...dxc4 & ...Nd5!",
        "goalPositionNote": "Zero tactical holes, castled king, smooth liberating piece trades."
      },
      {
        "id": "b2-l2",
        "name": "Facing QGD Exchange: Active Counterplay",
        "description": "Stop getting squeezed by the minority attack with proactive kingside trades.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "e6",
          "Nc3",
          "Nf6",
          "cxd5",
          "exd5",
          "Bg5",
          "c6",
          "e3",
          "Bf5",
          "Qf3",
          "Bg6",
          "Bxf6",
          "Qxf6",
          "Qxf6",
          "gxf6"
        ],
        "notes": {
          "7": "Calm recapture opening the e8-h5 diagonal for your light-squared bishop!",
          "9": "Classic shield preventing White from breaking d5 easily.",
          "11": "Get the bishop outside immediately before ...Be7/...Bd6! Note if 12.Bd3 Bxd3 13.Qxd3 you traded your worst piece.",
          "13": "Step back keeping control of the b1-h7 diagonal.",
          "15": "Solid endgame recapture? No worries—if you dislike doubled f-pawns, play 11...Be7 12.Bd3 O-O and ...Re8/...Nbd7.",
          "17": "Notice Black gets the bishop pair and solid center control!"
        },
        "keyPlan": "After cxd5 exd5, develop ...c6 and ...Bf5 (or ...Be7 + ...O-O + ...Re8) to neutralize White's pressure.",
        "goalPositionNote": "Balanced Carlsbad structure where Black's bishops stay super active."
      },
      {
        "id": "b2-l3",
        "name": "The Famous Elephant Trap! (Win a Piece!)",
        "description": "Over 100,000 club White players blunder d5 thinking they won a free pawn—punish it!",
        "moves": [
          "d4",
          "d5",
          "c4",
          "e6",
          "Nc3",
          "Nf6",
          "Bg5",
          "Nbd7",
          "cxd5",
          "exd5",
          "Nxd5",
          "Nxd5",
          "Bxd8",
          "Bb4+",
          "Qd2",
          "Bxd2+",
          "Kxd2",
          "Kxd8"
        ],
        "isTrap": true,
        "trapWarnPly": 10,
        "notes": {
          "7": "Looks like it hangs the d5 pawn—it's actually the classic Elephant Trap!",
          "10": "WHITE FALLS FOR IT! Nxd5?? thinks the f6 knight is pinned to the queen on d8!",
          "11": "Sacrifice the queen?! Watch the killer check on b4!",
          "12": "White takes the queen happily—not noticing e1 is exposed!",
          "13": "CHECK! White's only legal block is Qd2!",
          "14": "Forced block!",
          "15": "Capture the queen right back!",
          "17": "Take back the bishop—Black is up a FULL KNIGHT in an easy endgame!"
        },
        "keyPlan": "When White grabs Nxd5?? after ...Nbd7, play ...Nxd5! Bxd8 Bb4+! Qd2 Bxd2+ Kxd2 Kxd8 — up a full piece!",
        "goalPositionNote": "Black wins a clean extra minor piece right out of the opening!"
      },
      {
        "id": "b2-l4",
        "name": "QGD vs Bf4 System: Strike with ...c5!",
        "description": "Active response when White sidesteps Bg5 with 4.Bf4.",
        "moves": [
          "d4",
          "d5",
          "c4",
          "e6",
          "Nc3",
          "Nf6",
          "Nf3",
          "Be7",
          "Bf4",
          "O-O",
          "e3",
          "c5",
          "dxc5",
          "Bxc5",
          "Qc2",
          "Nc6"
        ],
        "notes": {
          "8": "Safe, natural development keeping d5 secure.",
          "9": "Castle first every single game!",
          "11": "Fast liberating strike! Hit the center right after castling.",
          "13": "Active bishop recapture developing with tempo.",
          "15": "Smooth harmony—next moves: ...Qa5, ...Rd8, ...d4 or ...Bd7."
        },
        "keyPlan": "Castle by move 5, then play ...c5 immediately challenging White's d4 anchor.",
        "goalPositionNote": "Super active Black pieces with zero passive squeezing."
      }
    ]
  },
  {
    "id": "b3",
    "side": "black",
    "slot": 3,
    "name": "Solid Setup vs London System",
    "shortName": "Anti-London",
    "eco": "D02 / A45",
    "badge": "Core · Neutralize Premovers",
    "whyItWorks": "Club players face the London System in ~20% of 1.d4 games. An active ...d5 + ...c5 + ...Nc6 + ...Qb6 plan immediately knocks London premovers off autopilot and targets b2.",
    "goldenRules": [
      "Challenge the center immediately with ...c5—never sit back passively with ...Be7/...Nbd7/...b6.",
      "Consider ...Qb6 attacking b2 and d4 together once White plays e3 and c3.",
      "Trade off the light-squared bishops on f5 or d6 to kill White's kingside attack.",
      "Never hang b7 carelessly if White plays Qb3—meet Qb3 with ...c4! or ...Qxb3 axb3."
    ],
    "coreIdeas": [
      "Punish London premovers by exploiting the weakened b2 square.",
      "Create queenside pressure with ...c5, ...Nc6, ...Qb6, and ...Rc8.",
      "Keep the kingside safe with ...Nf6, ...e6, ...Be7/Bd6, and early ...O-O."
    ],
    "avoidMoves": [
      "Blindly mimicking White's moves into a passive Bg3/Ne5 attack.",
      "Allowing White to play Ne5 uncontested with f4 + Qh5 swarming h7.",
      "Leaving b7 undefended against c4 + Qb3."
    ],
    "dayRef": 14,
    "pdfChapter": "Ch. 5 — Black System #3: Anti-London",
    "freeResourceIds": [
      "naroditsky-speedrun",
      "hanging-pawns",
      "lichess-explorer"
    ],
    "lines": [
      {
        "id": "b3-l1",
        "name": "Active ...c5 + ...Nc6 + ...Qb6 Hammer",
        "description": "The #1 club-crushing setup against autopilot London players.",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "c5",
          "e3",
          "Nc6",
          "c3",
          "Nf6",
          "Nf3",
          "Qb6",
          "Qb3",
          "c4",
          "Qxb6",
          "axb6",
          "Nbd2",
          "b5"
        ],
        "notes": {
          "3": "Immediately question White's d4 pawn before White finishes setting up!",
          "5": "Increase pressure on d4; prepares ...Qb6 or ...cxd4.",
          "7": "Solid development keeping e5 covered.",
          "9": "Double attack on d4 and the undefended b2 pawn!",
          "11": "Grab space with tempo—forces White to trade or retreat awkwardly.",
          "13": "Opens the a-file straight toward a2 with a rolling b5-b4 queenside storm!",
          "15": "White has zero kingside attack while Black owns queenside space and the a-file."
        },
        "keyPlan": "Hit with ...c5, ...Nc6, ...Qb6, and ...c4! (after Qb3) — seizing queenside space and the open a-file.",
        "goalPositionNote": "Zero London attack left; Black plays ...b5-b4 smashing the queenside."
      },
      {
        "id": "b3-l2",
        "name": "Early ...Bd6 Bishop Neutralizer",
        "description": "Trade off White's prized London bishop instantly and coast to an easy game.",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "Nf6",
          "e3",
          "e6",
          "Nf3",
          "Bd6",
          "Bg3",
          "O-O",
          "Bd3",
          "c5",
          "c3",
          "Qc7",
          "Nbd2",
          "Nbd7"
        ],
        "notes": {
          "7": "Direct challenge to White's best piece—the f4 dark-squared bishop!",
          "9": "Castle early and keep complete flexibility.",
          "11": "Strike d4 cleanly—notice if White takes Bg3xd6, you recapture ...Qxd6 controlling e5!",
          "13": "Keep control over e5 so White's knight can never settle cheaply.",
          "15": "Textbook anti-London equality preparing ...e5! central break!"
        },
        "keyPlan": "Contest the e5 square with ...Bd6, ...Qc7, and ...Nbd7, then break in the center with ...e5!",
        "goalPositionNote": "Super harmonious anti-London fighting directly for the e5 central break."
      },
      {
        "id": "b3-l3",
        "name": "Anti-Premover ...cxd4 + ...Bf5 Setup",
        "description": "Ultra-solid symmetrical play stopping every cheap h4/Ne5/Qh5 trap.",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "Nf6",
          "e3",
          "Bf5",
          "Nf3",
          "e6",
          "c4",
          "c6",
          "Nc3",
          "Bd6",
          "Bg3",
          "O-O",
          "Be2",
          "h6"
        ],
        "notes": {
          "5": "Mirror development comfortably—just watch out for 4.c4.",
          "9": "Reinforce d5 securely if White switches to Queen's Gambit style.",
          "11": "Challenge White's bishop and keep e5 covered.",
          "13": "Safe castling guarantees zero sudden mates.",
          "15": "Simple prophylactic luft preparing ...Qe7 and ...Nbd7."
        },
        "keyPlan": "Stay solid with ...Bf5, ...e6, ...c6, ...Bd6, and ...O-O. Watch Qb3 tactics against b7!",
        "goalPositionNote": "Balanced fortress with safe king and easy piece trades."
      },
      {
        "id": "b3-l4",
        "name": "Meeting Early Bd3 (Gain Space with ...c4!)",
        "description": "Watch how ...c4 forces passive London setups without c3 backward instantly.",
        "moves": [
          "d4",
          "d5",
          "Bf4",
          "c5",
          "e3",
          "Nf6",
          "Nf3",
          "Nc6",
          "Bd3",
          "c4",
          "Be2",
          "Bf5",
          "O-O",
          "e6",
          "b3",
          "b5"
        ],
        "notes": {
          "9": "Aha! When White commits Bd3 without c3, push ...c4 kicking it all the way back to e2!",
          "10": "White has no c2 retreat because c2 is still occupied by a pawn!",
          "11": "Develop the light-squared bishop actively outside the chain.",
          "13": "Solid pawn triangle locking down the queenside.",
          "15": "Hold the space advantage! Black enjoys effortless queenside play with ...Bd6 and ...O-O next."
        },
        "keyPlan": "If White rushes Bd3 before c3, kick it with ...c4! then develop ...Bf5, ...e6, ...b5 claiming free queenside space.",
        "goalPositionNote": "Space advantage on the queenside with White's bishop driven back to e2."
      }
    ]
  },
  {
    "id": "b4",
    "side": "black",
    "slot": 4,
    "name": "Anti-English & Reti Universal Setup",
    "shortName": "Anti-c4/Nf3",
    "eco": "A10–A30 / A04",
    "badge": "Core · Zero Flank Fear",
    "whyItWorks": "You don't need separate 20-move books for 1.c4, 1.Nf3, 1.b3, and 1.f4. One universal QGD-inspired shell (...e6, ...d5, ...Nf6, ...Be7, ...O-O) handles ALL flank openings effortlessly!",
    "goldenRules": [
      "Against 1.c4 (English), answer 1...e6! threatening 2...d5 and keeping total solidity.",
      "Against 1.Nf3 (Reti), answer 1...d5! claiming the center immediately.",
      "Against 1.b3 (Larsen) or 1.f4 (Bird), occupy the center with ...d5 + ...e6 + ...Nf6 + ...c5.",
      "Never overreact to fianchetto bishops (g3+Bg2)—match them calmly with ...c6 or ...Be7+O-O."
    ],
    "coreIdeas": [
      "Reuse your QGD muscle memory (...d5 + ...e6 + ...Nf6 + ...Be7 + ...O-O) across every flank move.",
      "Punish passive flank moves by staking an early central pawn duo.",
      "Keep your king castled early before trading central pawns."
    ],
    "avoidMoves": [
      "Allowing 1.c4 e5? confusion if you don't play 1...e5 setups comfortably.",
      "Letting White's g2-bishop snipe your a8 rook unblocked (always shield with ...c6 or ...d5).",
      "Drifting without castling past move 8."
    ],
    "dayRef": 14,
    "pdfChapter": "Ch. 5 — Black System #4: Anti-English & Reti",
    "freeResourceIds": [
      "lichess-explorer",
      "bartholomew-ladder"
    ],
    "lines": [
      {
        "id": "b4-l1",
        "name": "Anti-English (1.c4 e6): Universal QGD Shell",
        "description": "Steer the mysterious English straight into your comfortable QGD territory!",
        "moves": [
          "c4",
          "e6",
          "Nc3",
          "d5",
          "d4",
          "Nf6",
          "Nf3",
          "Be7",
          "Bg5",
          "O-O",
          "e3",
          "Nbd7",
          "Rc1",
          "c6"
        ],
        "notes": {
          "1": "Safe, smart move order—sidesteps sharp 1...e5 Sicilian-reversed theory completely!",
          "3": "Claim central space immediately.",
          "5": "Transposes cleanly into your exact QGD repertoire—zero new theory needed!",
          "7": "Solid development protecting d5 and breaking any future pin.",
          "9": "Castle early! Total peace of mind.",
          "13": "Rock-solid fortress ready for ...dxc4 + ...Nd5 or ...h6!"
        },
        "keyPlan": "Meet 1.c4 with 1...e6 and 2...d5—forcing a direct transpose into your QGD playbook.",
        "goalPositionNote": "Exact Orthodox QGD structure where you already know every plan by heart."
      },
      {
        "id": "b4-l2",
        "name": "Anti-English Fianchetto (1.c4 e6 2.g3 d5)",
        "description": "Solid answer when White tries the Catalan/English fianchetto without d4.",
        "moves": [
          "c4",
          "e6",
          "g3",
          "d5",
          "Bg2",
          "Nf6",
          "Nf3",
          "Be7",
          "O-O",
          "O-O",
          "b3",
          "c5",
          "Bb2",
          "Nc6"
        ],
        "notes": {
          "3": "Anchor the center immediately blunting the coming Bg2 laser!",
          "5": "Develop toward the center keeping d5 rock solid.",
          "9": "Safe castling before central tension spikes.",
          "11": "Grab central space! Now Black owns d5 + c5 + Nc6 harmony.",
          "13": "Smooth, easy development—follow with ...d4 or ...b6 + ...Bb7."
        },
        "keyPlan": "Occupy d5 + c5 + Nf6 + Be7 + O-O—never let White's g2-bishop dominate the diagonal uncontested.",
        "goalPositionNote": "Balanced-to-active central control with zero tactical weaknesses."
      },
      {
        "id": "b4-l3",
        "name": "Anti-Reti (1.Nf3 d5): Claim Free Space",
        "description": "Take the center White left open and steer into solid QGD structures.",
        "moves": [
          "Nf3",
          "d5",
          "c4",
          "e6",
          "g3",
          "Nf6",
          "Bg2",
          "Be7",
          "O-O",
          "O-O",
          "d4",
          "c6",
          "Qc2",
          "Nbd7"
        ],
        "notes": {
          "1": "First rule vs Reti: take the central square White didn't occupy!",
          "3": "Keep d5 rock-solid—don't panic at 2.c4.",
          "5": "Natural kingside development preparing castling.",
          "9": "King safely tucked away.",
          "11": "Neutralize the Catalan/Reti diagonal completely with a classic stonewall shell.",
          "13": "Connect pieces effortlessly—prepare ...b6 + ...Bb7 + ...Rc8."
        },
        "keyPlan": "1...d5, 2...e6, 3...Nf6, 4...Be7, 5...O-O, ...c6 — calm, safe, bulletproof against Reti & Catalan.",
        "goalPositionNote": "Ultra-solid center where Black avoids all Catalan tactical ambushes."
      },
      {
        "id": "b4-l4",
        "name": "Anti-Larsen / Bird (1.b3 d5): Classical Center",
        "description": "Calmly build a strong two-pawn center vs offbeat first moves like 1.b3 or 1.f4.",
        "moves": [
          "b3",
          "d5",
          "Bb2",
          "Nf6",
          "e3",
          "Bf5",
          "Nf3",
          "e6",
          "Be2",
          "h6",
          "O-O",
          "Bd6",
          "d3",
          "O-O"
        ],
        "notes": {
          "1": "Take central space immediately against flank experiments.",
          "3": "Shield the long diagonal with a solid pawn/knight wall.",
          "5": "Get the light-squared bishop OUTSIDE the pawn chain before ...e6!",
          "7": "Solid anchor locking down the diagonal.",
          "9": "Classic escape square for the bishop against Nh4.",
          "11": "Active bishop eyeing h2/e5.",
          "13": "Fully developed, castled, zero worries—now expand with ...c5 and ...Nc6!"
        },
        "keyPlan": "Grab d5, develop ...Nf6 + ...Bf5 + ...e6 + ...Bd6 + ...O-O, then strike with ...c5.",
        "goalPositionNote": "Textbook classical superiority vs passive offbeat openings."
      }
    ]
  },
  {
    "id": "b5",
    "side": "black",
    "slot": 5,
    "name": "Anti-Scholar's Mate & Early Traps",
    "shortName": "Anti-Traps",
    "eco": "C20 / C57 / C42",
    "badge": "Shield · Kills <=20-Move Mates!",
    "whyItWorks": "42 of your 157 Blitz losses (26.8%) ended in 20 moves or fewer, and 57 (36.3%) were checkmates! Memorize these 5 ironclad refutations so nobody EVER traps you in the opening again.",
    "goldenRules": [
      "Against 1.e4 e5 2.Qh5, play 2...Nc6! (defends e5!), and on 3.Bc4 play 3...g6! 4.Qf3 Nf6!.",
      "Against Fried Liver (4.Ng5), ALWAYS play 4...d5! 5.exd5 Na5! (never 5...Nxd5??!).",
      "Against Legal's Trap, NEVER blindly snatch the queen with ...Bxd1?? before checking f7!",
      "Against Damiano/King safety: NEVER push ...f6?? prematurely weakening e8-h5!"
    ],
    "coreIdeas": [
      "Treat every premature Queen sortie as free developing tempi for your knights and bishops.",
      "Check f7 and e7 threats on EVERY single move while your king is uncastled.",
      "Remember: you only meet these traps if you play 1...e5 (or in friends' games)—your 1...c6 Caro-Kann avoids most of them automatically!"
    ],
    "avoidMoves": [
      "Playing 2...g6?? on 2.Qh5 (hangs e5 WITH check to the rook on h8!).",
      "Falling for 5...Nxd5?? in the Fried Liver (allows 6.Nxf7! Kxf7 7.Qf3+!).",
      "Grabbing poisoned material while ignoring checks on f7."
    ],
    "dayRef": 3,
    "pdfChapter": "Ch. 3 — Stopping <=20-Move Mates & Early Traps",
    "freeResourceIds": [
      "gotham-openings",
      "bartholomew-fundamentals",
      "lichess-basics"
    ],
    "lines": [
      {
        "id": "b5-l1",
        "name": "Scholar's Mate Refuted (1.e4 e5 2.Qh5)",
        "description": "NEVER panic on 2.Qh5 or play 2...g6??! Here is the exact killer reply.",
        "moves": [
          "e4",
          "e5",
          "Qh5",
          "Nc6",
          "Bc4",
          "g6",
          "Qf3",
          "Nf6",
          "Qb3",
          "Nd4",
          "Bxf7+",
          "Ke7",
          "Qc4",
          "b5",
          "Qd3",
          "Kxf7"
        ],
        "isTrap": true,
        "trapWarnPly": 2,
        "notes": {
          "2": "Wayward Queen / Scholar's Mate attempt! Eyes f7 AND e5.",
          "3": "FIRST defend e5! NEVER play 2...g6?? (3.Qxe5+ forks King and h8 rook!).",
          "4": "White threatens 4.Qxf7#!",
          "5": "NOW push ...g6! Kicks the queen and blocks the mate.",
          "6": "White reloads the threat on f7.",
          "7": "Cleanly blocks the f-file with a developing move!",
          "8": "Trying a sneaky double attack on b7 and f7.",
          "9": "CRUSHING counter-threat! Hits the queen AND threatens ...Nxc2+!",
          "11": "King is safe on e7—don't panic at checks!",
          "13": "Shoo the queen away while threatening ...d5 trapping the bishop!",
          "15": "White loses a full bishop and Black is completely winning!"
        },
        "keyPlan": "2.Qh5 -> 2...Nc6! (defends e5!). 3.Bc4 -> 3...g6! 4.Qf3 -> 4...Nf6! — you gain huge development!",
        "goalPositionNote": "Refutes the Scholar's Mate trap completely—Black wins a piece or huge lead in development."
      },
      {
        "id": "b5-l2",
        "name": "Wayward Queen (2.Qf3): Safe Development",
        "description": "Turn 2.Qf3 into an easy positional advantage without overthinking.",
        "moves": [
          "e4",
          "e5",
          "Qf3",
          "Nc6",
          "Bc4",
          "Nf6",
          "c3",
          "Bc5",
          "d3",
          "d6",
          "Bg5",
          "h6",
          "Bh4",
          "g5",
          "Bg3",
          "Bg4"
        ],
        "notes": {
          "2": "Targets f7 early while robbing White's knight of its best f3 square.",
          "3": "Develop and guard e5.",
          "5": "Blocks the mate threat on f7 cleanly.",
          "7": "Active bishop aiming at f2.",
          "9": "Solid center opening the c8-bishop.",
          "11": "Ask the bishop immediately! Watch your queen safety.",
          "15": "BOOM! Traps White's queen on f3 in broad daylight!"
        },
        "keyPlan": "Meet 2.Qf3 with ...Nc6, ...Nf6, ...Bc5, ...d6, and watch out for the ...Bg4 queen trap!",
        "goalPositionNote": "Black gains dominating piece activity (and can even trap White's queen)."
      },
      {
        "id": "b5-l3",
        "name": "Fried Liver Killed (4.Ng5 d5! 5.exd5 Na5!)",
        "description": "NEVER play 5...Nxd5??! Memorize 5...Na5! and Fried Liver vanishes forever.",
        "moves": [
          "e4",
          "e5",
          "Nf3",
          "Nc6",
          "Bc4",
          "Nf6",
          "Ng5",
          "d5",
          "exd5",
          "Na5",
          "Bb5+",
          "c6",
          "dxc6",
          "bxc6",
          "Be2",
          "h6",
          "Nf3",
          "e4",
          "Ne5",
          "Bd6"
        ],
        "isTrap": true,
        "trapWarnPly": 9,
        "notes": {
          "6": "The notorious Fried Liver attack targeting f7!",
          "7": "Mandatory counter-strike blocking the bishop diagonal!",
          "9": "CRITICAL: Play ...Na5! (NEVER 5...Nxd5?? which allows 6.Nxf7! Kxf7 7.Qf3+!).",
          "11": "Block with tempo attacking the bishop!",
          "13": "Recapture opening lines toward White's kingside.",
          "15": "Drive the annoying g5-knight right back!",
          "17": "Seize massive central space kicking the knight again!",
          "19": "Huge initiative and active pieces—Black has full compensation + safer attacking chances!"
        },
        "keyPlan": "Against 4.Ng5: ALWAYS play 4...d5! 5.exd5 Na5! 6.Bb5+ c6 7.dxc6 bxc6 — zero Fried Liver sacrifice possible!",
        "goalPositionNote": "Total counterplay with active bishops, ...h6/...e4 tempo, and zero f7 disaster."
      },
      {
        "id": "b5-l4",
        "name": "Legal's Trap Avoidance (Solid ...Nc6 + ...Nf6)",
        "description": "Skip risky ...Bg4/...g6 pins that lose to Bxf7+! Keep Legal's Trap permanently disabled.",
        "moves": [
          "e4",
          "e5",
          "Nf3",
          "Nc6",
          "Bc4",
          "d6",
          "Nc3",
          "Nf6",
          "d3",
          "Be7",
          "O-O",
          "O-O",
          "h3",
          "Na5",
          "Bb3",
          "Nxb3"
        ],
        "isTrap": true,
        "trapWarnPly": 7,
        "notes": {
          "5": "Solid center protection before bringing bishops out.",
          "7": "TRAP AVOIDED! Never play 4...Bg4 followed by ...g6?? — 5.Nxe5! leaves the queen bait: 5...Bxd1?? 6.Bxf7+ Ke7 7.Nd5#!",
          "9": "Develop the bishop harmoniously preparing early castling.",
          "11": "King safely tucked away—Legal's Trap is dead forever!",
          "13": "Claim the bishop pair cleanly against passive h3!",
          "15": "Equal-plus position (+0.1!) with the bishop pair and zero tactical traps!"
        },
        "keyPlan": "Avoid early ...Bg4 + ...g6 pins against Bc4/Nc3! Develop ...Nf6 + ...Be7 + ...O-O, and never grab a 'free' d1 queen without checking Bxf7+!",
        "goalPositionNote": "Zero Legal's mate risk, castled king, and active bishop pair."
      },
      {
        "id": "b5-l5",
        "name": "Damiano's Defense Punished (Avoid 2...f6??!)",
        "description": "Why pushing the f-pawn early loses instantly—and what to play instead.",
        "moves": [
          "e4",
          "e5",
          "Nf3",
          "Nc6",
          "Bc4",
          "Bc5",
          "c3",
          "Nf6",
          "d3",
          "d6",
          "O-O",
          "O-O"
        ],
        "notes": {
          "3": "ALWAYS guard e5 with ...Nc6 (NEVER 2...f6?? which runs into 3.Nxe5! fxe5 4.Qh5+!).",
          "5": "Mirror safely watching f7.",
          "7": "Develop with counter-pressure on e4.",
          "9": "Solidify e5 and free your light-squared bishop.",
          "11": "Both kings safely castled by move 6—zero early mates possible!"
        },
        "keyPlan": "Never push ...f6?? while your king is on e8! Protect e5 with ...Nc6 and castle by move 6.",
        "goalPositionNote": "Safe castled king with zero diagonal weaknesses on e8-h5."
      }
    ]
  },
  {
    "id": "b6",
    "side": "black",
    "slot": 6,
    "name": "Anti-Gambits Universal Defense",
    "shortName": "Anti-Gambits",
    "eco": "C31 / C21 / B21 / D01",
    "badge": "Shield · Kill Cheap Gambits",
    "whyItWorks": "Club players love throwing King's Gambit, Danish Gambit, Smith-Morra, Vienna Gambit, and Jobava London at you. One simple rule crushes almost ALL of them: strike back in the center with ...d5!",
    "goldenRules": [
      "Rule #1 vs ANY gambit: develop pieces and return a pawn with ...d5! instead of clinging greedily.",
      "Against King's Gambit (2.f4), play 2...d5! (Falkbeer/Modern Counter).",
      "Against Danish Gambit (3.c3/4.Bc4), return the pawns with ...d5! and castle safely.",
      "Against Jobava London (1.d4 d5 2.Nc3 Nf6 3.Bf4), play ...c5 or ...a6/...e6 stopping Nb5!"
    ],
    "coreIdeas": [
      "Stop gambiteers' kingside attacks dead by opening the center against their uncastled king.",
      "Trade queens when up material or facing wild flank assaults.",
      "Castle fast—never grab a second or third pawn while your king stays on e8."
    ],
    "avoidMoves": [
      "Greedily snatching b2/g2/f4 pawns while falling 4 moves behind in development.",
      "Allowing Nb5-c7+ fork in the Jobava London (always watch c7!).",
      "Taking 3...exf4?? in the Vienna Gambit (runs right into 4.e5!)."
    ],
    "dayRef": 14,
    "pdfChapter": "Ch. 5 — Black Shield #6: Anti-Gambits",
    "freeResourceIds": [
      "gotham-openings",
      "naroditsky-speedrun",
      "lichess-explorer"
    ],
    "lines": [
      {
        "id": "b6-l1",
        "name": "Anti-King's Gambit: 2...d5! Center Counter",
        "description": "Deny King's Gambit players the chaotic f-file attack they dream about.",
        "moves": [
          "e4",
          "e5",
          "f4",
          "d5",
          "exd5",
          "exf4",
          "Nf3",
          "Nf6",
          "Bc4",
          "Nxd5",
          "O-O",
          "Be7",
          "d4",
          "O-O"
        ],
        "notes": {
          "2": "King's Gambit: weakens e1-h4 trying to open the f-file.",
          "3": "Calm, instant antidote! Strike the center right away.",
          "5": "Take back dynamically? Notice White's d5 pawn falls cleanly to ...Nxd5.",
          "7": "Develop harmoniously targeting d5!",
          "9": "Pawn recovered, great central knight, and White's f4 push only weakened the king!",
          "11": "Smooth development preparing castling.",
          "13": "Castled safe with a slightly better, super easy game!"
        },
        "keyPlan": "Meet 2.f4 with 2...d5! 3.exd5 exf4 (or ...e4!) — you neutralize the attack and equalize easily.",
        "goalPositionNote": "Zero f-file attack for White; safe castled Black king with central knight."
      },
      {
        "id": "b6-l2",
        "name": "Anti-Danish Gambit: 4...d5! Safe Shutdown",
        "description": "Defuse the scary double-bishop laser instantly without getting mated.",
        "moves": [
          "e4",
          "e5",
          "d4",
          "exd4",
          "c3",
          "dxc3",
          "Bc4",
          "cxb2",
          "Bxb2",
          "d5",
          "Bxd5",
          "Nf6",
          "Bxf7+",
          "Kxf7",
          "Qxd8",
          "Bb4+",
          "Qd2",
          "Bxd2+",
          "Nxd2",
          "Re8"
        ],
        "isTrap": true,
        "trapWarnPly": 9,
        "notes": {
          "4": "Danish Gambit: sacrifices TWO pawns for monstrous bishop diagonals!",
          "9": "THE MAGIC TRICK! Give back one pawn with ...d5! shutting down both bishops instantly!",
          "10": "If White plays 6.Bxf7+?? Kxf7 7.Qxd8 — don't panic! Remember the classic ...Bb4+ counter-check!",
          "15": "Check! Exact same geometry as the Elephant Trap—skewering White's king and winning the queen right back!",
          "17": "Recapture the queen with check-safe equality!",
          "19": "Bring the rook to the open e-file targeting e4! Equal material, zero attack left for White."
        },
        "keyPlan": "Give back one pawn immediately with ...d5! (and remember ...Bb4+ wins the queen back if White grabs Bxf7+ & Qxd8!).",
        "goalPositionNote": "Danish attack completely neutralized into a dead-equal, safe queenless endgame."
      },
      {
        "id": "b6-l3",
        "name": "Anti-Vienna Gambit (3...d5! Exact Reply)",
        "description": "Since you play the Vienna as White, you know the exact move that annoys it most!",
        "moves": [
          "e4",
          "e5",
          "Nc3",
          "Nf6",
          "f4",
          "d5",
          "fxe5",
          "Nxe4",
          "Nf3",
          "Be7",
          "d4",
          "O-O",
          "Bd3",
          "f5"
        ],
        "notes": {
          "5": "NEVER play 3...exf4??! Strike right back in the center with ...d5!",
          "7": "Strong knight jump claiming control of e4.",
          "9": "Develop calmly preparing early castling.",
          "11": "Safe king tucked away before tactical fireworks.",
          "13": "Solid anchor clamping e4 (or ...Bf5 / ...Nxc3) giving Black total comfort."
        },
        "keyPlan": "Meet 3.f4 with 3...d5! 4.fxe5 Nxe4 — exact same line you studied from the White side!",
        "goalPositionNote": "Active knight on e4, castled king, zero Vienna Gambit trap danger."
      },
      {
        "id": "b6-l4",
        "name": "Anti-Jobava London: Stop Nb5-c7+!",
        "description": "The trendy club system (Nc3 + Bf4) hunts c7—shut it down cleanly on move 3.",
        "moves": [
          "d4",
          "d5",
          "Nc3",
          "Nf6",
          "Bf4",
          "a6",
          "e3",
          "c5",
          "Nf3",
          "Nc6",
          "dxc5",
          "e6",
          "Na4",
          "Bxc5",
          "Nxc5",
          "Qa5+",
          "c3",
          "Qxc5"
        ],
        "notes": {
          "2": "Jobava London! Watch out: threatens Nb5 -> Nxc7+ forking King and Rook!",
          "5": "Ultra-safe stop sign! Takes away the b5 square permanently! (Alternatively 3...e6 or 3...c6.)",
          "7": "Counterattack White's center immediately.",
          "9": "Harmonious development defending e5 and hitting d4.",
          "11": "Stay active—prepare to recapture ...Bxc5.",
          "15": "Sneaky fork trick! Check picks up the loose knight on c5 immediately!",
          "17": "Equal material, zero Nb5 tricks, smooth castling next."
        },
        "keyPlan": "Whenever you see d4+Nc3+Bf4, check c7! Play 3...a6 (or 3...c6) stopping Nb5, then strike with ...c5.",
        "goalPositionNote": "Jobava's Nb5 trick neutralized permanently with comfortable piece play."
      },
      {
        "id": "b6-l5",
        "name": "Anti-Blackmar-Diemer Gambit (1.d4 d5 2.e4 dxe4)",
        "description": "Take the pawn, challenge immediately with ...Nf6/...Bf5, never get cramped.",
        "moves": [
          "d4",
          "d5",
          "e4",
          "dxe4",
          "Nc3",
          "Nf6",
          "f3",
          "exf3",
          "Nxf3",
          "Bg4",
          "h3",
          "Bxf3",
          "Qxf3",
          "c6",
          "Be3",
          "e6"
        ],
        "notes": {
          "2": "Blackmar-Diemer Gambit—tries to trade a pawn for wild open-file attacks.",
          "5": "Develop naturally and contest f3/e4.",
          "7": "Take the pawn cleanly and prepare ...Bg4.",
          "9": "Pin the knight reducing White's pressure on f7 and e5.",
          "11": "Trade happily—simplifying kills gambiteers!",
          "13": "CRITICAL SAFETY MOVE! Protects b7 from White's queen on f3!",
          "15": "Up a clean pawn, zero hanging targets, ready for ...Nbd7 + ...Be7 + ...O-O!"
        },
        "keyPlan": "Accept pawns calmly, pin/trade with ...Bg4xf3, guard b7 with ...c6, then develop ...e6/...Be7/...O-O.",
        "goalPositionNote": "Up a clean extra pawn with a bulletproof fortress."
      }
    ]
  }
];
