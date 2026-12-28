"""Build a single-file copy with the original scripts, styles and artwork."""
from pathlib import Path
import base64
import re
import sys

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
version=re.search(r'<title>.* · ([.\d]+)</title>',html)[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/f'Crown-Coin-{version}.html'

def encoded(path):
 return base64.b64encode(path.read_bytes()).decode('ascii')

# Reuse one blob per asset even when several views display the same portrait.
setup=["""const gameArt={}
function gameBytes(data){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data)
 const str=atob(data),bytes=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
 return bytes
}"""]
images=sorted([*root.glob('*.png'),*root.glob('*.webp')])
for image in images:
 setup.append(f"""gameArt['{image.name}']=URL.createObjectURL(new Blob([gameBytes('{encoded(image)}')],{{type:'image/{image.suffix[1:]}'}}))
document.documentElement.style.setProperty('--image-{image.stem}-{image.suffix[1:]}','url('+gameArt['{image.name}']+')')""")
html=html.replace('href="crown.svg"','href="data:image/svg+xml;base64,'+encoded(root/'crown.svg')+'"')
html=html.replace('<style>', '<script>'+'\n'.join(setup)+'</script>\n<style>',1)

def stylesheet(m):
 css=(root/m[1]).read_text()
 for image in images:
  css=css.replace(f'url({image.name})',f'var(--image-{image.stem}-{image.suffix[1:]})')
 return '<style>'+css+'</style>'

def script(m):
 name=m[1]
 js=(root/name).read_text()
 if name=='offline.js':
  js="""function offlineView(){
   view('Игра без сети','<p>Эта копия уже работает без интернета. Храни файл на устройстве. Для переноса партии выбери «Сохранения» → «В файл».</p>')
   button('Назад',settings,'plain')
  }"""
 if name=='office.js':
  js=js.replace("'+sheet+'.webp","'+gameArt[sheet+'.webp']+'")
 for image in images:
  js=re.sub(re.escape(image.name)+r'(?:\?v=\w+)?',lambda _:f"'+gameArt['{image.name}']+'",js)
 if '</script>' in js.lower():raise ValueError(name)
 return '<script>\n'+js+'\n</script>'

html=re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)(?:\?[^"]*)?">',stylesheet,html)
html=re.sub(r'<script src="([\w-]+\.js)(?:\?[^"]*)?"></script>',script,html)
if '<script src=' in html or '<link rel="stylesheet"' in html:raise ValueError('Unbundled resources')
out.write_text(html)
print(out)
