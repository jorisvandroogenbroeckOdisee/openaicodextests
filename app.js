const seedEvents = [
  {
    id: "2023-06-18-foo",
    name: "Foo Fighters",
    date: "2023-06-18",
    type: "concert",
    location: "AFAS Live, Amsterdam",
    notes: "Eerste show na herstart tour, volle bak met hits.",
    setlist: "https://www.setlist.fm/setlist/foo-fighters/2023/johan-cruijff-arena-amsterdam-netherlands-3ba6f0dc.html",
    photo:
      "https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2022-07-02-rock",
    name: "Rock Werchter",
    date: "2022-07-02",
    type: "festival",
    location: "Festivalpark Werchter, België",
    notes: "Arctic Monkeys, Stromae en War on Drugs op één dag.",
    setlist: "",
    photo:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2024-01-11-chappelle",
    name: "Dave Chappelle",
    date: "2024-01-11",
    type: "comedy",
    location: "Ziggo Dome, Amsterdam",
    notes: "Late show met verrassingsgast.",
    setlist: "",
    photo:
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2023-08-11-pukkelpop",
    name: "Pukkelpop",
    date: "2023-08-11",
    type: "festival",
    location: "Domein Kiewit, Hasselt",
    notes: "Fred again.., The Killers en Burna Boy.",
    setlist: "",
    photo:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2021-10-25-adele",
    name: "Adele",
    date: "2021-10-25",
    type: "concert",
    location: "The O2, London",
    notes: "Akoestische set met piano-intro.",
    setlist: "https://www.setlist.fm/setlist/adele/2021/the-o2-arena-london-england-738db611.html",
    photo:
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2022-04-02-hans",
    name: "Hans Teeuwen",
    date: "2022-04-02",
    type: "comedy",
    location: "Lotto Arena, Antwerpen",
    notes: "Nieuwe show met live muziek intermezzo.",
    setlist: "",
    photo:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2020-12-19-lion-king",
    name: "The Lion King",
    date: "2020-12-19",
    type: "theater",
    location: "AFAS Circustheater, Scheveningen",
    notes: "Familie-uitstap, indrukwekkende kostuums.",
    setlist: "",
    photo:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
  },
];

const storageKey = "visited-events";

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const yearFilter = document.getElementById("yearFilter");
const eventGrid = document.getElementById("eventGrid");
const totalCount = document.getElementById("totalCount");
const musicCount = document.getElementById("musicCount");
const otherCount = document.getElementById("otherCount");
const eventForm = document.getElementById("eventForm");
const eventPhoto = document.getElementById("eventPhoto");

const customEvents = loadCustomEvents();
const allEvents = [...seedEvents, ...customEvents];

populateYearFilter(allEvents);
renderEvents(allEvents);

searchInput.addEventListener("input", () => updateView());
typeFilter.addEventListener("change", () => updateView());
yearFilter.addEventListener("change", () => updateView());

eventForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const newEvent = await buildEventFromForm();
  customEvents.push(newEvent);
  saveCustomEvents(customEvents);
  allEvents.push(newEvent);
  populateYearFilter(allEvents);
  eventForm.reset();
  updateView();
});

function updateView() {
  const filtered = filterEvents(allEvents);
  renderEvents(filtered);
}

function filterEvents(events) {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const type = typeFilter.value;
  const year = yearFilter.value;

  return events.filter((event) => {
    const matchesSearch =
      !searchTerm ||
      event.name.toLowerCase().includes(searchTerm) ||
      event.location.toLowerCase().includes(searchTerm);
    const matchesType = type === "all" || event.type === type;
    const matchesYear = year === "all" || event.date.startsWith(year);
    return matchesSearch && matchesType && matchesYear;
  });
}

function renderEvents(events) {
  eventGrid.innerHTML = "";

  if (!events.length) {
    eventGrid.innerHTML = "<p>Geen events gevonden met deze filters.</p>";
  }

  events
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((event) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <span class="tag">${labelForType(event.type)}</span>
        <h3>${event.name}</h3>
        <div class="meta">
          <span>📅 ${formatDate(event.date)}</span>
          <span>📍 ${event.location}</span>
        </div>
        ${event.photo ? `<img class="photo" src="${event.photo}" alt="Foto van ${event.name}" />` : ""}
        <p>${event.notes || ""}</p>
        <div class="links">
          ${
            event.setlist
              ? `<a href="${event.setlist}" target="_blank" rel="noreferrer">Setlist.fm</a>`
              : ""
          }
        </div>
      `;
      eventGrid.appendChild(card);
    });

  updateStats(events);
}

function updateStats(events) {
  totalCount.textContent = events.length;
  const musicEvents = events.filter((event) => event.type === "concert" || event.type === "festival");
  musicCount.textContent = musicEvents.length;
  otherCount.textContent = events.length - musicEvents.length;
}

function populateYearFilter(events) {
  const years = new Set(events.map((event) => event.date.slice(0, 4)));
  const sortedYears = Array.from(years).sort((a, b) => b.localeCompare(a));
  yearFilter.innerHTML = "<option value=\"all\">Alle jaren</option>";
  sortedYears.forEach((year) => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearFilter.appendChild(option);
  });
}

function labelForType(type) {
  const map = {
    concert: "Concert",
    festival: "Festival",
    comedy: "Comedy",
    theater: "Theater",
    other: "Overig",
  };
  return map[type] || "Overig";
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("nl-NL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function loadCustomEvents() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Kon lokale events niet laden", error);
    return [];
  }
}

function saveCustomEvents(events) {
  localStorage.setItem(storageKey, JSON.stringify(events));
}

function buildEventFromForm() {
  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const type = document.getElementById("eventType").value;
  const location = document.getElementById("eventLocation").value.trim();
  const setlist = document.getElementById("eventSetlist").value.trim();
  const notes = document.getElementById("eventNotes").value.trim();

  return new Promise((resolve) => {
    if (eventPhoto.files && eventPhoto.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          id: `${date}-${name.replace(/\s+/g, "-")}`,
          name,
          date,
          type,
          location,
          setlist,
          notes,
          photo: reader.result,
        });
      };
      reader.readAsDataURL(eventPhoto.files[0]);
    } else {
      resolve({
        id: `${date}-${name.replace(/\s+/g, "-")}`,
        name,
        date,
        type,
        location,
        setlist,
        notes,
        photo: "",
      });
    }
  });
}
