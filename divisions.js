import { supabase } from "./supabase-client.js";

const fallbackDivisions = [
  {slug:"hc",code:"HC / DIRECTION",title:"Haut Commandement",summary:"Direction générale, coordination institutionnelle et supervision des structures.",body:"Le Haut Commandement assure la direction générale et la coordination institutionnelle de la Coalition. Cette présentation sera complétée par les informations validées par l'administration."},
  {slug:"physique",code:"PHYSIQUE / ACTION",title:"Division PHYSIQUE",summary:"Composante associée aux interventions et à la réponse aux menaces anormales.",body:"La division PHYSIQUE est présentée comme une composante liée aux interventions et à la réponse aux menaces anormales. Les missions, services et responsabilités détaillés seront ajoutés par l'administration."},
  {slug:"psyche",code:"PSYCHÉ / RELATIONS",title:"Division PSYCHÉ",summary:"Composante associée aux relations, aux contacts et aux interactions diplomatiques.",body:"La division PSYCHÉ est présentée comme une composante liée aux relations, aux contacts et aux interactions diplomatiques. Les missions, services et responsabilités détaillés seront ajoutés par l'administration."},
  {slug:"ptolemee",code:"PTOLÉMÉE / SOUTIEN",title:"Division PTOLÉMÉE",summary:"Composante associée au soutien, à la logistique et aux ressources techniques.",body:"La division PTOLÉMÉE est présentée comme une composante liée au soutien, à la logistique et aux ressources techniques. Les missions, services et responsabilités détaillés seront ajoutés par l'administration."},
  {slug:"pneuma",code:"PNEUMA / RENSEIGNEMENT",title:"Division PNEUMA",summary:"Composante associée au renseignement et à l'analyse des informations sensibles.",body:"La division PNEUMA est présentée comme une composante liée au renseignement et à l'analyse des informations sensibles. Les missions, services et responsabilités détaillés seront ajoutés par l'administration."},
  {slug:"caulatica",code:"CAULATICA / INFORMATION",title:"Division CAULATICA",summary:"Composante associée à la gestion de l'information et à la préservation du secret.",body:"La division CAULATICA est présentée comme une composante liée à la gestion de l'information et à la préservation du secret. Les missions, services et responsabilités détaillés seront ajoutés par l'administration."}
];

const container = document.querySelector("#division-list");
if (container) {
  const modal = document.createElement("div");
  modal.className = "division-modal";
  modal.id = "division-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <section class="division-dialog" role="dialog" aria-modal="true" aria-labelledby="division-modal-title">
      <button class="division-close" type="button" aria-label="Fermer la fenêtre">×</button>
      <div class="division-dialog-inner">
        <div class="kicker" id="division-modal-code"></div>
        <h2 id="division-modal-title"></h2>
        <p class="division-description" id="division-modal-description"></p>
        <div class="division-detail">
          <h3>Informations complémentaires</h3>
          <p id="division-modal-body"></p>
        </div>
        <p class="division-modal-note">DIFFUSION PUBLIQUE · FICHE INSTITUTIONNELLE</p>
      </div>
    </section>`;
  document.body.append(modal);

  const closeButton = modal.querySelector(".division-close");
  const titleNode = modal.querySelector("#division-modal-title");
  const codeNode = modal.querySelector("#division-modal-code");
  const descriptionNode = modal.querySelector("#division-modal-description");
  const bodyNode = modal.querySelector("#division-modal-body");
  let previousFocus = null;

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    previousFocus?.focus();
  }

  function openModal(division, trigger) {
    previousFocus = trigger;
    codeNode.textContent = division.code || "COMPOSANTE";
    titleNode.textContent = division.title || "Division";
    descriptionNode.textContent = division.summary || "Aucune présentation publique n'est disponible.";
    bodyNode.textContent = division.body || division.summary || "Aucune information complémentaire publiée.";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeButton.focus();
  }

  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  function render(divisions) {
    container.replaceChildren();
    for (const division of divisions) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "card division-card";
      card.setAttribute("aria-haspopup", "dialog");
      const code = document.createElement("span");
      code.className = "code";
      code.textContent = division.code || "COMPOSANTE";
      const title = document.createElement("h3");
      title.textContent = division.title || "Division";
      const summary = document.createElement("p");
      summary.textContent = division.summary || "Aucune présentation publique disponible.";
      const open = document.createElement("span");
      open.className = "division-open";
      open.textContent = "Consulter la fiche →";
      card.append(code, title, summary, open);
      card.addEventListener("click", () => openModal(division, card));
      container.append(card);
    }
  }

  render(fallbackDivisions);

  const { data, error } = await supabase
    .from("divisions")
    .select("slug,code,title,summary,body")
    .eq("is_published", true)
    .eq("visibility", "public")
    .order("sort_order", { ascending: true });

  if (!error && Array.isArray(data) && data.length) {
    const known = new Map(fallbackDivisions.map(item => [item.slug, item]));
    const merged = data.map(item => ({...known.get(item.slug), ...item}));
    render(merged);
  } else if (error) {
    console.warn("Les divisions utilisent les textes de présentation intégrés :", error.message);
  }
}
