import { supabase } from "./supabase-client.js";

const entitySelect = document.querySelector("#content-type");
const form = document.querySelector("#content-form");
const list = document.querySelector("#content-list");
const message = document.querySelector("#admin-message");
const missionSelect = document.querySelector('[name="mission_id"]');
let editingId = null;

const configs = {
  site_pages: { label:"Page", fields:["slug","title","eyebrow","lead","body","is_published","visibility"] },
  divisions: { label:"Division", fields:["slug","code","title","summary","body","is_published","visibility","sort_order"] },
  dossiers: { label:"Dossier", fields:["reference","title","category","summary","body","classification","is_published","visibility"] },
  missions: { label:"Mission", fields:["reference","title","objective","area","status","conclusion","mia_count","kia_count","is_published","visibility","started_at","ended_at"] },
  mission_reports: { label:"Rapport", fields:["mission_id","title","kind","content","is_published","visibility"] }
};

const labels = {
  slug:"Identifiant URL", title:"Titre", eyebrow:"Rubrique", lead:"Introduction",
  body:"Contenu", is_published:"Publié", visibility:"Diffusion",
  code:"Code", summary:"Résumé", sort_order:"Ordre d'affichage",
  reference:"Référence", category:"Catégorie", classification:"Classification",
  objective:"Objectif", area:"Zone / secteur", status:"Statut",
  conclusion:"Conclusion", mia_count:"Nombre MIA", kia_count:"Nombre KIA",
  started_at:"Début", ended_at:"Fin", mission_id:"Mission associée",
  kind:"Type de rapport", content:"Texte du rapport"
};

const options = {
  visibility:[["public","Public"],["restricted","Restreint"],["confidential","Confidentiel"]],
  status:[["pending","En attente"],["successful","Réussie"],["failed","Échouée"],["refused","Refusée"]],
  kind:[["intermediate","Intermédiaire"],["final","Final"],["incident","Incident"],["debrief","Débriefing"]]
};

function show(text, error=false) {
  if (!message) return;
  message.textContent=text;
  message.dataset.state=error?"error":"info";
}

function fieldNode(name) {
  const label=document.createElement("label");
  label.className="admin-field";
  const caption=document.createElement("span");
  caption.textContent=labels[name]||name;
  label.append(caption);

  let input;
  if (name==="body" || name==="summary" || name==="lead" || name==="objective" || name==="conclusion" || name==="content") {
    input=document.createElement("textarea");
    input.rows=name==="body"||name==="content"?7:3;
  } else if (name==="is_published") {
    input=document.createElement("input");
    input.type="checkbox";
  } else if (name==="visibility" || name==="status" || name==="kind") {
    input=document.createElement("select");
    for (const [value,text] of options[name]) {
      const option=document.createElement("option");
      option.value=value; option.textContent=text; input.append(option);
    }
  } else if (name==="mission_id") {
    input=document.createElement("select");
    input.innerHTML='<option value="">Chargement des missions...</option>';
    loadMissionOptions(input);
  } else {
    input=document.createElement("input");
    input.type=name.endsWith("_at")?"datetime-local":(["mia_count","kia_count","sort_order"].includes(name)?"number":"text");
  }
  input.name=name;
  if (name==="is_published") input.checked=false;
  label.append(input);
  if (name==="content") {
    const suggestions=document.createElement("div");
    suggestions.className="report-suggestions";
    const snippets=[
      ["Contexte","Contexte de l'opération :\n"],
      ["Déroulement","Déroulement des événements :\n"],
      ["Bilan","Bilan de la mission :\n"],
      ["Éléments notables","Éléments notables :\n"],
      ["Conclusion","Conclusion :\n"]
    ];
    for (const [labelText,snippet] of snippets) {
      const button=document.createElement("button");
      button.type="button";
      button.className="button secondary";
      button.textContent=labelText;
      button.addEventListener("click",()=>{
        input.setRangeText(snippet,input.selectionStart,input.selectionEnd,"end");
        input.focus();
      });
      suggestions.append(button);
    }
    label.append(suggestions);
  }
  return label;
}

async function loadMissionOptions(select) {
  const {data,error}=await supabase.from("missions").select("id,reference,title").order("created_at",{ascending:false});
  select.replaceChildren();
  const first=document.createElement("option");
  first.value=""; first.textContent="Sélectionner une mission"; select.append(first);
  if (error) return;
  for (const item of data||[]) {
    const option=document.createElement("option");
    option.value=item.id; option.textContent=item.reference+" — "+item.title; select.append(option);
  }
}

function renderFields() {
  const type=entitySelect.value;
  form.replaceChildren();
  if (!configs[type]) return;
  for (const name of configs[type].fields) form.append(fieldNode(name));
  const actions=document.createElement("div");
  actions.className="admin-actions";
  const submit=document.createElement("button");
  submit.type="submit"; submit.className="button"; submit.textContent="Enregistrer le contenu";
  const reset=document.createElement("button");
  reset.type="reset"; reset.className="button secondary"; reset.textContent="Vider le formulaire";
  actions.append(submit,reset); form.append(actions);
}

async function refreshList() {
  const type=entitySelect.value;
  if (!configs[type]) return;
  const columns=configs[type].fields.filter(f=>!["body","content","objective","conclusion","lead","summary"].includes(f)).join(",");
  const {data,error}=await supabase.from(type).select("id,"+columns+",created_at").order("created_at",{ascending:false}).limit(30);
  list.replaceChildren();
  if (error) { show("Chargement impossible : "+error.message,true); return; }
  if (!data?.length) {
    const p=document.createElement("p"); p.textContent="Aucun contenu enregistré dans cette rubrique."; list.append(p); return;
  }
  for (const item of data) {
    const row=document.createElement("article"); row.className="admin-record";
    const title=document.createElement("strong");
    title.textContent=item.title||item.reference||item.slug||item.id;
    const meta=document.createElement("small");
    meta.textContent=(item.visibility||"")+(item.is_published?" · Publié":" · Brouillon");
    const edit=document.createElement("button");
    edit.type="button"; edit.className="button secondary"; edit.textContent="Modifier";
    edit.addEventListener("click",async()=>{
      const {data:record,error:readError}=await supabase.from(type).select("*").eq("id",item.id).single();
      if (readError) { show("Impossible de charger cet élément : "+readError.message,true); return; }
      editingId=item.id;
      for (const [key,value] of Object.entries(record)) {
        const input=form.elements.namedItem(key);
        if (!input) continue;
        if (input.type==="checkbox") input.checked=Boolean(value);
        else if (input.type==="datetime-local") input.value=value?new Date(value).toISOString().slice(0,16):"";
        else input.value=value??"";
      }
      const submit=form.querySelector("button[type=submit]");
      if (submit) submit.textContent="Enregistrer les modifications";
      form.scrollIntoView({behavior:"smooth",block:"center"});
      show("Modification de : "+(record.title||record.reference||record.slug||"cet élément"));
    });
    const remove=document.createElement("button");
    remove.type="button"; remove.className="button secondary"; remove.textContent="Supprimer";
    remove.addEventListener("click",async()=>{
      if (!window.confirm("Supprimer définitivement cet élément ?")) return;
      const {error:deleteError}=await supabase.from(type).delete().eq("id",item.id);
      if (deleteError) show("Suppression refusée : "+deleteError.message,true);
      else {
        const {data:userData}=await supabase.auth.getUser();
        await supabase.from("audit_logs").insert({actor_id:userData.user?.id,action:"delete",entity_type:type,entity_id:item.id});
        show("Élément supprimé."); refreshList();
      }
    });
    row.append(title,meta,edit,remove); list.append(row);
  }
}

entitySelect?.addEventListener("change",()=>{renderFields();refreshList();});

form?.addEventListener("submit",async(event)=>{
  event.preventDefault();
  const type=entitySelect.value;
  if (!configs[type]) return;
  const payload={};
  for (const name of configs[type].fields) {
    const input=form.elements.namedItem(name);
    if (!input) continue;
    let value=input.type==="checkbox"?input.checked:input.value;
    if (input.type==="number") value=value===""?0:Number(value);
    if (input.type==="datetime-local") value=value?new Date(value).toISOString():null;
    if (name==="mission_id"&&!value) { show("Choisissez la mission associée.",true); return; }
    payload[name]=value;
  }
  const {data:userData}=await supabase.auth.getUser();
  const userId=userData.user?.id;
  payload.updated_by=userId;
  let result;
  if (editingId) {
    result=await supabase.from(type).update(payload).eq("id",editingId);
  } else {
    if (["dossiers","missions","mission_reports"].includes(type)) payload.created_by=userId;
    result=await supabase.from(type).insert(payload);
  }
  if (result.error) { show("Enregistrement refusé : "+result.error.message,true); return; }
  await supabase.from("audit_logs").insert({
    actor_id:userId,
    action:editingId?"update":"create",
    entity_type:type,
    entity_id:editingId||null
  });
  show(editingId?"Modifications enregistrées.":"Contenu enregistré.");
  editingId=null;
  form.reset();
  const submit=form.querySelector("button[type=submit]");
  if (submit) submit.textContent="Enregistrer le contenu";
  refreshList();
});

window.addEventListener("staff-authorized", () => refreshList());
supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session?.user) refreshList();
});

if (entitySelect) {
  entitySelect.value="site_pages";
  renderFields();
}
