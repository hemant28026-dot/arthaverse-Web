
create type public.app_role as enum ('owner','admin','team_member','customer');

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('owner','admin','team_member'))
$$;
create or replace function public.is_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('owner','admin'))
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
revoke execute on function public.is_admin(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;
grant execute on function public.is_admin(uuid) to authenticated, service_role;

create policy "profiles_select" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));
create policy "profiles_insert" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "profiles_update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

create policy "roles_select" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));
create policy "roles_insert" on public.user_roles for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'owner')));
create policy "roles_delete" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'owner')));

-- enquiries
create sequence public.enquiry_ref_seq start 1001;
create table public.customer_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('ENQ-' || lpad(nextval('public.enquiry_ref_seq')::text, 6, '0')),
  user_id uuid,
  enquiry_kind text not null default 'loan' check (enquiry_kind in ('loan','credit_score','general')),
  full_name text not null,
  mobile text not null,
  email text,
  city text not null,
  loan_type text,
  loan_amount numeric(14,2),
  employment_type text,
  monthly_income numeric(14,2),
  message text,
  consent boolean not null default false,
  consent_at timestamptz,
  source_page text,
  status text not null default 'new' check (status in ('new','contacted','in_review','documents_pending','converted','not_eligible','on_hold','withdrawn','closed')),
  assigned_to uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index customer_enquiries_user_idx on public.customer_enquiries (user_id, created_at desc);
create index customer_enquiries_status_idx on public.customer_enquiries (status, created_at desc);
create index customer_enquiries_created_idx on public.customer_enquiries (created_at desc);
create index customer_enquiries_email_idx on public.customer_enquiries (lower(email));
create index customer_enquiries_mobile_idx on public.customer_enquiries (mobile);
create index customer_enquiries_assigned_idx on public.customer_enquiries (assigned_to);
grant select, insert, update on public.customer_enquiries to authenticated;
grant all on public.customer_enquiries to service_role;
grant usage on sequence public.enquiry_ref_seq to authenticated, service_role;
alter table public.customer_enquiries enable row level security;
create policy "enquiries_select" on public.customer_enquiries for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));
create policy "enquiries_insert" on public.customer_enquiries for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "enquiries_update" on public.customer_enquiries for update to authenticated
  using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create trigger customer_enquiries_updated before update on public.customer_enquiries for each row execute function public.set_updated_at();

-- applications
create sequence public.application_ref_seq start 1001;
create table public.loan_applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('APP-' || lpad(nextval('public.application_ref_seq')::text, 6, '0')),
  enquiry_id uuid references public.customer_enquiries(id) on delete set null,
  user_id uuid,
  customer_name text not null,
  mobile text not null,
  email text,
  loan_type text not null,
  requested_amount numeric(14,2),
  lender_name text,
  status text not null default 'enquiry_received' check (status in ('enquiry_received','initial_review','documents_pending','documents_submitted','submitted_to_lender','under_lender_review','approved','rejected','disbursed','on_hold','action_required','withdrawn')),
  latest_update text,
  assigned_to uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index loan_applications_user_idx on public.loan_applications (user_id, created_at desc);
create index loan_applications_enquiry_idx on public.loan_applications (enquiry_id);
create index loan_applications_status_idx on public.loan_applications (status, created_at desc);
create index loan_applications_assigned_idx on public.loan_applications (assigned_to);
grant select, insert, update on public.loan_applications to authenticated;
grant all on public.loan_applications to service_role;
grant usage on sequence public.application_ref_seq to authenticated, service_role;
alter table public.loan_applications enable row level security;
create policy "applications_select" on public.loan_applications for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));
create policy "applications_insert" on public.loan_applications for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "applications_update" on public.loan_applications for update to authenticated
  using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create trigger loan_applications_updated before update on public.loan_applications for each row execute function public.set_updated_at();

create table public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.loan_applications(id) on delete cascade,
  status text not null,
  note text,
  changed_by uuid,
  created_at timestamptz not null default now()
);
create index application_status_history_app_idx on public.application_status_history (application_id, created_at);
grant select, insert on public.application_status_history to authenticated;
grant all on public.application_status_history to service_role;
alter table public.application_status_history enable row level security;
create policy "history_select" on public.application_status_history for select to authenticated
  using ((select public.is_staff((select auth.uid()))) or application_id in (select id from public.loan_applications where user_id = (select auth.uid())));
create policy "history_insert" on public.application_status_history for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));

create table public.document_requests (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.loan_applications(id) on delete cascade,
  document_name text not null,
  instructions text,
  due_date date,
  status text not null default 'requested' check (status in ('requested','submitted','received','incomplete')),
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index document_requests_app_idx on public.document_requests (application_id, created_at);
create index document_requests_status_idx on public.document_requests (status);
grant select, insert, update on public.document_requests to authenticated;
grant all on public.document_requests to service_role;
alter table public.document_requests enable row level security;
create policy "documents_select" on public.document_requests for select to authenticated
  using ((select public.is_staff((select auth.uid()))) or application_id in (select id from public.loan_applications where user_id = (select auth.uid())));
create policy "documents_insert" on public.document_requests for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "documents_update" on public.document_requests for update to authenticated
  using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create trigger document_requests_updated before update on public.document_requests for each row execute function public.set_updated_at();

-- staff-only tables
create table public.follow_up_tasks (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.customer_enquiries(id) on delete cascade,
  application_id uuid references public.loan_applications(id) on delete cascade,
  description text not null,
  due_date date not null,
  assigned_to uuid,
  created_by uuid,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index follow_up_tasks_due_idx on public.follow_up_tasks (due_date) where completed_at is null;
create index follow_up_tasks_enquiry_idx on public.follow_up_tasks (enquiry_id);
create index follow_up_tasks_app_idx on public.follow_up_tasks (application_id);
grant select, insert, update on public.follow_up_tasks to authenticated;
grant all on public.follow_up_tasks to service_role;
alter table public.follow_up_tasks enable row level security;
create policy "followups_select" on public.follow_up_tasks for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "followups_insert" on public.follow_up_tasks for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "followups_update" on public.follow_up_tasks for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));

create table public.internal_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.customer_enquiries(id) on delete cascade,
  application_id uuid references public.loan_applications(id) on delete cascade,
  body text not null,
  author_id uuid,
  created_at timestamptz not null default now()
);
create index internal_notes_enquiry_idx on public.internal_notes (enquiry_id, created_at desc);
create index internal_notes_app_idx on public.internal_notes (application_id, created_at desc);
grant select, insert on public.internal_notes to authenticated;
grant all on public.internal_notes to service_role;
alter table public.internal_notes enable row level security;
create policy "notes_select" on public.internal_notes for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "notes_insert" on public.internal_notes for insert to authenticated with check ((select public.is_staff((select auth.uid()))));

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);
create index activity_logs_created_idx on public.activity_logs (created_at desc);
create index activity_logs_entity_idx on public.activity_logs (entity, entity_id);
grant select, insert on public.activity_logs to authenticated;
grant all on public.activity_logs to service_role;
alter table public.activity_logs enable row level security;
create policy "activity_select" on public.activity_logs for select to authenticated using ((select public.is_staff((select auth.uid()))));
create policy "activity_insert" on public.activity_logs for insert to authenticated with check ((select public.is_staff((select auth.uid()))) and actor_id = (select auth.uid()));

-- notifications
create table public.customer_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index customer_notifications_user_idx on public.customer_notifications (user_id, created_at desc);
grant select, insert on public.customer_notifications to authenticated;
grant update (read_at) on public.customer_notifications to authenticated;
grant all on public.customer_notifications to service_role;
alter table public.customer_notifications enable row level security;
create policy "notifications_select" on public.customer_notifications for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));
create policy "notifications_insert" on public.customer_notifications for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "notifications_update" on public.customer_notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- content
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  excerpt text not null default '',
  content text not null default '',
  author text,
  source_name text,
  source_url text,
  image_url text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index blog_posts_published_idx on public.blog_posts (is_published, published_at desc);
grant select on public.blog_posts to anon;
grant select, insert, update, delete on public.blog_posts to authenticated;
grant all on public.blog_posts to service_role;
alter table public.blog_posts enable row level security;
create policy "blog_public_read" on public.blog_posts for select to anon using (is_published);
create policy "blog_select" on public.blog_posts for select to authenticated using (is_published or (select public.is_staff((select auth.uid()))));
create policy "blog_insert" on public.blog_posts for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "blog_update" on public.blog_posts for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "blog_delete" on public.blog_posts for delete to authenticated using ((select public.is_admin((select auth.uid()))));
create trigger blog_posts_updated before update on public.blog_posts for each row execute function public.set_updated_at();

create table public.government_schemes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  summary text not null default '',
  details text,
  eligibility text,
  benefits text,
  documents text,
  how_to_apply text,
  conditions text,
  source_name text,
  source_url text not null,
  scheme_status text not null default 'active' check (scheme_status in ('active','expired','discontinued')),
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index government_schemes_published_idx on public.government_schemes (is_published, updated_at desc);
grant select on public.government_schemes to anon;
grant select, insert, update, delete on public.government_schemes to authenticated;
grant all on public.government_schemes to service_role;
alter table public.government_schemes enable row level security;
create policy "schemes_public_read" on public.government_schemes for select to anon using (is_published);
create policy "schemes_select" on public.government_schemes for select to authenticated using (is_published or (select public.is_staff((select auth.uid()))));
create policy "schemes_insert" on public.government_schemes for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "schemes_update" on public.government_schemes for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "schemes_delete" on public.government_schemes for delete to authenticated using ((select public.is_admin((select auth.uid()))));
create trigger government_schemes_updated before update on public.government_schemes for each row execute function public.set_updated_at();

create table public.lender_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lender_type text not null default 'Bank',
  description text,
  website text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.lender_partners to anon;
grant select, insert, update, delete on public.lender_partners to authenticated;
grant all on public.lender_partners to service_role;
alter table public.lender_partners enable row level security;
create policy "lenders_public_read" on public.lender_partners for select to anon using (is_published);
create policy "lenders_select" on public.lender_partners for select to authenticated using (is_published or (select public.is_staff((select auth.uid()))));
create policy "lenders_insert" on public.lender_partners for insert to authenticated with check ((select public.is_admin((select auth.uid()))));
create policy "lenders_update" on public.lender_partners for update to authenticated using ((select public.is_admin((select auth.uid())))) with check ((select public.is_admin((select auth.uid()))));
create policy "lenders_delete" on public.lender_partners for delete to authenticated using ((select public.is_admin((select auth.uid()))));
create trigger lender_partners_updated before update on public.lender_partners for each row execute function public.set_updated_at();

create table public.business_settings (
  id integer primary key default 1 check (id = 1),
  phone text,
  whatsapp text,
  email text,
  address text,
  working_hours text,
  representative text,
  map_url text,
  updated_at timestamptz not null default now()
);
grant select on public.business_settings to anon, authenticated;
grant update on public.business_settings to authenticated;
grant all on public.business_settings to service_role;
alter table public.business_settings enable row level security;
create policy "settings_read" on public.business_settings for select to anon, authenticated using (true);
create policy "settings_update" on public.business_settings for update to authenticated using ((select public.is_admin((select auth.uid())))) with check ((select public.is_admin((select auth.uid()))));
create trigger business_settings_updated before update on public.business_settings for each row execute function public.set_updated_at();
insert into public.business_settings (id) values (1);

-- signup lifecycle
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), nullif(new.raw_user_meta_data->>'phone', ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'customer') on conflict (user_id, role) do nothing;
  return new;
end $$;

create or replace function public.link_customer_records() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null and new.email is not null then
    begin
      update public.customer_enquiries set user_id = new.id where user_id is null and lower(email) = lower(new.email);
      update public.loan_applications set user_id = new.id where user_id is null and lower(email) = lower(new.email);
    exception when others then
      raise warning 'link_customer_records failed: %', sqlerrm;
    end;
  end if;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.link_customer_records() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create trigger on_auth_user_created_link after insert on auth.users for each row execute function public.link_customer_records();
create trigger on_auth_user_confirmed_link after update of email_confirmed_at on auth.users for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function public.link_customer_records();
