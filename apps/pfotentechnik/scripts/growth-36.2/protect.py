"""Targeted frozen-page/render/link guard for 36.2; reads existing builds, no crawl/API."""
import csv, hashlib, json, pathlib, sys, collections, urllib.parse, gzip
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parents[2]
REPORT=ROOT/'reports/growth-36.2'
PILOT='/vergleiche/beste-futterautomaten-fuer-katzen/'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
SCHEMA_IMAGE_HASHES={}
class Page(HTMLParser):
 def __init__(self,text):
  super().__init__(convert_charrefs=True);self.meta={};self.links=[];self.words=[];self.h1=[];self.title=[];self.schemas=[];self.skip=0;self.in_h1=False;self.in_title=False;self.schema=None;self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag in ['script','style']:self.skip+=1
  if tag=='script' and a.get('type')=='application/ld+json':self.schema=[]
  if tag=='title':self.in_title=True
  if tag=='h1':self.in_h1=True
  if tag=='meta' and a.get('name','').lower() in ['robots','description']:self.meta[a['name'].lower()]=a.get('content','')
  if tag=='link' and a.get('rel')=='canonical':self.meta['canonical']=a.get('href')
  if tag=='a' and a.get('href'):self.links.append((a['href'],a.get('rel','')))
 def handle_endtag(self,tag):
  if tag=='title':self.in_title=False
  if tag=='h1':self.in_h1=False
  if tag=='script' and self.schema is not None:
   try:self.schemas.append(json.loads(''.join(self.schema)))
   except ValueError:self.schemas.append('INVALID JSON-LD')
   self.schema=None
  if tag in ['script','style']:self.skip=max(0,self.skip-1)
 def handle_data(self,s):
  if self.schema is not None:self.schema.append(s)
  if self.skip:return
  text=' '.join(s.split())
  if text:self.words.append(text)
  if self.in_h1 and text:self.h1.append(text)
  if self.in_title and text:self.title.append(text)
 def signature(self):return {'meta':self.meta,'title':self.title,'h1':self.h1,'schemas':self.schemas,'words':self.words,'links':[list(link) for link in self.links]}
def state():
 pages={}
 for f in sorted((ROOT/'dist').rglob('*.html')):
  rel=f.relative_to(ROOT/'dist').as_posix();route='/'+rel.removesuffix('index.html') if rel.endswith('index.html') else '/'+rel
  pages[route]=Page(f.read_text()).signature()
 assert len(pages)>250,'Production build missing/incomplete'
 return pages
def inbound(pages,targets):
 rows=[]
 for src,p in pages.items():
  for href,rel in p['links']:
   u=urllib.parse.urlparse(urllib.parse.urljoin('https://pfotentechnik.de'+src,href));target=u.path
   if u.hostname=='pfotentechnik.de' and target in targets:rows.append((src,target,rel))
 return [list(row) for row in sorted(rows)]
def schema_equal(old,new,aliases,location=''):
 if isinstance(old,dict) and isinstance(new,dict):
  return old.keys()==new.keys() and all(schema_equal(old[k],new[k],aliases,location+'/'+k) for k in old)
 if isinstance(old,list) and isinstance(new,list):
  return len(old)==len(new) and all(schema_equal(a,b,aliases,location+'/'+str(i)) for i,(a,b) in enumerate(zip(old,new)))
 if old==new:return True
 if '/image/' not in location or not isinstance(old,str) or not isinstance(new,str):return False
 prefix='https://pfotentechnik.de/_astro/'
 if not old.startswith(prefix) or not new.startswith(prefix):return False
 old_file=ROOT/'.astro-cache/assets'/old.removeprefix(prefix);new_file=ROOT/'dist/_astro'/new.removeprefix(prefix)
 old_hash=SCHEMA_IMAGE_HASHES.get(old) or (sha(old_file) if old_file.is_file() else None)
 if not old_hash or not new_file.is_file() or old_hash!=sha(new_file):return False
 aliases.append({'old':old,'new':new,'sha256':sha(new_file),'reason':'Astro names a byte-identical deduplicated image after another source asset; image contents unchanged.'});return True

if __name__=='__main__':
 mode=sys.argv[1];REPORT.mkdir(parents=True,exist_ok=True);baseline=REPORT/'protection-baseline.json';pages=state();image_aliases=[]
 if mode=='capture':
  assert not baseline.exists(),'Do not reset a captured baseline'
  rows=list(csv.DictReader((ROOT/'reports/search/imports/2026-11-30/bing/pfotentechnik.de_PageTrafficReport_11_30_2026.csv').open(encoding='utf-8-sig')))
  lock=json.loads((ROOT/'reports/indexation-gap-analysis-35.5/selection-lock.json').read_text())
  b=[dict(group=group,canonical=pair[group]['canonical'],source=pair[group]['source']) for pair in lock['pairs'] for group in ['treatment','control']]
  assert len(b)==20 and len({r['canonical'] for r in b})==20
  for r in b:
   p=pathlib.Path(r['source']);p=ROOT/p.as_posix().removeprefix('apps/pfotentechnik/') if not p.is_absolute() else p
   r['source']=str(p.relative_to(ROOT));r['sha256']=sha(p)
  a=[{'canonical':r['Page'],'clicks':int(r['Clicks']),'impressions':int(r['Impressions'])} for r in rows if int(r['Clicks'])>0]
  pilot=[r for r in rows if r['Page']=='https://pfotentechnik.de'+PILOT];assert len(pilot)==1 and int(pilot[0]['Clicks'])==0
  assert all(r['canonical']!='https://pfotentechnik.de'+PILOT for r in a+b)
  for r in a+b:assert pages[urllib.parse.urlparse(r['canonical']).path]['meta']['canonical']==r['canonical']
  protection={'schemaVersion':1,'capturedAt':__import__('datetime').datetime.now(__import__('datetime').timezone.utc).isoformat(),'publishedAt':None,'measurementT0':None,'groups':{'A':a,'B':b,'C':[{'canonical':'https://pfotentechnik.de'+PILOT,'clicks':0,'impressions':int(pilot[0]['Impressions']),'reason':'Bestehender allgemeiner Katzen-Futterautomatenvergleich; kein Experimentmitglied.'}]},'historicalExperimentDeviations':'reports/admin-privacy-35.12/experiment-protection.json; nicht zurücksetzen, keine neue Original-Baseline/T0','bingTotals':{'overviewClicks':150,'overviewImpressions':4678,'pageClicks':sum(int(r['Clicks']) for r in rows)},'searchSources':'reports/search/imports/2026-11-30/manifest.json'}
  baseline.write_text(json.dumps(protection,ensure_ascii=False,indent=2)+'\n')
  private=ROOT/'.search/growth-36.2';private.mkdir(parents=True,exist_ok=True)
  content={str(f.relative_to(ROOT)):sha(f) for f in (ROOT/'src/content').rglob('*') if f.is_file()}
  historical={str(f.relative_to(ROOT)):sha(f) for folder in ['reports/indexation-gap-analysis-35.5','reports/search/imports','reports/admin-privacy-35.12','reports/amazon-creators-37.4'] for f in (ROOT/folder).rglob('*') if f.is_file()}
  snapshot={'pages':pages,'sources':content,'historical':historical,'experimentInbound':inbound(pages,{urllib.parse.urlparse(r['canonical']).path for r in b}),'sitemaps':{str(f.relative_to(ROOT/'dist')):f.read_text() for f in (ROOT/'dist').glob('sitemap*.xml')}}
  (private/'before.json').write_text(json.dumps(snapshot,ensure_ascii=False));print(json.dumps({'captured':True,'groups':{k:len(v) for k,v in protection['groups'].items()},'pages':len(pages),'experimentInboundLinks':len(snapshot['experimentInbound'])}))
 elif mode=='check':
  before=json.loads(gzip.decompress((REPORT/'render-baseline.json.gz').read_bytes()));SCHEMA_IMAGE_HASHES=before.get('schemaImageHashes',{});protection=json.loads(baseline.read_text());fail=[]
  for kind in ['sources','historical']:
   for name,h in before[kind].items():
    if not (ROOT/name).is_file() or sha(ROOT/name)!=h:fail.append({'kind':kind,'file':name})
  if set(pages)!=set(before['pages']):fail.append({'kind':'routes-changed'})
  for route,p in before['pages'].items():
   current=pages.get(route)
   if route==PILOT:
    for k in ['meta','title','h1','schemas']:
     if current[k]!=p[k]:fail.append({'kind':'pilot-seo','field':k})
    # Existing textual material and links must remain in their original order.
    def subsequence(old,new):
     it=iter(new);return all(any(x==y for y in it) for x in old)
    if not subsequence(p['links'],current['links']):fail.append({'kind':'pilot-existing-links'})
   else:
    differences=[k for k in p if current and (not schema_equal(p[k],current[k],image_aliases) if k=='schemas' else current[k]!=p[k])]
    if differences:fail.append({'kind':'non-pilot-render','route':route,'fields':differences})
  targets={urllib.parse.urlparse(r['canonical']).path for r in protection['groups']['B']}
  if inbound(pages,targets)!=before['experimentInbound']:fail.append({'kind':'experiment-inbound-links'})
  for name,text in before['sitemaps'].items():
   if (ROOT/'dist'/name).read_text()!=text:fail.append({'kind':'sitemap','file':name})
  result={'pass':not fail,'failures':fail,'pagesCompared':len(pages),'contentFilesCompared':len(before['sources']),'historicalFilesCompared':len(before['historical']),'protectedGroups':{k:len(v) for k,v in protection['groups'].items()},'experimentInboundLinks':len(before['experimentInbound']),'byteIdenticalImageAliases':image_aliases,'scope':'Aktueller Arbeitsstand 36.2, kein Zurücksetzen der Originalbasis 35.5'}
  output=ROOT/sys.argv[sys.argv.index('--output')+1] if '--output' in sys.argv else REPORT/'protection-result.json'
  output.parent.mkdir(parents=True,exist_ok=True)
  output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False));sys.exit(bool(fail))
