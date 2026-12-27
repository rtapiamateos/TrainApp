-- Base de «Mis entrenos», con los datos separados por usuario y el registro cerrado.
-- Antes de ejecutarlo cambia el correo y el código de alta (uno largo y al azar). Con ellos creas tu cuenta desde la app,
-- abriendo  https://tu-app/#alta=EL-CODIGO . El código sirve una vez; después nadie más puede registrarse.
create schema privado;
revoke all on schema privado from public, anon, authenticated;
create table privado.acceso (email text primary key check (email = lower(email)), alta_hash text, alta_caduca timestamptz);
alter table privado.acceso enable row level security;
insert into privado.acceso values ('tu@correo.com', encode(sha256('CAMBIA-ESTE-CODIGO'::bytea), 'hex'), now() + interval '7 days');

grant usage on schema privado to supabase_auth_admin;

-- Solo se registran los correos de privado.acceso y con el código de alta, que se gasta al usarlo y confirma la cuenta.
create function privado.solo_dueno() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if lower(new.email) is distinct from lower(old.email) then raise exception 'Cambio de correo cerrado'; end if;
    return new;
  end if;
  update privado.acceso set alta_hash = null, alta_caduca = null
    where email = lower(new.email) and alta_caduca > now()
      and alta_hash = encode(sha256(convert_to(coalesce(new.raw_user_meta_data->>'alta', ''), 'UTF8')), 'hex');
  if not found then raise exception 'Registro cerrado'; end if;
  new.raw_user_meta_data := new.raw_user_meta_data - 'alta';
  new.email_confirmed_at := now();
  return new;
end $$;
revoke all on function privado.solo_dueno() from public, anon, authenticated;
grant execute on function privado.solo_dueno() to supabase_auth_admin;
create trigger solo_dueno before insert or update of email on auth.users for each row execute function privado.solo_dueno();

-- Cada fila es de un usuario, y cada usuario solo lee y escribe las suyas.
create table public.docs (
  usuario uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ruta text not null check (ruta ~ '^[a-z]+/[A-Za-z0-9_-]+$'),
  datos jsonb not null constraint docs_tamano check (octet_length(datos::text) <= 1000000),
  actualizado timestamptz not null default now(),
  primary key (usuario, ruta)
);
-- Lo que se cree después en public nace cerrado: hay que dar permiso a mano.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;
create function public.tocar() returns trigger language plpgsql set search_path = '' as $$ begin new.actualizado := now(); return new; end $$;
revoke all on function public.tocar() from public, anon, authenticated;
create trigger tocar before update on public.docs for each row execute function public.tocar();
alter table public.docs enable row level security;
revoke all on public.docs from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated;
create policy cada_uno_lo_suyo on public.docs for all to authenticated
  using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));
