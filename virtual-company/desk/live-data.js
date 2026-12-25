// Replaces the desk's example story with the virtual company: 50 customers, no example requests. Everything else arrives live.
{
  const old = DESK.customers, P = People;
  Object.assign(DESK, { customers: Object.fromEntries(P.customers.map(c => [c.id, { name: c.company, contact: c.name, renew: c.renew, unity: old[c.id]?.unity || null }])), requests: [], updates: [], calls: [], breaks: [], week: [], asks: [], prep: {}, answers: {} });
  Agent.raw.length = Agent.ready.length = Report.past.length = 0; delete Report.periods.week; delete Report.periods.month;
}
