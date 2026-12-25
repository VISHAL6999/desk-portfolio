// The daily line. Claude writes new ones ahead of time; every line must pass verify() before anyone sees it.
// The built-in lines show until Claude has written some, and whenever Claude is unavailable.
const Lines = {
  builtIn: [
    "Joy is contagious. Spread it around!",
    "This is your moment. Enjoy every minute.",
    "The best team just got better: you're here.",
    "Every win begins with your first step.",
    "Your kindness travels further than you think.",
    "Breathe in joy, breathe out confidence.",
    "Make today so good that tomorrow says wow.",
    "Today is yours. Go make it shine.",
    "You light up every room you walk into.",
    "Great things are about to happen today.",
    "Your smile is someone's favorite hello.",
    "Big energy, warm heart, let's go!",
    "You make people feel heard. That is magic.",
    "Dream big, start now, enjoy the ride.",
    "Every hello from you opens a door.",
    "You were made for days like this.",
    "Bring your sparkle. The world loves it.",
    "Kindness looks wonderful on you.",
    "One great conversation can make a whole day.",
    "Your energy sets the tone. Make it joyful.",
    "Believe in today. It believes in you.",
    "Good people, good work, great day.",
    "You turn customers into friends.",
    "Rise, shine, and make someone smile.",
    "Your best ideas are on their way.",
    "Happy starts here, and it starts with you.",
    "Trust yourself. You are brilliant at this.",
    "Small wins today, big wins tomorrow.",
    "You bring the sunshine. Keep it coming!",
    "Lead with heart and success will follow.",
    "Someone is lucky to have you today."],
  prompt: recent => `Write 14 short lines for the top of a customer success manager's screen. One is shown each morning, large, right under "Good morning". It should make them smile and bring energy into the room.

Rules:
- At most 45 characters each, one or two short sentences, plain everyday English.
- Use only positive words. Never mention or hint at a bad mood, stress, problems, difficulty, tiredness, failure or anything to overcome, even as a joke. Avoid "not", "no", "never" and "don't".
- Make it warm and true about the reader or their day: people, kindness, energy, good conversations, small wins, confidence.
- Write original lines. Do not reuse famous quotes, and name no person or company.
- Letters, commas, full stops, apostrophes, question marks and exclamation marks only. No emoji, numbers or dashes.
- Make the 14 lines different from each other in wording and idea, and different from these recent ones:
${recent.map(x => "- " + x).join("\n")}

Answer with JSON only: {"lines": ["...", "..."]}`,
  banned: /\b(bad|worse|worst|hard|harder|tough|difficult\w*|problems?|issues?|complain\w*|storms?|rain\w*|dark\w*|clouds?|not|no|never|nobody|nothing|none|without|cannot|low|late|wait\w*|angry|anger|mad|upset|worr\w*|stress\w*|tired|exhaust\w*|sad\w*|cry|tears|fail\w*|mistakes?|wrong|struggl\w*|pain\w*|hurt\w*|fear\w*|afraid|doubt\w*|alone|lonely|lost|lose|losing|quit|overcome|survive|despite|although|but|battles?|fight\w*|enemy|hate\w*|sick|die|dead|death|kill\w*|crisis|chaos|grumpy|moods?|mondays?|ugly|stupid|sexy|god)\b|n't\b/i,
  key: x => x.toLowerCase().replace(/[^a-z ]/g, "").trim(),
  // Keeps only lines that are short, plain, positive and new
  verify(a, seen) {
    const out = [], known = seen.map(x => new Set(this.key(x).split(/ +/)));
    for (const raw of Array.isArray(a?.lines) ? a.lines : []) {
      if (typeof raw !== "string") continue;
      const x = raw.trim().replace(/[\u2018\u2019]/g, "'"), words = new Set(this.key(x).split(/ +/));
      if (x.length < 12 || x.length > 48 || !/^[A-Z][A-Za-z ,.'!?:]*[.!?]$/.test(x) || this.banned.test(x)) continue;
      if (known.some(k => [...words].filter(w => k.has(w)).length / Math.max(words.size, k.size) > .7)) continue;
      out.push(x); known.push(words);
    }
    return out;
  }
};
