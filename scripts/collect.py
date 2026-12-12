import json,re,urllib.request,datetime,pathlib
p=pathlib.Path('web/codes.json')
old=json.loads(p.read_text())
codes={x['code']:x for x in old.get('codes',[])}
ok=0
for source in json.loads(pathlib.Path('sources.json').read_text()):
    try:
        with urllib.request.urlopen(source['url'],timeout=20) as r:
            data=r.read(1000000).decode('utf-8-sig')
        for line in data.splitlines():
            code=line.strip()
            if re.fullmatch(r'[A-Za-z0-9_-]{5,64}',code):
                codes.setdefault(code,{'code':code,'source':source['url']})
        ok+=1
    except Exception as e:
        print('Source error:',e)
if not ok: raise SystemExit('No source succeeded')
p.write_text(json.dumps({'updated':datetime.datetime.now(datetime.timezone.utc).isoformat(),'codes':list(codes.values())},ensure_ascii=False,indent=2)+'\n')
print(len(codes),'unverified candidates')
