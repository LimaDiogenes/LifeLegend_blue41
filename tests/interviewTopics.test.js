'use strict';
// Sujets d'interview (2026-11-28) : les sujets suivent la sauvegarde (caps, gros matchs, anciens clubs…), les plus
// marquants d'abord, sans reprendre ceux des dernières interviews ; les questions sans IA n'ont jamais de {X} restant.

const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { topicContext, pickTopics, PRESS_TOPICS, PERSONAL_TOPICS, markInfo } = require(path.join(__dirname, '..', 'src/world/interviewTopics.js'));
const { builtinInterviewQuestions } = require(path.join(__dirname, '..', 'src/world/mediaInterview.js'));

function snapshot(over = {}) {
  const club = 'Liverpool FC';
  const f = (date, home, away, score, me) => ({ id: `${date}|${home}`, date, competition: 'Premier League', home, away, played: Boolean(score), ...(score ? { score, me } : {}) });
  const fixtures = [
    f('2028-11-01', club, 'Everton', [2, 0], { starter: true, minutes: 90, goals: 1, assists: 0, rating: 7.5 }),
    f('2028-11-08', 'Chelsea', club, [1, 2], { starter: true, minutes: 90, goals: 1, assists: 1, rating: 8 }),
    f('2028-11-28', club, 'Sunderland', [4, 3], { starter: true, minutes: 90, goals: 3, assists: 0, rating: 9.1 }),
    f('2028-12-02', 'Bournemouth', club, null),
  ];
  return {
    gameDate: '2028-11-29',
    club: { name: club, coach: 'A. Coach' },
    league: { name: 'Premier League' },
    player: { name: 'Tomas', careerRecords: { clubs: [{ name: 'Sunderland', goals: 111, apps: 180, assists: 30 }, { name: club, goals: 180, apps: 120, assists: 40 }], international: { name: 'Brazil', goals: 9, apps: 20, assists: 0 } } },
    stats: { total: { apps: 15, goals: 20, assists: 5 } },
    fixtures, last: fixtures[2], next: fixtures[3],
    table: [{ pos: 1, team: club, pts: 40, mine: true }, { pos: 2, team: 'Arsenal', pts: 36 }, { pos: 3, team: 'Bournemouth', pts: 30 }],
    nationalTeam: { name: 'Brazil' },
    ...over,
  };
}

test('caps : franchi au dernier match, ou proche', () => {
  assert.deepStrictEqual(markInfo(300, 3, [100, 200, 300, 400], 3).reached, 300);
  assert.strictEqual(markInfo(298, 0, [100, 200, 300], 3).near, 300);
  assert.strictEqual(markInfo(250, 0, [100, 200, 300], 3).near, null);
});

test('conférence : un triplé qui fait passer les 300 buts et un ancien club passent avant le reste', () => {
  const ctx = topicContext({ state: {}, snapshot: snapshot() });
  assert.strictEqual(ctx.career.goals, 300);
  assert.strictEqual(ctx.career.goal.reached, 300);
  // 2026-11-29: the career tally counts the national team too (291 for clubs + 9 for his country), as the Panthéon does
  assert.strictEqual(ctx.career.goalsText, '300 (291 for his clubs, 9 for his country)');
  assert.strictEqual(ctx.nt.goals, 9);
  assert.strictEqual(ctx.lastWasFormer, 'Sunderland');
  const picks = pickTopics(PRESS_TOPICS, ctx, { count: 6, seed: 1 });
  const ids = picks.map((t) => t.id);
  assert.ok(ids.includes('career_goal_mark'), ids.join(','));
  assert.ok(ids.includes('hat_trick') || ids.includes('former_club_match'), ids.join(','));
  assert.ok(picks.every((t) => t.angle && !/undefined|NaN|null/.test(t.angle)), picks.map((t) => t.angle).join('\n'));
});

test('les sujets des dernières interviews ne reviennent pas tant qu’il en reste d’autres', () => {
  const ctx = topicContext({ state: {}, snapshot: snapshot() });
  const first = pickTopics(PRESS_TOPICS, ctx, { count: 5, seed: 1 }).map((t) => t.id);
  const second = pickTopics(PRESS_TOPICS, ctx, { count: 5, seed: 2, recent: new Set(first) }).map((t) => t.id);
  assert.deepStrictEqual(second.filter((id) => first.includes(id)), []);
});

test('aucun sujet ne casse sur une sauvegarde presque vide', () => {
  const ctx = topicContext({ state: {}, snapshot: {} });
  for (const t of [...PRESS_TOPICS, ...PERSONAL_TOPICS]) {
    let fits = false;
    assert.doesNotThrow(() => { fits = Boolean(t.when(ctx)); }, t.id);
    if (fits) assert.ok(String(t.angle(ctx)).length > 10, t.id);
  }
});

test('interview sans IA : questions de carrière remplies, jamais de {X}, et pas deux fois de suite', () => {
  const state = { snapshot: snapshot(), calendar: {} };
  for (const lang of ['fr', 'en', 'pt', 'es', 'it', 'de']) {
    const qs = builtinInterviewQuestions(state, { id: `d_${lang}`, mediaKind: 'podcast', title: 'Show' }, lang);
    assert.strictEqual(qs.length, 5, lang);
    for (const q of qs) assert.ok(!/\{\w+\}/.test(q.question) && q.question.trim(), `${lang}: ${q.question}`);
  }
  assert.ok((state.personalTopicsUsed || []).length > 0, 'les sujets de carrière sont notés');
});
