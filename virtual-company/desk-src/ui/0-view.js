// ---- How this person likes to see the desk: theme, folded menu, row height. Kept in this browser only, never in the desk's data
const VK = "csm-desk-view-1", pv = { theme: "auto", fold: false, dense: false }; try { Object.assign(pv, JSON.parse(localStorage.getItem(VK)) || {}); } catch { }
const usePv = () => {
  const root = document.documentElement, b = document.body.classList; pv.theme === "auto" ? root.removeAttribute("data-theme") : root.dataset.theme = pv.theme; b.toggle("fold", !!pv.fold); b.toggle("dense", !!pv.dense);
  $("fold").setAttribute("aria-expanded", !pv.fold); $("fold").setAttribute("aria-label", pv.fold ? "Open the menu wide" : "Fold the menu"); for (const x of document.querySelectorAll("#nav button")) pv.fold ? x.dataset.tip = x.querySelector("span:nth-of-type(2)").textContent : delete x.dataset.tip;
};
const setPv = x => { Object.assign(pv, x); try { localStorage.setItem(VK, JSON.stringify(pv)); } catch { } usePv(); };
// One small box for every menu that opens from a button: filters, notifications, display. It lives outside the page, so new tickets never close it
const box1 = { key: "", html: null };
const placeBox = () => { const b = $("fbox"), a = document.querySelector(`[data-box="${box1.key}"]`); if (!a) return shutBox(); const r = a.getBoundingClientRect(), w = b.offsetWidth; b.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`; b.style.top = `${r.bottom + 6}px`; b.style.maxHeight = `${Math.max(180, innerHeight - r.bottom - 20)}px`; };
const markBox = () => { for (const a of document.querySelectorAll("[data-box]")) a.setAttribute("aria-expanded", a.dataset.box === box1.key); };
const openBox = (key, label, html) => { Object.assign(box1, { key, html }); const b = $("fbox"); b.setAttribute("aria-label", label); b.innerHTML = html(); b.hidden = false; placeBox(); markBox(); b.querySelector("button,input,select")?.focus({ preventScroll: true }); };
const freshBox = () => { if (!box1.key) return; const b = $("fbox"), a = document.activeElement, id = b.contains(a) && a.id; b.innerHTML = box1.html(); if (id) $(id)?.focus({ preventScroll: true }); placeBox(); markBox(); };
function shutBox(back) { if (!box1.key) return; const k = box1.key; box1.key = ""; $("fbox").hidden = true; markBox(); if (back) document.querySelector(`[data-box="${k}"]`)?.focus({ preventScroll: true }); }
document.addEventListener("pointerdown", e => { if (box1.key && !e.target.closest("#fbox,[data-box]")) shutBox(); });
addEventListener("resize", () => { if (box1.key) placeBox(); }); addEventListener("scroll", () => { if (box1.key && box1.key !== "view") placeBox(); }, { passive: true });
const radios = (name, now, a) => `<div class="rd" role="radiogroup" aria-label="${name}">${a.map(([k, n]) => `<button role="radio" id="rd-${k}" aria-checked="${now === k}" data-pv="${name}|${k}">${n}</button>`).join("")}</div>`;
const viewBox = () => `<div class="bx1"><h2>Theme</h2>${radios("Theme", pv.theme, [["auto", "Same as my computer"], ["light", "Light"], ["dark", "Dark"]])}</div><div class="bx1"><h2>Ticket rows</h2>${radios("Rows", pv.dense ? "dense" : "roomy", [["roomy", "Comfortable"], ["dense", "Compact"]])}</div><p class="soft">Saved in this browser only.</p><button class="link" id="to-rules" data-tablink="rules">Rules and settings</button>`;
