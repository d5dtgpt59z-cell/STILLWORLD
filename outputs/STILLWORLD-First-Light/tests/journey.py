"""Read-only campaign instrumentation for the keyboard playthrough.

The progression rules run in the same browser as the game. Save restoration
and level changes are always handled by the game itself.
"""
import json

TRAVELERS = ('Venn', 'Sable', 'Pip', 'Morrow', 'Orrik', 'Vesper', 'Noll', 'Hush')
REQUIRED = (('bridge','stoker','mine'), ('warden',), ('tidebell',), ('chorus',),
            ('winch',), ('clerk',), ('governor',), ('postmaster',),
            ('leviathan',), ('briar',), ('diver',), ('conductor',),
            ('bailiff',), ('sentinel',), ('archive',), ())
STAGES = ('end', 'bough', 'sound', 'cantor', 'quay', 'city', 'spire', 'round',
          'soundings', 'branches', 'depths', 'station', 'sender', 'doorway',
          'minutes', 'morning')
# Use a snapshot, not the game's live growth object.
READ_GROWTH = """() => {
  const G = window.TrailGrowth, p = window.sliceState().growth;
  const pack = [];
  const receipts = (p.trades || []).map(n => {
    const id = n > 0 ? n-1 : pack.splice(-n-1,1)[0];
    const item = G.wares[id];
    if (n > 0 && item.kind !== 'supply') pack.push(id);
    return {type: item.owner!==undefined ? 'quest' : n > 0 ? 'buy' : 'sell', name: item.name,
            coins: n > 0 ? -item.price : Math.floor(item.price/2)};
  });
  return {
    level: G.level(p.xp),
    skillPoints: G.points ? G.points(p) : G.level(p.xp),
    spent: p.skills.map(G.spent),
    active: G.active(p), present: G.present(p),
    storyXp: G.thresholds[p.steps], receipts
  };
}"""


def win_battle(g, slot, *, summon=False):
    """Wait mode. Learn team attacks, counter single hits and heal a wounded ally."""
    for turn in range(120):
        g.wait(400, ['win', 'command', 'loss'])
        if g.mode != 'command':
            break
        d = g.d
        actor = d['actor']
        hero = d['heroes'][actor]
        disabled = d['disabled']
        if summon and not turn and d.get('pet'):
            g.tap('Digit6')
            g.check(g.mode == 'summon', 'Cannot summon at ' + slot)
            g.tap()
            g.check(g.d['summon']['used'], 'Summon unavailable at ' + slot)
            continue
        if not disabled[3] and min(d['party']) <= 72:
            command = 4
        elif d['links'][actor] and len(disabled) > 4 and not disabled[4]:
            command = 5
        elif not disabled[1] and (hero != 'vesper' or max(d['enemyTimes']) >= .24):
            command = 2
        else:
            command = 1
        g.tap('Digit' + str(command))
        if g.mode == 'target':
            # In mixed formations, clear the smaller support foe first.
            if g.d['foe'] == 0 and any(g.d['enemies'][1:]):
                g.tap('d')
            g.tap()
    g.check(g.mode == 'win', f"Lost {slot} with {g.d.get('enemies')} HP remaining")
    g.wait(26)


class CombatLog:
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.victories = []

    def wait(self, ticks=1, stop=()):
        previous, before = self.mode, self.s.get('growth',{})
        super().wait(ticks, stop)
        if self.mode == 'win' and previous != 'win':
            d = self.d
            reward = d.get('reward') or {}
            after = self.s['growth']
            self.check(reward['xp'] == after['xp'] - before['xp'] and reward['total'] == after['xp'], 'Victory XP mismatch')
            self.check(reward['coins'] == after['coins'] - before['coins'], 'Victory coins mismatch')
            if reward.get('quest'):
                self.check(len(after['pack']) == len(before['pack'])+1 and reward.get('ability'), 'Missing victory weapon or signature')
            elif 'item' in reward:
                self.check(after['bag'] == before['bag']+[reward['item']] and reward.get('name'), 'Victory drop mismatch')
            self.victories.append(dict(xp=reward['xp'], coins=reward['coins'],
                                       seconds=round(d.get('clock', 0), 2), encounter=d.get('id') or self.s.get('encounter') or self.stage,
                                       heroes=d.get('heroes'), hp=d.get('party'), maxHp=d.get('maxHP'),
                                       commands=d.get('commands'), summon=bool((d.get('summon') or {}).get('used'))))


class Report:
    def begin_reports(self):
        self.journey = []
        self.victories = []
        self.total_trades = 0
        self.cleared = {}
        self.path = self.opts.out / ('journey-' + self.page.context.browser.browser_type.name + '.json')
        self.write_progress()

    def write_progress(self):
        # Preserve the last completed chapter if a later browser check fails.
        payload = dict(route='expanded' if self.opts.alternate else 'direct', slot=1, chapters=self.journey)
        self.path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + '\n')

    def record_chapter(self):
        n = len(self.journey) + 1
        self.check(self.stage == STAGES[n-1] and self.mode in ('end', 'complete'), 'Wrong end card')
        self.check(self.s['slot'] == 1 and not self.s['quick'], 'Left the main journey')
        g = self.s['growth']
        stats = self.page.evaluate(READ_GROWTH)
        self.check(g['steps'] == 2*n, f"Chapter {n} only reached {g['steps']} story steps")
        self.check(g['xp'] >= stats['storyXp'], 'Missing story XP')
        last = self.journey[-1] if self.journey else dict(xp=0, storyXp=0, coins=0, level=0, skillPoints=0)
        previous = self.cleared
        self.cleared = g['clears']
        self.check(previous.items() <= self.cleared.items(), 'Lost a battle receipt')
        cleared = {k: v for k, v in self.cleared.items() if k not in previous}
        self.check(set(REQUIRED[n-1]) <= set(cleared), 'Missing required battle in chapter ' + str(n))
        self.check(len(cleared) == len(self.victories), 'Win count differs from receipts')
        battles = [dict(slot=k, kind=v, **fight)
                   for (k,v), fight in zip(cleared.items(), self.victories)]
        self.victories.clear()
        trades = stats['receipts'][self.total_trades:]
        self.total_trades += len(trades)
        self.check(stats['level'] >= last['level'] and stats['skillPoints'] >= last['skillPoints']
                   and g['xp'] >= last['xp'], 'Progress regressed')
        self.check(max(stats['spent']) <= stats['skillPoints'], 'Overspent training')
        active, present = stats['active'], stats['present']
        self.check(len(set(active)) == len(active) and set(active) <= set(present), 'Invalid active party')
        party = [TRAVELERS[i] for i in active]
        row = dict(chapter=n, stage=self.stage, xp=g['xp'], earnedXp=g['xp']-last['xp'],
                   level=stats['level'], skillPoints=stats['skillPoints'], storySteps=g.get('steps'),
                   storyXp=stats['storyXp'], earnedStoryXp=stats['storyXp']-last['storyXp'],
                   requiredBattles=list(REQUIRED[n-1]),
                   spent={TRAVELERS[i]: v for i,v in enumerate(stats['spent'])},
                   coins=g['coins'], netCoins=g['coins']-last['coins'], trades=trades,
                   battleCount=len(battles), battles=battles, party=party,
                   reserves=[TRAVELERS[i] for i in present if i not in active],
                   companion=g.get('companion'))
        self.journey.append(row)
        self.write_progress()
        print(f"Chapter {n:2}  XP {g['xp']:4}  level {row['level']:2}  points {row['skillPoints']:2}  "
              f"coins {g['coins']:4}  battles {len(battles)}  {', '.join(party)}", flush=True)

    def wait(self, ticks=1, stop=()):
        super().wait(ticks, stop)
        # The shared ending driver covers both end cards and a replay. Record
        # only the first end card of each chapter, before Continue or Revisit.
        if self.mode == 'complete' and self.stage in ('minutes','morning') and hasattr(self,'journey'):
            if len(self.journey) == STAGES.index(self.stage):
                self.record_chapter()

    def late_end(self, n, key):
        super().late_end(n, key)
        self.record_chapter()
