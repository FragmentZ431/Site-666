import { supabase } from "./supabase-client.js";

const statusLabels = {
  pending: "En attente",
  successful: "Réussie",
  failed: "Échouée",
  refused: "Refusée"
};

function make(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined && value !== null) node.textContent = String(value);
  return node;
}

function emptyMessage(container, message) {
  const note = make("p", "data-note", message);
  container.replaceChildren(note);
}

async function loadDossiers() {
  const container = document.querySelector("#docs");
  if (!container) return;

  const { data, error } = await supabase
    .from("dossiers")
    .select("id, reference, title, category, summary, classification, published_at")
    .eq("is_published", true)
    .eq("visibility", "public")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Chargement des dossiers impossible:", error.message);
    return;
  }
  if (!data?.length) return;

  const fragment = document.createDocumentFragment();
  for (const dossier of data) {
    const card = make("article", "card");
    card.append(make("span", "tag public", "Diffusion publique"));
    if (dossier.reference) card.append(make("div", "code", dossier.reference));
    card.append(make("h3", "", dossier.title));
    if (dossier.category) card.append(make("p", "data-category", dossier.category));
    card.append(make("p", "", dossier.summary || ""));
    if (dossier.classification) card.append(make("small", "data-classification", dossier.classification));
    fragment.append(card);
  }
  container.replaceChildren(fragment);
}

async function loadMissions() {
  const container = document.querySelector("#ops");
  if (!container) return;

  const { data: missions, error } = await supabase
    .from("missions")
    .select("id, reference, title, objective, area, status, conclusion, mia_count, kia_count, started_at, ended_at")
    .eq("is_published", true)
    .eq("visibility", "public")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Chargement des opérations impossible:", error.message);
    return;
  }
  if (!missions?.length) return;

  const ids = missions.map((mission) => mission.id);
  const { data: reports, error: reportsError } = await supabase
    .from("mission_reports")
    .select("id, mission_id, title, kind, content, created_at")
    .in("mission_id", ids)
    .eq("is_published", true)
    .eq("visibility", "public")
    .order("created_at", { ascending: false });

  if (reportsError) console.error("Chargement des rapports impossible:", reportsError.message);

  const fragment = document.createDocumentFragment();
  for (const mission of missions) {
    const card = make("article", "card");
    card.append(make("span", "tag public", statusLabels[mission.status] || "Opération"));
    card.append(make("div", "code", mission.reference));
    card.append(make("h3", "", mission.title));
    if (mission.area) card.append(make("p", "data-area", "Zone : " + mission.area));
    if (mission.objective) card.append(make("p", "", mission.objective));
    if (mission.conclusion) card.append(make("p", "", mission.conclusion));

    const outcome = make("p", "data-outcome");
    outcome.textContent = "MIA : " + mission.mia_count + " · KIA : " + mission.kia_count;
    card.append(outcome);

    const missionReports = (reports || []).filter((report) => report.mission_id === mission.id);
    for (const report of missionReports) {
      const reportBox = make("div", "report-public");
      reportBox.append(make("h4", "", report.title));
      reportBox.append(make("p", "", report.content || ""));
      card.append(reportBox);
    }
    fragment.append(card);
  }
  container.replaceChildren(fragment);
}

async function loadDivisions() {
  const container = document.querySelector("#division-list");
  if (!container) return;

  const { data, error } = await supabase
    .from("divisions")
    .select("slug, code, title, summary")
    .eq("is_published", true)
    .eq("visibility", "public")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Chargement des divisions impossible:", error.message);
    return;
  }
  if (!data?.length) return;

  const routes = {
    hc: "division-hc.html",
    physique: "division-physique.html",
    psyche: "division-psyche.html",
    ptolemee: "division-ptolemee.html",
    pneuma: "division-pneuma.html",
    caulatica: "division-caulatica.html"
  };
  const fragment = document.createDocumentFragment();

  for (const division of data) {
    const href = routes[division.slug];
    const card = make(href ? "a" : "article", "card");
    if (href) card.href = href;
    if (division.code) card.append(make("div", "code", division.code));
    card.append(make("h3", "", division.title));
    card.append(make("p", "", division.summary || ""));
    if (href) card.append(make("span", "link", "Ouvrir la fiche →"));
    fragment.append(card);
  }
  container.replaceChildren(fragment);
}

async function loadDivisionDetail() {
  const slug = document.body.dataset.divisionSlug;
  if (!slug) return;

  const { data, error } = await supabase
    .from("divisions")
    .select("code, title, summary, body")
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("visibility", "public")
    .maybeSingle();

  if (error || !data) return;

  const heroTitle = document.querySelector(".hero h1");
  const lead = document.querySelector(".hero .lead");
  const panelTitle = document.querySelector("main .panel h3");
  const panelText = document.querySelector("main .panel > p");

  if (heroTitle) {
    heroTitle.replaceChildren(document.createTextNode(data.title + " "));
    const subtitle = make("span", "", "Fiche institutionnelle");
    heroTitle.append(subtitle);
  }
  if (lead) lead.textContent = data.summary || "";
  if (panelTitle) panelTitle.textContent = data.title;
  if (panelText) panelText.textContent = data.body || data.summary || "";
}


async function loadSitePage() {
  const slug = document.body.dataset.pageSlug;
  if (!slug) return;

  const { data, error } = await supabase
    .from("site_pages")
    .select("title, eyebrow, lead, body")
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("visibility", "public")
    .maybeSingle();

  if (error || !data) return;

  const eyebrow = document.querySelector(".hero .eyebrow");
  const title = document.querySelector(".hero h1");
  const lead = document.querySelector(".hero .lead");

  if (eyebrow && data.eyebrow) eyebrow.textContent = data.eyebrow;
  if (title && data.title) title.textContent = data.title;
  if (lead && data.lead) lead.textContent = data.lead;

  if (data.body) {
    const section = make("section", "cms-page-content");
    const wrap = make("div", "wrap");
    const panel = make("article", "panel");
    const paragraph = make("p", "", data.body);
    panel.append(paragraph);
    wrap.append(panel);
    section.append(wrap);
    const main = document.querySelector("main");
    if (main) main.append(section);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadDossiers();
  loadMissions();
  loadDivisions();
  loadDivisionDetail();
  loadSitePage();
});
