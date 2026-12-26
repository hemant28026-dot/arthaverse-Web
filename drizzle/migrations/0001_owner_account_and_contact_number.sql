
create or replace function public.grant_owner_for_verified_email() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null and lower(new.email) = 'hemant28026@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'owner') on conflict (user_id, role) do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_owner_for_verified_email() from public, anon, authenticated;
create trigger on_auth_user_created_owner after insert on auth.users for each row execute function public.grant_owner_for_verified_email();
create trigger on_auth_user_confirmed_owner after update of email_confirmed_at on auth.users for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function public.grant_owner_for_verified_email();

update public.business_settings set phone = '+91 93739 20916', whatsapp = '919373920916' where id = 1;
