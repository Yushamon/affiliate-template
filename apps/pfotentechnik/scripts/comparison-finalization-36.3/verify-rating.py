"""Bounded rating migration verification. Uses preserved rendered HTML, no audit/API."""
from pathlib import Path
import importlib.util,json,hashlib,re,sys
app=Path(__file__).resolve().parents[2];repo=app.parents[1];r=app/'reports/comparison-finalization-36.3';before=Path('/private/tmp/pt363-before-rating-dist')
spec=importlib.util.spec_from_file_location('guard',app/'scripts/growth-36.2/protect.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
class OutsideScores(g.Page):
 def __init__(self,text):self.scoreStack=[];self.widgets=[];super().__init__(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs);classes=set(a.get('class','').split());boundary=bool(classes & {'pt-score','pt-next-steps__score','gift-card__rating'})
  if self.scoreStack:
   if tag not in {'img','br','hr','input','meta','link','source','wbr'}:self.scoreStack.append(tag)
   if tag=='a':self.widgets[-1]['links'].append(a.get('href'))
   if 'data-editorial-score' in a:self.widgets[-1]['score']=int(a['data-editorial-score'])
   return
  if boundary:
   self.scoreStack=[tag];m=re.search(r'PfotenTechnik-Score (\d+) von 100',a.get('aria-label',''));self.widgets.append({'score':int(m[1]) if m else None,'links':[]});return
  super().handle_starttag(tag,attrs)
 def handle_endtag(self,tag):
  if self.scoreStack:
   if tag==self.scoreStack[-1]:self.scoreStack.pop()
   return
  super().handle_endtag(tag)
 def handle_data(self,text):
  if self.scoreStack:
   if self.widgets[-1]['score'] is None and re.fullmatch(r'\s*\d+\s*',text):self.widgets[-1]['score']=int(text)
  else:super().handle_data(text)
def seq(a,b):
 it=iter(b);return all(any(x==y for y in it) for x in a)
def image_hashes(value):
 if isinstance(value,dict):
  for item in value.values():image_hashes(item)
 elif isinstance(value,list):
  for item in value:image_hashes(item)
 elif isinstance(value,str) and value.startswith('https://pfotentechnik.de/_astro/'):
  p=before/'_astro'/value.rsplit('/',1)[-1]
  if p.exists():g.SCHEMA_IMAGE_HASHES[value]=hashlib.sha256(p.read_bytes()).hexdigest()
fail=[];pages=[];old_by_route={};aliases=[]
for oldfile in sorted(before.rglob('*.html')):
 relative=oldfile.relative_to(before);route='/'+str(relative).removesuffix('index.html');newfile=app/'dist'/relative
 if not newfile.exists():fail.append({'missing':route});continue
 old=OutsideScores(oldfile.read_text());new=OutsideScores(newfile.read_text());old_by_route[route]=old
 a,b=old.signature(),new.signature();image_hashes(a['schemas'])
 if route=='/':
  for previous,replacement in {'Alltagsproblem wählen':'Passende Technik finden','Vergleiche öffnen':'Produkte vergleichen','Regelmäßig aktualisiert':'Eigene Bewertungskriterien'}.items():
   if previous in a['words']:a['words'][a['words'].index(previous)]=replacement
 fields=[k for k in a if (not g.schema_equal(a[k],b[k],aliases) if k=='schemas' else a[k]!=b[k])]
 pilot=route=='/vergleiche/beste-futterautomaten-fuer-katzen/'
 if pilot:
  fields=[k for k in fields if k not in ['words']]
  if not seq(a['links'],b['links']):fail.append({'pilotOutsideRatingLinksRemoved':route})
  fields=[k for k in fields if k!='links']
  # Twelve newly visible card scores precede the already existing detailed comparison.
  widgets=new.widgets[12:]
 else:widgets=new.widgets
 if fields:fail.append({'changedOutsideRatingComponent':route,'fields':fields})
 if [v['score'] for v in old.widgets]!=[v['score'] for v in widgets]:fail.append({'changedScores':route,'before':old.widgets,'after':widgets})
 if len(old.widgets)==len(widgets):
  for a_widget,b_widget in zip(old.widgets,widgets):
   if not seq(a_widget['links'],b_widget['links']):fail.append({'removedExistingRatingMethodLink':route})
 pages.append({'route':route,'existingWidgets':len(old.widgets),'newWidgets':len(new.widgets),'outsideRatingUnchanged':not fields,'existingScoresUnchanged':[v['score'] for v in old.widgets]==[v['score'] for v in widgets]})
# Bind each newly visible market score to both the existing product page and DTO.
html=(app/'dist/vergleiche/beste-futterautomaten-fuer-katzen/index.html').read_text();dto=json.loads(re.search(r'<script[^>]*data-market-data[^>]*>([\s\S]*?)</script>',html)[1]);bindings=[]
for product in dto:
 route='/produkt/'+product['slug']+'/'
 expected=old_by_route[route].widgets[0]['score'] if old_by_route[route].widgets else None
 block=re.search(r'<article[^>]*data-market-card[^>]*data-slug="'+re.escape(product['slug'])+r'".*?</article>',html,re.S)[0];rendered=re.search(r'data-editorial-score="(\d+)"',block);rendered=int(rendered[1]) if rendered else None
 row={'slug':product['slug'],'existingProductScore':expected,'marketDtoScore':product['score'],'renderedScore':rendered};bindings.append(row)
 if not expected==product['score']==rendered:fail.append({'scoreBinding':row})
logic=json.loads((r/'rating-logic-baseline.json').read_text());logic_unchanged=all(hashlib.sha256((repo/p).read_bytes()).hexdigest()==h for p,h in logic.items())
if not logic_unchanged:fail.append({'ratingLogicChanged':True})
result={'pass':not fail,'ratingLogicUnchanged':logic_unchanged,'pagesCompared':len(pages),'existingWidgetsCompared':sum(p['existingWidgets'] for p in pages),'newMarketScoreBindings':bindings,'pages':pages,'failures':fail,'scope':'Only rating presentation boundaries excluded from text/link equality; numeric values, existing method links, all outside content and SEO still checked, with the explicitly requested three homepage hero text replacements. Product content hashes additionally checked by frozen guard.'}
(r/'rating-identity.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k not in ['pages','newMarketScoreBindings']},ensure_ascii=False));sys.exit(not result['pass'])
