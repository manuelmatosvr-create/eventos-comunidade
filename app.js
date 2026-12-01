// Preenchido para o repositório no GitHub (ou detectado automaticamente em *.github.io)
const REPO_OWNER = "manuelmatosvr-create";
const REPO_NAME = "eventos-comunidade";

const CATEGORIES = [
  "Todas",
  "Social & Comunidade",
  "Música & Cultura",
  "Tecnologia",
  "Esportes & Bem-estar",
  "Gastronomia",
  "Educação & Workshops",
  "Outro"
];

const FALLBACK_EVENTS = [
  {
    id: "encontro-musica-independente-2026-12-12",
    title: "Encontro de Música Independente na Praça",
    category: "Música & Cultura",
    format: "Presencial",
    startDate: "2026-12-12T17:00",
    endDate: "2026-12-12T22:00",
    location: "Praça das Artes - Centro",
    organizer: "Coletivo Som na Praça",
    externalLink: "https://www.facebook.com/events/",
    description:
      "Tarde de música autoral ao ar livre com bandas locais, feira de vinil e praça de alimentação colaborativa. Entrada gratuita.",
    submittedBy: "comunidade"
  },
  {
    id: "meetup-projetos-abertos-2026-12-18",
    title: "Meetup Online: Criando Comunidades com Código Aberto",
    category: "Tecnologia",
    format: "Online",
    startDate: "2026-12-18T19:30",
    endDate: "2026-12-18T21:00",
    location: "Transmissão ao vivo (Link após inscrição)",
    organizer: "Rede Dev Aberta",
    description:
      "Bate-papo prático sobre como usar repositórios no GitHub, GitHub Pages e Actions para organizar agendas comunitárias.",
    submittedBy: "comunidade"
  }
];

const STORAGE_INTERESTED = "eventos_hub_interested_v1";
const STORAGE_LOCAL_DRAFTS = "eventos_hub_local_drafts_v1";

const state = {
  events: [],
  view: "upcoming",
  format: "all",
  category: "Todas",
  search: "",
  interestedIds: new Set(JSON.parse(localStorage.getItem(STORAGE_INTERESTED) || "[]")),
  selectedEvent: null
};

const CATEGORY_GRADIENTS = {
  "Música & Cultura": "linear-gradient(135deg, #6a11cb, #2575fc)",
  "Tecnologia": "linear-gradient(135deg, #0f2027, #2c5364)",
  "Social & Comunidade": "linear-gradient(135deg, #1877f2, #00c6ff)",
  "Esportes & Bem-estar": "linear-gradient(135deg, #11998e, #38ef7d)",
  "Gastronomia": "linear-gradient(135deg, #f12711, #f5af19)",
  "Educação & Workshops": "linear-gradient(135deg, #4b6cb7, #182848)",
  "Outro": "linear-gradient(135deg, #5c258d, #4389a2)"
};

function detectGitHubRepo() {
  if (REPO_OWNER && REPO_NAME) {
    return { owner: REPO_OWNER, repo: REPO_NAME };
  }
  const host = window.location.hostname;
  const parts = window.location.pathname.split("/").filter(Boolean);
  if (host.endsWith(".github.io")) {
    const owner = host.replace(".github.io", "");
    const repo = parts[0] || `${owner}.github.io`;
    return { owner, repo };
  }
  return null;
}

function safeUrl(raw) {
  if (!raw) return "";
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function parseDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatBadgeParts(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return { month: "---", day: "--" };
  const month = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  const day = String(d.getDate()).padStart(2, "0");
  return { month, day };
}

function formatEventDate(startStr, endStr) {
  const start = parseDate(startStr);
  if (!start) return startStr;
  const datePart = start.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  const timePart = start.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (endStr) {
    const end = parseDate(endStr);
    if (end) {
      const endTime = end.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      return `${datePart} • ${timePart} – ${endTime}`;
    }
  }
  return `${datePart} • ${timePart}`;
}

function isPastEvent(ev) {
  const ref = parseDate(ev.endDate || ev.startDate);
  if (!ref) return false;
  return ref.getTime() < Date.now();
}

function saveInterested() {
  localStorage.setItem(STORAGE_INTERESTED, JSON.stringify([...state.interestedIds]));
}

function toggleInterest(eventId) {
  if (state.interestedIds.has(eventId)) {
    state.interestedIds.delete(eventId);
  } else {
    state.interestedIds.add(eventId);
  }
  saveInterested();
  render();
  if (state.selectedEvent && state.selectedEvent.id === eventId) {
    updateModalInterestButton(eventId);
  }
}

function getLocalDrafts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_LOCAL_DRAFTS) || "[]");
  } catch {
    return [];
  }
}

async function loadEvents() {
  let loaded = [];
  try {
    const res = await fetch("./data/events.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    loaded = await res.json();
  } catch {
    loaded = FALLBACK_EVENTS;
    if (window.location.protocol === "file:") {
      document.getElementById("localBanner").classList.remove("hidden");
    }
  }

  const drafts = getLocalDrafts();
  state.events = [...loaded, ...drafts].sort((a, b) =>
    String(a.startDate).localeCompare(String(b.startDate))
  );
  render();
}

function getFilteredEvents() {
  const q = state.search.trim().toLowerCase();
  return state.events.filter((ev) => {
    const past = isPastEvent(ev);
    if (state.view === "upcoming" && past) return false;
    if (state.view === "past" && !past) return false;
    if (state.view === "interested" && !state.interestedIds.has(ev.id)) return false;

    if (state.format !== "all" && ev.format !== state.format) return false;
    if (state.category !== "Todas" && ev.category !== state.category) return false;

    if (q) {
      const hay = `${ev.title} ${ev.location} ${ev.organizer} ${ev.description} ${ev.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function createCoverContent(ev, container) {
  container.innerHTML = "";
  const imgUrl = safeUrl(ev.coverImage);
  if (imgUrl) {
    const img = document.createElement("img");
    img.src = imgUrl;
    img.alt = ev.title;
    img.loading = "lazy";
    container.appendChild(img);
  } else {
    container.style.background = CATEGORY_GRADIENTS[ev.category] || CATEGORY_GRADIENTS["Outro"];
    const ph = document.createElement("div");
    ph.className = "cover-placeholder";
    ph.textContent = ev.category || "Evento";
    container.appendChild(ph);
  }
}

function renderCounts() {
  const upcomingCount = state.events.filter((e) => !isPastEvent(e)).length;
  const pastCount = state.events.filter((e) => isPastEvent(e)).length;
  const interestedCount = state.events.filter((e) => state.interestedIds.has(e.id)).length;

  document.getElementById("countUpcoming").textContent = upcomingCount;
  document.getElementById("countPast").textContent = pastCount;
  document.getElementById("countInterested").textContent = interestedCount;
}

function renderCategories() {
  const container = document.getElementById("categoryFilters");
  container.innerHTML = "";
  for (const cat of CATEGORIES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip${state.category === cat ? " active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.category = cat;
      render();
    });
    container.appendChild(btn);
  }
}

function render() {
  renderCounts();
  renderCategories();

  const titles = {
    upcoming: "Próximos eventos",
    interested: "Eventos com seu interesse",
    past: "Eventos passados"
  };
  document.getElementById("viewHeading").textContent = titles[state.view];

  const items = getFilteredEvents();
  document.getElementById("resultsMeta").textContent =
    `${items.length} ${items.length === 1 ? "evento encontrado" : "eventos encontrados"}`;

  const grid = document.getElementById("eventsGrid");
  const empty = document.getElementById("emptyState");
  grid.innerHTML = "";

  if (items.length === 0) {
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  for (const ev of items) {
    const card = document.createElement("article");
    card.className = "event-card";
    card.addEventListener("click", () => openEventModal(ev));

    const cover = document.createElement("div");
    cover.className = "event-cover";
    createCoverContent(ev, cover);

    const badgeParts = formatBadgeParts(ev.startDate);
    const dateBadge = document.createElement("div");
    dateBadge.className = "date-badge";
    const m = document.createElement("div");
    m.className = "month";
    m.textContent = badgeParts.month;
    const d = document.createElement("div");
    d.className = "day";
    d.textContent = badgeParts.day;
    dateBadge.append(m, d);
    cover.appendChild(dateBadge);

    const body = document.createElement("div");
    body.className = "event-body";

    const dateLine = document.createElement("div");
    dateLine.className = "event-date-text";
    dateLine.textContent = formatEventDate(ev.startDate, ev.endDate);

    const title = document.createElement("h3");
    title.className = "event-title";
    title.textContent = ev.title;

    const loc = document.createElement("div");
    loc.className = "event-location";
    loc.textContent = `📍 ${ev.location}`;

    const org = document.createElement("div");
    org.className = "event-organizer";
    org.textContent = `Organizado por ${ev.organizer}`;

    const badges = document.createElement("div");
    badges.className = "badge-row";
    for (const label of [ev.format, ev.category, ev.isLocalDraft ? "Rascunho local" : null].filter(Boolean)) {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = label;
      badges.appendChild(b);
    }

    body.append(dateLine, title, loc, org, badges);

    const footer = document.createElement("div");
    footer.className = "event-footer";

    const interestBtn = document.createElement("button");
    interestBtn.type = "button";
    const isInterested = state.interestedIds.has(ev.id);
    interestBtn.className = `btn ${isInterested ? "btn-primary interested" : "btn-secondary"}`;
    interestBtn.textContent = isInterested ? "✓ Tenho interesse" : "★ Tenho interesse";
    interestBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleInterest(ev.id);
    });

    footer.appendChild(interestBtn);
    card.append(cover, body, footer);
    grid.appendChild(card);
  }
}

function updateModalInterestButton(eventId) {
  const btn = document.getElementById("modalInterestBtn");
  const isInterested = state.interestedIds.has(eventId);
  btn.textContent = isInterested ? "✓ Tenho interesse" : "★ Tenho interesse";
  btn.classList.toggle("interested", isInterested);
}

function openEventModal(ev) {
  state.selectedEvent = ev;
  const modal = document.getElementById("eventModal");

  createCoverContent(ev, document.getElementById("modalCover"));

  const badges = document.getElementById("modalBadges");
  badges.innerHTML = "";
  for (const text of [ev.format, ev.category]) {
    const span = document.createElement("span");
    span.className = "badge";
    span.textContent = text;
    badges.appendChild(span);
  }

  document.getElementById("modalDate").textContent = formatEventDate(ev.startDate, ev.endDate);
  document.getElementById("modalTitle").textContent = ev.title;
  document.getElementById("modalLocation").textContent = ev.location;
  document.getElementById("modalOrganizer").textContent = ev.organizer;
  document.getElementById("modalDescription").textContent = ev.description;

  updateModalInterestButton(ev.id);

  const ext = document.getElementById("modalExternalLink");
  const link = safeUrl(ev.externalLink);
  if (link) {
    ext.href = link;
    ext.classList.remove("hidden");
  } else {
    ext.classList.add("hidden");
  }

  modal.showModal();
}

function toIcsDate(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return "";
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function downloadIcs(ev) {
  const start = toIcsDate(ev.startDate);
  const end = toIcsDate(ev.endDate) || start;
  const escapeIcs = (s) => String(s || "").replace(/[\\,;]/g, "\\$&").replace(/\n/g, "\\n");
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Eventos Comunidade//PT",
    "BEGIN:VEVENT",
    `UID:${ev.id}@eventos-comunidade`,
    `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(ev.title)}`,
    `LOCATION:${escapeIcs(ev.location)}`,
    `DESCRIPTION:${escapeIcs(ev.description)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${ev.id}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function openCreateModal() {
  const repo = detectGitHubRepo();
  const linkEl = document.getElementById("githubIssueLink");
  const hintEl = document.getElementById("repoHint");

  if (repo) {
    linkEl.href = `https://github.com/${repo.owner}/${repo.repo}/issues/new?template=novo-evento.yml`;
    linkEl.classList.remove("hidden");
    hintEl.classList.add("hidden");
  } else {
    linkEl.href = "https://github.com/new";
    hintEl.textContent =
      "Dica: quando publicar no GitHub Pages (seuusuario.github.io/seu-repo), o botão abrirá automaticamente o formulário de Issues do seu repositório.";
    hintEl.classList.remove("hidden");
  }
  document.getElementById("createModal").showModal();
}

function setupListeners() {
  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.view = tab.dataset.view;
      render();
    });
  });

  document.querySelectorAll("#formatFilters .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#formatFilters .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.format = chip.dataset.format;
      render();
    });
  });

  document.getElementById("createEventBtn").addEventListener("click", openCreateModal);
  document.getElementById("emptyCreateBtn").addEventListener("click", openCreateModal);

  document.getElementById("closeEventModal").addEventListener("click", () => {
    document.getElementById("eventModal").close();
  });
  document.getElementById("closeCreateModal").addEventListener("click", () => {
    document.getElementById("createModal").close();
  });

  document.getElementById("modalInterestBtn").addEventListener("click", () => {
    if (state.selectedEvent) toggleInterest(state.selectedEvent.id);
  });

  document.getElementById("modalCalendarBtn").addEventListener("click", () => {
    if (state.selectedEvent) downloadIcs(state.selectedEvent);
  });

  document.getElementById("modalShareBtn").addEventListener("click", async () => {
    if (!state.selectedEvent) return;
    const ev = state.selectedEvent;
    const text = `${ev.title}\n📅 ${formatEventDate(ev.startDate, ev.endDate)}\n📍 ${ev.location}\n${ev.externalLink || window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById("modalShareBtn");
      btn.textContent = "Copiado!";
      setTimeout(() => (btn.textContent = "Copiar resumo"), 1800);
    } catch {
      alert(text);
    }
  });

  document.getElementById("localEventForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const title = String(fd.get("title") || "").trim();
    const startDate = String(fd.get("startDate") || "").trim();
    const draft = {
      id: `local-${Date.now()}`,
      title,
      startDate,
      format: String(fd.get("format") || "Presencial"),
      category: String(fd.get("category") || "Social & Comunidade"),
      organizer: String(fd.get("organizer") || "").trim(),
      location: String(fd.get("location") || "").trim(),
      externalLink: safeUrl(String(fd.get("externalLink") || "")),
      description: String(fd.get("description") || "").trim(),
      isLocalDraft: true
    };
    const drafts = [draft, ...getLocalDrafts()];
    localStorage.setItem(STORAGE_LOCAL_DRAFTS, JSON.stringify(drafts));
    e.target.reset();
    document.getElementById("createModal").close();
    loadEvents();
  });
}

setupListeners();
loadEvents();
