import subprocess,os,re,sys,time
Q="src/modules/listings/ui/record-parts/quick-edit.tsx";O="src/modules/contacts/ui/owner-part.tsx";R="src/components/candidate/record-panel.tsx";C="src/modules/sharing/ui/copy-panel.tsx"
T="tests/mot-khoi-mot-kieu/"
B=[
("E1 Thoi thang vao close",Q,"              onLeave={leave}\n","              onLeave={close}\n","price.test.tsx","typed price lost on Thôi without asking"),
("E1 luon coi la da go",Q,"dirty: text.trim() !== stored && !busy","dirty: !busy","price.test.tsx","asked though nothing was typed"),
("E1 bo moc moi",Q,"const priceNow = onWay?.listPrice ?? price;","const priceNow = price;","price.test.tsx","the sheet shows a price that is being replaced"),
("E2 mot cho nho",R,"if (leave) parts.current.set(part, leave);\n    else parts.current.delete(part);","parts.current.clear();\n    if (leave) parts.current.set(\"one\", leave);\n    void part;","frame.test.tsx","the owner's typing was forgotten by the record panel"),
("E2 Sua goi thang",O,"ask(() => void beginEdit(o), bothLeave)","void beginEdit(o)","owner.test.tsx","typed owner lost when another edit began"),
("E2 lay so truoc khi hoi",O,"() => ask(() => void beginEdit(o), bothLeave)","() => { void door!.contactPhones!(o.contactId); ask(() => void beginEdit(o), bothLeave); }","owner.test.tsx","numbers revealed before the leave question"),
("E2 nhap ghi thang",R,"  if (draftOpenNow()) go();\n  else leaveOpenRecord(go);\n}\n\n/** Row 16","  go();\n}\n\n/** Row 16","page.test.tsx","typing lost when"),
("E2 gui ghi thang",R,"leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));","pushAddress(sendHref(window.location.pathname, window.location.search));","page.test.tsx","typing lost when"),
("E3 chep mot can la da giu",C,"if (withMessage !== undefined) setTaken(withMessage);","setTaken(withMessage ?? greeting);","message.test.tsx","the message was dropped though only a unit was copied"),
("E3 giu lai loi nhan",C,"onLeave: () => setMessage(null),","onLeave: () => {},","message.test.tsx","asked again about a dropped message"),
]
env=dict(os.environ,DATABASE_URL="",NO_COLOR="1",PATH="/opt/homebrew/opt/node@24/bin:"+os.environ["PATH"])
def run(t):
    assert os.path.isfile(T+t)
    p=subprocess.run(["npx","vitest","run","--maxWorkers=1","--coverage.enabled=false",T+t],capture_output=True,text=True,env=env); return p.returncode,p.stdout+p.stderr
for n,f,a,b,t,w in B:
    s=open(f).read(); k=s.count(a)
    if k!=1: print(n,"KHOP",k,flush=True); continue
    try:
        open(f,"w").write(s.replace(a,b)); rc,out=run(t)
    finally: open(f,"w").write(s)
    errs=re.findall(r"^(?:\w*Error): .*$",out,re.M); m=[e for e in errs if w in e]
    print(f"{n} | {t} | rc={rc} | do {len(errs)} | dung cau {len(m)} | vd {(m or errs or ['-'])[0][:170]}",flush=True)
    oth=sorted({e[:120] for e in errs if w not in e})[:3]
    if oth: print("    cau khac:",oth,flush=True)
