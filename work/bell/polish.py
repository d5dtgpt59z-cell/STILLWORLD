from pathlib import Path
p=Path('work/bell/edit_trailer.py')
s=p.read_text().replace("cut(43,8,12.92","cut(43,8,10.57").replace("folder=w/'cut'","folder=w/'master'")
s=s.replace(" if path.exists()", """ if i not in [*range(10,18),28,31,32]:
  return
 if path.exists()""")
i=s.index(" if style=='game'");j=s.index(" if style in ['card'",i)
s=s[:i]+""" if i in range(10,18):
  scale='scale=1920:1080:flags='
  if i==14:vf+=[scale+'neighbor:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709']
  else:vf+=[scale+'lanczos']
 elif i in [31,32]:vf+=['crop=iw*.67:ih*.506:iw*.13:ih*.193','scale=1920:816:flags=lanczos']
 else:vf+=['scale=1920:1080:flags=lanczos','crop=1920:816:0:132']
"""+s[j:]
s=s.replace("'-an','-vf'","'-colorspace','bt709','-color_range','tv','-an','-vf'")
s=s[:s.index("(w/'order.txt')")]+"""
for name,ids in [('prologue',range(10)),('journey',range(10,18)),('home',range(18,38))]:
 lines=[]
 for i in ids:
  path='master' if i in [*range(10,18),28,31,32] else 'cut'
  lines.append(f"file '{path}/{i:02}.mp4'")
 (w/(name+'.txt')).write_text('\\n'.join(lines)+'\\n')
 sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(w/(name+'.txt')),'-c','copy',str(w/(name+'.mp4'))],check=True)
"""
Path('work/bell/assemble.py').write_text(s)
