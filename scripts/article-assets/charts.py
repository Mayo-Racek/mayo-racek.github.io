import os, pathlib
ROOT=str(pathlib.Path(__file__).resolve().parents[2])+"/"
HERE=str(pathlib.Path(__file__).resolve().parent)+"/"
import pandas as pd, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrow
OUT=ROOT+'public/images/articles/scout/'
BG='#191b1e'; FG='#e9e4dc'; MUTED='#a19c95'; GOLD='#e4c8a0'; BLUE='#7198ad'; GRID='#2c3036'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'text.color':FG,'axes.labelcolor':MUTED,
  'xtick.color':MUTED,'ytick.color':FG,'axes.edgecolor':GRID,'svg.fonttype':'path'})
# 1) PPDA ranking
pp=pd.read_csv(HERE+'ppda.csv',index_col=0).ppda.sort_values(ascending=False)
fig,ax=plt.subplots(figsize=(8,8.4),facecolor=BG); ax.set_facecolor(BG)
colors=[GOLD if t in('Croatia','Austria','Spain') else ('#d88b8b' if t=='Slovakia' else BLUE) for t in pp.index]
ax.barh(pp.index,pp.values,color=colors,height=.68)
for i,(t,v) in enumerate(pp.items()): ax.text(v+.06,i,f'{v:.2f}',va='center',fontsize=9.5,color=FG)
ax.set_xlabel('PPDA: opponent build-up passes per high pressure (lower = more intense)')
for s in ['top','right','left']: ax.spines[s].set_visible(False)
ax.tick_params(axis='y',length=0); ax.grid(axis='x',color=GRID,lw=.8); ax.set_axisbelow(True)
ax.set_xlim(0,pp.max()*1.12)
fig.text(.02,.975,'Which teams pressed highest at Euro 2024?',fontsize=15,fontweight='bold',color=FG,va='top')
fig.text(.02,.94,'Average per-match PPDA, all 24 teams. Pressing proxy from StatsBomb pressure events.',fontsize=10,color=MUTED,va='top')
fig.text(.02,.012,'Data: StatsBomb / Hudl open data, Euro 2024 (51 matches). Rebuilt from the Scout Dataform mart.',fontsize=8.5,color=MUTED)
plt.subplots_adjust(left=.2,right=.97,top=.9,bottom=.1)
fig.savefig(OUT+'ppda-ranking.svg',facecolor=BG); None; plt.close(fig)
# 2) England zone control pitch
z=pd.read_csv(HERE+'england_zone_control.csv',index_col=0).control.to_dict()
thirds=['Def','Mid','Att']; chans=['LW','LHS','LC','RC','RHS','RW']
fig,ax=plt.subplots(figsize=(9,6.4),facecolor=BG); ax.set_facecolor(BG)
W,H=120,80; cw=H/6
vmax=max(abs(v) for v in z.values())
for ti,t in enumerate(thirds):
    for ci,c in enumerate(chans):
        v=z.get(f'{t}-{c}',0.0)
        x0=ti*40; y0=ci*cw
        a=min(1,abs(v)/vmax)
        col=(0.85,0.55,0.55,0.15+0.75*a) if v<-0.005 else ((0.894,0.784,0.627,0.15+0.75*a) if v>0.005 else (1,1,1,0.03))
        ax.add_patch(Rectangle((x0,y0),40,cw,facecolor=col,edgecolor=GRID,lw=1))
        label=f'{v:+.2f}' if abs(v)>=0.005 else '·'
        ax.text(x0+20,y0+cw/2,label,ha='center',va='center',fontsize=12 if abs(v)>=.5 else 10,
                fontweight='bold' if abs(v)>=.5 else 'normal',color=('#17191c' if v>1 else FG) if abs(v)>=.005 else MUTED)
# pitch lines
ax.plot([0,W,W,0,0],[0,0,H,H,0],color='#5b6168',lw=1.4)
ax.plot([60,60],[0,H],color='#5b6168',lw=1)
for x0,x1 in [(0,18),(W-18,W)]: ax.add_patch(Rectangle((min(x0,x1),18),18,44,fill=False,edgecolor='#5b6168',lw=1))
ax.annotate('',xy=(112,-6),xytext=(8,-6),arrowprops=dict(arrowstyle='->',color=MUTED,lw=1.2))
ax.text(60,-9.5,'England attacking direction →',ha='center',va='center',fontsize=9.5,color=MUTED)
for ci,c in enumerate(chans): ax.text(-3,ci*cw+cw/2,c,ha='right',va='center',fontsize=9,color=MUTED)
for ti,t in enumerate(['Defensive third','Middle third','Attacking third']): ax.text(ti*40+20,H+3.5,t,ha='center',fontsize=9.5,color=MUTED)
ax.set_xlim(-12,W+2); ax.set_ylim(-13,H+8); ax.invert_yaxis(); ax.axis('off')
fig.text(.02,.975,'England at Euro 2024: xG created minus xG conceded, by zone',fontsize=14,fontweight='bold',color=FG,va='top')
fig.text(.02,.935,'7 matches, summed. Gold = England won the zone, red = vulnerable. Shot xG by shot location.',fontsize=10,color=MUTED,va='top')
fig.text(.02,.015,'Data: StatsBomb / Hudl open data. Logic: mart_team_zone_control (Scout). Includes penalties; see note in the article.',fontsize=8.5,color=MUTED)
plt.subplots_adjust(left=.02,right=.98,top=.9,bottom=.06)
fig.savefig(OUT+'england-zone-control.svg',facecolor=BG); None; plt.close(fig)
print('ok')
