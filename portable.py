import base64,pathlib,zipfile,json
d=pathlib.Path(__file__).resolve().parent
if (d/'dist'/'index.html').exists(): d=d/'dist'
def image(p):
 return 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
s=(d/'index.html').read_text()
for file in ['data.js','globe.js','app.js']:
 js=(d/file).read_text()
 if file=='app.js':
  js=js.replace("'earth.jpg'",json.dumps(image(d/'earth.jpg')))
 s=s.replace('<script src='+file+'></script>','<script>'+js+'</script>')
with zipfile.ZipFile(d/'EarthBox.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
 z.writestr('EarthBox.html',s)
