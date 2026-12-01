import { supabase } from "./supabase-client.js";

const form = document.querySelector("#staff-login");
const message = document.querySelector("#staff-message");
const dashboard = document.querySelector("#staff-session");
const logoutButton = document.querySelector("#staff-logout");

function showMessage(text, isError = false) {
  if (!message) return;
  message.textContent = text;
  message.dataset.state = isError ? "error" : "info";
}

async function verifyStaff(user) {
  const { data: member, error } = await supabase
    .from("staff_members")
    .select("role, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    showMessage("Impossible de vérifier les habilitations. Réessayez plus tard.", true);
    return false;
  }

  if (!member) {
    await supabase.auth.signOut();
    showMessage("Compte reconnu, mais aucune habilitation Staff n'est attribuée. Contactez l'administrateur du portail.", true);
    return false;
  }

  if (form) form.hidden = true;
  const loginPanel = document.querySelector("#staff-login-panel");
  if (loginPanel) loginPanel.hidden = true;
  window.dispatchEvent(new CustomEvent("staff-authorized", { detail: { role: member.role } }));
  if (dashboard) dashboard.hidden = false;
  const name = member.display_name || user.email || "Personnel habilité";
  const identity = dashboard?.querySelector("[data-staff-identity]");
  const role = dashboard?.querySelector("[data-staff-role]");
  if (identity) identity.textContent = name;
  if (role) role.textContent = member.role === "admin" ? "Administrateur" : "Éditeur";
  showMessage("Authentification validée. Habilitations vérifiées côté serveur.");
  return true;
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = form.querySelector('[name="email"]').value.trim();
    const password = form.querySelector('[name="password"]').value;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    showMessage("Vérification des identifiants...");

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      showMessage("Connexion refusée. Vérifiez vos identifiants ou l'état du compte.", true);
      submit.disabled = false;
      return;
    }

    const valid = await verifyStaff(data.user);
    if (!valid) await supabase.auth.signOut();
    submit.disabled = false;
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.reload();
  });
}

supabase.auth.getSession().then(async ({ data }) => {
  if (data.session?.user) await verifyStaff(data.session.user);
});
