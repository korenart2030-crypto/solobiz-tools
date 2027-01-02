"""Run with the v24.1.121 gateway directory as the only argument."""
from pathlib import Path
import sys

target = Path(sys.argv[1]).resolve(strict=True)
source = Path(__file__).parent
main = target / 'main.go'
raw = main.read_bytes()
nl = '\r\n' if b'\r\n' in raw else '\n'
text = raw.decode('utf8').replace('\r\n', '\n')
start = text.index('func makeHandler(')
end = text.index('func gatewayRun()', start)
chunk = text[start:end]
changes = [
    ('return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {',
     'return vipGateway(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {'),
    ('w.Write(patchUIAnchors(originalV48UIJS))',
     'w.Write(vipJobActions(patchUIAnchors(originalV48UIJS)))\n\t\t\tw.Write([]byte("\\n;"))\n\t\t\tw.Write(vipJS)'),
    ('\n\t})\n}\n', '\n\t}))\n}\n')
]
for old, new in changes:
    if chunk.count(old) != 1:
        raise SystemExit('Unexpected gateway version or already applied')
    chunk = chunk.replace(old, new)
files = ['vip.go', 'vip_test.go', 'vip.js']
for name in files:
    if (target/name).exists() and (target/name).read_bytes() != (source/name).read_bytes():
        raise SystemExit('Existing file differs: '+name)
for name in files:
    (target/name).write_bytes((source/name).read_bytes())
main.write_bytes((text[:start]+chunk+text[end:]).replace('\n', nl).encode('utf8'))
