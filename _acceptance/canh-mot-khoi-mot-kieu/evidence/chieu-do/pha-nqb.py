# The names were in Vietnamese when this ran: the .txt beside it holds them so.
import subprocess,os,re,sys,time
Q="src/modules/listings/ui/record-parts/quick-edit.tsx";O="src/modules/contacts/ui/owner-part.tsx";R="src/components/candidate/record-panel.tsx";C="src/modules/sharing/ui/copy-panel.tsx"
T="tests/mot-khoi-mot-kieu/"
B=[
("E1 «Thôi» goes straight to close",Q,"              onLeave={leave}\n","              onLeave={close}\n","price.test.tsx","typed price lost on Thôi without asking"),
("E1 always taken as typed in",Q,"dirty: text.trim() !== stored && !busy","dirty: !busy","price.test.tsx","asked though nothing was typed"),
("E1 no new starting value",Q,"const priceNow = onWay?.listPrice ?? price;","const priceNow = price;","price.test.tsx","the sheet shows a price that is being replaced"),
("E2 one place to remember",R,"if (leave) parts.current.set(part, leave);\n    else parts.current.delete(part);","parts.current.clear();\n    if (leave) parts.current.set(\"one\", leave);\n    void part;","frame.test.tsx","the owner's typing was forgotten by the record panel"),
("E2 «Sửa» does not ask",O,"ask(() => void beginEdit(o), bothLeave)","void beginEdit(o)","owner.test.tsx","typed owner lost when another edit began"),
("E2 numbers read before the question",O,"() => ask(() => void beginEdit(o), bothLeave)","() => { void door!.contactPhones!(o.contactId); ask(() => void beginEdit(o), bothLeave); }","owner.test.tsx","numbers revealed before the leave question"),
("E2 the draft writes the address itself",R,"  if (draftOpenNow()) go();\n  else leaveOpenRecord(go);\n}\n\n/** Row 16","  go();\n}\n\n/** Row 16","page.test.tsx","typing lost when"),
("E2 the send writes the address itself",R,"leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));","pushAddress(sendHref(window.location.pathname, window.location.search));","page.test.tsx","typing lost when"),
("E3 one unit copied counts as the message kept",C,"if (withMessage !== undefined) setTaken(withMessage);","setTaken(withMessage ?? greeting);","message.test.tsx","the message was dropped though only a unit was copied"),
("E3 the dropped message is kept",C,"onLeave: () => setMessage(null),","onLeave: () => {},","message.test.tsx","asked again about a dropped message"),
]
env=dict(os.environ,DATABASE_URL="",NO_COLOR="1",PATH="/opt/homebrew/opt/node@24/bin:"+os.environ["PATH"])
def run(t):
    assert os.path.isfile(T+t)
    p=subprocess.run(["npx","vitest","run","--maxWorkers=1","--coverage.enabled=false",T+t],capture_output=True,text=True,env=env); return p.returncode,p.stdout+p.stderr
for n,f,a,b,t,w in B:
    s=open(f).read(); k=s.count(a)
    if k!=1: print(n,"NOFIT",k,flush=True); continue
    try:
        open(f,"w").write(s.replace(a,b)); rc,out=run(t)
    finally: open(f,"w").write(s)
    errs=re.findall(r"^(?:\w*Error): .*$",out,re.M); m=[e for e in errs if w in e]
    print(f"{n} | {t} | rc={rc} | red {len(errs)} | pinned {len(m)} | e.g. {(m or errs or ['-'])[0][:170]}",flush=True)
    oth=sorted({e[:120] for e in errs if w not in e})[:3]
    if oth: print("    other:",oth,flush=True)
