import fs from "node:fs";
import path from "node:path";

const EVENTS_FILE = path.resolve("data/events.json");
const raw = fs.readFileSync(EVENTS_FILE, "utf8");
const events = JSON.parse(raw);

if (!Array.isArray(events)) {
  throw new Error("data/events.json deve ser um array JSON.");
}

const required = ["id", "title", "category", "format", "startDate", "location", "organizer", "description"];
const seenIds = new Set();

for (const [index, ev] of events.entries()) {
  if (!ev || typeof ev !== "object") {
    throw new Error(`Item #${index} não é um objeto válido.`);
  }
  for (const field of required) {
    if (typeof ev[field] !== "string" || !ev[field].trim()) {
      throw new Error(`Evento "${ev.id || index}" sem o campo obrigatório "${field}".`);
    }
  }
  if (seenIds.has(ev.id)) {
    throw new Error(`ID duplicado encontrado: "${ev.id}".`);
  }
  seenIds.add(ev.id);

  if (Number.isNaN(new Date(ev.startDate).getTime())) {
    throw new Error(`Evento "${ev.id}" com startDate inválida: "${ev.startDate}".`);
  }
}

console.log(`OK: ${events.length} evento(s) validado(s) em data/events.json.`);
