revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all sequences in schema public from public, anon, authenticated;

grant select on public.site_pages, public.divisions, public.dossiers, public.missions, public.mission_reports to anon;
grant select, insert, update, delete on public.site_pages, public.divisions, public.dossiers, public.missions, public.mission_reports to authenticated;
grant select, insert, update, delete on public.staff_members to authenticated;
grant select, insert on public.audit_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;
