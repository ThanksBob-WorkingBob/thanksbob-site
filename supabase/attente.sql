-- Liste d'attente du site : les adresses à prévenir le jour de la sortie.
-- À coller dans Supabase, « SQL Editor », puis « Run ». Peut être lancé plusieurs fois sans risque.
-- Les adresses se lisent et s'exportent dans « Table Editor », table attente. Une fois le mail de sortie envoyé : delete from public.attente;

-- Personne ne lit ni n'écrit cette table depuis Internet : le site passe par la fonction prevenir.
create table if not exists public.attente (
  mail text primary key,
  langue text not null default 'fr',
  depuis timestamptz not null default now()
);
alter table public.attente enable row level security;
revoke all on public.attente from public, anon, authenticated;

-- Ne dit jamais si l'adresse était déjà inscrite.
create or replace function public.prevenir(p_mail text, p_langue text default 'fr') returns void
language plpgsql security definer set search_path = '' as $$
declare m text := lower(trim(coalesce(p_mail, '')));
begin
  if length(m) > 254 or m !~ '^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$' then raise exception 'mail' using errcode = '22023'; end if;
  insert into public.attente (mail, langue)
    values (m, case when p_langue in ('fr', 'en', 'es', 'de', 'ja', 'ko') then p_langue else 'fr' end)
    on conflict (mail) do nothing;
end $$;
revoke execute on function public.prevenir(text, text) from public;
grant execute on function public.prevenir(text, text) to anon, authenticated;
