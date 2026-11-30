"""Bounded release acceptance, local builds only; never crawls or calls search APIs."""
from pathlib import Path
from html.parser import HTMLParser
import json,sys,collections
APP=Path(__file__).resolve().parents[2]
class Header(HTMLParser):
 def __init__(self,text):
  super().__init__();self.depth=0;self.links=[];self.current=None;self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='header' and 'data-site-header' in a:self.depth=1
  elif self.depth and tag=='header':self.depth+=1
  if self.depth and tag=='a':self.current=[a.get('href'),[]]
 def handle_data(self,s):
  if self.current:self.current[1].extend(s.split())
 def handle_endtag(self,tag):
  if tag=='a' and self.current:
   self.links.append([self.current[0],' '.join(self.current[1])]);self.current=None
  if tag=='header' and self.depth:self.depth-=1
class AnchorNesting(HTMLParser):
 def __init__(self,text):super().__init__();self.stack=[];self.failures=[];self.feed(text)
 def handle_starttag(self,tag,attrs):
  if tag=='a':
   a=dict(attrs)
   if self.stack:self.failures.append({'outer':self.stack[-1].get('href'),'inner':a.get('href')})
   self.stack.append(a)
 def handle_endtag(self,tag):
  if tag=='a' and self.stack:self.stack.pop()
class Cards(HTMLParser):
 def __init__(self,text):
  super().__init__();self.cards=[];self.card=None;self.heading=False;self.dt=False;self.link=None;self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='article' and 'data-market-card' in a:
   self.card={'slug':a['data-slug'],'features':[],'detailLinks':[],'merchantLinks':[],'prices':[]};self.cards.append(self.card)
  if not self.card:return
  if tag=='dt':self.dt=True
  if tag=='a' and 'data-market-details' in a:self.card['detailLinks'].append(a.get('href'))
  if tag=='a' and 'data-market-merchant' in a:self.card['merchantLinks'].append({k:a.get(k) for k in ['href','rel','target']})
 def handle_data(self,s):
  if self.dt and self.card:self.card['features'].append(s.strip())
 def handle_endtag(self,tag):
  if tag=='dt':self.dt=False
  if tag=='article':self.card=None
fail=[];rows=[]
before=APP/'.search/comparison-finalization-36.3/before-html'
for f in sorted(before.rglob('*.html')):
 rel=f.relative_to(before);now=APP/'dist'/rel
 if not now.exists():fail.append({'missingPage':str(rel)});continue
 old,new=Header(f.read_text()).links,Header(now.read_text()).links
 for nested in AnchorNesting(now.read_text()).failures:fail.append({'nestedAnchor':str(rel),**nested})
 if old!=new:fail.append({'changedHeaderLinks':str(rel),'before':old,'after':new})
 rows.append({'page':str(rel),'links':len(new),'unchanged':old==new})
pilot=APP/'dist/vergleiche/beste-futterautomaten-fuer-katzen/index.html'
cards=Cards(pilot.read_text()).cards
for c in cards:
 expected='/produkt/'+c['slug']+'/'
 if len(c['detailLinks'])<2 or any(h!=expected for h in c['detailLinks']):fail.append({'productDetailLinks':c})
 target=APP/'dist'/expected.strip('/')/'index.html'
 if not target.exists():fail.append({'missingProductPage':expected})
 else:
  import re
  canonical=re.search(r'<link[^>]*rel="canonical"[^>]*href="([^"]+)"',target.read_text())
  if not canonical or canonical[1]!='https://pfotentechnik.de'+expected:fail.append({'nonCanonicalProduct':expected})
 if c['features'][:5]!=['Futter','Vorrat','Mahlzeiten','Steuerung','Zugang']:fail.append({'featureOrder':c})
 for link in c['merchantLinks']:
  if link['target']!='_blank' or 'noopener' not in (link['rel'] or ''):fail.append({'unsafeMerchantLink':link})
  if 'amazon.' in link['href'] or 'amzn.' in link['href']:fail.append({'unexpectedAmazonOffer':link})
assert len(cards)==12
result={'pass':not fail,'pagesCompared':len(rows),'headerLinksUnchangedOnAllPages':all(r['unchanged'] for r in rows),'intentionalNavigationLinkDeviations':[],'cards':cards,'failures':fail,'scope':'Local build; no new SEO audit or remote requests.'}
out=APP/'reports/comparison-finalization-36.3/navigation-and-products.json';out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='cards'},ensure_ascii=False));sys.exit(bool(fail))
