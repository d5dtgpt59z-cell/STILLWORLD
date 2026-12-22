"""XII through XIV by keyboard. Use --alternate for the three preparation puzzles.

python3 tests/late.py --out ../../work/finish/late/prepared --alternate --shots
python3 tests/late.py --out ../../work/finish/late/combat
A continuous journey can inherit Late alongside Finale. Call play_late()
after leaving XI. The save remains on XIV's end card for the next E.
"""
import sys
sys.dont_write_bytecode = True
from finish import Finale, run
from journey import win_battle


class Late:
    def late_fight(self, slot):
        self.go(slot)
        self.shot(slot + '-field')
        self.tap('b', 7)
        self.check(self.s['tab'] == 4, 'Bestiary at ' + slot)
        self.press('b', 'e')
        self.wait(10)
        self.check(len(self.d['heroes']) == 3, 'Incomplete party')
        self.shot(slot + '-fight')
        win_battle(self, slot, summon=True)
        self.shot(slot + '-won')
        self.tap()
        self.dialogue()
        self.check(slot in self.s['growth']['clears'], 'Reward missing ' + slot)

    def late_puzzle(self, stop, kind, answer, via=(), reload=False):
        self.use(stop, *via)
        self.check(self.mode == 'lock' and self.d['lock'] == kind, 'Expected ' + kind)
        self.shot('late-' + kind)
        # Reject a premature solution or the wrong reply.
        if kind != 'path':
            self.tap('d' if kind == 'knocks' else 'e')
            self.check(self.mode == 'lock' and self.d['msg'], 'Incorrect input accepted ' + kind)
        self.tap('r')
        if reload:
            self.tap(answer[0])
            answer = answer[1:]
            work = self.d['work']
            self.tap('x')
            self.again()
            self.use(stop)
            self.check(self.d['work'] == work, 'Lost mechanism progress')
        for key in answer:
            self.check(self.mode == 'lock', 'Puzzle finished too early ' + kind)
            self.tap(key)
        self.dialogue()
        self.check(self.mode == 'walk', 'Unresolved ' + kind)

    def late_end(self, n, key):
        self.check(self.mode == 'complete', 'Missing ending')
        self.check(self.progress[key] != self.opts.alternate, 'Choice not preserved')
        grants = self.s['growth']['grants']
        self.check(('prep' + str(n) in grants) == self.opts.alternate, 'Preparation mismatch')
        self.check(self.progress['won'], 'Missing guardian victory')
        self.check(grants['cache' + str(n)] > 0, 'Side quest reward')
        self.shot('late-' + str(n) + '-end')

    def play_late(self, checkpoints=False):
        self.enter('station')
        self.shot('late-12-title')
        self.dialogue()
        self.check(len(self.s['growth']['recovered']) == 6, 'Missing crew from XI')
        self.use('basket')
        self.check(6 in self.s['growth']['recovered'], 'Noll missing')
        self.use('bess')
        self.use('case')
        self.use('cup')
        self.use('platform')
        self.shot('late-siding')
        self.use('spur')
        if self.opts.alternate:
            self.late_puzzle('roll', 'check', 'asde')
        elif checkpoints:
            self.late_fight('voyageWild18')
            self.late_fight('voyageWild19')
        self.late_fight('conductor')
        self.use('hose')
        self.use('ladder')
        self.use('coal')
        self.late_puzzle('steam', 'steam', 'wwwse', reload=checkpoints)
        self.use('horn')
        self.late_end(12, 'witnessFirst')
        self.tap()
        self.enter('sender')
        self.check(self.s['flags']['witnessFirst'] != self.opts.alternate, 'Testimony did not carry')
        self.dialogue()
        self.use('clerkCoat')
        self.check(len(self.s['growth']['recovered']) == 8, 'Hush missing')
        self.use('pencil')
        self.use('claims')
        self.late_puzzle('press', 'press', 'dsae')
        self.use('toCanal', (836, 688))
        self.shot('late-canal')
        self.use('shop', (836, 687))
        self.use('ivo')
        self.check(self.s['book']['mode'] == 'shop', 'Ivo missing')
        self.shot('late-ivo')
        self.tap('x')
        self.use('leftHand')
        self.use('pay')
        self.use('out', (834, 696))
        if checkpoints and not self.opts.alternate:
            self.late_fight('voyageWild20')
        self.use('ferryCopy' if self.opts.alternate else 'deliver')
        self.use('court', (1300, 523))
        if self.opts.alternate:
            self.use('weight', (845, 683))
            self.late_puzzle('scale', 'scale', 'dse')
        elif checkpoints:
            self.late_fight('voyageWild21')
        self.late_fight('bailiff')
        self.use('archive', (835, 524))
        self.late_end(13, 'handRoute')
        self.tap()
        self.enter('doorway')
        self.check(self.s['flags']['handRoute'] != self.opts.alternate, 'Method did not carry')
        self.dialogue()
        self.use('register')
        self.use('routes')
        self.late_puzzle('atlas', 'path', 'ededese', reload=checkpoints)
        self.use('dock')
        self.shot('late-dock')
        self.use('board', (836, 665))
        if checkpoints and not self.opts.alternate:
            self.late_fight('voyageWild23')
            self.late_fight('voyageWild22')
        self.use('bell')
        self.use('sacks')
        self.use('guide',(985, 460))
        self.shot('late-gate')
        if self.opts.alternate:
            self.use('key', (840, 646))
            self.late_puzzle('tube', 'knocks', 'adaad')
        self.late_fight('sentinel')
        self.use('blue')
        self.late_end(14, 'stairsFirst')
        if checkpoints:
            self.again()
            self.tap('r')
            self.check(self.d['room'] == 'threshold', 'Missing revisit')
            self.use('blue')
            self.late_end(14, 'stairsFirst')


class LateRoute(Late, Finale):
    def play(self):
        self.load_game()
        self.from_book(12)
        self.play_late(True)
        last = self.s['growth']
        self.tap()
        self.enter('minutes')
        self.check(self.s['flags']['stairsFirst'] != self.opts.alternate, 'No first crossing')
        self.check(self.s['slot'] == 12, 'Wrong journey')
        return dict(heroes=last['recovered'], victories=last['clears'], grants=last['grants'],
                    reloads=self.reloads, flags=self.s['flags'], visits=self.visits)


if __name__ == '__main__':
    run(LateRoute)
