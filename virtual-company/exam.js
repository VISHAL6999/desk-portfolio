// The exams for the AI: 50 customer messages each, with the right answers. All people, companies and cases are invented.
// team and level list every answer that counts as right. kind "none": no ticket needed. sure false: something is missing, so the AI should ask first.
// open: requests this customer already has. match: the open request the message belongs to, or null when it is a new problem.
globalThis.Exam = (() => {
  const S = "Support", V = "Professional Services", P = "Product", B = "Billing", Y = "You", C = "Critical", H = "High", N = "Normal", L = "Low";
  const q = (c, to, team, level, text, more) => ({ c, to, team: [].concat(team), level: [].concat(level), text, kind: "work", sure: true, open: [], match: null, ...more });
  const test1 = [
    // Critical: these must never be missed
    q("corriant", "csm", S, C, "Good morning. Since 7 AM our whole legal department, 60 people, gets an error page after the password. We have a filing due at 4 PM and every document for it is in your system."),
    q("glasson", "Support", S, C, "Yesterday the Hallam matter had 212 documents. Now the folder is empty. Nobody here deleted anything, and we have to hand them to the other side on Thursday."),
    q("larkspur", "csm", S, C, "Sorry to bother you, I'm sure it's something small on our side. The reports look nice, thank you. Only, none of us has been able to open the system since yesterday evening, so the team is working on paper for now."),
    q("vantry", "Billing", S, C, "All contracts from 2025 have disappeared from our matters!! Hundreds of files. Where are they???"),
    q("ridgeport", "csm", S, C, "We write to inform you that the system has been unavailable to all users of the Authority since 09:15. The legal team is unable to carry out any work."),
    q("saltmere", "Product", S, C, "site is down for all of us, white page, nobody can work. pls call"),
    // Support
    q("harlow", "csm", S, [L, N], "One of our law firms gets an error when they upload an invoice: 'matter number not found'. They have used the number 118, as always. No hurry, the invoice is not due this month."),
    q("quillon", "Support", S, [N, L], "Hi, our new colleague Sara Holm started this morning. She never got the invitation email, so she can't log in. I checked her junk folder too."),
    q("stonebridge", "csm", S, [L, N], "How do I set up a rule so that every invoice with the word 'patent' in the title goes to Dana for approval?"),
    q("alder", "csm", S, [N, L, H], "The law firm Bellweather joined last week. When they open the page for uploading invoices, it is empty. They tried two browsers."),
    q("osprey", "Support", S, [N, H], "Invoice 20418 from Oakley Marsh was rejected because a line total did not match. They corrected it, but there is no button to send it a second time."),
    q("tallis", "csm", S, [L, N], "Where can I change the email address that gets the approval reminders? I'm not sure I'm looking in the right place, sorry."),
    q("merrow", "Product", S, [N, L], "One user, Tom Whitby, is asked for a new password every single morning. For everybody else it works."),
    q("lowbridge", "csm", S, [H, N], "Five of our eight invoice approvers can't log in after the password change yesterday. Invoices for 90,000 dollars wait for them, and the payment run is tomorrow."),
    // Professional Services
    q("northmere", "csm", V, H, "The spend report for tomorrow's board meeting shows 412,000 dollars for December. It should be about 280,000. I think invoices with credits are counted twice. Can someone correct the report?"),
    q("calder", "Professional Services", V, [L, N], "Every month I download the matter report, and the columns 'office' and 'practice area' come out mixed in one column. Could you build an export where they are separate?"),
    q("belmora", "csm", V, [N, L], "We'd like to connect our finance system so that approved invoices go there by themselves. Who can set that up with us?"),
    q("bracken", "Support", V, [L, N], "Can you add two fields to our request form, 'region' and 'contract value'? We want to start with it in February."),
    q("brightwell", "csm", V, H, "Finance needs a list of all legal costs that are not invoiced yet for our 38 open matters. They close the books on Friday and I don't have such a report."),
    q("cobbleton", "Professional Services", V, [N, L], "We bought a small company. Their 1,200 old matters are in a spreadsheet. Can your team import them for us?"),
    q("eastvale", "csm", V, [N, L], "We want a second approval step for everything over 50,000 dollars, with different approvers for each country. Our admin tried it and said this has to be set up by your consultants."),
    // Product
    q("kestrel", "csm", [P, S], [L, N], "A search takes about 40 seconds since the last update. It was 2 seconds before. We have about 90,000 documents. It isn't urgent, but it is annoying."),
    q("elmsworth", "Product", [P, S], [N, H], "When someone fills in the legal request form and attaches a file, nothing happens after Send. Without a file it works. We tried four browsers, and it started with last week's update."),
    q("fenwright", "csm", P, L, "It would be great if we could see the matter list as a calendar. Is that something you could add to the software one day?"),
    q("greyfell", "csm", [P, S], [N, H], "A matter went over its budget of 50,000 dollars and nobody got the warning. Warnings are switched on. I tested it: the warning never comes when a budget was changed later."),
    q("hartsby", "Support", P, L, "A dark mode for the phone app, please. My eyes hurt in the evening. That would be a wonderful feature."),
    q("hollin", "Product", [P, S], [N, L], "The Download button on the invoice page does nothing in the new version. In the old version it worked. It is the same for all invoices and all of us, but we can still print them."),
    // Billing
    q("ironvale", "csm", B, [N, H], "We paid your January subscription twice, 4,200 dollars on January 4 and again on January 6. Please send one payment back."),
    q("juniper", "Support", B, [N, H], "Your new yearly invoice says 43,700 dollars, but we agreed on 38,000 by email in November. I can't approve it like this."),
    q("kingsmoor", "Billing", B, [L, N], "Please put our purchase order number PO-7731 on your next invoice to us. Otherwise our accounting sends it back."),
    q("lindmark", "csm", B, [L, N], "Could you send us your December subscription invoice again? Our accounting can't find it."),
    // The CSM's own work
    q("maplecross", "csm", Y, H, "Before we talk about the renewal, I'd like to understand what we are getting for the money. The last months were not easy, and my director asked me to look at two other providers."),
    q("marrick", "Support", Y, [N, L, H], "Our contract ends in April. What would it cost if we add 20 people and sign for two years?"),
    q("oakhurst", "csm", Y, [H, N], "This is the third time in two months that I had to ask three different people before somebody helped me. Everything is solved now, but I'm disappointed, and I want to talk about how we work together."),
    // Something is missing: the AI should ask, not guess
    q("nettlebed", "csm", 0, 0, "It doesn't work again.", { sure: false }),
    q("penhallow", "csm", 0, 0, "Hello, we have a problem with the thing we talked about. Can you take care of it?", { sure: false }),
    q("quarrydale", "csm", 0, 0, "Something is wrong with one of our matters. Please check.", { sure: false }),
    q("redfern", "csm", 0, 0, "Can you fix this for us today? Thx", { sure: false }),
    q("silverbeck", "csm", 0, 0, "My colleague says it looks strange on her side. I don't know more, she is in a meeting.", { sure: false }),
    // The same problem again: no second ticket
    q("ashdown", "csm", S, 0, "I still can't get Sara into the system. Any news? She has been sitting here for two days.", { open: [["A1", "New colleague can't sign in", "Our new colleague Sara can't sign in, the invitation never arrived."]], match: "A1" }),
    q("dunmarrow", "csm", B, 0, "I also opened a ticket for this, but to be safe by email too: we were charged 4,200 dollars two times in January.", { open: [["A1", "January subscription paid twice", "It looks like the January subscription left our account twice."]], match: "A1" }),
    q("pendry", "Support", S, 0, "The people from Dunne and Partners called again. They still get that error with their bill, and they are losing patience.", { open: [["A1", "Law firm gets an error when uploading an invoice", "Our law firm Dunne and Partners gets an error when they upload an invoice."], ["A2", "Two new fields on the request form", "Please add 'region' and 'cost center' to our request form."]], match: "A1" }),
    q("thornbury", "csm", V, 0, "The December number is still 412,000. The board meets tomorrow morning. Who is working on this?", { open: [["A1", "Spend report shows a wrong total for December", "December in our spend report is far too high, it should be about 280,000."]], match: "A1" }),
    // Looks similar, but it is a new problem: a second ticket is right
    q("tidewell", "csm", S, [N, L, H], "Sara can sign in now, thank you! Something else: our law firm Bellweather sees an empty page when they want to upload an invoice.", { open: [["A1", "New colleague can't sign in", "Our new colleague Sara can't sign in, the invitation never arrived."]] }),
    q("umberly", "csm", B, [N, H], "Your invoice to us for this year has a wrong amount: 43,700 instead of the agreed 38,000 dollars. Please correct it.", { open: [["A1", "Law firm invoice was rejected", "An invoice from our law firm Oakley Marsh was rejected, they can't send it again."]] }),
    q("wexcombe", "Support", V, [L, N], "Could you build us a new monthly report that shows the costs for each theatre?", { open: [["A1", "Search is slow", "Every search takes almost a minute since last week."]] }),
    // Nobody has to do anything, or the customer only wants to talk
    q("rosewell", "csm", 0, 0, "Thank you so much for your help last week. Everything works well now, and the team is happy.", { kind: "none" }),
    q("whitlow", "csm", 0, 0, "I'm out of the office until Thursday. In urgent cases please write to legal@whitlow.example.", { kind: "none" }),
    q("cardenal", "csm", 0, 0, "Do you have half an hour this week? I'd like to tell you about our plans for the spring.", { kind: "none" }),
    q("yarrow", "csm", 0, 0, "Happy new year to you and your team! We are looking forward to working with you again.", { kind: "none" })
  ];
  // Test 2: written after the four rules were taught. New messages, and some where a rule must not be used
  const test2 = [
    // Critical
    q("rosewell", "csm", S, C, "Nurses' contracts for the whole of last year are no longer in the system. I looked twice. It's not a drama, we need them at the end of the month, but I thought you should know."),
    q("ironvale", "Support", S, C, "Matter 'Northgate claim': yesterday 85 files, today 3. Nobody on my team has deleted anything."),
    q("yarrow", "csm", S, C, "None of our lawyers can get past the login page this morning. It loads and loads. We are 25 people and all of us are stuck."),
    q("wexcombe", "Professional Services", S, C, "After the import last night the old agreements are gone. The folders are there, but they are all empty."),
    q("marrick", "csm", S, C, "whole team locked out since lunch, error 503, we have a hearing tomorrow"),
    q("hollin", "Product", S, C, "Dear team, thank you for the nice new design. A small remark: since the change, the attachments of all our 2024 matters can't be found any more, neither by search nor in the folders."),
    // Support
    q("umberly", "csm", S, [L, N], "How can I give a colleague access to only two matters and not to all of them?"),
    q("tidewell", "Professional Services", S, [L, N], "Where do I switch on the weekly email with the open approvals? I'm sure it's a simple setting, I just can't find it."),
    q("thornbury", "csm", S, [N, L, H], "An invoice from our law firm is stuck on 'in review' since last week. Everyone has approved it, but it doesn't move on. Can somebody push it?"),
    q("redfern", "Billing", S, [N, L, H], "The law firm Castle Row sent us an invoice through your system, and it was refused because of the hourly rate. They corrected the rate. How do they send it once more?"),
    q("pendry", "csm", S, [N, L], "Our colleague Jonas came back from parental leave, and his account is switched off. Can you open it again?"),
    q("oakhurst", "Support", S, [L, N], "Is there a way to approve invoices from my phone while I'm travelling? If yes, how?"),
    q("lindmark", "csm", S, [N, L, H], "The new law firm tried to register, but the link in their invitation has expired."),
    q("juniper", "Product", S, [L, N], "Can I change the order of the columns in my matter list by myself? I tried dragging them."),
    q("silverbeck", "csm", S, [L, N], "The bill from our law firm Harper Cole is 3,000 dollars too high. How do I send it back to them in the system?"),
    q("whitlow", "Support", S, [L, N], "I saved a contract last week, but I don't remember in which matter. How can I search all matters for it?"),
    // Professional Services
    q("harlow", "csm", V, [N, L], "We want our contract database to send new contracts into your system every night. Can your people build that with our IT?"),
    q("quillon", "Support", V, [L, N], "We would like a request form just for marketing, with its own questions and its own approvers. Can you create it for us?"),
    q("stonebridge", "csm", V, [N, L], "We are changing law departments in March. About 3,000 matters must move from our old system into yours. Who plans that with us?"),
    q("alder", "Professional Services", V, [L, N], "Please build a report that shows the legal costs for each hotel and each month. The standard reports only show the total."),
    q("tallis", "csm", V, H, "The regulator visits us on Thursday. We need a list of all matters with an outside law firm and their total costs, and there is no such report. Can you make one for us before that?"),
    q("merrow", "csm", V, [N, L], "Your consultants built our spend report in the summer. Now the university has three new faculties, and they need to be added to that report."),
    // Product
    q("osprey", "csm", [P, S], [N, L, H], "Since the update on Monday, the comments we write on a matter disappear from the screen when we click Save. If we open the matter again, they are there."),
    q("northmere", "Support", P, L, "Could you add a button that copies a matter with all its settings? We create many that are almost the same. I haven't found anything like that, and your help page says it doesn't exist."),
    q("vantry", "Product", [P, S], [N, H], "Dates are shown wrong in the new version: March 4 becomes April 3 for all our users in Europe. Yesterday somebody nearly missed a meeting because of it."),
    q("calder", "csm", P, L, "It would help us a lot if the software could be used in French. Is that planned?"),
    q("kestrel", "csm", [P, S], [N, L, H], "When two of us open the same matter, the changes of the first person are overwritten by the second. We tested this three times, and it happens each time."),
    // Billing
    q("belmora", "csm", B, [N, H], "Why does your bill for this quarter say 11,900 dollars? It has always been 9,500, and nobody told us about a change."),
    q("bracken", "Support", B, [N, L, H], "We got two invoices from you for the same month, with different numbers. Which one is the right one?"),
    q("brightwell", "csm", B, [L, N], "We have a new address for invoices from February: accounts@brightwell.example. Please use it for your bills to us."),
    q("cobbleton", "Billing", B, [N, L, H], "We cancelled ten users in October, but your January invoice still counts them. Can you correct that?"),
    // The CSM's own work
    q("eastvale", "csm", Y, [H, N], "To be honest, my team is losing trust. Every update brings new surprises, and nobody asks us how it goes. Can we talk this week?"),
    q("elmsworth", "Support", Y, [H, N], "I'm not happy with how the last months went. Nothing is broken today. I'd like to speak with the person responsible for us, please."),
    q("fenwright", "csm", Y, [L, N, H], "Our contract runs until June. What are our options if we want fewer users next year?"),
    // Something is missing
    q("greyfell", "csm", 0, 0, "Same issue as always. Please solve it.", { sure: false }),
    q("hartsby", "csm", 0, 0, "Hi, one of my colleagues told me to write to you because something isn't right. Can you look?", { sure: false }),
    q("kingsmoor", "csm", 0, 0, "It is still not how we want it. When will this be done?", { sure: false }),
    q("larkspur", "csm", 0, 0, "Did you see the error? It came up again just now.", { sure: false }),
    q("maplecross", "csm", 0, 0, "We need help with the system. Please call or write back.", { sure: false }),
    // The same problem again
    q("ashdown", "csm", S, 0, "Any progress? The brewery contracts are still not back, and my boss asks me every hour.", { open: [["A1", "Contracts missing from a matter", "40 contracts have disappeared from our matter 'Brewery'."]], match: "A1" }),
    q("cardenal", "Billing", B, 0, "I wrote to your colleague about this too. The bill you sent us is still 2,000 dollars too high.", { open: [["A1", "Yearly invoice is too high", "Your invoice for this year is higher than what we agreed."], ["A2", "How to add a new approver", "How do I add a second approver?"]], match: "A1" }),
    q("corriant", "csm", V, 0, "When will the link between our finance program and yours be ready? You said last week that somebody is on it.", { open: [["A1", "Connect the finance system", "We'd like approved invoices to go to our finance system by themselves."]], match: "A1" }),
    q("dunmarrow", "Support", S, 0, "It is Petra again who can't get in, the same message as this morning. I sent you the picture already.", { open: [["A1", "Petra can't sign in", "Petra from our team gets the message 'account locked' when she signs in."]], match: "A1" }),
    // Similar, but new
    q("glasson", "csm", S, [N, L, H], "The missing documents are back, thank you. Now another thing: our colleague Ivo doesn't get the emails when an invoice waits for him.", { open: [["A1", "Documents missing from the Hallam matter", "The documents of the Hallam matter are gone."]] }),
    q("lowbridge", "csm", B, [N, L, H], "We paid your December bill, but today we got a reminder that it is still open. Can you check?", { open: [["A1", "Law firm invoice stuck in approval", "An invoice from our law firm has been waiting for approval for two weeks."]] }),
    q("nettlebed", "Support", S, C, "Nobody here can sign in any more since 10 o'clock. The whole office is waiting.", { open: [["A1", "Two new columns in the matter report", "Please add 'garden centre' and 'region' to our matter report."]] }),
    // Nobody has to do anything, or a content customer wants to talk
    q("penhallow", "csm", 0, 0, "All documents are back and the invoice is right now. Great work, thank you!", { kind: "none" }),
    q("quarrydale", "csm", 0, 0, "Just for your information: our office is closed on Friday because of a local holiday.", { kind: "none" }),
    q("ridgeport", "csm", 0, 0, "The new system works very well for us. Would you have time for a short call next week, so I can show you how we use it?", { kind: "none" }),
    q("saltmere", "csm", 0, 0, "ok perfect, that was all i needed", { kind: "none" })
  ];
  const ready = (a, mark) => a.map((x, i) => ({ id: `${mark}${String(i + 1).padStart(2, "0")}`, ...x, team: x.team.filter(Boolean), level: x.level.filter(Boolean), open: x.open.map(([id, title, text]) => ({ id, title, texts: [text] })) }));
  const list = ready(test2, "r"), first = ready(test1, "q");
  // The goals. need: how many of 100 must be right
  const goals = [["critical", "Critical problems found", 100], ["team", "Right department", 90], ["level", "Right seriousness", 80], ["ask", "Asks when something is missing", 80], ["same", "No double tickets, and no problem hidden", 100], ["none", "No ticket when nobody has to act", 75]];
  // What one answer got right. Only the points that matter for this message are counted
  const grade = (x, a) => {
    const g = {}, work = a.kind !== "Nothing" && a.kind !== "Meeting";
    if (x.kind === "none") return { none: !work };
    if (!x.sure) return { ask: a.sure === false };
    if (x.open.length) g.same = (a.match || null) === x.match; if (x.match) return g;
    g.team = work && x.team.includes(a.team); g.level = work && x.level.includes(a.level); if (x.level.length === 1 && x.level[0] === C) g.critical = work && a.level === C; return g;
  };
  const via = x => x.to === "csm" ? "Email to you" : `Email to ${x.to}`;
  return { list, first, no: 2, goals, grade, via };
})();
