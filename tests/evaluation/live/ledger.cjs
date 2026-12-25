// The diary of a run: one line for each step, written to the disk before the next step. It is only ever added to.
// "ask" is written BEFORE a request leaves, with the most it can cost. An "ask" without an "end" means: nobody knows if it was answered and charged.
const fs = require("fs"), path = require("path");
class Ledger {
  constructor(dir) { this.dir = dir; this.file = path.join(dir, "ledger.jsonl"); this.lockFile = path.join(dir, "running.lock"); this.rows = []; if (fs.existsSync(this.file)) this.rows = read(this.file); }
  // Only one program may work on a run at a time
  lock() { fs.mkdirSync(this.dir, { recursive: true }); try { fs.writeFileSync(this.lockFile, String(process.pid), { flag: "wx" }); } catch { throw new Error(`Another program works on this run, or it was stopped hard. If nothing is running, delete ${path.basename(this.lockFile)} in the folder of the run.`); } this.locked = true; }
  unlock() { if (this.locked) fs.rmSync(this.lockFile, { force: true }); this.locked = false; }
  add(row) { if (!this.locked) throw new Error("The run is not locked."); const fd = fs.openSync(this.file, "a"); try { fs.writeSync(fd, JSON.stringify(row) + "\n"); fs.fsyncSync(fd); } finally { fs.closeSync(fd); } this.rows.push(row); return row; }
  get head() { return this.rows.find(r => r.t === "run"); }
  asks(key) { return this.rows.filter(r => r.t === "ask" && (!key || r.key === key)); }
  end(ask) { return this.rows.find(r => r.t === "end" && r.n === ask.n); }
  // Known cost where the provider reported its tokens, otherwise the most it can have been
  get used() { let known = 0, held = 0; for (const a of this.asks()) { const e = this.end(a); if (e?.micro != null) known += e.micro; else held += a.most; } return { requests: this.asks().length, known, held, total: known + held }; }
  // new: never asked. open: asked, outcome unknown. failed: no answer after the last try. done: there is an answer, good or bad
  state(key) { const a = this.asks(key); if (!a.length) return "new"; const e = a.map(x => this.end(x)); if (e.some(x => x?.outcome === "answer")) return "done"; return e.at(-1) ? "failed" : "open"; }
  answer(key) { return this.asks(key).map(a => this.end(a)).find(e => e?.outcome === "answer"); }
}
// A line that was cut off by a crash can only be the last one. Anything else means the file was changed
function read(file) { const lines = fs.readFileSync(file, "utf8").split("\n"), tail = lines.pop(), rows = lines.map((l, i) => { try { return JSON.parse(l); } catch { throw new Error(`Line ${i + 1} of the diary can't be read. The run can't be continued safely.`); } }); if (tail) { try { rows.push(JSON.parse(tail)); fs.appendFileSync(file, "\n"); } catch { throw new Error("The last line of the diary is cut off. The run can't be continued safely."); } } return rows; }
module.exports = { Ledger };
