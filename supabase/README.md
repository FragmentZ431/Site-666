# Connexion Supabase — Site-666

Projet Supabase : Zone-666  
Project ref : `wtpnefdxeinlkigyojdt`  
Région : `eu-west-1`

## Tables

- `site_pages` : pages éditoriales
- `divisions` : fiches des divisions
- `dossiers` : documentation déclassifiée
- `missions` : registre des opérations et statuts
- `mission_reports` : rapports liés aux missions
- `staff_members` : habilitations du personnel
- `audit_logs` : journal des actions du Staff

## Sécurité

- RLS activé sur toutes les tables.
- Les visiteurs anonymes ne peuvent lire que les contenus publiés avec la visibilité `public`.
- Les contenus `restricted` sont réservés au Staff habilité.
- Les contenus `confidential` sont réservés aux administrateurs ; un éditeur ne peut ni les lire ni les modifier.
- Les comptes authentifiés ne sont pas automatiquement membres du Staff.
- Les habilitations sont stockées dans `staff_members`, pas dans les métadonnées modifiables du profil.
- La clé `service_role` / secret key ne doit jamais être placée dans le dépôt ou le navigateur.

## Activation du Data API

Les projets Supabase créés après le 30 octobre 2026 n'exposent plus automatiquement les nouvelles tables à la Data API. Dans le Dashboard, ouvrir Integrations > Data API > Settings et autoriser le schéma `public` (ou exposer explicitement les tables listées ci-dessus). Les privilèges SQL et RLS sont déjà définis par les migrations.

## Premier compte administrateur

Aucun utilisateur Auth n'existait lors de l'installation. Créer le premier compte depuis le Dashboard Supabase, puis ajouter son UUID dans `public.staff_members` avec le rôle `admin`. Ne jamais activer une inscription publique pour contourner cette étape.

## Frontend

Le client du navigateur utilise uniquement l'URL du projet et sa clé publishable. La clé publishable est conçue pour être publique ; la sécurité dépend des politiques RLS.
