drop policy if exists "staff read all pages" on public.site_pages;
drop policy if exists "staff manage pages" on public.site_pages;
create policy "staff reads nonconfidential pages" on public.site_pages
for select to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff inserts pages" on public.site_pages
for insert to authenticated
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff updates pages" on public.site_pages
for update to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'))
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff deletes pages" on public.site_pages
for delete to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));

drop policy if exists "staff read all divisions" on public.divisions;
drop policy if exists "staff manage divisions" on public.divisions;
create policy "staff reads nonconfidential divisions" on public.divisions
for select to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff inserts divisions" on public.divisions
for insert to authenticated
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff updates divisions" on public.divisions
for update to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'))
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff deletes divisions" on public.divisions
for delete to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));

drop policy if exists "staff read all dossiers" on public.dossiers;
drop policy if exists "staff manage dossiers" on public.dossiers;
create policy "staff reads nonconfidential dossiers" on public.dossiers
for select to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff inserts dossiers" on public.dossiers
for insert to authenticated
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff updates dossiers" on public.dossiers
for update to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'))
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff deletes dossiers" on public.dossiers
for delete to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));

drop policy if exists "staff reads all missions" on public.missions;
drop policy if exists "staff manages missions" on public.missions;
create policy "staff reads nonconfidential missions" on public.missions
for select to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff inserts missions" on public.missions
for insert to authenticated
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff updates missions" on public.missions
for update to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'))
with check ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));
create policy "staff deletes missions" on public.missions
for delete to authenticated
using ((select private.is_admin()) or ((select private.is_staff()) and visibility <> 'confidential'));

drop policy if exists "staff reads all reports" on public.mission_reports;
drop policy if exists "staff manages reports" on public.mission_reports;
create policy "staff reads nonconfidential reports" on public.mission_reports
for select to authenticated
using (
  (select private.is_admin())
  or (
    (select private.is_staff())
    and visibility <> 'confidential'
    and exists (select 1 from public.missions m where m.id = mission_id and m.visibility <> 'confidential')
  )
);
create policy "staff inserts reports" on public.mission_reports
for insert to authenticated
with check (
  (select private.is_admin())
  or (
    (select private.is_staff())
    and visibility <> 'confidential'
    and exists (select 1 from public.missions m where m.id = mission_id and m.visibility <> 'confidential')
  )
);
create policy "staff updates reports" on public.mission_reports
for update to authenticated
using (
  (select private.is_admin())
  or (
    (select private.is_staff())
    and visibility <> 'confidential'
    and exists (select 1 from public.missions m where m.id = mission_id and m.visibility <> 'confidential')
  )
)
with check (
  (select private.is_admin())
  or (
    (select private.is_staff())
    and visibility <> 'confidential'
    and exists (select 1 from public.missions m where m.id = mission_id and m.visibility <> 'confidential')
  )
);
create policy "staff deletes reports" on public.mission_reports
for delete to authenticated
using (
  (select private.is_admin())
  or (
    (select private.is_staff())
    and visibility <> 'confidential'
    and exists (select 1 from public.missions m where m.id = mission_id and m.visibility <> 'confidential')
  )
);
