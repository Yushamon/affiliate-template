import json,hashlib,collections,re
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse
app=Path.cwd();repo=app.parents[1];old=Path('/private/tmp/pt368a-before-dist');new=app/'dist';out=app/'reports/evergreen-36.8a'
class Page(HTMLParser):
 def __init__(self,file):
  super().__init__();self.h1=[];self.title=[];self.canonical=[];self.meta=[];self.links=[];self.schemas=[];self.active=None;self.script=None;self.feed(file.read_text())
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t in ['title','h1']:self.active=t
  if t=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if t=='meta' and a.get('name') in ['description','robots']:self.meta.append(a)
  if t=='a' and a.get('href'):self.links.append((a['href'],a.get('rel','')))
  if t=='script' and a.get('type')=='application/ld+json':self.script=''
 def handle_endtag(self,t):
  if t==self.active:self.active=None
  if t=='script' and self.script is not None:
   self.schemas.append(json.loads(self.script));self.script=None
 def handle_data(self,t):
  if self.active=='h1':self.h1.append(t)
  if self.active=='title':self.title.append(t)
  if self.script is not None:self.script+=t
asset_changes=[]
def normalize_assets(value,root):
 if isinstance(value,dict):return {k:normalize_assets(v,root) for k,v in value.items()}
 if isinstance(value,list):return [normalize_assets(v,root) for v in value]
 if isinstance(value,str) and '/_astro/' in value:
  path=urlparse(value).path;match=re.search(r'\.([A-Za-z0-9_-]{8})_[A-Za-z0-9_-]+\.(?:webp|avif|png|jpg)$',path)
  if match:
   assert (root/path.lstrip('/')).exists(),path
   return 'same-source-image:'+match.group(1)
 return value
before={str(f.relative_to(old)):Page(f) for f in old.rglob('*.html')};after={str(f.relative_to(new)):Page(f) for f in new.rglob('*.html')};diff=[];missinglinks=[]
for f,a in before.items():
 b=after.get(f)
 if b is None:diff.append({'file':f,'missing':True});continue
 for k in ['h1','title','canonical','meta','schemas']:
  x,y=getattr(a,k),getattr(b,k)
  if k in ['h1','title']:x=' '.join(' '.join(x).split());y=' '.join(' '.join(y).split())
  if x!=y:
   if k=='schemas' and normalize_assets(x,old)==normalize_assets(y,new):asset_changes.append(f)
   else:diff.append({'file':f,'field':k})
 c,d=collections.Counter(a.links),collections.Counter(b.links)
 for link,count in (c-d).items():
  if link in d:continue
  missinglinks.append({'file':f,'href':link[0],'count':count})
def incoming(pages):
 targets={urlparse(r['canonical']).path for r in json.loads((app/'reports/growth-36.2/protection-baseline.json').read_text())['groups']['B']};rows=[]
 for f,p in pages.items():
  source='/'+f.removesuffix('index.html')
  for href,rel in p.links:
   u=urlparse(urljoin('https://pfotentechnik.de'+source,href))
   if u.hostname=='pfotentechnik.de' and u.path in targets:rows.append((source,u.path,rel))
 return collections.Counter(rows)
a,b=incoming(before),incoming(after);experiment=[{'link':k,'before':a[k],'after':b[k]} for k in a.keys()|b.keys() if a[k]!=b[k]]
base={'apps/pfotentechnik/'+f:h for f,h in json.loads((app/'.search/evergreen-36.8a/source-baseline.json').read_text()).items()};changes=[f for f,h in base.items() if hashlib.sha256((repo/f).read_bytes()).hexdigest()!=h];content=[f for f in changes if '/src/content/' in f and f.endswith(('.md','.mdx'))];commerce=[f for f in changes if any(t in f for t in ['/amazon/','price-intelligence/service.mjs','/search/providers/','productScore.ts'])]
static=[p for p in old.rglob('*.xml') if 'sitemap' in p.name]+[old/'robots.txt'];staticdiff=[]
import xml.etree.ElementTree as ET
def sitemap_urls(root):
 return {e.text for f in root.glob('sitemap-*.xml') if f.name!='sitemap-index.xml' for e in ET.parse(f).iter() if e.tag.endswith('}loc')}
old_urls,new_urls=sitemap_urls(old),sitemap_urls(new)
if not old_urls.issubset(new_urls):staticdiff.append('existing sitemap URLs removed')
if (old/'robots.txt').read_bytes()!=(new/'robots.txt').read_bytes():staticdiff.append('robots.txt')
result={'pass':not(diff or experiment or content or commerce or staticdiff or missinglinks),'pages':len(after),'beforePages':len(before),'newSitemapURLs':sorted(new_urls-old_urls),'metadataAndSchemaDifferences':diff,'fingerprintedImageRenamesWithSameSourceAndAvailableFiles':asset_changes,'missingExistingLinks':missinglinks,'experimentInboundBefore':sum(a.values()),'experimentInboundAfter':sum(b.values()),'experimentChanges':experiment,'contentDocumentChanges':content,'commerceFetchAuthAndScoreChanges':commerce,'sitemapRobotsChanges':staticdiff,'changedExistingSourceFiles':changes}
new_links=[]
for file,page in after.items():
 old_links=set(before[file].links) if file in before else set()
 for href,rel in set(page.links)-old_links:
  url=urlparse(urljoin('https://pfotentechnik.de/'+file.removesuffix('index.html'),href))
  if url.hostname=='pfotentechnik.de' and not (new/url.path.lstrip('/')/('index.html' if url.path.endswith('/') else '')).exists():new_links.append({'page':file,'href':href})
new_page_issues=[]
for url in new_urls-old_urls:
 relative=urlparse(url).path.lstrip('/')+'index.html';page=after.get(relative)
 if page is None:new_page_issues.append({'url':url,'issue':'missing new public page'});continue
 if page.canonical!=[url]:new_page_issues.append({'url':url,'issue':'new canonical mismatch'})
 if not ''.join(page.h1).strip() or not ''.join(page.title).strip():new_page_issues.append({'url':url,'issue':'missing H1/title'})
 if any('noindex' in m.get('content','') for m in page.meta if m.get('name')=='robots'):new_page_issues.append({'url':url,'issue':'unexpected noindex'})
 if '/produkt/' in url:
  product_schema=[x for x in page.schemas if x.get('@type')=='Product']
  if len(product_schema)!=1:new_page_issues.append({'url':url,'issue':'missing/duplicate accessory Product schema'})
  for schema in product_schema:
   if any(key in schema for key in ['aggregateRating','review']):new_page_issues.append({'url':url,'issue':'invented accessory rating'})
   for offer in schema.get('offers',[]):
    if not isinstance(offer.get('price'),(int,float)) or offer['price']<=0 or offer.get('priceCurrency')!='EUR':new_page_issues.append({'url':url,'issue':'invalid accessory offer price'})
result['sourceSnapshotScope']='325 existing Markdown documents; code protection additionally documented in commerce-source-protection.json'
result['newPageIssues']=new_page_issues
result['brokenNewInternalLinks']=new_links
result['pass']=result['pass'] and not new_links and not new_page_issues
(out/'protection.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k!='changedExistingSourceFiles'}));assert result['pass']
