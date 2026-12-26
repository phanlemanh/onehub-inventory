# The names were in Vietnamese when this ran: the .txt beside it holds them so.
# NQ-B, more: the sentences E2 promises that pha-nqb.py and pha-nqb2.py had not shown word for word. Run at the root of
# a copy of its own.
import subprocess,os,re
M="src/modules/";G=M+"contacts/ui/contacts-grid.tsx";O=M+"contacts/ui/owner-part.tsx";K=M+"listings/ui/record-parts/call-mode.tsx";T="tests/mot-khoi-mot-kieu/"
B=[ # name, file, old text, new text, how many places, test, promised sentence
("E2 Alt+2 works while it saves",K,"      if (sending.current) return;\n      const next: CalcState","      const next: CalcState",1,"page.test.tsx","the fees change under a price that was sent"),
("E2 the call's boxes are not locked",K,"readOnly={busy}","readOnly={false}",4,"page.test.tsx","takes keys while it saves"),
("E2 the contact's edit forgets what was sent",G,"const sentBefore = edits.of(row.id);","const sentBefore = undefined as ReturnType<typeof edits.of>;",1,"contacts.test.tsx","was written back over the new one"),
("E2 the contact's edit keeps the old version",G,'Math.max(base.version, ahead?.kind === "saved" ? ahead.row.version : 0)',"base.version",1,"contacts.test.tsx","refused as someone else's change"),
("E2 the owner's edit keeps the old version",O,'Math.max(edit.version, ahead?.kind === "saved" ? ahead.version : 0)',"edit.version",1,"owner.test.tsx","refused as someone else's change"),
]
env=dict(os.environ,DATABASE_URL="",NO_COLOR="1",PATH="/opt/homebrew/opt/node@24/bin:"+os.environ["PATH"])
def run(t):
    assert os.path.isfile(T+t)
    p=subprocess.run(["npx","vitest","run","--maxWorkers=1","--coverage.enabled=false",T+t],capture_output=True,text=True,env=env); return p.returncode,p.stdout+p.stderr
for n,f,a,b,want_k,t,w in B:
    s=open(f).read(); k=s.count(a)
    if k!=want_k: print(n,"NOFIT",k,"wanted",want_k,flush=True); continue
    try:
        open(f,"w").write(s.replace(a,b)); rc,out=run(t)
    finally: open(f,"w").write(s)
    errs=re.findall(r"^(?:\w*Error): .*$",out,re.M); m=[e for e in errs if w in e]
    print(f"{n} | {t} | rc={rc} | red {len(errs)} | pinned {len(m)} | e.g. {(m or errs or ['-'])[0][:220]}",flush=True)
    oth=sorted({e[:120] for e in errs if w not in e})[:3]
    if oth: print("    other:",oth,flush=True)
