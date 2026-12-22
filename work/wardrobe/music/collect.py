import bs4,requests,json,sys,concurrent.futures,zipfile,io,hashlib,time,os
from pathlib import Path
from urllib.parse import urljoin
os.chdir(Path(__file__).parent)
urls={x['href'].split('/')[-1].split('-rpg-orch')[0]:urljoin("https://opengameart.org/",x['href']) for path in Path('.').glob('page?') for x in bs4.BeautifulSoup(path.read_bytes(),'html.parser').select('a[href*="rpg-orchestral-essentials"]') if len(x.text)>4}
def take(key):
 try:
  file=Path(key+'.json')
  if file.exists():return
  res=requests.get(urls[key],timeout=35);res.raise_for_status()
  soup=bs4.BeautifulSoup(res.content,'html.parser')
  cc=soup.select_one('a[href*="creativecommons.org/licenses/by/3.0"]')['href']
  credit=soup.select_one('.field-name-field-copyright-notice .field-item').get_text(strip=True).replace('\r','')
  assert 'Jonathan Shaw' in credit
  url=soup.select_one('.field-name-field-art-files a')['href']
  data=requests.get(url,timeout=65);data.raise_for_status()
  if zipfile.is_zipfile(io.BytesIO(data.content)):
   z=zipfile.ZipFile(io.BytesIO(data.content));items=[x for x in z.namelist() if x.lower().endswith('.mp3') and '__MACOSX/' not in x]
   assert items,z.namelist()[:10]
   item=items[0];song=z.read(item)
  else:
   assert '.mp3' in url.lower()
   item=url.split('/')[-1];song=data.content
  print(key,len(song),item)
  Path(key+'.mp3').write_bytes(song)
  file.write_text(json.dumps(dict(title=credit.splitlines()[0].strip('"'),credit=credit,page=urls[key],url=url,file=item,sourceSha256=hashlib.sha256(song).hexdigest(),license=cc),indent=2))
 except Exception as e:print('error',key,e)
with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(take,urls))
