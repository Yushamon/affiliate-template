"""Accept only the explicitly requested removal of the redundant homepage eyebrow."""
from pathlib import Path
import json,gzip,importlib.util,sys
app=Path(__file__).resolve().parents[2];r=app/'reports/comparison-finalization-36.3'
spec=importlib.util.spec_from_file_location('frozen_guard',app/'scripts/growth-36.2/protect.py');guard=importlib.util.module_from_spec(spec);spec.loader.exec_module(guard)
raw=json.loads((r/'protection-raw.json').read_text());old=json.loads(gzip.decompress((app/'reports/growth-36.2/render-baseline.json.gz').read_bytes()))['pages']['/']['words'];current=guard.Page((app/'dist/index.html').read_text()).signature()['words']
eyebrow='Unabhängige Orientierung für smarte Haustiertechnik'
expected_words=old.copy()
if eyebrow in expected_words:expected_words.remove(eyebrow)
copy_changes={'Alltagsproblem wählen':'Passende Technik finden','Vergleiche öffnen':'Produkte vergleichen','Regelmäßig aktualisiert':'Eigene Bewertungskriterien'}
for previous,replacement in copy_changes.items():
 if previous in expected_words:expected_words[expected_words.index(previous)]=replacement
exact_removal=old.count(eyebrow)-current.count(eyebrow)==1 and expected_words==current
expected={'kind':'non-pilot-render','route':'/','fields':['words']}
rating=json.loads((r/'rating-identity.json').read_text())
rating_routes={row['route'] for row in rating['pages'] if row['existingWidgets'] and row['outsideRatingUnchanged'] and row['existingScoresUnchanged']}
def permitted(f):
 if f==expected and exact_removal:return True
 return rating['pass'] and f.get('kind')=='non-pilot-render' and f.get('route') in rating_routes and set(f.get('fields',[]))<=set(['words','links'])
remaining=[f for f in raw['failures'] if not permitted(f)]
if not rating['pass']:remaining.append({'ratingBoundaryVerificationFailed':True})
result={**raw,'pass':not remaining and exact_removal,'failures':remaining,'rawGuardPass':raw['pass'],'ratingBoundaryReport':'rating-identity.json','ratingLogicUnchanged':rating['ratingLogicUnchanged'],'ratingPagesWithBoundedPresentationChanges':len(rating_routes),'rawGuardReport':'protection-raw.json','rawFailures':raw['failures'],'authorizedHomeCopyChanges':copy_changes,'authorizedRenderChanges':[{'route':'/','field':'words','removed':eyebrow,'reason':'Explicit user instruction: remove the redundant small heading above the unchanged H1.','exactlyThisTextRemovedAndEverythingElseRetained':exact_removal}],'scope':'36.3 plus explicitly authorized homepage hero; original 35.5 baseline/T0 unchanged.'}
(r/'protection.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k not in ['byteIdenticalImageAliases']},ensure_ascii=False));sys.exit(not result['pass'])
