from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 for flags in [['--enable-gpu','--use-angle=metal'],[]]:
  br=p.chromium.launch(channel='chrome',args=flags)
  pg=br.new_page()
  print(pg.evaluate("""()=>{let gl=document.createElement('canvas').getContext('webgl2');return gl&&gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""))
  br.close()
