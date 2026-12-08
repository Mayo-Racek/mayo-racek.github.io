import os, pathlib
ROOT=str(pathlib.Path(__file__).resolve().parents[2])+"/"
HERE=str(pathlib.Path(__file__).resolve().parent)+"/"
import html
OUT=ROOT+'public/images/articles/'
FG='#e9e4dc'; MUTED='#a19c95'; GOLD='#e4c8a0'; BLUE='#7198ad'; BOX='#22262b'; RED='#d88b8b'; BG='#191b1e'
FONT="font-family=\"Inter,'Segoe UI',system-ui,-apple-system,Arial,sans-serif\""
def svg(w,h,body,title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{html.escape(title)}">'
            f'<title>{html.escape(title)}</title><rect width="{w}" height="{h}" rx="16" fill="{BG}"/>'
            f'<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{MUTED}"/></marker>'
            f'<marker id="g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="{GOLD}"/></marker></defs>'
            f'<g {FONT}>{body}</g></svg>')
def box(x,y,w,h,title,sub='',stroke=BLUE,fill=BOX,tc=FG,ts=15,ss=12):
    s=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" stroke-width="1.4"/>'
    lines=[title]+([] if not sub else sub.split('\n'))
    total=ts+(len(lines)-1)*(ss+5)
    cy=y+h/2-total/2+ts*0.8
    s+=f'<text x="{x+w/2}" y="{cy}" text-anchor="middle" font-size="{ts}" font-weight="700" fill="{tc}">{html.escape(title)}</text>'
    for i,l in enumerate(lines[1:]):
        s+=f'<text x="{x+w/2}" y="{cy+(i+1)*(ss+5)+2}" text-anchor="middle" font-size="{ss}" fill="{MUTED}">{html.escape(l)}</text>'
    return s
def arrow(x1,y1,x2,y2,c=MUTED,m='a',dash=''):
    d=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{c}" stroke-width="1.6" fill="none" marker-end="url(#{m})"{d}/>'
def text(x,y,t,size=12,c=MUTED,anchor='middle',weight='400'):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{c}">{html.escape(t)}</text>'

# A. ADLC loop
b=text(40,46,'The agent development lifecycle I use',20,FG,'start','760')+text(40,72,'Each phase ends with a file in the repository. Real failures go back into the evals.',13,MUTED,'start')
phases=[('1 Define','VISION.md'),('2 Design','release pack'),('3 Evaluate','evals/ (failing)'),('4 Build','one task per commit'),('5 Ship','CI green, tag'),('6 Monitor','logs, cost, traces')]
x0,y=40,110; w,h,gap=128,84,14
for i,(t,s) in enumerate(phases):
    x=x0+i*(w+gap); b+=box(x,y,w,h,t,s,stroke=GOLD if i==2 else BLUE)
    if i<5: b+=arrow(x+w+1,y+h/2,x+w+gap-1,y+h/2)
lx=x0+5*(w+gap)+w/2; ex=x0+2*(w+gap)+w/2
b+=f'<path d="M{lx} {y+h+2} V{y+h+56} H{ex} V{y+h+6}" stroke="{GOLD}" stroke-width="1.6" fill="none" stroke-dasharray="5 5" marker-end="url(#g)"/>'
b+=text((lx+ex)/2,y+h+48,'every real failure becomes a new eval case',12.5,GOLD)
b+=text(40,y+h+100,'Guardrails live in code (deterministic core). The model understands, chooses between allowed options and explains.',12.5,MUTED,'start')
open(OUT+'adlc/lifecycle.svg','w').write(svg(900,320,b,'Six phases: Define, Design, Evaluate, Build, Ship, Monitor, with failures fed back into evaluation'))

# B. Autonomy ladder
b=text(40,46,'Autonomy is earned, one release at a time',20,FG,'start','760')+text(40,72,'An agent moves up only when the level below has become boring.',13,MUTED,'start')
steps=[('Read-only','reads and reports','Aria R1: audit a container export'),('Propose','prepares, never applies','every change tied to a Jira ticket'),('Act with approval','human approves one plan','approval bound to the plan hash'),('Automate within rules','runs inside fixed limits','publish only on Wednesdays')]
for i,(t,s,ex) in enumerate(steps):
    x=40+i*210; yy=250-i*42; hh=86+i*42
    b+=f'<rect x="{x}" y="{yy}" width="196" height="{hh}" rx="10" fill="{BOX}" stroke="{GOLD if i==3 else BLUE}" stroke-width="1.4"/>'
    b+=text(x+16,yy+30,f'{i+1}. {t}',14,FG,'start','700')+text(x+16,yy+52,s,12,MUTED,'start')+text(x+16,yy+74,ex,11.5,GOLD,'start')
b+=arrow(40,368,860,368,GOLD,'g')+text(450,392,'more autonomy = more evals, more safety cases, a new release pack',12.5,MUTED)
open(OUT+'adlc/autonomy-ladder.svg','w').write(svg(900,410,b,'Autonomy ladder: read-only, propose, act with approval, automate within rules'))

# C. Model vs deterministic core
b=text(40,46,'What the model decides, and what code decides',20,FG,'start','760')
b+=box(40,80,380,200,'The model','understands the question\npicks an allowed capability or metric\nexplains the result in plain language\nsays what it cannot answer',stroke=BLUE,ts=17,ss=13)
b+=box(480,80,380,200,'Deterministic core (no LLM)','metric definitions and verified queries\npermissions and capability manifest\nplan, approval, drift check\npublish window, rollback, cost limits',stroke=GOLD,ts=17,ss=13)
b+=arrow(422,150,478,150)+text(450,138,'proposes',11.5)+arrow(478,210,422,210)+text(450,232,'facts',11.5)
b+=text(450,316,'If a rule matters, it is code. A prompt can be argued with; a function cannot.',13,MUTED)
open(OUT+'adlc/model-vs-core.svg','w').write(svg(900,340,b,'The model proposes and explains; the deterministic core holds definitions, permissions, approval and publishing rules'))

# D. Scout architecture
b=text(40,46,'Scout: from open event data to a governed analytics agent',20,FG,'start','760')
nodes=[('StatsBomb open data','Euro 2024, 51 matches'),('Colab ingest','statsbombpy'),('Cloud Storage','raw JSON archive'),('BigQuery raw','events, matches, 360'),('Dataform','core facts, 10 marts\nassertions gate the build'),('Data agent','instructions, glossary\nverified queries'),('Streamlit app','visual routing\ncost per question')]
pos=[(40,100),(250,100),(460,100),(670,100),(670,230),(400,230),(130,230)]
for (t,s),(x,y) in zip(nodes,pos): b+=box(x,y,190,96,t,s,stroke=GOLD if t in('Dataform','Data agent') else BLUE,ts=14,ss=11.5)
b+=arrow(232,148,248,148)+arrow(442,148,458,148)+arrow(652,148,668,148)+arrow(765,198,765,228)+arrow(668,278,592,278)+arrow(398,278,322,278)
b+=text(450,370,'The agent may only query the marts. No free SQL on raw tables, no invented metrics.',13,MUTED)
open(OUT+'scout/architecture.svg','w').write(svg(900,400,b,'Scout architecture: StatsBomb data to Colab, Cloud Storage, BigQuery, Dataform marts with assertions, a data agent and a Streamlit app'))

# E. Aria change lifecycle
b=text(40,46,'Aria: how one GTM change travels',20,FG,'start','760')+text(40,72,'The model never holds write credentials. Every arrow after the plan is code.',13,MUTED,'start')
row1=[('Jira ticket','scope, priority, labels'),('Plan','manifest + topological sort\nplan hash'),('Build in workspace','named after the ticket'),('Validate + audit','rules, browser checks\nconsent denied/granted')]
row2=[('Human approval','"approve <hash8>"'),('Drift check','re-plan; stale = refuse'),('Publish window','Wed 09:00–15:00\nemergency rule'),('Canary, then waves','verify live, rollback')]
for i,(t,s) in enumerate(row1): b+=box(40+i*212,100,190,92,t,s,ts=14,ss=11.5)
for i,(t,s) in enumerate(row2): b+=box(676-i*212,240,190,92,t,s,stroke=GOLD if i in(0,2) else BLUE,ts=14,ss=11.5)
for i in range(3): b+=arrow(232+i*212,146,250+i*212,146); b+=arrow(674-i*212,286,656-i*212,286)
b+=arrow(771,194,771,238)
b+=box(40,356,826,56,'Append-only ledger in BigQuery','plan, hash, approver, redacted API responses, rollback pointer',stroke='#3a3f46',ts=13,ss=11.5)
open(OUT+'aria/change-lifecycle.svg','w').write(svg(906,430,b,'Aria change lifecycle from Jira ticket to plan, build, validation, approval, drift check, publish window and canary rollout'))
print('done')
