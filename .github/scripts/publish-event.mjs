import fs from "node:fs";
import path from "node:path";

const EVENTS_FILE = path.resolve("data/events.json");

function parseIssueSections(markdown) {
  const sections = {};
  const lines = (markdown || "").replace(/\r\n/g, "\n").split("\n");
  let currentHeader = null;
  let buffer = [];

  for (const line of lines) {
    const match = line.match(/^###\s+(.+?)\s*$/);
    if (match) {
      if (currentHeader !== null) {
        sections[currentHeader] = buffer.join("\n").trim();
      }
      currentHeader = match[1];
      buffer = [];
    } else if (currentHeader !== null) {
      buffer.push(line);
    }
  }

  if (currentHeader !== null) {
    sections[currentHeader] = buffer.join("\n").trim();
  }

  for (const [key, value] of Object.entries(sections)) {
    if (!value || value === "_No response_") {
      sections[key] = "";
    }
  }
  return sections;
}

function normalizeDateTime(raw) {
  const value = (raw || "").trim();
  if (!value) return "";
  const match = value.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
  if (!match) {
    throw new Error(`Data inválida "${value}". Use o formato AAAA-MM-DD HH:MM.`);
  }
  const time = match[2] || "00:00";
  const iso = `${match[1]}T${time}`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Data inválida "${value}".`);
  }
  return iso;
}

function normalizeHttpUrl(raw) {
  const value = (raw || "").trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "";
    }
    return url.toString();
  } catch {
    return "";
  }
}

function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

const body = process.env.ISSUE_BODY || "";
const author = process.env.ISSUE_AUTHOR || "comunidade";
const issueNumber = process.env.ISSUE_NUMBER || "";
const issueUrl = process.env.ISSUE_URL || "";

const sections = parseIssueSections(body);

const title = sections["Nome do evento"];
const category = sections["Categoria"] || "Social & Comunidade";
const format = sections["Formato"] || "Presencial";
const startDate = normalizeDateTime(sections["Data e hora de início (AAAA-MM-DD HH:MM)"]);
const endDate = normalizeDateTime(sections["Data e hora de término (opcional, AAAA-MM-DD HH:MM)"]);
const location = sections["Local ou Plataforma"];
const organizer = sections["Organizador(a)"];
const externalLink = normalizeHttpUrl(sections["Link do evento (Facebook, Sympla, Instagram, site, etc.)"]);
const coverImage = normalizeHttpUrl(sections["URL da imagem de capa (opcional)"]);
const description = sections["Descrição do evento"];

if (!title || !startDate || !location || !organizer || !description) {
  throw new Error("Campos obrigatórios ausentes na issue de evento.");
}

const existing = fs.existsSync(EVENTS_FILE)
  ? JSON.parse(fs.readFileSync(EVENTS_FILE, "utf8"))
  : [];

const datePart = startDate.slice(0, 10);
const baseId = `${slugify(title)}-${datePart}`;
let id = baseId;
if (existing.some((ev) => ev.id === id)) {
  id = issueNumber ? `${baseId}-issue-${issueNumber}` : `${baseId}-${Date.now()}`;
}

const newEvent = {
  id,
  title,
  category,
  format,
  startDate,
  ...(endDate ? { endDate } : {}),
  location,
  organizer,
  ...(externalLink ? { externalLink } : {}),
  ...(coverImage ? { coverImage } : {}),
  description,
  submittedBy: author,
  ...(issueUrl ? { issueUrl } : {}),
  createdAt: new Date().toISOString()
};

const updated = [newEvent, ...existing].sort((a, b) =>
  a.startDate.localeCompare(b.startDate)
);

fs.mkdirSync(path.dirname(EVENTS_FILE), { recursive: true });
fs.writeFileSync(EVENTS_FILE, JSON.stringify(updated, null, 2) + "\n", "utf8");

if (process.env.GITHUB_OUTPUT) {
  const safeTitle = title.replace(/\r?\n/g, " ");
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `event_title=${safeTitle}\n`, "utf8");
}

console.log(`Evento adicionado com sucesso: ${id}`);
