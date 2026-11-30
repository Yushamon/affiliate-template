const statusLabels: Record<string, string> = { indexed: "Indexiert", "not-indexed": "Nicht indexiert", unknown: "Unbekannt" };
const changes: Record<string, string> = { "first-inspected": "Erstmals geprüft", "newly-indexed": "Neu indexiert", reindexed: "Erneut indexiert", deindexed: "Deindexiert", "still-indexed": "Weiterhin indexiert", "still-not-indexed": "Weiterhin nicht indexiert", "inspection-failed": "Prüfung fehlgeschlagen", unknown: "Nicht vergleichbar" };
const typeLabels: Record<string, string> = { product: "Produkt", comparison: "Vergleich", manufacturer: "Hersteller", guide: "Ratgeber", hub: "Themenübersicht", homepage: "Startseite", advisor: "Berater", utility: "Weitere Seite" };
const date = (value: string | null) => value ? new Date(value).toLocaleString("de-DE") : "nicht belegt";
const el = (tag: string, text?: unknown, className?: string): HTMLElement => { const node = document.createElement(tag); if (text !== undefined) node.textContent = String(text); if (className) node.className = className; return node; };
function table(headers: string[], rows: unknown[][]) {
  const wrap = el("div", undefined, "seo-table-wrap"), t = el("table"), head = el("thead"), tr = el("tr"), body = el("tbody");
  headers.forEach((h) => tr.append(el("th", h))); head.append(tr);
  rows.forEach((values) => { const r = el("tr"); values.forEach((v) => r.append(el("td", v ?? "nicht belegt"))); body.append(r); });
  t.append(head, body); wrap.append(t); return wrap;
}

document.querySelectorAll<HTMLElement>("[data-indexation-monitoring]").forEach((root) => {
  const get = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-monitor-${name}]`)!;
  const connection = get("connection"), progress = get("progress"), buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-monitor-action]")];
  const service = (root.dataset.serviceUrl || "http://127.0.0.1:4178").replace(/\/$/, "");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) && ["localhost", "127.0.0.1"].includes(new URL(service).hostname);
  let payload: any = null, activeAction: string | null = null, busy = false, selected = new Set<string>(), detailUrl: string | null = null;
  async function api(path: string, body?: any) {
    const response = await fetch(`${service}/api/admin/search/${path}`, { method: body === undefined ? "GET" : "POST", headers: { "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(15000) });
    const data = await response.json();
    if (!response.ok) throw data.error || new Error(`HTTP ${response.status}`);
    return data;
  }
  const setBusy = (value: boolean) => { busy = value; buttons.forEach((b) => { b.disabled = b.dataset.monitorAction === "cancel" ? !activeAction : value || !payload; }); };
  function renderRows() {
    const text = get<HTMLInputElement>("search").value.toLocaleLowerCase("de-DE"), filter = get<HTMLSelectElement>("filter").value, type = get<HTMLSelectElement>("type").value;
    const rows = payload.rows.filter((r: any) => (!text || `${r.route} ${r.title}`.toLocaleLowerCase("de-DE").includes(text)) && (!type || r.type === type) && (filter === "all" || (filter === "uninspected" ? !r.latest : filter === "failed" ? !!r.latest?.error : filter === "mismatch" ? !!r.lastSuccessful?.canonicalMismatch : filter === "new-in-inventory" ? r.inventoryChange === filter : ["indexed", "not-indexed"].includes(filter) ? !r.latest?.error && r.latest?.status === filter : r.change?.kind === filter)));
    const sort = get<HTMLSelectElement>("sort").value;
    rows.sort((a: any, b: any) => {
      if (sort === "url-desc") return b.route.localeCompare(a.route);
      if (sort === "type") return a.type.localeCompare(b.type) || a.route.localeCompare(b.route);
      if (sort === "crawl-newest") return ((Date.parse(b.lastSuccessful?.lastCrawlTime) || -Infinity) - (Date.parse(a.lastSuccessful?.lastCrawlTime) || -Infinity)) || a.route.localeCompare(b.route);
      return a.route.localeCompare(b.route);
    });
    const body = get("rows"); body.replaceChildren();
    rows.forEach((r: any) => {
      const tr = el("tr"), cell = el("td"), label = el("label"), check = document.createElement("input"); check.type = "checkbox"; check.checked = selected.has(r.url); check.setAttribute("aria-label", `${r.route} auswählen`); check.addEventListener("change", () => check.checked ? selected.add(r.url) : selected.delete(r.url)); label.append(check, el("span", r.route));
      const detail = el("button", "Verlauf und Performance") as HTMLButtonElement; detail.type = "button"; detail.addEventListener("click", () => { detailUrl = r.url; renderDetail(r); get("detail").scrollIntoView({ block: "nearest" }); });
      cell.append(label, el("p", r.title, "monitor-muted"), detail); tr.append(cell, el("td", typeLabels[r.type] || r.type));
      const current = el("td", r.latest?.error ? "Prüfung fehlgeschlagen" : statusLabels[r.latest?.status] || "Noch nicht geprüft");
      current.append(el("p", r.latest?.error?.message || r.latest?.coverageState || "Kein Google-Befund", "monitor-muted"));
      const change = el("td", changes[r.change?.kind] || "Keine Vergleichsmessung"); if (r.change?.interval) change.append(el("p", `${date(r.change.interval[0])} bis ${date(r.change.interval[1])}`, "monitor-muted"));
      tr.append(current, change, el("td", date(r.lastSuccessful?.lastCrawlTime)), el("td", date(r.lastSuccessful?.observedAt)), el("td", r.lastSuccessful?.canonicalMismatch ? r.lastSuccessful.googleCanonical : "Keine belegte Abweichung")); body.append(tr);
    });
    get("count").textContent = `${rows.length} von ${payload.rows.length} aktuellen Canonicals angezeigt.`;
  }
  function renderDetail(r: any) {
    const box = el("article", undefined, "monitor-detail"); box.append(el("h3", r.url), el("p", payload.sourceNotice));
    if (r.history.length) box.append(table(["Messzeit", "Status", "Änderung", "Coverage / Indexing / Fetch / Robots", "Google-Canonical", "Crawl", "Sitemaps / Referrer"], r.history.map((h: any) => [date(h.observedAt), h.error?.message || statusLabels[h.status], changes[h.change.kind], [h.coverageState, h.indexingState, h.pageFetchState, h.robotsState].filter(Boolean).join(" / "), h.googleCanonical, date(h.lastCrawlTime), [...h.sitemaps, ...h.referringUrls].join("\n") || "nicht geliefert"])));
    else box.append(el("p", "Noch keine URL-Inspection-Messung vorhanden."));
    if (r.lastSuccessful) {
      const h = r.lastSuccessful; box.append(el("p", `Verdict: ${h.verdict || "nicht geliefert"} · User-Canonical: ${h.userCanonical || "nicht geliefert"}`));
      try { const target = new URL(h.inspectionResultLink); if (target.origin === "https://search.google.com") { const link = el("a", "Befund in Google Search Console öffnen") as HTMLAnchorElement; link.href = target.href; link.target = "_blank"; link.rel = "noopener noreferrer"; box.append(link); } } catch { /* Optional result link. */ }
    }
    box.append(el("h4", "Search Analytics · Zeiträume unabhängig von Inspection"), el("p", payload.performanceSource.note));
    box.append(table(["Zeitraum", "Impressionen", "Klicks", "Ø Position", "Deutschland: Impressionen", "Änderung zum Vorzeitraum"], Object.entries(r.performance).map(([key, v]: [string, any]) => [`${key}: ${v.startDate || "nicht verfügbar"} – ${v.endDate || "nicht verfügbar"}`, v.current?.impressions ?? "nicht geliefert", v.current?.clicks ?? "nicht geliefert", v.current?.position ?? "nicht geliefert", v.germany?.impressions ?? "nicht geliefert", v.impressionChange ?? "kein vergleichbarer Seitenwert"])));
    if (r.historical?.length) { box.append(el("h4", "Historische Coverage-Exporte · keine Inspection-Ergebnisse"), table(["Exportdatum", "Status", "Quelle"], r.historical.map((h: any) => [h.observedAt, statusLabels[h.status], h.source])), el("p", `Historischer Vergleich: ${r.historicalComparison}`)); }
    get("detail").replaceChildren(box);
  }
  function renderTrend() {
    const target = get("trend"); target.replaceChildren();
    if (!payload.trend.length) { target.append(el("p", "Noch keine vollständige Canonical-Prüfung gestartet.")); return; }
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", "0 0 800 230"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Canonical-Indexierung pro Messlauf; Datum auf der X-Achse, Anzahl Canonicals auf der Y-Achse");
    const max = Math.max(...payload.trend.map((p: any) => p.total), 1), series = [{ key: "indexed", label: "Indexiert", dash: "", color: "var(--seo-accent)" }, { key: "notIndexed", label: "Nicht indexiert", dash: "6 4", color: "currentColor" }, { key: "unresolved", label: "Unbekannt", dash: "2 5", color: "var(--seo-muted)" }];
    const text = (x: number, y: number, value: string) => { const n = document.createElementNS(ns, "text"); n.setAttribute("x", String(x)); n.setAttribute("y", String(y)); n.setAttribute("fill", "currentColor"); n.setAttribute("font-size", "13"); n.textContent = value; svg.append(n); };
    text(8, 16, `Canonicals (Anzahl), 0–${max}`); text(8, 195, "0"); text(620, 226, "Messdatum");
    series.forEach((s) => { const points = payload.trend.map((p: any, i: number) => [45 + i * 700 / Math.max(1, payload.trend.length - 1), 190 - (s.key === "unresolved" ? p.total - p.indexed - p.notIndexed : p[s.key]) / max * 155]); const line = document.createElementNS(ns, "polyline"); line.setAttribute("points", points.map((p: number[]) => p.join(",")).join(" ")); line.setAttribute("fill", "none"); line.setAttribute("stroke", s.color); line.setAttribute("stroke-width", "3"); line.setAttribute("stroke-dasharray", s.dash); svg.append(line); points.forEach(([x, y]: number[]) => { const point = document.createElementNS(ns, "circle"); point.setAttribute("cx", String(x)); point.setAttribute("cy", String(y)); point.setAttribute("r", "4"); point.setAttribute("fill", s.color); svg.append(point); }); });
    text(45, 210, payload.trend[0].observedAt.slice(0, 10)); text(650, 210, payload.trend.at(-1).observedAt.slice(0, 10)); target.append(svg, el("p", "Durchgezogen: indexiert · gestrichelt: nicht indexiert · gepunktet: unbekannt. Quelle: lokale Google-URL-Inspection-Messläufe.", "monitor-muted"));
    target.append(table(["Messzeit", "Laufstatus", "Geprüft / Inventar", "Indexiert", "Nicht indexiert", "Unbekannt", "Neu indexiert", "Erneut indexiert", "Deindexiert"], payload.trend.map((p: any) => [date(p.observedAt), p.status, `${p.successful}/${p.total}`, p.indexed, p.notIndexed, p.total - p.indexed - p.notIndexed, p.newlyIndexed, p.reindexed, p.deindexed])));
  }
  function render() {
    const c = payload.connection, lastError = payload.runs[0]?.error || c.lastError;
    connection.textContent = c.state === "client-missing" ? "Google Search Console ist in dieser lokalen Installation noch nicht verbunden. OAuth-Client fehlt." : c.state === "token-missing" ? "Google Search Console ist in dieser lokalen Installation noch nicht verbunden. Token fehlt. Vorhandenen OAuth-Setup im Admin verwenden." : lastError ? `${lastError.message} ${lastError.nextAction}` : `Lokale Zugangsdaten vorhanden · ${payload.property} · letzter Verbindungstest: ${date(c.lastTestAt)}`;
    const s = payload.summary, metrics = get("metrics"); metrics.replaceChildren();
    [["Aktuelle Canonicals", s.total], ["Erfolgreich geprüft", s.successful], ["Indexiert", s.indexed], ["Nicht indexiert", s.notIndexed], ["Noch nicht geprüft", s.uninspected], ["Unklarer Google-Befund", s.unknown], ["Prüfung fehlgeschlagen", s.failed], ["Neu indexiert", s.newlyIndexed], ["Erneut indexiert", s.reindexed], ["Deindexiert", s.deindexed]].forEach(([label, value]) => { const box = el("article", undefined, "seo-metric"); box.append(el("span", label), el("strong", value)); metrics.append(box); });
    get("coverage").textContent = `Indexierungsquote: ${s.indexedRate === null ? "noch nicht berechenbar" : (s.indexedRate * 100).toFixed(2).replace(".", ",") + " %"} (${s.indexed}/${s.successful} erfolgreich abgefragte aktuelle Canonicals). ${s.partial ? "Teilmessung: Abdeckung unvollständig." : "Alle aktuellen Canonicals abgefragt."} Letzte vollständige Messung: ${date(s.lastCompleteAt)}${s.lastCompleteAt && !s.lastCompleteMatchesInventory ? " (anderes Inventar)" : ""}. Inventar aus lokalem Build: ${date(payload.inventory.builtAt)}.`;
    const type = get<HTMLSelectElement>("type"), oldType = type.value; type.replaceChildren(new Option("Alle Seitentypen", "")); [...new Set<string>(payload.rows.map((r: any) => r.type))].sort().forEach((v) => type.append(new Option(typeLabels[v] || v, v))); type.value = oldType;
    const resume = get<HTMLSelectElement>("resume"), oldResume = resume.value; resume.replaceChildren(new Option("Gespeicherten Lauf auswählen", "")); payload.runs.filter((r: any) => !["complete", "running"].includes(r.status)).forEach((r: any) => resume.append(new Option(`${date(r.startedAt)} · ${r.status} · ${r.successful}/${r.planned}`, r.id))); resume.value = oldResume;
    const active = payload.runs.find((r: any) => r.status === "running"); if (active && !activeAction) progress.textContent = `Gespeicherter Lauf: ${active.completed}/${active.planned} abgeschlossen · ${active.successful} erfolgreich · ${active.failed} Fehler`;
    renderRows(); renderTrend();
    get("aggregate").replaceChildren(payload.aggregateCoverage.length ? table(["Datum", "Property: indexiert", "Property: nicht indexiert"], payload.aggregateCoverage.map((r: any) => [r.date, r.indexed, r.notIndexed])) : el("p", "Kein aggregierter Coverage-Export verfügbar."));
    const historicalLabels: Record<string, string> = { "historically-indexed-now-not-indexed": "Historisch indexiert, jetzt nicht indexiert", "historically-not-indexed-now-indexed": "Historisch nicht indexiert, jetzt indexiert", "no-comparable-baseline": "Keine vergleichbare historische Basis oder aktuelle Messung", "unchanged-at-observed-endpoints": "Gleicher Status an den belegten Endpunkten" };
    get("historical-comparison").replaceChildren(table(["Vergleich", "Aktuelle Canonicals"], Object.entries(historicalLabels).map(([key, label]) => [label, payload.rows.filter((r: any) => r.historicalComparison === key).length])), table(["URL", "Historischer Export", "Historischer Status", "Aktuelle Inspection", "Vergleich"], payload.rows.filter((r: any) => ["historically-indexed-now-not-indexed", "historically-not-indexed-now-indexed"].includes(r.historicalComparison)).map((r: any) => [r.route, r.historical.at(-1)?.observedAt, statusLabels[r.historical.at(-1)?.status], date(r.lastSuccessful?.observedAt), historicalLabels[r.historicalComparison]])));
    const experiment = get("experiment"); experiment.replaceChildren(el("p", payload.experiment.publicationNotice), table(["Gruppe", "Zugeordnet / aktuell", "Erfolgreich", "Indexiert", "Nicht indexiert", "Neu / erneut / deindexiert", "Erste / letzte Beobachtung", "Beobachtungsdauer"], payload.experiment.groups.map((g: any) => [g.group === "treatment" ? "Test" : "Kontrolle", `${g.expected}/${g.total}`, g.successful, g.indexed, g.notIndexed, `${g.newlyIndexed} / ${g.reindexed} / ${g.deindexed}`, `${date(g.firstObservedAt)} / ${date(g.lastObservedAt)}`, g.firstObservedAt && g.lastObservedAt ? `${((Date.parse(g.lastObservedAt) - Date.parse(g.firstObservedAt)) / 86400000).toFixed(1)} Tage seit erster Messung; T0 unbekannt` : "noch nicht bestimmbar"])), table(["Gruppe / Paar", "URL", "Indexstatus / Änderung", "Google-Crawl", "Letzte Messung", "Impressionen 7 / 28 / 90 Tage"], payload.rows.filter((r: any) => r.experiment).map((r: any) => [`${r.experiment} / ${r.pair}`, r.route, `${statusLabels[r.latest?.status] || "nicht geprüft"} / ${changes[r.change?.kind] || "kein Vergleich"}`, date(r.lastSuccessful?.lastCrawlTime), date(r.lastSuccessful?.observedAt), ["7d", "28d", "3m"].map((k) => r.performance[k].current?.impressions ?? "fehlt").join(" / ")])));
    get("events").replaceChildren(table(["Ereignis", "Datum", "Beleg / Grenze"], payload.events.map((e: any) => [e.kind, e.occurredAt || "unbekannt", `${e.note} Quelle: ${e.source}`])), table(["Entferntes Canonical", "Bedeutung"], payload.removed.map((r: any) => [r.url, "Nicht mehr im Inventar; kein Deindexierungsbeleg"])));
    get("manual-history").replaceChildren(...payload.manualHistory.map((r: any) => { const item = el("details"); item.append(el("summary", r.url), table(["Messzeit", "Status", "Google-Canonical"], r.history.map((h: any) => [date(h.observedAt), h.error?.message || statusLabels[h.status], h.googleCanonical]))); return item; }));
    if (detailUrl) { const row = payload.rows.find((r: any) => r.url === detailUrl); if (row) renderDetail(row); }
    setBusy(busy);
  }
  async function refresh() { payload = await api("indexation"); render(); }
  root.addEventListener("input", (event) => { if ((event.target as HTMLElement).matches("[data-monitor-search],[data-monitor-filter],[data-monitor-type],[data-monitor-sort]") && payload) renderRows(); });
  root.addEventListener("change", (event) => { if ((event.target as HTMLElement).matches("[data-monitor-filter],[data-monitor-type],[data-monitor-sort]") && payload) renderRows(); });
  root.addEventListener("click", async (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-monitor-action]"); if (!button || button.disabled) return;
    const action = button.dataset.monitorAction;
    try {
      if (action === "cancel") { if (activeAction) await api(`actions/${activeAction}/cancel`, {}); return; }
      let request: any = { action: "google.inspect", payload: { mode: "full" } };
      if (action === "test") request = { action: "google.test" };
      else if (action === "selection") { const group = get<HTMLSelectElement>("group").value; if (!group && !selected.size) throw new Error("Bitte mindestens eine Tabellenzeile oder eine Gruppe auswählen."); request.payload = { mode: "selection", ...(group ? { group } : { urls: [...selected] }) }; }
      else if (action === "failed") request.payload = { mode: "selection", group: "failed" };
      else if (action === "resume") { const id = get<HTMLSelectElement>("resume").value; if (!id) throw new Error("Bitte einen gespeicherten Lauf auswählen."); request.payload = { resumeRunId: id }; }
      else if (action === "single") request.payload = { mode: "single", urls: [get<HTMLInputElement>("url").value], historical: get<HTMLInputElement>("historical").checked };
      setBusy(true); progress.textContent = "Prüfung wird gestartet …";
      const started = await api("actions", request); activeAction = started.id; setBusy(true);
      for (;;) {
        const record = await api(`actions/${activeAction}`), p = record.progress;
        if (p) { progress.textContent = `${p.message} · Laufzeit ${Math.round((p.elapsedMs || 0) / 1000)} s · ${p.status || record.status}`; const bar = get<HTMLProgressElement>("progressbar"); bar.hidden = false; bar.value = p.percent || 0; }
        if (["succeeded", "failed", "cancelled"].includes(record.status)) {
          if (record.error) throw record.error;
          progress.textContent = `Aktion ${record.status} · Messlauf: ${record.result?.status || "Verbindung geprüft"}${record.result?.error ? " · " + record.result.error.message : ""}`;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      await refresh();
    } catch (error: any) { progress.textContent = `${error.message || "Lokaler Admin-Service nicht erreichbar."} ${error.nextAction || ""}`; }
    finally { activeAction = null; setBusy(false); }
  });
  if (!local) { connection.textContent = "Messhistorie und Aktionen sind ausschließlich lokal verfügbar. SEO-Cockpit auf localhost öffnen und npm run seo:admin starten."; return; }
  refresh().catch((error) => { connection.textContent = `${error.message || "Lokaler Admin-Service nicht erreichbar."} ${error.nextAction || "Starte npm run seo:admin; historische CSV-Daten bleiben unten sichtbar."}`; });
  // Only local file-backed reads while a run is active; never starts Google calls.
  setInterval(() => { if (payload?.runs.some((r: any) => r.status === "running") && !activeAction) refresh().catch(() => {}); }, 5000);
});
