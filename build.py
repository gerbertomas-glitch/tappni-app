import datetime, json
css=open('src/shared.css').read(); photos=json.load(open('src/photos.json'))
js="const APP_VER = '"+datetime.datetime.now().strftime('%d.%m. %H:%M')+"';\n"+''.join(open('src/'+f).read()+'\n' for f in ['shared.js','data.js','categories.js','mall3d.js','mall-wcm.js','m3view.js','homemap.js','areas.js','osm.js','svatky.js','app.js','mallpro.js','onboarding.js'])
fb=open('src/fb.js').read()
splash=open('src/splash.html').read(); splashcss=open('src/splash.css').read()
html=f'''<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Tappni</title>
<meta name="theme-color" content="#0F0B22"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Tappni">
<link rel="manifest" href="manifest.json?v=4"><link rel="apple-touch-icon" href="icon-v4-180.png"><link rel="icon" href="icon-v4.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap">
<style>{css}{splashcss}</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script></head><body>
{splash}
<div class="app" id="app"><main id="view"></main><nav class="tabs" id="nav" aria-label="Hlavní menu"></nav></div>
<div class="scrim" id="scrim" hidden></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" hidden></div><div class="toast" id="toast" role="status"></div>
<script>window.PHOTOS={json.dumps(photos)};</script>
<script>{js}</script>
<script type="module">{fb}</script></body></html>'''
open('index.html','w').write(html); print(len(html))
