from collections import deque
dr={'W':(0,-1),'S':(0,1),'D':(1,0),'A':(-1,0)}
def allopen(grid):return {(x,y)for y,row in enumerate(grid)for x,char in enumerate(row)if char!='#'}
def walk(grid,start,end):
 pts=allopen(grid);q=deque([(start,{start},'')])
 routes=[]
 while q:
  (x,y),used,m=q.popleft()
  if (x,y)==end:
   if len(used)==len(pts):routes.append(m)
   continue
  for k,(dx,dy) in dr.items():
   p=x+dx,y+dy
   if p in pts-used:q.append((p,used|{p},m+k))
 return routes[:6]
for grid in [('x#xxx','xxxxx','xx#xx'),('xxx#x','x#xxx','xxxxx'),('xxx#x','x#xxx','xxxxx'),('x#xxx','xxx#x','xxxxx')]:
 for end in ((4,0),(2,0),(4,2),(0,2),(2,2),(2,1),(1,1)):
  sol=walk(grid,(0,0),end)
  if sol:print(grid,end,sol)
def push(grid,start,box,goal):
 pts=allopen(grid); q=deque([(start,box,'')]);seen=set()
 while q:
  (x,y),b,m=q.popleft()
  if b==goal:return m
  for k,(dx,dy) in dr.items():
   p=x+dx,y+dy
   nb= (p[0]+dx,p[1]+dy) if p==b else b
   if p in pts and nb in pts and (p,nb)not in seen:q.append((p,nb,m+k));seen.add((p,nb))
for grid in [('xxxxxx','xx#xxx','xxxx#x','xxxxxx'),('x#xxxx','xxxx#x','xxxxxx','xxx#xx'),('x#xxxx','xxx#xx','xxxxxx','xxxx#x')]:
 for goal in ((5,0),(5,2),(1,3)):
  for box in ((2,2),(1,1)):
   s=push(grid,(0,3),box,goal)
   if s and len(s)>=9:print(grid,box,goal,s)
def twin(g1,g2,x1=0,y1=3,x2=3,y2=3):
 a,b=map(allopen,(g1,g2));q=deque([((x1,y1),(x2,y2),'')]);seen=set()
 while q:
  (x,y),(z,w),m=q.popleft()
  if (x,y,z,w)==(3,0,0,0):return m
  for k,(dx,dy) in dr.items():
   p=x+dx,y+dy;r=z-dx,w+dy
   if p not in a:p=x,y
   if r not in b:r=z,w
   if (p,r)not in seen:q.append((p,r,m+k));seen.add((p,r))
for g1 in [('xxxx','x#xx','xxx#','xx#x'),('xxxx','xx#x','x#xx','xx#x'),('x#xx','xxxx','x#xx','xx#x')]:
 for g2 in [('xxxx','x#xx','xxx#','xx#x'),('xxxx','xx#x','x#xx','x#xx'),('x#xx','xxx#','x#xx','xxx#')]:
  print(g1,g2,twin(g1,g2))
