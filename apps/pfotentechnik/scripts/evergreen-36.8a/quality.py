import json,hashlib,xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse,urljoin
app=Path.cwd();cohort=json.loads((app/'research/evergreen-36.8a/cohort.json').read_text());root=app/'dist';issues=[];rows=[]
class Page(HTMLParser):
 def __init__(self,file):
  super().__init__();self.ids=set();self.links=[];self.images=[];self.schemas=[];self.ld=None;self.feed(file.read_text())
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if a.get('id'): self.ids.add(a['id'])
  if t=='a'and a.get('href'):self.links.append(a['href'])
  if t=='img':self.images.append(a)
  if t=='script'and a.get('type')=='application/ld+json':self.ld=''
 def handle_data(self,t):
  if self.ld is not None:self.ld+=t
 def handle_endtag(self,t):
  if t=='script'and self.ld is not None:self.schemas.append(json.loads(self.ld));self.ld=None
hub=Page(root/'wissen/index.html');imageRows=[]
for row in cohort['pages']:
 url=row['url'];p=Page(root/url.lstrip('/')/'index.html');raw=(app/row['file']).read_text();errors=[]
 if url not in hub.links:errors.append('No existing knowledge hub entry')
 if not any(s.get('@type')=='Article' for s in p.schemas):errors.append('No Article schema')
 if any(s.get('@type') in ['Review','AggregateRating'] for s in p.schemas):errors.append('Unexpected rating schema')
 for href in p.links:
  u=urlparse(urljoin('https://pfotentechnik.de'+url,href))
  if u.hostname!='pfotentechnik.de':continue
  target=root/u.path.lstrip('/');target=target/'index.html'if u.path.endswith('/')else target
  if not target.is_file():errors.append('Broken internal route '+href)
  elif u.fragment and u.path==url and u.fragment not in p.ids:errors.append('Missing local anchor '+href)
 newimgs=[i for i in p.images if 'evergreen-36.8a'in i.get('src','')or i.get('alt','').startswith('Schematische redaktionelle Illustration:')]
 if len(newimgs)!=2:errors.append('Expected individual hero and technical illustration')
 for i in newimgs:
  if not all(i.get(k)for k in ['alt','width','height']):errors.append('Image missing accessibility/dimensions')
 for name in ['hero','illustration']:
  f=app/row[name];data=f.read_bytes();xml=ET.fromstring(data);attrs=xml.attrib
  if not all(attrs.get(k)for k in ['viewBox','width','height']):errors.append('SVG dimensions')
  if len(data)>100000:errors.append('Oversize SVG')
  for el in xml.iter():
   if el.tag.split('}')[-1]in ['script','foreignObject','image']:errors.append('Unexpected active/embedded SVG content')
   if any(k.split('}')[-1]in ['href','src']and not v.startswith('#')for k,v in el.attrib.items()):errors.append('External SVG dependency')
  imageRows.append({'file':row[name],'kind':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'width':int(attrs['width']),'height':int(attrs['height'])})
  if name=='illustration'and data!=(app/'public/images/editorial/evergreen-36.8a'/f.name).read_bytes():errors.append('Source/public SVG mismatch')
 if errors:issues.append({'url':url,'issues':errors})
 rows.append({'url':url,'hubEntry':url in hub.links,'images':len(newimgs),'articleSchema':any(s.get('@type')=='Article'for s in p.schemas),'internalLinks':len([h for h in p.links if h.startswith('/')]),'issues':errors})
assert len(set(i['sha256']for i in imageRows))==30
result={'pass':not issues,'pages':rows,'imageCount':len(imageRows),'totalImageBytes':sum(i['bytes']for i in imageRows),'images':imageRows,'issues':issues}
(app/'reports/evergreen-36.8a/content-quality.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'pass':not issues,'pages':len(rows),'images':len(imageRows),'issues':issues}));assert not issues
