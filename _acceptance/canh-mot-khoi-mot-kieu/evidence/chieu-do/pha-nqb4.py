import subprocess,re,os
D="src/modules/"
C=D+"contacts/ui/contacts-grid.tsx";O=D+"contacts/ui/owner-part.tsx";R=D+"listings/ui/record-parts/call-result.tsx"
L=D+"company-config/ui/layer-screen.tsx";LC=D+"company-config/ui/layer-cell-edit.tsx";T="tests/mot-khoi-mot-kieu/"
B=[
("layer no reread",LC,"reread?.();","void reread;",["cells"]),
("older layer read not dropped",L,"    return () => {\n      alive = false;","    return () => {\n      void alive;",["cells"]),
]
env=dict(os.environ,DATABASE_URL="",NO_COLOR="1",PATH="/opt/homebrew/opt/node@24/bin:"+os.environ["PATH"])
for n,f,a,b,ts in B:
    s=open(f).read()
    if s.count(a)!=1: print("NOFIT",n,s.count(a),flush=True); continue
    open(f,"w").write(s.replace(a,b))
    try:
        for t in ts:
            p=T+t+".test.tsx"; assert os.path.isfile(p)
            o=subprocess.run(["npx","vitest","run","--maxWorkers=1","--coverage.enabled=false",p],capture_output=True,text=True,env=env); x=o.stdout+o.stderr
            m=re.search(r"Tests .*",x); e=re.findall(r"^\s*\w*Error: .*",x,re.M)
            print(n,"|",t,"|",m and m.group(0),"|",(e[0][:170] if e else ""),flush=True)
    finally: open(f,"w").write(s)
