#!/usr/bin/env python3
# The new look of the desk: ../desk/new.html, made from ../desk/index.html (run build.py first). Same data, same actions, same scripts; only what you see is different.
import os, re
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, "../desk"); s = open(f"{OUT}/index.html").read(); rd = lambda f: open(f"{H}/{f}").read()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:110]); s = s.replace(a, b)
def cut(a, z, b=""):  # replaces from a up to z (z stays)
    global s; assert s.count(a) == 1, (s.count(a), a[:110]); i = s.index(a); j = s.index(z, i); s = s[:i] + b + s[j:]
rep("<title>CSM request desk, live copy</title>", "<title>Desk, live copy</title>")
rep("family=Figtree:wght@400..700&family=Sacramento&", "family=Hanken+Grotesk:wght@400..700&family=Sacramento&")
cut("[data-tab=home] #navb,body:not", ".three{display:grid", ""); cut("#nav{display:flex;flex-wrap", "[data-tab=home] #navb" if "[data-tab=home] #navb" in s else ".three{display:grid", "")
s = re.sub(r"#nav #tab-agent\{[^}]*\}|#nav #tab-home\{[^}]*\}|#nav button\{[^}]*\}|#nav time\{[^}]*\}|#nav\{[^}]*\}", "", s)
rep("</style></head>", "\n" + rd("look.css") + rd("ui/parts.css") + "</style></head>")
# The frame: menu, top bar, page
tab = lambda k, i, n, c=0: f'<button id="tab-{k}"><span data-ic="{i}"></span><span>{n}</span>{"<i hidden></i>" if c else ""}</button>'
nav = tab("home", "home", "Overview") + tab("flow", "ai", "Approvals", 1) + tab("all", "ticket", "Tickets", 1) + tab("live", "users", "Customers") + tab("agent", "mail", "Email and meetings", 1) + tab("dept", "dept", "Departments") + tab("report", "chart", "Reports")
cut("<body><main>", '<header class="band" id="hi">', '<body>' + rd("ui/frame.html").replace("{{NAV}}", nav))
# Both kinds of notification share one place, one under the other
rep('  <div id="pop" role="status" hidden></div>\n', '')
rep('<div id="sky" aria-hidden="true"><i></i><i></i></div>', "")
rep('</section>\n</main>\n<dialog id="sheet"', '</section>\n</main></div><div id="fbox" role="dialog" hidden></div><div id="ntf"><div id="pop" role="status" hidden></div><div id="toast" role="status" hidden></div></div>\n<dialog id="cmd" aria-label="Search and commands"><div class="cm0"><span data-ic="find"></span><input id="gs" type="text" enterkeyhint="go" spellcheck="false" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="cml" aria-autocomplete="list" aria-label="Search tickets, customers and pages, or start an action" placeholder="Search, or say what you want to do"><button id="cmx">Close</button></div><div id="cml" role="listbox" aria-label="Results"></div><p id="cmn" role="status"></p></dialog>\n<dialog id="sheet"')
rep('<section class="band"><div class="in"><p class="small soft"', '<section class="band ft"><div class="in"><p class="small soft"')
# The greeting starts in the middle of the screen, also when it stands on the left
rep("from = `translateY(${innerHeight / 2 - b.top - b.height / 2}px) scale(", "from = `translate(${innerWidth / 2 - b.left - b.width / 2}px, ${innerHeight / 2 - b.top - b.height / 2}px) scale(")
# Counts in the menu, one place
cut('{ const n = Live.hot().length; $("tab-alerts").textContent', "  const hot = Object.keys(C)", "shell();\n")
rep('$("head").hidden = ["home", "live",', '$("head").hidden = ["home", "all", "live",')
# Pages
cut("function homeView() {", "// Clients: pick one", ""); cut("const tiles = () => {", "// What the CSM has to do for one problem", "")
rep('  if (S.tab === "day") v.innerHTML = dayView();', '  if (gq.trim()) v.innerHTML = searchView();\n  else if (S.tab === "day") v.innerHTML = dayView();\n  else if (S.tab === "all") v.innerHTML = allView();')
cut("function deptView() {", "const reviewCard = r =>", "const deptView = () => teams4.includes(S.at) ? deptPage(S.at) : deptTable();\n")
cut('  return `<button class="back" data-sel="">All clients', "// Departments: pick one", "  return profile({ c, k, f, act, all, top, list, open, mt, today, wa, idOf });\n}\n")
rep("function body() {", "function pageBody() {")
rep('a.id !== "find" && a.matches("textarea,select,input")', '!["find", "tf", "srt"].includes(a.id) && a.matches("textarea,select,input")')
rep('now: `Monday, January 11, 2027, ${S.feed.t}`', 'now: `${wday(D.today)}, ${nice(D.today)}, ${D.today.slice(0, 4)}, ${S.feed.t}`')
# The plan for the day tells Claude the real day, and the reports page gets two more graphs
rep('date: "Monday, January 11, 2027"', 'date: `${wday(D.today)}, ${nice(D.today)}, ${D.today.slice(0, 4)}`')
rep("  </div></div>\n  ${x.next.length || S.per", "  </div>${moreGraphs(g, card, none)}</div>\n  ${x.next.length || S.per")
rep('<h2>Choose a client</h2><input id="find" type="search" aria-label="Find a client" placeholder="Find a client"', '<div><h2>Customers</h2><p>The ones who need you come first.</p></div><input id="find" type="search" aria-label="Find a customer" placeholder="Find a customer"')
rep('find = ""; doing = "";', 'find = gq = ""; menu(false); shutBox(); doing = "";')
rep('<div class="tiles" id="tiles">', '<div class="crd" id="tiles">')
# One place for each thing: alerts are the first list of the overview, reviews and history are tabs of Tickets, drafts are only in Approvals, rules and settings are behind the initials
rep('const go = (tab, sel = "", at = "") => { ', 'const go = (tab, sel = "", at = "") => { tab = moved(tab); ')
rep("function head() {\n", "function head() {\n  S.tab = moved(S.tab);\n")
rep("v.innerHTML = flowView();", "v.innerHTML = approveView();"); rep("v.innerHTML = rulesView();", "v.innerHTML = rulesPage();")
rep('<button class="back" data-tablink="alerts">Back to alerts</button><div class="ttl" style="margin-top:4px"><div><h2>The rules</h2><p>The agent follows these for every problem.</p>', '<button class="back" data-tablink="home">Back to the overview</button><div class="ttl" style="margin-top:4px"><div><h2>Rules and settings</h2><p>The agent follows these rules for every problem. Your own settings are at the end.</p>')
i = s.index('<details style="margin-top:22px" ${S.openAdj'); j = s.index("</details>", i) + 10; adj = s[i:j]; s = s[:i] + s[j:]
adj = adj.replace('<details style="margin-top:22px" ${S.openAdj ? "open" : ""} id="adj"><summary>Adjust your assistant</summary>', '<section class="paper rules" id="adj" style="margin-top:18px"><div><h3>Your settings</h3>').replace("</details>", "</div></section>")
rep("function callSheet(c) {", "const adjView = () => `" + adj + "`;\nfunction callSheet(c) {")
cut('  ${others.length ? `<h3 style="margin:26px 0 8px">Moving without you</h3>', '</div>\n  <div><h2 style="margin-bottom:14px">Your day</h2>', "")
s = re.sub(r'(<h2[^>]*id="head")', r'<button class="back" id="dayback" data-tablink="home">Back to the overview</button>\1', s, count=1); assert 'id="dayback"' in s
rep('<button data-tablink="live"><b>${mv}</b>moving without you</button>', '<button data-tb="open" data-all="1"><b>${mv}</b>moving without you</button>')
rep("mt = meetings(), box = inbox();", "mt = meetings(), box = mailbox();")
rep("function agentView() {", "// Tickets that wait for a yes are in Approvals, so they are not repeated here\nconst mailbox = () => { const d = new Set(drafts().map(q => q.id)); return inbox().filter(x => !d.has(x.id)); };\nfunction agentView() {")
rep('<h3 class="t">Who is reaching out</h3>', '<h3 class="t">Messages that need no ticket</h3>'); rep("""'<p class="soft">Nobody is waiting for you.</p>'}""", """'<p class="soft">No message is waiting for you.</p>'}\n  ${reachList()}""")
rep('"Every new email arrives here by itself."', '"New problems become tickets in Approvals. Everything else is here."')
rep("doneMail, stateOf,", "doneMail, waitText, stateOf,")
rep('{ pop = null; if (view) shut(); go("alerts"); showPop(); const el = document.querySelector(`[data-alert="${CSS.escape(d.popgo)}"]`); if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); el.scrollIntoView({ block: "center" }); } }', "{ pop = null; showPop(); popTo(d.popgo); }")
rep(">Open the alert</button>", ">Open it</button>")
rep("{ Live.waitSend(d.wsend); return true; }", "{ sendWait(d.wsend); return true; }")
rep('if (view) shut(); go("flow"); doing = id; draw();', 'go("flow"); openAt({ ask1: id });')
rep('shut(); S.tab = "review"; draw();', "shut(); draw();"); rep(' S.tab = "review"; }\n', " }\n")
rep('S.feed.text = `You reopened "${r.title}".`; S.tab = "live"; draw();', 'S.feed.text = `You reopened "${r.title}". It is in All open again.`; draw(); if (view) nextIn(r.id);')
rep('S.feed.text = `You sent "${r.title}" back.`;', 'S.feed.text = `You sent "${r.title}" back. It is in All open again.`;')
rep('S.feed.text = `You closed "${r.title}" for ${C[r.c].name}.`;', 'S.feed.text = `"${r.title}" is solved. ${text === "Closed without a message." ? "No message was sent." : `Sending your message to ${Reply.name(r.id)}.`}`;')
rep('is ready for your review.` : `You updated', 'is in To check now.` : `You updated')
rep("the alert comes back and you write", "the ticket comes back to the top and you write")
# The side panel
cut("  else { const r = get(view.r), c = C[r.c];", "  if (!d.open) d.showModal();", '  else if (view.q) { const x = found().find(y => y.id === view.q); if (!x || isDone(x)) return shut(); d.innerHTML = draftPanel(x); }\n  else d.innerHTML = ticketPanel(get(view.r));\n')
rep("if (noteClick(b, d) || meetClick", "if (lookClick(b, d) || noteClick(b, d) || meetClick")
rep("okMsg = { id, c: m.c };", "okMsg = { id, c: m.c }; const pn = view?.q; S.feed.text = `Approved. ${Live.told(get(id))}`; if (pn) okMsg = null;")
rep('(document.querySelector(`[data-do="${id}"]`) || $("view")).focus({ preventScroll: true }); }', 'if (pn) nextIn(id); else (document.querySelector(`[data-do="${id}"]`) || $("view")).focus({ preventScroll: true }); }')
rep('S.ag.done[key] = "handled"; doing = "";', 'S.ag.done[key] = "handled"; doing = ""; if (view) shut(); S.feed.text = "No ticket was created.";')
rep('Live.question(d.unask, t); delete S.edits[d.unask]; S.count++; top();', 'Live.question(d.unask, t); delete S.edits[d.unask]; S.count++; if (view) shut(); S.feed.text = `Sending your question to ${Reply.name(d.unask)}. Waiting for delivery confirmation.`; top();')
rep('mk: true }; rq = {}; draw();', 'mk: true }; rq = {}; draw(); if (view?.q) sheet();')
rep('S.ag.done[d.unno] = "handled"; doing = ""; top();', 'S.ag.done[d.unno] = "handled"; doing = ""; if (view) shut(); top();')
rep('delete S.asks[r.id]; S.stale = true; doing = r.id; draw();', 'delete S.asks[r.id]; S.stale = true; doing = r.id; S.feed.text = `You wrote to ${t.to}.`; draw();')
rep('id="find"', 'id="find"') ; rep('matches("textarea,select,input") && !!a.closest("#view,#teamin")', 'matches("textarea,select,input") && !!a.closest("#view,#teamin")')
rep("  if (!d.open) d.showModal();", "  if (!d.open) { d.tabIndex = -1; d.showModal(); d.focus(); }")
# One name for each thing
W = [("in AI workflow", "in Approvals"), ("Send and approve the request", "Send and approve the ticket"), ("Check the request first", "Check the ticket first"), ("The request goes to ", "The ticket goes to "), ("Approve the request", "Approve the ticket"), ("Request prepared", "Ticket prepared"), ("create a request", "create a ticket"), ("Prepare the request", "Check the ticket"), ("Check the request", "Check the ticket"), ("New requests</span>", "New tickets</span>"), ("Click to see the requests.", "Click to see the tickets."), ("every new request, message and finished request", "every new ticket, message and finished ticket")]
for a, b in W:
    if a not in s: print("not on the screen any more:", a[:50])
    s = s.replace(a, b)
s = s.replace('"Clients"], ["teams"', '"Customers"], ["teams"').replace("} clients`}</button>`", "} customers`}</button>`")
rep('document.documentElement.classList.remove("wait"); role = "";', "".join(rd(f"ui/{f}") for f in sorted(os.listdir(f"{H}/ui")) if f.endswith(".js")) + 'document.documentElement.classList.remove("wait"); role = "";')
# "Ticket" and "customer" in every text on the screen. The questions to the AI, the data and the messages to customers keep their words
UI = re.compile(r"((?:^|[ >`])(?:\\$\{[^{}]*\} )?)([Cc]lient|[Rr]equest)(s?)(?=[ .,?<`$)\x22]|: \\$|$)")
NEW = {"client": "customer", "Client": "Customer", "request": "ticket", "Request": "Ticket"}
KEEP = ("open requests or", "The message, the requests", "about the same underlying", "is a Request for You", "is a separate demo", "Open requests of this customer", "customer success manager tracks", "/i.test(", "An update on your request")
rows = s.split("\n")
for i, l in enumerate(rows):
    if l.lstrip().startswith("//") or any(k in l for k in KEEP): continue
    rows[i] = re.sub(r"(?<![Mm]eeting)" + UI.pattern, lambda m: m[1] + NEW[m[2]] + m[3], l)
s = "\n".join(rows)
s = s.replace('"Finished, needs your review"', '"Finished, for you to check"')
s = re.sub(r"Rules\.means\[([^\]]+)\]", r'Rules.means[\1].replace("the client", "the customer")', s)
for old, new in NEW.items(): s = re.sub(rf'(plural\([^`"]*?, )"{old}"\)', rf'\1"{new}")', s)
s = s.replace('"departments" : "clients"}', '"departments" : "customers"}')
open(f"{OUT}/new.html", "w").write(s); print("new look built", len(s))
