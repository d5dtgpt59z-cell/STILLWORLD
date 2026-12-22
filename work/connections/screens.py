from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
s=Path('tests/overland.py').read_text().replace("self.tap('Tab', 3)","""self.wait(12)
        self.record('town'+str(slot))
        self.tap('h',5)
        self.record('menu'+str(slot))
        self.tap('h',2)
        self.tap('Tab',3)""")
exec(compile(s,'overland','exec'))
