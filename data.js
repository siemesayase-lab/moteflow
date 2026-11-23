// MoteFlow Initial Mock Data
const INITIAL_STAGES = [
  "Ny lead",
  "Kontaktad",
  "Uppföljning",
  "Möte bokat",
  "Vunnen",
  "Förlorad"
];

const STAGE_BADGES = {
  "Ny lead": "bg-secondary text-secondary-foreground",
  "Kontaktad": "bg-primary-soft text-primary",
  "Uppföljning": "bg-warning-soft text-warning",
  "Möte bokat": "bg-violet-soft text-violet",
  "Vunnen": "bg-success-soft text-success",
  "Förlorad": "bg-danger-soft text-destructive"
};

const INITIAL_LEADS = [
  {
    id: "L-1040",
    name: "Anna Lindqvist",
    company: "Nordvik Logistik AB",
    role: "VD",
    city: "Stockholm",
    value: 185000,
    stage: "Möte bokat",
    source: "LinkedIn",
    owner: "Erik S.",
    lastContact: "2 tim sedan",
    email: "anna.lindqvist@nordvik.se",
    phone: "073-100 10 20"
  },
  {
    id: "L-1041",
    name: "Johan Bergström",
    company: "Fjällsta Bygg AB",
    role: "Inköpschef",
    city: "Göteborg",
    value: 92000,
    stage: "Kontaktad",
    source: "Webbformulär",
    owner: "Sara N.",
    lastContact: "Igår",
    email: "johan.bergstrom@fjallsta.se",
    phone: "070-137 13 21"
  },
  {
    id: "L-1042",
    name: "Maria Holm",
    company: "Skärgårdens Fastigheter",
    role: "Marknadschef",
    city: "Stockholm",
    value: 240000,
    stage: "Uppföljning",
    source: "Mässa",
    owner: "Erik S.",
    lastContact: "3 dagar sedan",
    email: "maria.holm@skargardens.se",
    phone: "077-174 16 22"
  },
  {
    id: "L-1043",
    name: "Lars Eriksson",
    company: "Vätterns Mekaniska",
    role: "Produktionschef",
    city: "Jönköping",
    value: 64000,
    stage: "Ny lead",
    source: "Kall bearbetning",
    owner: "Oskar L.",
    lastContact: "-",
    email: "lars.eriksson@vatterns.se",
    phone: "074-211 19 23"
  },
  {
    id: "L-1044",
    name: "Elin Sandberg",
    company: "Malmö Digital Byrå",
    role: "Grundare",
    city: "Malmö",
    value: 128000,
    stage: "Vunnen",
    source: "Rekommendation",
    owner: "Sara N.",
    lastContact: "1 vecka sedan",
    email: "elin.sandberg@malmo.se",
    phone: "071-248 22 24"
  },
  {
    id: "L-1045",
    name: "Karl Nyström",
    company: "Norrlands Energi AB",
    role: "IT-chef",
    city: "Umeå",
    value: 310000,
    stage: "Möte bokat",
    source: "LinkedIn",
    owner: "Erik S.",
    lastContact: "Idag",
    email: "karl.nystrom@norrlands.se",
    phone: "078-285 25 25"
  },
  {
    id: "L-1046",
    name: "Sofia Åberg",
    company: "Uppsala Vårdgrupp",
    role: "Verksamhetschef",
    city: "Uppsala",
    value: 156000,
    stage: "Uppföljning",
    source: "Webinar",
    owner: "Oskar L.",
    lastContact: "2 dagar sedan",
    email: "sofia.aberg@uppsala.se",
    phone: "075-322 28 26"
  },
  {
    id: "L-1047",
    name: "Mikael Johansson",
    company: "Göta Transport",
    role: "Logistikchef",
    city: "Göteborg",
    value: 78000,
    stage: "Förlorad",
    source: "Google Ads",
    owner: "Sara N.",
    lastContact: "2 veckor sedan",
    email: "mikael.johansson@gota.se",
    phone: "072-359 31 27"
  },
  {
    id: "L-1048",
    name: "Emma Lundgren",
    company: "Ljusdal Trä & Design",
    role: "VD",
    city: "Ljusdal",
    value: 45000,
    stage: "Ny lead",
    source: "Webbformulär",
    owner: "Erik S.",
    lastContact: "-",
    email: "emma.lundgren@ljusdal.se",
    phone: "079-396 34 28"
  },
  {
    id: "L-1049",
    name: "Peter Wallin",
    company: "Öresund Revision AB",
    role: "Partner",
    city: "Helsingborg",
    value: 198000,
    stage: "Kontaktad",
    source: "Rekommendation",
    owner: "Oskar L.",
    lastContact: "4 tim sedan",
    email: "peter.wallin@oresund.se",
    phone: "076-433 37 29"
  },
  {
    id: "L-1050",
    name: "Ida Forsberg",
    company: "Dalarna Turism",
    role: "Försäljningschef",
    city: "Falun",
    value: 87000,
    stage: "Möte bokat",
    source: "Mässa",
    owner: "Sara N.",
    lastContact: "Igår",
    email: "ida.forsberg@dalarna.se",
    phone: "073-470 40 30"
  },
  {
    id: "L-1051",
    name: "Anders Petersson",
    company: "Kiruna Gruvteknik",
    role: "Teknisk chef",
    city: "Kiruna",
    value: 420000,
    stage: "Uppföljning",
    source: "LinkedIn",
    owner: "Erik S.",
    lastContact: "5 dagar sedan",
    email: "anders.petersson@kiruna.se",
    phone: "070-507 43 31"
  },
  {
    id: "L-1052",
    name: "Linnea Ek",
    company: "Västerås Hälsa",
    role: "HR-chef",
    city: "Västerås",
    value: 59000,
    stage: "Vunnen",
    source: "Webinar",
    owner: "Oskar L.",
    lastContact: "3 dagar sedan",
    email: "linnea.ek@vasteras.se",
    phone: "077-544 46 32"
  },
  {
    id: "L-1053",
    name: "Fredrik Strand",
    company: "Halland Bil AB",
    role: "Ägare",
    city: "Halmstad",
    value: 112000,
    stage: "Ny lead",
    source: "Google Ads",
    owner: "Sara N.",
    lastContact: "-",
    email: "fredrik.strand@halland.se",
    phone: "074-581 49 33"
  },
  {
    id: "L-1054",
    name: "Hanna Björk",
    company: "Linköping Tech Hub",
    role: "COO",
    city: "Linköping",
    value: 265000,
    stage: "Kontaktad",
    source: "LinkedIn",
    owner: "Erik S.",
    lastContact: "Idag",
    email: "hanna.bjork@linkoping.se",
    phone: "071-618 52 34"
  },
  {
    id: "L-1055",
    name: "Gustav Olsson",
    company: "Örebro Livs",
    role: "Inköpare",
    city: "Örebro",
    value: 38000,
    stage: "Förlorad",
    source: "Kall bearbetning",
    owner: "Oskar L.",
    lastContact: "1 månad sedan",
    email: "gustav.olsson@orebro.se",
    phone: "078-655 55 35"
  },
  {
    id: "L-1056",
    name: "Klara Sjöberg",
    company: "Lunds Konsultgrupp",
    role: "Affärsområdeschef",
    city: "Lund",
    value: 174000,
    stage: "Möte bokat",
    source: "Rekommendation",
    owner: "Sara N.",
    lastContact: "6 tim sedan",
    email: "klara.sjoberg@lunds.se",
    phone: "075-692 58 36"
  },
  {
    id: "L-1057",
    name: "Viktor Hedlund",
    company: "Sundsvall Pappersbruk",
    role: "Driftchef",
    city: "Sundsvall",
    value: 289000,
    stage: "Vunnen",
    source: "Mässa",
    owner: "Erik S.",
    lastContact: "2 dagar sedan",
    email: "viktor.hedlund@sundsvall.se",
    phone: "072-729 61 37"
  }
];

const INITIAL_MEETINGS = [
  {
    id: "m1",
    title: "Demo av MoteFlow",
    lead: "Anna Lindqvist",
    company: "Nordvik Logistik AB",
    day: 0, // Måndag 19 okt
    date: "2026-10-19",
    start: "09:00",
    end: "10:00",
    type: "Video",
    color: "primary",
    link: "https://meet.google.com/mot-flow-demo",
    notes: "Genomgång av pipeline och bokningsfunktioner för teamet."
  },
  {
    id: "m2",
    title: "Behovsanalys",
    lead: "Karl Nyström",
    company: "Norrlands Energi AB",
    day: 0,
    date: "2026-10-19",
    start: "13:30",
    end: "14:30",
    type: "Fysiskt",
    color: "violet",
    location: "Kungsgatan 14, Stockholm",
    notes: "Diskutera integrationer med deras interna affärssystem."
  },
  {
    id: "m3",
    title: "Offertgenomgång",
    lead: "Klara Sjöberg",
    company: "Lunds Konsultgrupp",
    day: 1, // Tisdag 20 okt
    date: "2026-10-20",
    start: "10:00",
    end: "11:00",
    type: "Video",
    color: "success",
    link: "https://meet.google.com/lun-kons-rev",
    notes: "Presentera anpassat prisförslag för 15 säljare."
  },
  {
    id: "m4",
    title: "Uppföljningssamtal",
    lead: "Maria Holm",
    company: "Skärgårdens Fastigheter",
    day: 1,
    date: "2026-10-20",
    start: "15:00",
    end: "15:30",
    type: "Telefon",
    color: "warning",
    phone: "077-174 16 22",
    notes: "Kolla läget kring styrelsebeslutet."
  },
  {
    id: "m5",
    title: "Introduktionsmöte",
    lead: "Ida Forsberg",
    company: "Dalarna Turism",
    day: 2, // Onsdag 21 okt
    date: "2026-10-21",
    start: "08:30",
    end: "09:30",
    type: "Video",
    color: "primary",
    link: "https://meet.google.com/dal-tur-intro",
    notes: "Kort genomgång av plattformen för besöksnäringen."
  },
  {
    id: "m6",
    title: "Teknisk workshop",
    lead: "Anders Petersson",
    company: "Kiruna Gruvteknik",
    day: 2,
    date: "2026-10-21",
    start: "11:00",
    end: "13:00",
    type: "Fysiskt",
    color: "violet",
    location: "Teknikringen 8, Stockholm",
    notes: "Djupdykning i API och automatisk lead-routing."
  },
  {
    id: "m7",
    title: "Avtalssignering",
    lead: "Viktor Hedlund",
    company: "Sundsvall Pappersbruk",
    day: 3, // Torsdag 22 okt
    date: "2026-10-22",
    start: "10:30",
    end: "11:30",
    type: "Fysiskt",
    color: "success",
    location: "Nordic Sales AB Kontor",
    notes: "Slutlig genomgång av villkor och signering."
  },
  {
    id: "m8",
    title: "Discovery call",
    lead: "Hanna Björk",
    company: "Linköping Tech Hub",
    day: 3,
    date: "2026-10-22",
    start: "14:00",
    end: "14:45",
    type: "Video",
    color: "primary",
    link: "https://meet.google.com/lin-hub-disc",
    notes: "Kartläggning av teamets nuvarande bokningsverktyg."
  },
  {
    id: "m9",
    title: "Kvartalsavstämning",
    lead: "Elin Sandberg",
    company: "Malmö Digital Byrå",
    day: 4, // Fredag 23 okt
    date: "2026-10-23",
    start: "09:30",
    end: "10:30",
    type: "Video",
    color: "warning",
    link: "https://meet.google.com/mal-dig-qrev",
    notes: "Uppföljning av resultat efter första månaden."
  },
  {
    id: "m10",
    title: "Prisförhandling",
    lead: "Peter Wallin",
    company: "Öresund Revision AB",
    day: 4,
    date: "2026-10-23",
    start: "13:00",
    end: "14:00",
    type: "Telefon",
    color: "violet",
    phone: "076-433 37 29",
    notes: "Gå igenom rabattstruktur för flerårskontrakt."
  }
];

const INITIAL_TASKS = [
  {
    id: "t1",
    title: "Ring upp angående offert",
    related: "Johan Bergström · Fjällsta Bygg",
    time: "09:30",
    priority: "Hög",
    type: "Samtal",
    done: false
  },
  {
    id: "t2",
    title: "Skicka avtalsutkast",
    related: "Viktor Hedlund · Sundsvall Pappersbruk",
    time: "10:15",
    priority: "Hög",
    type: "E-post",
    done: true
  },
  {
    id: "t3",
    title: "Förbered demo-presentation",
    related: "Anna Lindqvist · Nordvik Logistik",
    time: "11:00",
    priority: "Medel",
    type: "Uppgift",
    done: false
  },
  {
    id: "t4",
    title: "Följ upp efter webinar",
    related: "Sofia Åberg · Uppsala Vårdgrupp",
    time: "13:00",
    priority: "Medel",
    type: "E-post",
    done: false
  },
  {
    id: "t5",
    title: "Uppdatera CRM-anteckningar",
    related: "Peter Wallin · Öresund Revision",
    time: "15:30",
    priority: "Låg",
    type: "Uppgift",
    done: false
  },
  {
    id: "t6",
    title: "Boka uppföljningsmöte",
    related: "Hanna Björk · Linköping Tech Hub",
    time: "16:00",
    priority: "Medel",
    type: "Möte",
    done: false
  }
];

const INITIAL_ACTIVITIES = [
  {
    id: "act-1",
    who: "Erik S.",
    action: "bokade ett möte med",
    target: "Karl Nyström",
    when: "12 min sedan",
    kind: "Möte"
  },
  {
    id: "act-2",
    who: "Sara N.",
    action: "flyttade",
    target: "Elin Sandberg till Vunnen",
    when: "1 tim sedan",
    kind: "Affär"
  },
  {
    id: "act-3",
    who: "Oskar L.",
    action: "skickade e-post till",
    target: "Peter Wallin",
    when: "2 tim sedan",
    kind: "E-post"
  },
  {
    id: "act-4",
    who: "Erik S.",
    action: "ringde",
    target: "Maria Holm (8 min)",
    when: "3 tim sedan",
    kind: "Samtal"
  },
  {
    id: "act-5",
    who: "Sara N.",
    action: "lade till ny lead",
    target: "Fredrik Strand",
    when: "4 tim sedan",
    kind: "Lead"
  },
  {
    id: "act-6",
    who: "Oskar L.",
    action: "lade till anteckning på",
    target: "Sofia Åberg",
    when: "Igår 16:42",
    kind: "Anteckning"
  },
  {
    id: "act-7",
    who: "Erik S.",
    action: "vann affären",
    target: "Sundsvall Pappersbruk · 289 000 kr",
    when: "Igår 14:10",
    kind: "Affär"
  },
  {
    id: "act-8",
    who: "Sara N.",
    action: "bokade ett möte med",
    target: "Klara Sjöberg",
    when: "Igår 11:05",
    kind: "Möte"
  }
];

const REVENUE_DATA = [
  { month: "Maj", intakt: 420, mal: 400 },
  { month: "Jun", intakt: 510, mal: 450 },
  { month: "Jul", intakt: 380, mal: 450 },
  { month: "Aug", intakt: 560, mal: 500 },
  { month: "Sep", intakt: 690, mal: 550 },
  { month: "Okt", intakt: 742, mal: 600 }
];

const WEEKLY_MEETINGS = [
  { week: "v.37", bokade: 18, genomforda: 15 },
  { week: "v.38", bokade: 22, genomforda: 19 },
  { week: "v.39", bokade: 19, genomforda: 17 },
  { week: "v.40", bokade: 27, genomforda: 23 },
  { week: "v.41", bokade: 31, genomforda: 26 },
  { week: "v.42", bokade: 29, genomforda: 27 },
  { week: "v.43", bokade: 34, genomforda: 22 }
];

const LEAD_SOURCES = [
  { name: "LinkedIn", value: 38 },
  { name: "Rekommendation", value: 24 },
  { name: "Webbformulär", value: 18 },
  { name: "Mässa", value: 12 },
  { name: "Övrigt", value: 8 }
];

const INITIAL_PROFILE = {
  name: "Erik Svensson",
  email: "erik@nordicsales.se",
  company: "Nordic Sales AB",
  timezone: "Europe/Stockholm",
  role: "Säljchef"
};

const INITIAL_NOTIFICATIONS = [
  { id: 1, title: "Karl Nyström accepterade mötet", time: "10 min sedan", unread: true },
  { id: 2, title: "Ny lead tilldelad: Emma Lundgren", time: "1 tim sedan", unread: true },
  { id: 3, title: "Offert skickad till Viktor Hedlund", time: "Igår", unread: false }
];
