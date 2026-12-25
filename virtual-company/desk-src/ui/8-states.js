// ---- What the page shows while it waits, when something fails, and when the connection is gone
let waitLong = false; setTimeout(() => { if (!linkUp) { waitLong = true; draw(); } }, 12000);
const loading = () => waitLong ? `<section class="crd">${empty("off", "Your tickets didn't arrive", "The connection to the virtual company didn't start. Nothing is lost.", '<button class="main" data-again="1">Try again</button>')}</section>` : `<div class="sk" role="status"><span class="sr">Your tickets are loading</span><div class="crd"><i style="width:22%"></i><i style="width:78%"></i><i style="width:64%"></i></div><div class="crd">${'<p><i></i><i></i><i></i><i></i></p>'.repeat(6)}</div></div>`;
const broken = () => `<section class="crd">${empty("alert", "This page didn't open", "Your tickets are safe, and the other pages still work. Try again, or go back to the overview.", `<div class="btns"><button class="main" data-redo="1">Try again</button><button data-tablink="home">Go to the overview</button></div>`)}</section>`;
const nets = () => Live.isHeld() ? ["alert", `${plural(Live.isHeld(), "message")} couldn't be kept yet.`, "Nothing is lost. The original is still in the mailbox, and Desk tries again with the next delivery."] : !navigator.onLine ? ["off", "You are offline.", "Your work is kept on this computer. Until you are back, AI analysis is unavailable, and drafts are prepared using business rules and require your review."] : linkUp && S.liveNote ? ["alert", "Claude can't read messages right now.", `${S.liveNote} Until then, drafts are prepared using business rules and require your review.`] : null;
const netBar = () => { const n = nets(), b = $("net"), h = n ? `${ic(n[0])}<p><b>${n[1]}</b> ${esc(n[2])}</p>` : ""; if (b.innerHTML !== h && b.dataset.k !== h) { b.dataset.k = h; b.innerHTML = h; } b.hidden = !n; };
addEventListener("offline", netBar); addEventListener("online", () => { netBar(); toast("You are back online."); });
// A ticket that changed since the last look glows once, so the eye finds it
let seenSt = null; const flashRows = () => { if (!linkUp) return; const m = new Map(everyRow().map(q => [q.id, `${statusOf(q)[1]}|${whoOf(q)}|${q.lv}`])); if (seenSt) for (const e of document.querySelectorAll("#view .tbl [data-row]")) { const id = e.dataset.row; if (m.has(id) && seenSt.get(id) !== m.get(id)) e.classList.add("chg"); } seenSt = m; };
// The page is drawn again with every new message. The cursor and the focus stay where they were
function body() {
  const v = $("view"), a = document.activeElement, inV = a && v.contains(a), field = inV && ["tf", "srt"].includes(a.id) ? [a.id, a.selectionStart, a.selectionEnd] : null, key = inV && !field && a.matches("button") && Object.entries(a.dataset)[0], sel = key && `[data-${key[0].replace(/[A-Z]/g, x => "-" + x.toLowerCase())}="${CSS.escape(key[1])}"]`, at = sel ? [...v.querySelectorAll(sel)].indexOf(a) : 0;
  memo = null;
  if (!linkUp && !role) v.innerHTML = loading(); else try { pageBody(); } catch (e) { console.error(e); v.innerHTML = broken(); }
  if (field) { const f = $(field[0]); f?.focus({ preventScroll: true }); if (field[1] != null) try { f.setSelectionRange(field[1], field[2]); } catch { } } else if (sel && document.activeElement === document.body) v.querySelectorAll(sel)[at]?.focus({ preventScroll: true });
  // The name of the page is its main heading
  const h = S.tab === "home" && !gq.trim() ? null : v.querySelector(".ttl h2") || $("head"); if (h) { h.setAttribute("role", "heading"); h.setAttribute("aria-level", "1"); }
  // No heading skips a level, whatever parts a page is made of
  let last = 1; for (const x of v.querySelectorAll("h2,h3,h4")) { let l = +(x.getAttribute("aria-level") || x.tagName[1]); if (l > last + 1) { l = last + 1; x.setAttribute("role", "heading"); x.setAttribute("aria-level", l); } last = l; }
  netBar(); flashRows(); if (box1.key) { placeBox(); markBox(); }
}
