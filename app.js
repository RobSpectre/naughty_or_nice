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
function draw() {
  scheduled = false;
  const start = Math.max(0, Math.floor(scroll.scrollTop / height) - overscan);
  const end = Math.min(matches.length, Math.ceil((scroll.scrollTop + scroll.clientHeight) / height) + overscan);
  if (start === firstRendered && end === lastRendered) return;
  const focused = rows.contains(document.activeElement) ? document.activeElement.dataset.index : undefined;
  firstRendered = start;
  lastRendered = end;
  rows.style.transform = 'translateY(' + (start * height) + 'px)';
  // All interpolated text comes from the bundled, fixed registry.
  rows.innerHTML = matches.slice(start, end).map((guest, offset) => {
    const index = start + offset;
    return `<div role="listitem" aria-posinset="${index + 1}" aria-setsize="${matches.length}">
      <button class="guest row-grid" data-index="${index}" aria-haspopup="dialog" aria-label="${guest.name}, ${guest.verdict}. Open guest card">
        <span class="number">${entryNumber(guest)}</span><span class="name">${guest.name}</span>
        <span class="note">${guest.note}</span><span class="badge ${guest.verdict.toLowerCase()}">${verdictMarkup(guest.verdict)}</span>
        ${icon("right", "chevron")}
      </button></div>`;
  }).join("");
  if (focused !== undefined) {
    (rows.querySelector('[data-index="' + focused + '"]') || scroll).focus({preventScroll:true});
  }
}
function scheduleDraw() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(draw); }
}
function filterRegister() {
  const terms = normalize(query.value).split(/\s+/).filter(Boolean);
  matches = registry.filter(guest =>
    (selectedFilter === "All" || selectedFilter === guest.verdict) &&
    terms.every(term => guest.words.some(word => word.startsWith(term)))
  );
  firstRendered = -1;
  scroll.scrollTop = 0;
  space.style.height = matches.length * height + "px";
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
scroll.addEventListener("scroll", scheduleDraw, {passive:true});
new ResizeObserver(scheduleDraw).observe(scroll);

function focusEntry(index) {
  const top = index * height;
  if (top < scroll.scrollTop) scroll.scrollTop = top;
  else if (top + height > scroll.scrollTop + scroll.clientHeight) scroll.scrollTop = top + height - scroll.clientHeight;
  draw();
  rows.querySelector('[data-index="' + index + '"]')?.focus({preventScroll:true});
}
scroll.addEventListener("keydown", event => {
  const index = Number(event.target.closest(".guest")?.dataset.index ?? Math.floor(scroll.scrollTop / height));
  const keys = {ArrowDown:index + 1, ArrowUp:index - 1, Home:0, End:matches.length - 1};
  if (matches.length && Object.hasOwn(keys, event.key)) {
    event.preventDefault();
    focusEntry(Math.max(0, Math.min(matches.length - 1, keys[event.key])));
  }
});
rows.addEventListener("click", event => {
  const button = event.target.closest(".guest");
  if (!button) return;
  openedIndex = Number(button.dataset.index);
  const guest = matches[openedIndex];
  byId("card-name").textContent = guest.name;
  byId("card-note").textContent = guest.note;
  card.querySelector(".card-number").textContent = "Registry entry " + entryNumber(guest);
  const badge = byId("card-verdict");
  badge.className = "badge " + guest.verdict.toLowerCase();
  badge.innerHTML = verdictMarkup(guest.verdict);
  card.showModal();
});
byId("dismiss").addEventListener("click", () => card.close());
card.addEventListener("click", event => {
  if (event.target !== card) return;
  const bounds = card.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) card.close();
});
card.addEventListener("close", () => focusEntry(openedIndex));
filterRegister();
