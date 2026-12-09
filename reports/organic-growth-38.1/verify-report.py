"""Read-only consistency and preservation checks for diagnostic deliverables."""
import collections, csv, hashlib, json, pathlib, re, subprocess
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).resolve().parent
load = lambda name: json.loads((OUT / name).read_text())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
checks = []
def check(name, condition, detail=None):
    checks.append({'check': name, 'passed': bool(condition), 'detail': detail})
    if not condition:
        raise AssertionError((name, detail))
required = ['REPORT.md','google-data-inventory.json','google-data-gaps.md','url-indexation-inventory.csv','search-opportunities.csv','competitor-analysis.md','editorial-quality-audit.json','internal-link-analysis.json','root-cause-matrix.json','priority-actions.csv','growth-experiment.md','affiliate-network-lessons.md']
check('All twelve requested deliverables exist', all((OUT/n).is_file() and (OUT/n).stat().st_size for n in required))
json_files = list(OUT.rglob('*.json'))
for p in json_files: json.loads(p.read_text())
check('All report JSON parses', True, len(json_files))
rows = load('evidence/normalized-url-inventory.json')
urls = {r['url'] for r in rows}
check('Unique public canonical inventory', len(rows) == len(urls) == 350)
check('Indexable and sitemap URL counts', sum(r['indexable_live'] for r in rows)==347 and sum(r['sitemap'] for r in rows)==347)
counts = dict(collections.Counter(r['google_indexation_status'] for r in rows))
check('Google public canonical statuses reconcile', counts == {'Indexiert':68,'Gecrawlt, zurzeit nicht indexiert':117,'Gefunden, zurzeit nicht indexiert':45,'Unbekannter Indexierungsstatus':120}, counts)
inspection=load('evidence/current-url-inspection.json')
check('351 successful inspections include supplemental error canonical', inspection['complete'] and len(inspection['results'])==inspection['requests']==351 and not inspection['errors'] and {r['url'] for r in inspection['results']}==urls|{'https://pfotentechnik.de/404/'})
for r in rows:
    check_file=OUT/r['html_evidence']
    if not check_file.is_file(): raise AssertionError(str(check_file))
check('Every public URL has archived HTML', True, len(rows))
for n, expected in [('url-indexation-inventory.csv',351),('search-opportunities.csv',64),('priority-actions.csv',7)]:
    with (OUT/n).open(newline='') as f: data=list(csv.DictReader(f))
    check(n+' count and complete columns', len(data)==expected and all(None not in row for row in data),len(data))
    if n=='url-indexation-inventory.csv':
        by_url={r['url']:r for r in data}
        check('CSV has exact canonical URLs and separate error document',set(by_url)==urls|{'https://pfotentechnik.de/404.html'})
        for r in rows:
            for k,v in r.items():
                if k not in by_url[r['url']]:continue
                expected_v='' if v is None else str(v).lower() if isinstance(v,bool) else str(v)
                if by_url[r['url']][k]!=expected_v:raise AssertionError((r['url'],k,v,by_url[r['url']][k]))
        check('All URL CSV values preserve exact normalized inputs including null versus zero', True)
    if n=='search-opportunities.csv':
        check('No invented ranks, demand metrics, or unknown target URLs',all(not r['rank'] and not r['search_volume'] and not r['query_clicks'] and not r['query_impressions'] and r['existing_url'] in urls for r in data))
audit=load('editorial-quality-audit.json')['audits']
check('36 individual editorial reviews with preserved HTML evidence',len(audit)==36 and len({r['url'] for r in audit})==36 and all(r['url'] in urls and (OUT/r['htmlEvidence']).is_file() and r['specificWeakness'] and r['value'] for r in audit))
queries=load('evidence/search-observations.json'); sources={r['id']:r for r in load('evidence/search-sources.json')}
qcounts=dict(collections.Counter(r['category'] for r in queries))
check('64 queries across eight categories',len(queries)==64 and len({r['query'] for r in queries})==64 and len(qcounts)==8 and set(qcounts.values())=={8},qcounts)
check('Search sources resolve with no invented rank/volume',all(r['resultSourceIds'] and all(s in sources for s in r['resultSourceIds']) and r['googleRank'] is None and r['searchVolume'] is None for r in queries),len(sources))
shortlist=load('evidence/optimization-shortlist.json')
check('Ten existing candidate pages within maximum twenty',len(shortlist)==10 and len({r['url'] for r in shortlist})==10 and all(r['url'] in urls for r in shortlist))
pairs=load('evidence/experiment-pairs.json'); treatments={r['treatment'] for r in pairs};controls={r['control'] for r in pairs};by_url={r['url']:r for r in rows}
check('Six distinct treatment/control pairs, all existing', len(pairs)==len(treatments)==len(controls)==6 and not treatments&controls and treatments|controls <= urls)
check('Recorded experiment statuses agree with raw inventory',all(by_url[r['treatment']]['google_indexation_status']==r['treatmentStatus'] and by_url[r['control']]['google_indexation_status']==r['controlStatus'] for r in pairs))
links=[]
for p in OUT.glob('*.md'):
    for match in re.finditer(r'\]\(([^)]+)\)',p.read_text()):
        target=match.group(1).split('#')[0]
        if target and not re.match(r'[a-z]+:',target):
            target=target.strip('<>')
            links.append((p.name,target))
            if not (p.parent/target).exists():raise AssertionError((p.name,target))
check('Report local Markdown links resolve', True,len(links))
start=load('evidence/starting-state.json');changed=[]
for name,hash_value in start['hashes'].items():
    p=ROOT/name
    if not p.is_file() or sha(p)!=hash_value:changed.append(name)
check('Previously tracked text/source/report files are unchanged',not changed,{'checked':len(start['hashes']),'changed':changed})
status=subprocess.check_output(['git','status','--porcelain'],cwd=ROOT,text=True).splitlines()
check('Git changes are restricted to this new diagnostic directory',all(line=='?? reports/organic-growth-38.1/' for line in status),status)
check('No commit changed during the analysis',subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()==start['head'])
result={'evidenceAsOf':'2026-12-08','result':'PASS','applicationBuildOrTestsRunForThisAnalysis':False,'reason':'Read-only diagnosis; no application changes; existing acceptance reports preserved','checks':checks,'deliverableHashes':{n:sha(OUT/n) for n in required}}
(OUT/'evidence/verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'result':'PASS','checks':len(checks),'preservedFiles':len(start['hashes']),'publicCanonicalURLs':350,'indexableURLs':347,'indexedURLs':68,'editorialReviews':36,'queries':64,'requiredDeliverables':len(required)},ensure_ascii=False))
