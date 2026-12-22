from pathlib import Path
s=Path('before.js').read_text()
Path('../../../outputs/STILLWORLD-First-Light/theater/road.js').write_text(s[:s.index(' // In the chapter Venn speaks.')]+Path("insert.txt").read_text()+s[s.index(' return {img,move,'):])
