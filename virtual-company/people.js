// Everyone in the virtual company. All people and companies are invented. The first 11 customers are the same as in the CSM request desk, so both can be connected later.
globalThis.People = (() => {
  const vendor = { name: "Fernhill Legal Software", domain: "fernhill.example" };
  // Characters: how a customer writes, and how many hours they wait before they write again
  const characters = {
    angry: { say: "Quickly angry. Short, sharp sentences. Names what this costs the company. Never rude to a person.", wait: 3 },
    brief: { say: "Writes one or two short lines, often leaves out what is needed, no greeting.", wait: 6 },
    polite: { say: "Very polite and careful. Plays the problem down, even when it is serious, and mentions the serious part only in passing.", wait: 9 },
    busy: { say: "In a hurry, writes from a phone, small typing mistakes, wants one clear answer.", wait: 4 },
    precise: { say: "Exact and complete. Gives numbers, dates and what was already tried.", wait: 7 },
    several: { say: "Puts several things in one email and jumps between them.", wait: 6 },
    unsure: { say: "New in the job and not sure of the right words. Describes what they see on the screen and apologises for asking.", wait: 8 },
    formal: { say: "Formal and distant, writes full sentences like a letter.", wait: 7 }
  };
  // key | company | industry | contact | role | character | renewal
  const rows = `harlow|Harlow & Finch Foods|Food producer|Priya Nandan|Legal operations manager|angry|2027-04-30
quillon|Quillon Retail|Retail chain|Sofia Brandt|Legal operations lead|precise|2027-08-31
stonebridge|Stonebridge Media|Media group|Arjun Mehta|General counsel|angry|2027-03-15
alder|Alder & Vale Hotels|Hotel group|Camille Drouin|Head of legal|formal|2027-10-31
osprey|Osprey Biolabs|Biotech|Marcus Lindqvist|Legal operations manager|polite|2027-06-30
tallis|Tallis Insurance|Insurance|Renee Okafor|Claims counsel|several|2027-12-31
northmere|Northmere Health|Hospital group|Luis Ferro|Legal operations lead|unsure|2027-05-31
vantry|Vantry Logistics|Logistics|Owen Castell|Finance and legal manager|brief|2027-09-30
merrow|Merrow University|University|Helen Zhou|Deputy general counsel|polite|2027-07-31
calder|Calder Rail|Rail operator|Tom Achebe|Contracts manager|busy|2027-11-30
kestrel|Kestrel Semiconductor|Chip maker|Grace Imai|Patent counsel|precise|2027-08-15
ashdown|Ashdown Brewing|Brewery|Molly Tierney|Company secretary|busy|2027-06-15
belmora|Belmora Cosmetics|Cosmetics|Ines Carvalho|Brand counsel|several|2027-09-15
bracken|Bracken Water|Water utility|Dylan Rees|Legal officer|formal|2028-01-31
brightwell|Brightwell Schools|School group|Nora Haddad|Legal administrator|unsure|2027-07-15
cardenal|Cardenal Foods|Food import|Rafael Ortega|General counsel|brief|2027-10-15
cobbleton|Cobbleton Toys|Toy maker|Freya Sundin|Legal manager|polite|2027-12-15
corriant|Corriant Bank|Regional bank|Daniel Osei|Head of legal operations|formal|2027-05-15
dunmarrow|Dunmarrow Mining|Mining|Liam Petrov|Litigation manager|angry|2027-08-01
eastvale|Eastvale Energy|Energy supplier|Hana Kobayashi|Regulatory counsel|precise|2027-04-15
elmsworth|Elmsworth Homes|Home builder|Gareth Pugh|Property counsel|busy|2027-11-15
fenwright|Fenwright Aerospace|Aerospace parts|Amara Diallo|Contracts director|precise|2028-02-28
glasson|Glasson Pharma|Medicines|Viktor Hale|Patent operations lead|several|2027-06-01
greyfell|Greyfell Shipping|Shipping line|Ingrid Solberg|Maritime counsel|brief|2027-09-01
hartsby|Hartsby Motors|Car dealer group|Kwame Boateng|Legal operations manager|busy|2027-07-01
hollin|Hollin & Reed Paper|Paper mill|Judith Marsh|Company lawyer|formal|2027-12-01
ironvale|Ironvale Steel|Steel maker|Pavel Novak|Head of legal|angry|2027-10-01
juniper|Juniper Lane Fashion|Fashion|Chloe Marchetti|Legal assistant|unsure|2027-08-20
kingsmoor|Kingsmoor Airports|Airport operator|Farid Rahimi|Procurement counsel|formal|2028-03-31
larkspur|Larkspur Dental|Dental clinics|Beth Callahan|Operations manager|polite|2027-05-01
lindmark|Lindmark Tools|Tool maker|Oskar Lind|Legal and finance lead|brief|2027-11-01
lowbridge|Lowbridge Telecom|Telecom|Yasmin Aziz|Legal operations analyst|precise|2027-06-20
maplecross|Maplecross Credit Union|Credit union|Andre Fontaine|Compliance counsel|polite|2027-09-20
marrick|Marrick Construction|Construction|Sean Doyle|Claims manager|angry|2027-04-20
nettlebed|Nettlebed Garden Centres|Garden shops|Alice Penrose|Office manager|unsure|2027-10-20
oakhurst|Oakhurst Senior Care|Care homes|Miriam Adler|General counsel|polite|2027-07-20
pendry|Pendry Software|Software company|Ravi Subramanian|Legal engineer|precise|2027-12-20
penhallow|Penhallow Foods|Frozen food|Elena Popescu|Senior paralegal|several|2027-08-10
quarrydale|Quarrydale Cement|Cement maker|Bruno Keller|Legal director|brief|2028-01-15
redfern|Redfern Broadcasting|Radio stations|Tessa Lindgren|Rights manager|busy|2027-06-10
ridgeport|Ridgeport Authority|Port authority|Samuel Mbeki|Public contracts officer|formal|2027-11-10
rosewell|Rosewell Hospital Trust|Hospital|Anita Desai|Head of legal services|several|2027-05-20
saltmere|Saltmere Fisheries|Fishing company|Erik Halvorsen|Company secretary|brief|2027-09-10
silverbeck|Silverbeck Jewellers|Jewellery|Paula Dupont|Legal manager|polite|2027-10-10
thornbury|Thornbury Packaging|Packaging|Colin Yates|Finance director|angry|2027-07-10
tidewell|Tidewell Marine|Boat builder|Naomi Clarke|Contracts lead|busy|2027-12-10
umberly|Umberly Paints|Paint maker|Hugo Bianchi|Legal operations specialist|precise|2027-08-25
wexcombe|Wexcombe Theatres|Theatres|Lucy Ferreira|Production lawyer|unsure|2027-06-25
whitlow|Whitlow Farms|Farming group|George Tanaka|Farm estates counsel|formal|2027-11-25
yarrow|Yarrow Travel|Travel agency|Leila Benali|Legal and privacy lead|several|2027-04-25`;
  const mailName = n => n.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(/ /g, ".");
  const customers = rows.split("\n").map(r => { const [id, company, industry, name, role, character, renew] = r.split("|"); return { id, env: "customers", company, industry, name, role, character, renew, email: `${mailName(name)}@${id}.example` }; });
  // speed: hours until they usually react. forgets: how often a message is left lying until somebody asks again
  const staff = [
    ["mina", "Mina Cole", "Support", "Support specialist", 1, .1], ["theo", "Theo Lang", "Support", "Support specialist, on call at night", 1, .05], ["paul", "Paul Hess", "Support", "Head of Support", 4, .3],
    ["joel", "Joel Park", "Professional Services", "Consultant for setup and reports", 3, .15], ["irene", "Irene Walsh", "Professional Services", "Head of Professional Services", 4, .2],
    ["ana", "Ana Reyes", "Product", "Product engineer", 5, .25], ["samir", "Samir Nasser", "Product", "Head of Product", 6, .3],
    ["nadia", "Nadia Flores", "Billing", "Billing specialist", 2, .1], ["lena", "Lena Brook", "Billing", "Head of Billing", 4, .2]
  ].map(([id, name, team, role, speed, forgets]) => ({ id, env: "departments", name, team, role, speed, forgets, email: `${mailName(name)}@${vendor.domain}` }));
  const csm = { id: "csm", env: "csm", name: "You", team: "Customer Success", role: "Customer success manager", email: `csm@${vendor.domain}` };
  const all = Object.fromEntries([...customers, ...staff, csm].map(p => [p.id, p]));
  return { vendor, characters, customers, staff, csm, all, teams: ["Support", "Professional Services", "Product", "Billing"] };
})();
