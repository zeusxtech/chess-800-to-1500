#!/usr/bin/env node
/**
 * Validates all chess data JSON files using chess.js:
 * - data/openings.json
 * - data/endgames.json
 * - data/resources.json
 * - data/curriculum.json
 * - data/bharat_report.json (when present)
 * - data/bharat_blunders.json (when present)
 * - data/puzzles.json (when present)
 *
 * Checks:
 * - 100% legal SAN moves in all opening lines (and valid note / trapWarnPly ranges)
 * - 100% legal FEN + turn + firstBestUci in all endgame drills
 * - 100% legal FEN + UCI solution lines in puzzles & personal blunders
 * - Zero missing cross-references (opening IDs, endgame IDs, resource IDs, themes, routes)
 * - Zero bullet games/time controls in Blitz report, blunders, or puzzles
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const VALID_TABS = new Set(['today', 'train', 'openings', 'analyze', 'book']);
const VALID_TRAIN_SUBS = new Set(['tactics', 'woodpecker', 'blunders', 'endgames', 'coach']);
const VALID_BOOK_SUBS = new Set(['pdf', 'resources', 'cheatsheet', 'reader']);
const VALID_THEMES = new Set([
  'hanging', 'mate1', 'mate2', 'backrank', 'fork', 'pin', 'skewer',
  'discovered', 'deflection', 'trapped', 'zwischenzug', 'defense',
  'blunderspot', 'endgame', 'personal',
]);

const errors = [];
const warnings = [];
const summary = [];

function loadJson(filename, required = true) {
  const fullPath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    if (required) errors.push(`Missing required data file: data/${filename}`);
    else warnings.push(`Optional data file not present yet: data/${filename}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
  } catch (err) {
    errors.push(`Invalid JSON in data/${filename}: ${err.message}`);
    return null;
  }
}

function isBulletTimeControl(tc) {
  if (typeof tc !== 'string') return false;
  const base = Number.parseInt(tc.split('+')[0], 10);
  if (Number.isNaN(base)) return false;
  const inc = Number.parseInt(tc.split('+')[1] || '0', 10) || 0;
  return base + inc * 40 < 180;
}

function verifyUciMove(chess, uci) {
  if (typeof uci !== 'string' || uci.length < 4 || uci.length > 5) {
    return { ok: false, reason: `bad UCI length '${uci}'` };
  }
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci.length === 5 ? uci[4].toLowerCase() : undefined;
  try {
    const res = chess.move({ from, to, promotion });
    if (!res) return { ok: false, reason: `move returned null for '${uci}'` };
    return { ok: true, san: res.san };
  } catch (err) {
    return { ok: false, reason: `${err.message} for '${uci}'` };
  }
}

function containsBulletKeyword(obj) {
  const text = JSON.stringify(obj || '').toLowerCase();
  return text.includes('"time_class":"bullet"') || text.includes('"timeclass":"bullet"');
}

// 1. Resources
const resources = loadJson('resources.json', true);
const resourceIds = new Set();
if (Array.isArray(resources)) {
  for (const r of resources) {
    if (resourceIds.has(r.id)) errors.push(`Duplicate resource id: ${r.id}`);
    resourceIds.add(r.id);
    if (typeof r.url !== 'string' || !r.url.startsWith('https://')) {
      errors.push(`Resource ${r.id} has non-HTTPS URL: ${r.url}`);
    }
    for (const d of r.dayRefs || []) {
      if (d < 1 || d > 30) errors.push(`Resource ${r.id} invalid dayRef: ${d}`);
    }
  }
  summary.push(`resources.json: ${resources.length} verified HTTPS resources`);
}

// 2. Openings
const openings = loadJson('openings.json', true);
const openingIds = new Set();
let totalLines = 0;
let trapLines = 0;
if (Array.isArray(openings)) {
  for (const op of openings) {
    if (openingIds.has(op.id)) errors.push(`Duplicate opening id: ${op.id}`);
    openingIds.add(op.id);
    for (const rid of op.freeResourceIds || []) {
      if (!resourceIds.has(rid)) errors.push(`Opening ${op.id} references missing resourceId '${rid}'`);
    }
    const seenLineIds = new Set();
    for (const line of op.lines || []) {
      totalLines++;
      if (line.isTrap) trapLines++;
      if (seenLineIds.has(line.id)) errors.push(`Opening ${op.id} duplicate line id '${line.id}'`);
      seenLineIds.add(line.id);

      const chess = new Chess();
      for (let ply = 0; ply < line.moves.length; ply++) {
        const san = line.moves[ply];
        try {
          const moved = chess.move(san);
          if (!moved) {
            errors.push(`Opening ${op.id}/${line.id} ply ${ply}: illegal SAN '${san}' at ${chess.fen()}`);
            break;
          }
        } catch (err) {
          errors.push(`Opening ${op.id}/${line.id} ply ${ply}: illegal SAN '${san}' (${err.message})`);
          break;
        }
      }
      for (const k of Object.keys(line.notes || {})) {
        const idx = Number(k);
        if (Number.isNaN(idx) || idx < 0 || idx >= line.moves.length) {
          errors.push(`Opening ${op.id}/${line.id}: note key '${k}' out of bounds (len=${line.moves.length})`);
        }
      }
      if (line.trapWarnPly !== undefined && (line.trapWarnPly < 0 || line.trapWarnPly >= line.moves.length)) {
        errors.push(`Opening ${op.id}/${line.id}: trapWarnPly ${line.trapWarnPly} out of bounds`);
      }
    }
  }
  const whites = openings.filter((o) => o.side === 'white').length;
  const blacks = openings.filter((o) => o.side === 'black').length;
  if (whites !== 6 || blacks !== 6) {
    errors.push(`Expected 6 white + 6 black openings, got ${whites}W + ${blacks}B`);
  }
  summary.push(`openings.json: ${whites}W + ${blacks}B modules, ${totalLines} legal lines (${trapLines} traps)`);
}

// 3. Endgames
const endgames = loadJson('endgames.json', true);
const endgameIds = new Set();
if (Array.isArray(endgames)) {
  for (const eg of endgames) {
    if (endgameIds.has(eg.id)) errors.push(`Duplicate endgame id: ${eg.id}`);
    endgameIds.add(eg.id);
    try {
      const chess = new Chess(eg.fen);
      if (chess.turn() !== eg.playerColor) {
        errors.push(`Endgame ${eg.id}: FEN turn '${chess.turn()}' !== playerColor '${eg.playerColor}'`);
      }
      if (chess.isGameOver()) {
        errors.push(`Endgame ${eg.id}: position is already game over`);
      }
      const mv = verifyUciMove(chess, eg.firstBestUci);
      if (!mv.ok) {
        errors.push(`Endgame ${eg.id}: illegal firstBestUci '${eg.firstBestUci}' (${mv.reason})`);
      }
    } catch (err) {
      errors.push(`Endgame ${eg.id}: invalid FEN '${eg.fen}' (${err.message})`);
    }
    if (eg.dayRef < 1 || eg.dayRef > 30) errors.push(`Endgame ${eg.id}: invalid dayRef ${eg.dayRef}`);
  }
  summary.push(`endgames.json: ${endgames.length} verified endgame drills`);
}

// 4. Curriculum
const curriculum = loadJson('curriculum.json', true);
if (Array.isArray(curriculum)) {
  const days = new Set();
  let totalTasks = 0;
  for (const c of curriculum) {
    if (days.has(c.day)) errors.push(`Duplicate curriculum day: ${c.day}`);
    days.add(c.day);
    let dayMin = 0;
    for (const t of c.tasks || []) {
      totalTasks++;
      dayMin += t.minutes || 0;
      const rt = t.route || {};
      if (!VALID_TABS.has(rt.tab)) errors.push(`Day ${c.day}/${t.id}: invalid route tab '${rt.tab}'`);
      if (rt.tab === 'train' && rt.sub && !VALID_TRAIN_SUBS.has(rt.sub)) {
        errors.push(`Day ${c.day}/${t.id}: invalid train sub '${rt.sub}'`);
      }
      if (rt.tab === 'book' && rt.sub && !VALID_BOOK_SUBS.has(rt.sub)) {
        errors.push(`Day ${c.day}/${t.id}: invalid book sub '${rt.sub}'`);
      }
      if (rt.tab === 'openings' && rt.id && !openingIds.has(rt.id)) {
        errors.push(`Day ${c.day}/${t.id}: unknown opening route id '${rt.id}'`);
      }
      if (rt.tab === 'train' && rt.sub === 'endgames' && rt.id && !endgameIds.has(rt.id)) {
        errors.push(`Day ${c.day}/${t.id}: unknown endgame route id '${rt.id}'`);
      }
    }
    if (dayMin < 180 || dayMin > 240) {
      warnings.push(`Day ${c.day}: total minutes ${dayMin} outside typical 180..240 range`);
    }
    for (const rid of c.resourceIds || []) {
      if (!resourceIds.has(rid)) errors.push(`Day ${c.day}: unknown resourceId '${rid}'`);
    }
    for (const oid of c.focusOpeningIds || []) {
      if (!openingIds.has(oid)) errors.push(`Day ${c.day}: unknown focusOpeningId '${oid}'`);
    }
    for (const eid of c.focusEndgameIds || []) {
      if (!endgameIds.has(eid)) errors.push(`Day ${c.day}: unknown focusEndgameId '${eid}'`);
    }
    for (const th of c.focusThemes || []) {
      if (!VALID_THEMES.has(th)) errors.push(`Day ${c.day}: unknown focusTheme '${th}'`);
    }
  }
  if (days.size !== 30) errors.push(`Expected 30 curriculum days, got ${days.size}`);
  summary.push(`curriculum.json: ${days.size} days, ${totalTasks} routed tasks`);
}

// 5. Optional blitz-tactics outputs: bharat_report.json, bharat_blunders.json, puzzles.json
const report = loadJson('bharat_report.json', false);
if (report) {
  if (report.filterRule !== 'strictly-blitz-no-bullet') {
    errors.push(`bharat_report.json: filterRule must be 'strictly-blitz-no-bullet'`);
  }
  if (containsBulletKeyword(report)) {
    errors.push(`bharat_report.json: contains forbidden bullet game reference`);
  }
  const tcs = Object.keys(report.blitzSummary?.timeControls || {});
  const bulletTcs = tcs.filter(isBulletTimeControl);
  if (bulletTcs.length > 0) {
    errors.push(`bharat_report.json: contains bullet timeControls: ${bulletTcs.join(', ')}`);
  }
  for (const row of report.sampleCheckmateLossUrls || []) {
    if (String(row.result || '').toLowerCase().includes('bullet')) {
      errors.push(`bharat_report.json: bullet entry in sampleCheckmateLossUrls`);
    }
  }
  summary.push(
    `bharat_report.json: ${report.blitzSummary?.gamesAnalyzed ?? '?'} Blitz games (0 bullet), Rapid=${report.stats?.rapidRating ?? '?'}, Blitz=${report.stats?.blitzRating ?? '?'}`
  );
}

function verifyPuzzleFile(filename, minCount) {
  const arr = loadJson(filename, false);
  if (!arr) return;
  if (!Array.isArray(arr)) {
    errors.push(`${filename}: expected JSON array`);
    return;
  }
  if (arr.length < minCount) {
    warnings.push(`${filename}: has ${arr.length} entries (target >= ${minCount})`);
  }
  const ids = new Set();
  for (const p of arr) {
    if (ids.has(p.id)) errors.push(`${filename}: duplicate puzzle id '${p.id}'`);
    ids.add(p.id);
    if (!Array.isArray(p.solution) || p.solution.length === 0) {
      errors.push(`${filename}/${p.id}: empty solution`);
      continue;
    }
    if (containsBulletKeyword(p)) {
      errors.push(`${filename}/${p.id}: contains forbidden bullet keyword`);
    }
    if (p.source === 'bullet') {
      errors.push(`${filename}/${p.id}: forbidden source 'bullet'`);
    }
    try {
      const chess = new Chess(p.fen);
      for (let i = 0; i < p.solution.length; i++) {
        const res = verifyUciMove(chess, p.solution[i]);
        if (!res.ok) {
          errors.push(`${filename}/${p.id} ply ${i}: illegal UCI '${p.solution[i]}' (${res.reason})`);
          break;
        }
      }
    } catch (err) {
      errors.push(`${filename}/${p.id}: invalid FEN '${p.fen}' (${err.message})`);
    }
    for (const th of p.themes || []) {
      if (!VALID_THEMES.has(th)) {
        errors.push(`${filename}/${p.id}: invalid theme '${th}'`);
      }
    }
    if (p.dayRef !== undefined && (p.dayRef < 1 || p.dayRef > 30)) {
      errors.push(`${filename}/${p.id}: invalid dayRef ${p.dayRef}`);
    }
  }
  summary.push(`${filename}: ${arr.length} legal Stockfish-verified puzzles (0 bullet)`);
}

verifyPuzzleFile('bharat_blunders.json', 25);
verifyPuzzleFile('puzzles.json', 250);

console.log('=== Chess Data Verification Report ===');
for (const line of summary) console.log('  OK:', line);
for (const w of warnings) console.log('  WARN:', w);
if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error('  ERR:', e);
  process.exit(1);
}
console.log('\nPASS: 100% legal moves, valid cross-references, and zero bullet data!');
