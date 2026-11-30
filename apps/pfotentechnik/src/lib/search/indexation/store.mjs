import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { INDEXATION_DIR } from "../config.mjs";
import { SearchError } from "../errors.mjs";

export function privateJson(file, value, { exclusive = false } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const text = JSON.stringify(value, null, 2) + "\n";
  if (exclusive) { fs.writeFileSync(file, text, { flag: "wx", mode: 0o600 }); return; }
  const temp = `${file}.${randomUUID()}.tmp`;
  try { fs.writeFileSync(temp, text, { flag: "wx", mode: 0o600 }); fs.renameSync(temp, file); }
  finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
}

export function createIndexationStore(root = INDEXATION_DIR) {
  const read = (file) => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
  const runPath = (id) => {
    if (!/^[0-9a-f-]{36}$/.test(id || "")) throw new SearchError("SEARCH_INSPECTION_RUN_INVALID");
    return path.join(root, "runs", id);
  };
  return {
    root,
    readRun(id) { return read(path.join(runPath(id), "run.json")); },
    saveRun(run) {
      const file = path.join(runPath(run.id), "run.json");
      if (read(file)?.status === "complete") throw new SearchError("SEARCH_INSPECTION_RUN_INVALID");
      privateJson(file, run);
    },
    runs() {
      const folder = path.join(root, "runs");
      return fs.existsSync(folder) ? fs.readdirSync(folder).filter((id) => /^[0-9a-f-]{36}$/.test(id)).map((id) => this.readRun(id)).filter(Boolean).sort((a, b) => a.startedAt.localeCompare(b.startedAt) || a.id.localeCompare(b.id)) : [];
    },
    results(id) {
      const dir = path.join(runPath(id), "results");
      return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => read(path.join(dir, f))).sort((a, b) => a.sequence - b.sequence) : [];
    },
    appendResult(id, record) {
      const run = this.readRun(id);
      if (!run || run.status === "complete") throw new SearchError("SEARCH_INSPECTION_RUN_INVALID");
      // Publish complete files atomically: UI reads may run in a second process.
      const file = path.join(runPath(id), "results", `${String(record.sequence).padStart(7, "0")}-${randomUUID()}.json`);
      privateJson(file, record);
    },
    quota() { return read(path.join(root, "quota.json")) || { days: {}, lastRequestAt: 0 }; },
    saveQuota(value) { privateJson(path.join(root, "quota.json"), value); },
    cache(value) { privateJson(path.join(root, "derived", "dashboard.json"), value); },
    async locked(operation) {
      fs.mkdirSync(root, { recursive: true, mode: 0o700 });
      const file = path.join(root, "inspection.lock");
      if (fs.existsSync(file)) {
        const lock = read(file);
        let alive = true;
        try { process.kill(lock.pid, 0); } catch (e) { alive = e.code !== "ESRCH"; }
        if (alive) throw new SearchError("SEARCH_SYNC_ALREADY_RUNNING");
        fs.unlinkSync(file);
      }
      const owner = randomUUID();
      try { privateJson(file, { pid: process.pid, owner }, { exclusive: true }); }
      catch (cause) { throw new SearchError("SEARCH_SYNC_ALREADY_RUNNING", { cause }); }
      try { return await operation(); }
      finally { if (read(file)?.owner === owner) fs.unlinkSync(file); }
    },
    lockActive() {
      const lock = read(path.join(root, "inspection.lock"));
      if (!lock) return false;
      try { process.kill(lock.pid, 0); return true; } catch (e) { return e.code !== "ESRCH"; }
    },
  };
}
