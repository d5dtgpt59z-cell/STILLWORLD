"""Compare the two real keyboard reports. Run after both campaign.py journeys.

python3 -B tests/journey_report.py ../../work/balance16/journeys
python3 -B tests/journey_report.py ../../work/balance16/journeys --prefix package-
"""
import argparse
import json
from pathlib import Path
from journey import REQUIRED

ENCOUNTERS = {
    'bridge':'Bell Keeper', 'stoker':'The Stoker', 'mine':'Slagback and Tinwhistle', 'warden':'Lamp Warden',
    'tidebell':'Glass Ray and Latchwing', 'chorus':'Choir Warden and Latchwing',
    'winch':'Breakwater', 'clerk':'Toll Clerk', 'governor':'Crown Warden',
    'postmaster':'The Postmaster', 'leviathan':'Leviathan', 'briar':'Briar King',
    'diver':'The Diver', 'conductor':'The Conductor', 'bailiff':'The Bailiff',
    'sentinel':'Door Sentinel', 'archive':'The Archive',
}


def load(root, route, browser):
    raw = json.loads((root / 'report.json').read_text())
    result = next(row for row in raw['tests'] if row['browser'] == browser)
    if not (result['passed'] and result['ending'] and result['slot'] == 1 and result['route'] == route):
        raise ValueError(f'Unfinished {route} journey')
    chapters = result['progression']
    if len(chapters) != len(REQUIRED):
        raise ValueError(f'Incomplete {route} chapter list')
    cumulative = 0
    for n, (row, required) in enumerate(zip(chapters, REQUIRED), 1):
        fights = row['battles']
        if row['chapter'] != n or row['storySteps'] != 2*n:
            raise ValueError(f'Incomplete {route} chapter {n}')
        if not set(required) <= {battle['slot'] for battle in fights}:
            raise ValueError(f'Missing {route} battle in chapter {n}')
        if any(min(battle['hp']) < 0 or max(battle['hp']) == 0 for battle in fights):
            raise ValueError(f'No survivors in chapter {n}')
        if row['earnedXp'] < row['earnedStoryXp'] + sum(battle['xp'] for battle in fights):
            raise ValueError(f'Missing XP in {route} chapter {n}')
        cumulative += row['earnedXp']
        if cumulative != row['xp']:
            raise ValueError(f'Inconsistent {route} XP at chapter {n}')
    return result


def table(lines, route):
    result = route['progression']
    label = route['route'].capitalize()
    lines.extend(['', f"## {label} journey", '',
                  '| Chapter | XP | Level | Points | Coins | Wins | Active lineup |',
                  '| ---: | ---: | ---: | ---: | ---: | ---: | --- |'])
    for r in result:
        team = ', '.join(r['party'])
        lines.append(f"| {r['chapter']} | {r['xp']:,} | {r['level']} | {r['skillPoints']} | "
                     f"{r['coins']:,} | {r['battleCount']} | {team} |")
    total = result[-1]
    battles = [b for r in result for b in r['battles']]
    combat = sum(b['xp'] for b in battles)
    side = total['xp'] - total['storyXp'] - combat
    purchases = [item for r in result for item in r['trades'] if item['type'] == 'buy']
    paid = sum(-item['coins'] for item in purchases)
    training = ' '.join(f"{name} spent {points} training {'point' if points == 1 else 'points'}."
                        for name, points in total['spent'].items() if points)
    lines.extend(['',
                  f"Story milestones earned **{total['storyXp']:,} XP**. "
                  f"The party also earned **{combat:,} XP** in {len(battles)} battles and **{side:,} XP** from discoveries.",
                  '', f"The party spent {paid:,} coins on {len(purchases)} purchases. " + training])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--prefix', default='')
    parser.add_argument('--browser', default='chromium')
    opts = parser.parse_args()
    read = lambda name: load(opts.directory / (opts.prefix + name), name, opts.browser)
    direct, expanded = read('direct'), read('expanded')
    if direct['battles'] != sum(map(len, REQUIRED)) or direct['battles'] >= expanded['battles']:
        raise ValueError('Expected a required-battle run and an expanded run')
    changed = ('scarf', 'chartPublic', 'childrenFirst', 'carFirst', 'witnessFirst',
               'handRoute', 'stairsFirst', 'waited', 'preparedArchive')
    for key in changed:
        if direct['choices'].get(key) == expanded['choices'].get(key):
            raise ValueError(f'Both runs have the same choice for {key}')
    lines = ['# STILLWORLD · Campaign progression', '',
             f"Both {opts.browser.capitalize()} runs started from the title with a fresh main save. "
             "Each completed all 16 chapters and resumed the finished save. "
             "The expanded run used the optional preparations, chose different replies and fought extra enemies.",
             '', "Values come from chapter endings. XP and coins show current totals. "
             "Points show each traveler’s earned training allowance. Wins count this chapter only."]
    for result in (direct, expanded):
        table(lines, result)
    lines.extend(['', '## Required battles', '',
                  'Each cell shows commands issued and surviving fighters. These counts depend on party and equipment choices.', '',
                  '| Chapter | Encounter | Direct | Expanded |', '| ---: | --- | --- | --- |'])
    for n, slots in enumerate(REQUIRED, 1):
        for slot in slots:
            cells = []
            for result in (direct, expanded):
                fight = next(f for f in result['progression'][n-1]['battles'] if f['slot'] == slot)
                hp = fight['hp']
                cells.append(f"{fight['commands']} commands · {sum(v > 0 for v in hp)}/{len(hp)} standing")
            lines.append(f"| {n} | {ENCOUNTERS[slot]} | {cells[0]} | {cells[1]} |")
    out = opts.directory / f"{opts.prefix}progression-{opts.browser}.md"
    out.write_text('\n'.join(lines)+'\n')
    print(out)


if __name__ == '__main__':
    main()
