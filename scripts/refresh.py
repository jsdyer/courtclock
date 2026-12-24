import io,zipfile,json,csv,hashlib,re
def cube(path,code):
    median=code=='35100029'
    match=b'"Total, age of accused","Total, sex of accused","Total cases"' if median else b'"Total cases, age of accused","Total cases, sex of accused","Total cases"'
    with zipfile.ZipFile(path) as z:
        metadata=list(csv.reader(io.StringIO(z.read(code+'_MetaData.csv').decode('utf-8-sig'))))
        dimensions=[r[1] for r in metadata if len(r)>=8 and r[0]=='6']
        geo={r[1]:r[6] for r in metadata if len(r)>=8 and r[0]=='1' and (r[4]=='1' or r[1]=='Canada')}
        extracted={}
        with z.open(code+'.csv') as f:
            next(f)
            for line in f:
                if match not in line:continue
                r=next(csv.reader([line.decode()]))
                if r[1] not in geo: continue
                if len(r)!=19 or not re.fullmatch('[0-9]{4}/[0-9]{4}',r[0]) or r[10]!='units':raise ValueError('Unexpected fields')
                k='|'.join([r[1],r[3],r[0]])
                cells=extracted.setdefault(k,{})
                if r[7] in cells: raise ValueError('Duplicate key')
                cells[r[7]]=int(r[14]) if r[14] else None
        if any(set(rr)!=set(dimensions) for rr in extracted.values()): raise ValueError('Partial distribution')
        return dimensions,geo,{k:[r[h] for h in dimensions] for k,r in extracted.items()}
from history import read, CONFIG, previous, save
def merge(a,b):
    bands,places,counts=a
    summary,notes,medians=b
    if bands!=CONFIG['bands'] or summary!=['Count','Median'] or places.keys()!=notes.keys():raise ValueError('Check periods or dimensions')
    if not counts or counts.keys()!=medians.keys():raise ValueError('Table coverage differs')
    data={}
    for k,values in counts.items():
        if values[0]!=medians[k][0] or (None not in values and values[0]!=sum(values[1:])):raise ValueError('Counts do not reconcile')
        g,offence,year=k.split('|')
        data.setdefault(g,{}).setdefault(offence,{})[year]=[medians[k][1],*values]
    return data

def publish(a,b,hashes):
    data=merge(a,b)
    for area,row in previous().get('data',{}).items():
        for offence,years in row.items():
            if not years.keys()<=data[area][offence].keys():raise ValueError('Earlier years disappeared')
    latest=max(data['Canada']['Total offences'])
    save(dict(data=data,geoNotes=b[1],sourceHashes=hashes,**CONFIG),len(a[2]),latest)

def collect():
    tables=[];hashes={}
    for code in CONFIG['codes']:
        raw=read(CONFIG['url'].format(code=code))
        tables.append(cube(io.BytesIO(raw),code))
        hashes[code]=hashlib.sha256(raw).hexdigest()
    publish(*tables,hashes)
if __name__=='__main__':collect()
