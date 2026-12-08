"""Rebuild two Scout marts in pandas from StatsBomb Euro 2024 open data,
following the Dataform SQL in scout-euro-2024-intelligence exactly."""
import os, pathlib
ROOT=str(pathlib.Path(__file__).resolve().parents[2])+"/"
HERE=str(pathlib.Path(__file__).resolve().parent)+"/"

import json, glob, os
import pandas as pd
OD=os.environ.get('STATSBOMB_OPEN_DATA','open-data/data')  # clone of github.com/statsbomb/open-data
matches=json.load(open(f'{OD}/matches/55/282.json'))
rows=[]
for m in matches:
    for e in json.load(open(f"{OD}/events/{m['match_id']}.json")):
        loc=e.get('location') or [None,None]
        rows.append(dict(match_id=m['match_id'],team_name=e['team']['name'],type_name=e['type']['name'],
            period=e['period'],x=loc[0],y=loc[1] if len(loc)>1 else None,
            shot_xg=(e.get('shot') or {}).get('statsbomb_xg')))
ev=pd.DataFrame(rows)
teams=ev.groupby('match_id').team_name.unique()
opp={}
for mid,ts in teams.items():
    a,b=ts[0],ts[1]; opp[(mid,a)]=b; opp[(mid,b)]=a
print('events',len(ev),'teams',ev.team_name.nunique(),'periods',sorted(ev.period.unique()))
# --- PPDA (mart_team_pressure_profile + verified query AVG(ppda))
passes=ev[(ev.type_name=='Pass')&(ev.x<72)].copy()
passes['pressing_team']=[opp[(m,t)] for m,t in zip(passes.match_id,passes.team_name)]
opp_low=passes.groupby(['match_id','pressing_team']).size().rename('opp_passes_low')
pr=ev[ev.type_name=='Pressure'].copy(); pr['high']=pr.x>=48
high=pr.groupby(['match_id','team_name']).high.sum().rename('def_actions_high')
high.index=high.index.set_names(['match_id','pressing_team'])
pp=pd.concat([high,opp_low],axis=1,join='inner').reset_index()
pp['ppda']=pp.opp_passes_low/pp.def_actions_high.replace(0,pd.NA)
ppda=pp.groupby('pressing_team').ppda.mean().sort_values()
ppda.to_csv(HERE+'ppda.csv')
print(ppda.round(2).to_string())
# --- Zone control (mart_team_zone_activity -> mart_team_zone_control)
def zone(x,y):
    t='Def' if x<40 else 'Mid' if x<80 else 'Att'
    c='LW' if y<13.33 else 'LHS' if y<26.67 else 'LC' if y<40.0 else 'RC' if y<53.33 else 'RHS' if y<66.67 else 'RW'
    return t+'-'+c
sh=ev[(ev.type_name=='Shot')&ev.x.notna()].copy(); sh['zone']=[zone(a,b) for a,b in zip(sh.x,sh.y)]
za=sh.groupby(['match_id','team_name','zone']).shot_xg.sum().rename('xg').reset_index()
allz=ev[ev.x.notna()].copy(); allz['zone']=[zone(a,b) for a,b in zip(allz.x,allz.y)]
own_keys=allz[['match_id','team_name','zone']].drop_duplicates()
own=own_keys.merge(za,how='left').fillna({'xg':0})
own['opp']=[opp[(m,t)] for m,t in zip(own.match_id,own.team_name)]
o2=own[['match_id','team_name','zone','xg']].rename(columns={'team_name':'opp','xg':'opp_xg'})
zc=own.merge(o2,on=['match_id','opp','zone'],how='left').fillna({'opp_xg':0})
zc['control']=zc.xg-zc.opp_xg
eng=zc[zc.team_name=='England'].groupby('zone')[['xg','opp_xg','control']].sum().sort_values('control')
eng.to_csv(HERE+'england_zone_control.csv')
print(eng.round(2).to_string())
print('England matches',zc[zc.team_name=='England'].match_id.nunique())
# Sensitivity: exclude penalty shoot-out (period 5) and penalty kicks
pen=ev[(ev.type_name=='Shot')].copy()
