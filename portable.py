import base64,pathlib,zipfile,json
d=pathlib.Path(__file__).resolve().parent
if (d/'dist'/'index.html').exists(): d=d/'dist'
def image(p):
 return 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
s=(d/'index.html').read_text()
for file in ['data.js','globe.js','knowledge.js','encyclopedia.js','country-data.js','country-data-2.js','country-data-3.js','country-data-4.js','country-quotes.js','country-quotes-2.js','country-quotes-3.js','country-proverbs.js','country-proverbs-2.js','country-proverbs-3.js','country-proverbs-4.js','country-proverbs-5.js','country-proverbs-6.js','country-proverbs-7.js','country-proverbs-8.js','country-proverbs-9.js','country-proverbs-10.js','country-festivals.js','country-festivals-2.js','country-festivals-3.js','country-festivals-4.js','country-festivals-5.js','country-human.js','smart-search.js','app.js']:
 js=(d/file).read_text()
 if file=='app.js':
  for texture in ["earth.jpg","earth-8k.jpg"]:
   js=js.replace(repr(texture),json.dumps(image(d/texture)))
 s=s.replace('<script src='+file+'></script>','<script>'+js+'</script>')
with zipfile.ZipFile(d/'EarthBox.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
 z.writestr('EarthBox.html',s)
