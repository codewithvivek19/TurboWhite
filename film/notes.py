"""Fetches the 125 recorded notes the film's music is played with (about 190 MB), from the VSCO 2 Community Edition orchestra: public domain, CC0,
github.com/sgossner/VSCO-2-CE. Usage: python3 film/notes.py FOLDER. The recordings stay out of the repository; film/notes.json is what was measured of each."""
import json,sys,urllib.request,urllib.parse,os
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; os.makedirs(S,exist_ok=True); t={x['path']:x['size'] for x in json.load(urllib.request.urlopen('https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/master?recursive=1'))['tree'] if x['type']=='blob'}
want=[]
def w(d,pat,notes): want.extend(f"{d}/{pat.format(n)}.wav" for n in notes.split())
w('Strings/Cello Section/susvib','susvib_{}_v3_1','C1 E1 G1 B1 D2 F2 A2')
w('Strings/Viola Section/susvib','ViolaEns_susvib_{}_v2_1','G2 B2 D3 F3 A3 C4')
w('Strings/Violin Section/susVib','VlnEns_susVib_{}_v2','D3 F#3 A3 C4 E4 G4 B4 D5')
w('Strings/Solo Contrabass/SusVib','BKCtbss_SusVib_{}_v3_rr1','G0 A#0 C1 D1 F#1')
w('Strings/Cello Section/spic','spic_{}','C1_v2_RR1 C1_v2_RR2 E1_v2_RR1 E1_v2_RR2 G1_v2_RR1 G1_v2_RR2 B1_v2_RR1 B1_v2_RR2 D2_v2_RR1 D2_v2_RR2 F2_v2_RR1 F2_v2_RR2 A2_v2_RR1 A2_v2_RR2')
w('Strings/Viola Section/spic','Violas_spic_{}','G2_v2_rr1 G2_v2_rr2 B2_v2_rr1 B2_v2_rr2 D3_v2_rr1 D3_v2_rr2 F3_v2_rr1 F3_v2_rr2 A3_v2_rr1 A3_v2_rr2 C4_v2_rr1 C4_v2_rr2')
w('Strings/Violin Section/Spic','VlnEns_Spic_{}','D3_v2_rr1 D3_v2_rr2 F#3_v2_rr1 F#3_v2_rr2 A3_v2_rr1 A3_v2_rr2 C4_v2_rr1 C4_v2_rr2 E4_v2_rr1 E4_v2_rr2')
w('Strings/Solo Contrabass/Spic','BKCtbss_Spic_{}','G0_v3_rr1 G0_v3_rr2 A#0_v3_rr1 A#0_v3_rr2 C1_v3_rr1 C1_v3_rr2 D1_v3_rr1 D1_v3_rr2')
w('Strings/Violin Section/Trem','VlnEns_Trem_{}','A3_v2 D5_v2 G4_v2')
w('Brass/F Horn/sus','MOHorn_sus_{}','G1_v3_1 A#1_v2_1 D2_v3_1 F2_v3_1 A2_v3_1 C3_v3_1 D4_v1_1 F4_v1_1')
w('Brass/Tenor Trombone/sus','tenortbn_sus_{}_v2_1','D#1 F1 A#1 D2 F2 C3')
w('Brass/Tuba/sus','Tuba3_sus_{}_v2_rr1_Mid','A#0 D#1 F1 A#1 D2')
w('Keys/Upright Piano','Player_dyn2_rr1_{}','008 012 016 020 024')
w('Percussion/Timpani','Timpani{}_rr1_Sum','1_Hit_v3 2_Hit_v4 3_Hit_v4 4_Hit_v4 5_Hit_v4')
w('Percussion/Timpani/Rolls','Timpani{}_rr1_Sum','2_Roll_v5')
w('VSCO 1 Percussion/drums/bass','bdrum{}','_fff_1 _fff_2 _f_1 _muted_fff_2 _roll_short_2')
w('Percussion','{}_Sum','BDrumNewhit_v7_rr1 BDrumNewhit_v7_rr2 BDrumNewhit_v5_rr1 Claves1_Hit_v2_rr1 Claves1_Hit_v2_rr2 Triangle3-Hit_v2_rr1')
w('Percussion','{}','cymbal-crash1_ff_rr1 cymbal-crash1_ff_rr2 susCymb1-cresc-Long_v1 susCymb1-cresc-Median_v1 susCymb1-cresc-Short_v1 gongHit_fff')
w('VSCO 1 Percussion/drums/tenor/tenor_lower','tenor_{}','fff_3 fff_4 f_2 mf_3')
want.append('Keys/Upright Piano/MappingChart.txt') if 'Keys/Upright Piano/MappingChart.txt' in t else None
miss=[p for p in want if p not in t]; print('missing',miss)
want=[p for p in want if p in t]; tot=sum(t[p] for p in want); print(len(want),'files',round(tot/1e6,1),'MB'); assert len(want)<=150 and tot<2e8
def get(p):
  o=S+'/'+p.replace('/','__').replace(' ','_').replace('#','s')
  if not(os.path.exists(o) and os.path.getsize(o)==t[p]): urllib.request.urlretrieve('https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/'+urllib.parse.quote(p),o)
  return os.path.getsize(o)==t[p]
with ThreadPoolExecutor(8) as e: print('ok',sum(e.map(get,want)))
