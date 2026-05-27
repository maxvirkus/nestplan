create table if not exists users (
  id text primary key,
  name text not null,
  color text not null,
  created_at timestamptz not null default now()
);

create table if not exists households (
  id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists household_members (
  household_id text not null references households(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  primary key (household_id, user_id)
);

create table if not exists tasks (
  id text primary key,
  household_id text not null references households(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null,
  estimated_effort_minutes int not null check (estimated_effort_minutes > 0),
  annoyance_factor numeric(4,2) not null check (annoyance_factor > 0),
  due_date date not null,
  recurrence_frequency text not null check (recurrence_frequency in ('none', 'daily', 'weekly')),
  recurrence_interval int not null default 1,
  assigned_user_id text not null references users(id),
  rotate_assignee boolean not null default false,
  status text not null check (status in ('open', 'done', 'skipped', 'postponed')),
  created_at timestamptz not null default now()
);

create table if not exists task_assignments (
  id text primary key,
  task_id text not null references tasks(id) on delete cascade,
  user_id text not null references users(id),
  assigned_at timestamptz not null default now()
);

create table if not exists task_completions (
  id text primary key,
  task_id text not null references tasks(id) on delete cascade,
  household_id text not null references households(id) on delete cascade,
  completed_by_user_id text not null references users(id),
  completed_at timestamptz not null,
  completed_for_date date not null,
  was_on_time boolean not null,
  points_awarded numeric(10,2) not null
);

create table if not exists thank_yous (
  id text primary key,
  task_completion_id text not null references task_completions(id) on delete cascade,
  from_user_id text not null references users(id),
  to_user_id text not null references users(id),
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists meal_wishes (
  id text primary key,
  household_id text not null references households(id) on delete cascade,
  meal_name text not null,
  wished_by_user_id text not null references users(id),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists meal_plan_entries (
  id text primary key,
  household_id text not null references households(id) on delete cascade,
  meal_name text not null,
  date date not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner')),
  wished_by_user_id text references users(id),
  assigned_cook_user_id text not null references users(id),
  notes text not null default ''
);

create table if not exists shopping_items (
  id text primary key,
  household_id text not null references households(id) on delete cascade,
  name text not null,
  quantity text not null,
  category text not null,
  added_by_user_id text not null references users(id),
  checked boolean not null default false,
  related_meal_plan_entry_id text references meal_plan_entries(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists calendar_events (
  id text primary key,
  household_id text not null references households(id) on delete cascade,
  title text not null,
  date date not null,
  event_type text not null check (event_type in ('task', 'meal', 'custom')),
  related_task_id text references tasks(id) on delete set null,
  related_meal_plan_entry_id text references meal_plan_entries(id) on delete set null
);

create table if not exists badges (
  id text primary key,
  user_id text not null references users(id),
  title text not null,
  description text not null,
  earned_at timestamptz not null default now()
);

create table if not exists streaks (
  id text primary key,
  task_id text not null references tasks(id) on delete cascade,
  user_id text not null references users(id),
  current_count int not null default 0,
  longest_count int not null default 0,
  last_completed_for_date date
);

create index if not exists idx_tasks_household_due_date on tasks (household_id, due_date);
create index if not exists idx_completions_week on task_completions (household_id, completed_for_date);
create index if not exists idx_meal_plan_week on meal_plan_entries (household_id, date);
create index if not exists idx_shopping_open on shopping_items (household_id, checked);
