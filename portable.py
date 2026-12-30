import base64,pathlib,zipfile,json
d=pathlib.Path(__file__).resolve().parent
if (d/'dist'/'index.html').exists(): d=d/'dist'
def image(p):
 return 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
s=(d/'index.html').read_text()
s=s[:s.index('<section id=pack>')]+ '<p>便携版 · 地球盲盒 11</p>'+s[s.index('<h4>我的足迹'):]
for file in ['data.js','globe.js','app.js']:
 js=(d/file).read_text()
 if file=='app.js':
  js='const pics='+json.dumps({p.stem:image(p) for p in d.glob('*.jpg')})+';\n'+js.replace("'earth.jpg'","pics.earth").replace("url('+key+'.jpg)","url('+pics[key]+')")
 s=s.replace('<script src='+file+'></script>','<script>'+js+'</script>')
with zipfile.ZipFile(d/'EarthBox-11.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
 z.writestr('EarthBox.html',s)
