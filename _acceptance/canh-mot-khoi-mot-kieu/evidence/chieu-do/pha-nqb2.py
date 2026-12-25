I="src/modules/sharing/ui/inventory-send.tsx"
import subprocess,os,re,sys,time
Q="src/modules/listings/ui/record-parts/quick-edit.tsx";O="src/modules/contacts/ui/owner-part.tsx";R="src/components/candidate/record-panel.tsx";C="src/modules/sharing/ui/copy-panel.tsx"
T="tests/mot-khoi-mot-kieu/"
B=[
("E2 gui ghi thang owner",R,"leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));","pushAddress(sendHref(window.location.pathname, window.location.search));","owner.test.tsx","typing lost when"),
("E2 gui ghi thang frame",R,"leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));","pushAddress(sendHref(window.location.pathname, window.location.search));","frame.test.tsx","typing lost when"),
("E2 gui ghi thang contacts",R,"leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));","pushAddress(sendHref(window.location.pathname, window.location.search));","contacts.test.tsx","typing lost when"),
("E2 gui ghi thang cells",R,"leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));","pushAddress(sendHref(window.location.pathname, window.location.search));","cells.test.tsx","typing lost when"),
("E2 startSend thang",I,"    leaveOpenRecord(() => {\n      setOpening((n) => n + 1);\n      openPickAddress();\n    });","      setOpening((n) => n + 1);\n      openPickAddress();","page.test.tsx","typing lost when"),
("E2 startSend thang",I,"    leaveOpenRecord(() => {\n      setOpening((n) => n + 1);\n      openPickAddress();\n    });","      setOpening((n) => n + 1);\n      openPickAddress();","owner.test.tsx","typing lost when"),
("E3 startSend thang",I,"    leaveOpenRecord(() => {\n      setOpening((n) => n + 1);\n      openPickAddress();\n    });","      setOpening((n) => n + 1);\n      openPickAddress();","message.test.tsx","without asking"),
("E2 bo khoa ten",O,"value={draft.fullName}\n          readOnly={saving}","value={draft.fullName}","page.test.tsx","typed while it saves"),
("E2 bo khoa ten owner",O,"value={draft.fullName}\n          readOnly={saving}","value={draft.fullName}","owner.test.tsx","while it saves"),
("E2 bo moc sua chu nha",O,"const sentBefore = edits.of(owner.contactId);","const sentBefore = undefined as ReturnType<typeof edits.of>;","owner.test.tsx","written back over the new one"),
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
