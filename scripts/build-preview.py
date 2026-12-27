"""Build the local review HTML without changing Firebase or contacting a server."""
from pathlib import Path
import re,argparse
base=Path(__file__).resolve().parent.parent
parser=argparse.ArgumentParser();parser.add_argument('output',nargs='?',default='Link-Boda-2.0-Preview.html')
args=parser.parse_args()
html=(base/'index.html').read_text()
for name in ('storage.js','qrcode.min.js','app.js'):
    tag=f'<script src="{name}"></script>'
    assert html.count(tag)==1, f'Script reference missing: {name}'
    script=re.sub(r'</script',r'<\\/script',(base/name).read_text(),flags=re.I)
    html=html.replace(tag,'<script>\n'+script+'\n</script>')
out=Path(args.output);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(html)
print(f'Created {out.name}: {out.stat().st_size} bytes')
