"""Generate the redistributable nutrient subset from USDA FDC SR Legacy, April 2018.
Run in a disposable working directory with an exported FDC CSV archive. No health inputs.
"""
import csv,io,json,sys,zipfile,hashlib
from pathlib import Path
src=Path(sys.argv[1])
archive=zipfile.ZipFile(src)
def load(name):
    path=next(p for p in archive.namelist() if p.split('/')[-1]==name+'.csv')
    with archive.open(path) as file:
        yield from csv.DictReader(io.TextIOWrapper(file,encoding='utf-8-sig'))
foods={r['fdc_id']:r['description'] for r in load('food')}
codes={r['fdc_id']:r.get('ndb_number',r.get('ndb_no','')) for row in load('sr_legacy_food') for r in [{k.lower():v for k,v in row.items()}]}
rows={k:{} for k in foods}
for row in load('food_nutrient'):
    idx=row['nutrient_id']
    if idx in ('1003','1079','1093') and row['amount']:
        rows[row['fdc_id']][idx]=float(row['amount'])
out=[[codes[k],int(k),name,*[rows[k].get(i) for i in ('1003','1079','1093')]] for k,name in foods.items() if k in codes]
Path('reference').mkdir(exist_ok=True)
Path('reference/catalog.json').write_text(json.dumps(out,ensure_ascii=False))
Path('reference/digest.txt').write_text(hashlib.sha256(src.read_bytes()).hexdigest())
print('Processed USDA reference',len(out))
