"""Check the offline renderer, crop registration and streaming in a new browser profile.
Use Python 3.11+, playwright and Pillow. No user data is opened.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops, ImageStat
import argparse,base64,io,hashlib,json
root=Path(__file__).resolve().parents[1]
cli=argparse.ArgumentParser()
cli.add_argument('--html',type=Path,default=root.with_suffix('.html'))
cli.add_argument('--out',required=True,type=Path)
cli.add_argument('--engine',default='chromium')
args=cli.parse_args()
manifest=json.loads((root/'assets.js').read_text().split('=',1)[1].strip().rstrip(';'))
audit={'sha256':hashlib.sha256(args.html.read_bytes()).hexdigest(),'maps':{},'errors':[],'engine':args.engine}
sample="""id=>{
  const p=TilePack.pages[id],before=StillTiles.stats();
  const pic=StillTiles.frame({},id);
  const x=pic.width-480,y=pic.height-270;
  const read=()=>{
    const c=document.createElement('canvas'); c.width=480;c.height=270;
    c.getContext('2d').drawImage(pic,x,y,480,270,0,0,480,270);
    return c.toDataURL()
  };
  StillTiles.reveal(pic,2*x,2*y,2);
  const end=read(),partial=StillTiles.stats().blocks-before.blocks;
  StillTiles.reveal(pic,0,0,2);
  if(pic!==StillTiles.full(id)||end!==read())throw Error(id+' camera seam or missing block');
  const after=StillTiles.stats();
  return {png:pic.toDataURL(),partial,blocks:after.blocks-before.blocks,
   width:pic.width,height:pic.height,panel:!!p.panel,region:p.region,
   shared:after.shared-before.shared,local:after.local-before.local,cells:p.cols*p.rows}
}"""
with sync_playwright() as pw:
    b=getattr(pw,args.engine).launch()
    page=b.new_page(offline=True)
    page.on('pageerror',lambda e:audit['errors'].append(str(e)[:300]))
    page.on('request',lambda r:audit['errors'].append(r.url[:150]) if r.url.startswith(('http:','https:')) else None)
    page.goto(args.html.resolve().as_uri(),timeout=90000)
    page.wait_for_function('!!window.sliceReady',timeout=90000)
    ids,cast=page.evaluate('()=>[Object.keys(TilePack.pages),Object.keys(TilePack.cast)]')
    assert set(ids+cast)==set(manifest) and len(ids)+len(cast)==len(manifest)
    assert all('path'+str(i) in ids for i in range(1,17))
    # A title or journal might have touched pages. Evict them first.
    page.evaluate('ids=>ids.slice(-4).forEach(id=>StillTiles.full(id))',ids)
    for id in ids:
        q=page.evaluate(sample,id)
        old=Image.open(root/manifest[id]).convert('RGB')
        if q['panel']:
            x=int(2*old.width/3+5)
            old=old.crop((x,5,x+round(old.width/3-10),5+round(old.height/3-10)))
        assert (q['width'],q['height'])==old.size,id
        assert q['cells']==q['local']+q['shared'],(id,q)
        assert 0<q['partial']<=q['blocks'] and (q['panel'] or q['partial']<q['blocks']),(id,q)
        new=Image.open(io.BytesIO(base64.b64decode(q.pop('png').split(',')[1]))).convert('RGB')
        # Run the same filter on both full-size images. Browser thumbnail
        # sampling differs from Lanczos on highlights, especially organ pipes.
        assert new.size==old.size
        levels=[im.resize((320,180),Image.Resampling.LANCZOS) for im in (old,new)]
        diff=ImageChops.difference(*levels)
        q['mae']=round(sum(ImageStat.Stat(diff).mean)/3,2)
        q['largestSector']=round(max(sum(ImageStat.Stat(diff.crop((x,y,x+32,y+30))).mean)/3
                                    for x in range(0,320,32) for y in range(0,180,30)),2)
        audit['maps'][id]=q
        if q['mae']>12 or q['largestSector']>28:audit['errors'].append([id,q])
    audit['cache']=page.evaluate('StillTiles.stats()')
    assert len(audit['cache']['active'])<=4 and len(audit['cache']['scaled'])<=6
    b.close()
args.out.parent.mkdir(parents=True,exist_ok=True)
args.out.write_text(json.dumps(audit,indent=2)+'\n')
print(len(ids),'maps and',len(cast),'other images,',audit['cache'])
print('Worst thumbnail MAE',max((q['mae'],k) for k,q in audit['maps'].items()))
assert not audit['errors'],audit['errors'][:3]
