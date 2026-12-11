"use strict";

const firstNames = `
Aaron Abigail Adam Adrian Aisha Alan Albert Alex Alexa Alexander Alexandra Alice Alicia Allison Alyssa
Amanda Amelia Amir Amy Ana Andrea Andrew Angela Anna Anthony Aria Arthur Ashley Audrey Austin Ava Avery
Barbara Beatrice Bella Benjamin Blake Brandon Brenda Brian Brianna Bridget Brooke Caleb Cameron Carla
Carlos Carmen Caroline Catherine Cecilia Charles Charlotte Chloe Chris Christian Christina Claire Clara
Colin Connor Cora Daisy Daniel Daniela Danielle David Dean Deborah Declan Dennis Derek Diana Diego Dylan
Eden Edward Eleanor Elena Eli Elias Elijah Elizabeth Ella Ellie Emily Emma Eric Erin Ethan Eva Evelyn Ezra
Faith Felix Finn Florence Frances Gabriel Gabriella Gavin George Georgia Grace Hannah Harper Hazel Henry
Holly Howard Hugo Ian Ibrahim Imogen Iris Isaac Isabel Isabella Isla Ivan Jack Jackson Jacob Jade James
Jamie Jane Jasmine Jason Jayden Jean Jennifer Jeremy Jessica Joel John Jonathan Jordan Joseph Josephine
Joshua Joy Juan Julia Julian Julie June Justin Kai Karen Katherine Kayla Kelly Kevin Kimberly Layla Leah
Leo Leon Liam Lily Logan Lola Louis Luca Lucas Lucy Luke Luna Madeline Madison Maeve Marcus Margaret
Maria Mariana Marie Mark Mary Mason Mateo Matthew Maya Megan Mia Michael Michelle Miguel Mila Miles Molly
Morgan Muhammad Naomi Natalie Nathan Nicholas Nicole Noah Nora Oliver Olivia Oscar Owen Paige Parker
Patrick Paul Penelope Peter Phoebe Priya Rachel Rafael Rebecca Riley Robert Robin Rosa Rose Rowan Ruby
Ryan Sabrina Sadie Samuel Sara Sarah Savannah Sebastian Simone Sofia Sophia Sophie Stella Stephen Summer
Taylor Theo Thomas Timothy Tyler Valerie Vera Victoria Violet Vivian William Willow Xavier Yasmin Zachary Zoe
`.trim().split(/\s+/);

const surnames = `
Adams Ahmed Alexander Allen Alvarez Anderson Bailey Baker Barnes Bell Bennett Brooks Brown Butler Campbell
Carter Castillo Chang Chen Clark Clarke Collins Cook Cooper Cox Cruz Davis Diaz Edwards Ellis Evans Fisher
Flores Ford Foster Fox Francis Freeman Garcia Gardner Gibson Gomez Gonzales Gonzalez Graham Grant Gray Green
Griffin Hall Hamilton Harris Harrison Hart Harvey Hayes Henderson Hernandez Hill Holmes Howard Hughes Hunt
Hunter Hussain Jackson James Jenkins Johnson Johnston Jones Jordan Kelly Kennedy Khan Kim King Knight Lane
Lawrence Lee Lewis Li Lin Long Lopez Martin Martinez Mason Matthews McDonald Miller Mills Mitchell Moore
Morales Morgan Morris Murphy Murray Myers Nelson Nguyen Nichols Ortiz Palmer Parker Patel Patterson Perez
Perry Peterson Phillips Pierce Porter Powell Price Ramirez Ramos Reed Reyes Reynolds Rhodes Richards
Richardson Rivera Roberts Robertson Robinson Rodriguez Rogers Romero Ross Ruiz Russell Sanchez Sanders
Scott Shaw Silva Simmons Singh Smith Snyder Spencer Stanley Stewart Stone Sullivan Taylor Thomas Thompson
Torres Tran Turner Walker Wallace Walsh Ward Warren Washington Watson Watts Weaver Webb Wells West White
Williams Wilson Wong Wood Woods Wright Wu Yang Young Zhang
`.trim().split(/\s+/);

const notes = {
  Nice: [
    "Saved the last cookie for a friend.", "Held the door for a stranger.",
    "Made room at the table.", "Helped untangle the fairy lights.",
    "Left carrots for the reindeer.", "Shoveled a neighbor’s walkway.",
    "Shared the warmest blanket.", "Wrapped a gift for someone else.",
    "Baked an extra batch to share.", "Remembered an old friend.",
    "Helped a little one hang a star.", "Made the new guest feel at home."
  ],
  Naughty: [
    "Peeked under the wrapping paper.", "Swiped a cookie before dinner.",
    "Claimed the last candy cane.", "Gave the snowman a silly mustache.",
    "Shook a present to guess the gift.", "Hid the jingle bells again.",
    "Pinched a marshmallow or two.", "Started an indoor snowball fight."
  ]
};

function hashName(name) {
  let hash = 2166136261;
  for (const character of name) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function normalize(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// A reproducible registry order keeps entry numbers stable between devices.
const registry = firstNames.flatMap(first => surnames.map(last => {
  const name = first + " " + last;
  const hash = hashName(name);
  const verdict = hash % 5 < 4 ? "Nice" : "Naughty";
  return { name, words: normalize(name).split(" "), verdict,
    note: notes[verdict][Math.floor(hash / 5) % notes[verdict].length],
    order: hashName("Register " + name) };
})).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

const personalEntries = partyGuests.map((guest, index) => ({
  verdict: "Nice", ...guest, number: registry.length + index + 1,
  words: [...normalize(guest.name).split(/[ -]+/), normalize(guest.name).replace(/-/g, "")]
}));

registry.forEach((guest, index) => { guest.number = index + 1; });

const byId = id => document.getElementById(id);
const query = byId("query");
const scroll = byId("scroll");
const rows = byId("rows");
const space = byId("space");
const card = byId("card");
const filters = Array.from(document.querySelectorAll("[data-filter]"));
const height = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--entry-height"), 10);
const overscan = 7;
const batchSize = 64;
let loaded = 0;
let noteIndex = 0;
let verdictTimer;
const nextNote = byId("next-note");
const toolbar = document.querySelector(".tools");
let selectedFilter = "All";
let matches = registry;
let firstRendered = -1;
let lastRendered = -1;
let openedIndex = 0;
let scheduled = false;

function icon(id, className = "") {
  return '<svg aria-hidden="true" class="icon ' + className + '"><use href="#' + id + '"/></svg>';
}
function verdictMarkup(verdict) {
  return icon(verdict === "Nice" ? "star" : "coal") + verdict;
}
function entryNumber(guest) {
  return String(guest.number).padStart(4, "0");
}
function guestRow(index) {
  const guest = matches[index];
  const status = guest.nice ? "Sealed" : guest.verdict;
  const label = guest.nice ? "Open Santa’s notes" : (guest.note ?? "");
  const row = document.createElement("div");
  row.setAttribute("role", "listitem");
  row.setAttribute("aria-posinset", index + 1);
  row.setAttribute("aria-setsize", matches.length);
  row.dataset.index = index;
  // Names, notes and status labels come from the bundled registry.
  row.innerHTML = `<button class="guest row-grid" data-index="${index}" aria-haspopup="dialog" aria-label="${guest.name}, ${status}. Open guest card">
    <span class="number">${entryNumber(guest)}</span><span class="name">${guest.name}</span>
    <span class="note">${label}</span><span class="badge ${status.toLowerCase()}">${guest.nice ? icon("book") + status : verdictMarkup(status)}</span>
    ${icon("right", "chevron")}
  </button>`;
  return row;
}

function extendTo(count) {
  loaded = Math.min(matches.length, Math.ceil(count / batchSize) * batchSize);
  space.style.height = loaded * height + "px";
}

function draw() {
  scheduled = false;
  const offset = -space.getBoundingClientRect().top;
  const bottom = Math.max(0, Math.ceil((offset + window.innerHeight) / height));
  if (bottom + overscan >= loaded && loaded < matches.length) extendTo(bottom + batchSize);
  const start = Math.max(0, Math.min(loaded, Math.floor(offset / height) - overscan));
  const end = Math.min(loaded, bottom + overscan);
  if (start === firstRendered && end === lastRendered) return;
  for (const row of Array.from(rows.children)) {
    const index = Number(row.dataset.index);
    if (index < start || index >= end) {
      if (row.contains(document.activeElement)) scroll.focus({preventScroll:true});
      row.remove();
    }
  }
  // Keep overlapping rows mounted so scrolling preserves focus and only new rows fade in.
  let cursor = rows.firstElementChild;
  for (let index = start; index < end; index++) {
    if (cursor && Number(cursor.dataset.index) === index) cursor = cursor.nextElementSibling;
    else rows.insertBefore(guestRow(index), cursor);
  }
  rows.style.transform = 'translateY(' + (start * height) + 'px)';
  firstRendered = start;
  lastRendered = end;
}
function scheduleDraw() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(draw); }
}
function filterRegister() {
  const terms = normalize(query.value).split(/[\s-]+/).filter(Boolean);
  const nameMatches = guest => terms.every(term => guest.words.some(word => word.startsWith(term)));
  const ordinary = registry.filter(guest =>
    (selectedFilter === "All" || selectedFilter === guest.verdict) && nameMatches(guest)
  );
  // Guests with sealed notes remain discoverable under either verdict filter.
  const personal = terms.length ? personalEntries.filter(guest =>
    nameMatches(guest) && (!guest.verdictOnly || selectedFilter === "All" || guest.verdict === selectedFilter)
  ) : [];
  const wasDeep = space.getBoundingClientRect().top < 0;
  matches = personal.concat(ordinary);
  rows.replaceChildren();
  firstRendered = -1;
  extendTo(batchSize);
  if (wasDeep) document.querySelector(".register").scrollIntoView({block:"start"});
  byId("count").textContent = matches.length.toLocaleString("en-US") + (matches.length === 1 ? " name" : " names");
  byId("empty").hidden = matches.length !== 0;
  draw();
}
query.addEventListener("input", filterRegister);
filters.forEach(button => button.addEventListener("click", () => {
  selectedFilter = button.dataset.filter;
  filters.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  filterRegister();
}));
byId("reset").addEventListener("click", () => {
  query.value = "";
  filters[0].click();
  query.focus();
});
window.addEventListener("scroll", scheduleDraw, {passive:true});
window.addEventListener("resize", scheduleDraw);

function focusEntry(index) {
  if (index >= loaded) extendTo(index + 1);
  const top = space.getBoundingClientRect().top + index * height;
  const inset = toolbar.offsetHeight;
  if (top < inset) window.scrollBy(0, top - inset);
  else if (top + height > window.innerHeight) window.scrollBy(0, top + height - window.innerHeight);
  draw();
  rows.querySelector('button[data-index="' + index + '"]')?.focus({preventScroll:true});
}
scroll.addEventListener("keydown", event => {
  const index = Number(event.target.closest(".guest")?.dataset.index ?? Math.max(0, Math.floor(-space.getBoundingClientRect().top / height)));
  const keys = {ArrowDown:index + 1, ArrowUp:index - 1, Home:0, End:matches.length - 1};
  if (matches.length && Object.hasOwn(keys, event.key)) {
    event.preventDefault();
    focusEntry(Math.max(0, Math.min(matches.length - 1, keys[event.key])));
  }
});
const reading = byId("card-reading");
const flurry = card.querySelector(".snow-flurry");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let noteFade;

function showReading(label, tone, body) {
  const badge = byId("card-verdict");
  badge.className = "badge " + tone;
  const symbol = {nice:"star", naughty:"coal", sealed:"book"}[tone];
  badge.innerHTML = icon(symbol);
  badge.append(label);
  byId("card-note").textContent = body;
}

function showPersonalNote(guest) {
  const isNice = noteIndex < guest.nice.length;
  const group = isNice ? guest.nice : guest.naughty;
  const index = isNice ? noteIndex : noteIndex - guest.nice.length;
  const tone = isNice ? "Nice" : "Naughty";
  showReading(tone + " note " + (index + 1) + " of " + group.length, tone.toLowerCase(), group[index]);
  nextNote.setAttribute("aria-label", !isNice && index + 1 === group.length ? "Reveal Santa’s verdict" : "Read the next note");
}

function landStamp(guest) {
  const tone = guest.verdict.toLowerCase();
  const message = guest.verdictNote ?? `You’re on the ${guest.verdict} list this Christmas.`;
  showReading(guest.verdict, tone, guest.verdictOnly ? "" : message);
  const stamp = byId("card-verdict");
  stamp.className = "verdict-stamp stamp-" + tone;
  stamp.append(stamp.firstElementChild.cloneNode(true));
  if (reducedMotion.matches) return;
  for (let i = 0; i < 18; i++) {
    const flake = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    flake.innerHTML = '<use href="#snow"/>';
    flake.style.left = ((i + 0.5) / 18 * 100) + "%";
    flake.style.width = (9 + Math.random() * 13) + "px";
    flake.style.setProperty("--drift", (Math.random() * 72 - 36) + "px");
    flake.style.animationDelay = (0.16 + Math.random() * 0.35) + "s";
    flake.addEventListener("animationend", () => flake.remove(), {once:true});
    flurry.append(flake);
  }
}

function advanceReading() {
  const guest = matches[openedIndex];
  noteIndex++;
  if (noteIndex < guest.nice.length + guest.naughty.length) {
    showPersonalNote(guest);
  } else {
    nextNote.hidden = true;
    byId("dismiss").focus({preventScroll:true});
    showReading("Checking twice…", "sealed", "Santa is weighing the evidence.");
    verdictTimer = window.setTimeout(() => {
      if (card.open) landStamp(guest);
    }, 2400);
  }
}

nextNote.addEventListener("click", () => {
  if (noteFade || nextNote.hidden) return;
  if (reducedMotion.matches) {
    advanceReading();
    return;
  }
  noteFade = reading.animate([{opacity:1}, {opacity:0}], {duration:150, easing:"ease-in"});
  noteFade.onfinish = () => {
    advanceReading();
    noteFade = reading.animate([{opacity:0}, {opacity:1}], {duration:260, easing:"ease-out"});
    noteFade.onfinish = () => { noteFade = null; };
  };
});

rows.addEventListener("click", event => {
  const button = event.target.closest(".guest");
  if (!button) return;
  openedIndex = Number(button.dataset.index);
  const guest = matches[openedIndex];
  byId("card-name").textContent = guest.name;
  card.querySelector(".card-number").textContent = "Registry entry " + entryNumber(guest);
  card.classList.toggle("personal-card", Boolean(guest.nice || guest.verdictOnly));
  noteIndex = 0;
  nextNote.hidden = !guest.nice;
  if (guest.verdictOnly) landStamp(guest);
  else if (guest.nice) showPersonalNote(guest);
  else showReading(guest.verdict, guest.verdict.toLowerCase(), guest.note);
  card.showModal();
  if (guest.nice) nextNote.focus({preventScroll:true});
});
byId("dismiss").addEventListener("click", () => card.close());
card.addEventListener("click", event => {
  if (event.target !== card) return;
  const bounds = card.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) card.close();
});
card.addEventListener("close", () => {
  clearTimeout(verdictTimer);
  if (noteFade) {
    noteFade.onfinish = null;
    noteFade.cancel();
    noteFade = null;
  }
  flurry.replaceChildren();
  focusEntry(openedIndex);
});
filterRegister();
