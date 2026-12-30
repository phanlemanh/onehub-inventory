import subprocess,re,os
D="src/modules/"
C=D+"contacts/ui/contacts-grid.tsx";O=D+"contacts/ui/owner-part.tsx";R=D+"listings/ui/record-parts/call-result.tsx"
L=D+"company-config/ui/layer-screen.tsx";LC=D+"company-config/ui/layer-cell-edit.tsx";T="tests/mot-khoi-mot-kieu/"
B=[
("contacts caughtUp off",C,"(byId.get(id)?.version ?? Infinity) >= answer.row.version","true",["cells","contacts"]),
("owner caughtUp off",O,"(o) => o.contactId !== contactId || (o.contactVersion ?? Infinity) >= answer.version","() => true",["owner"]),
("contacts no reread",C,'if (answer.kind === "refused" && answer.why === "fault") void reread();',"",["cells","contacts"]),
("owner no reread",O,'if (answer.kind === "refused" && answer.why === "fault")\n        void door',"if (false as boolean)\n        void door",["owner"]),
("sheet price from listing",R,"const standing = afterLastCall(listing, calls.get(listing.id));","const standing = listing; void afterLastCall;",["page","today"]),
("sheet pick unlocked",R,"    if (busy) return;\n    if (next ===","    if (next ===",["page"]),
("sheet deal unlocked",R,"    if (busy) return;\n    setDeal(next);","    setDeal(next);",["page"]),
("today forgets calls",D+"workspace/ui/today-screen.tsx","            calls={calls}\n","",["today"]),
("footer forgets calls",D+"listings/ui/record-parts/call-footer.tsx","          {...(calls ? { calls } : {})}\n","",["page"]),
("sheet version not kept",R,"Math.max(listing.version, ahead?.saved?.version ?? 0)","listing.version",["page","today"]),
("failed call not put back",R,"      if (ahead?.saved) calls.set(listing.id, ahead);\n      else calls.delete","      calls.delete",["page","today"]),
("failed call kept",R,"      if (mine.saved || calls.get(listing.id) !== mine) return;","      return;",["page","today"]),
("alt keys unlocked",D+"listings/ui/record-parts/call-mode.tsx","      if (sending.current) return;\n      const next: CalcState","      const next: CalcState",["page"]),
("quiet read not kept",L,"alive && !keep && setLoad","alive && setLoad",["cells"]),
("layer no reread",LC,"reread?.();","",["cells"]),
("role unlocked",O,"          readOnly={saving}\n          onValueChange","          onValueChange",["owner"]),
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
