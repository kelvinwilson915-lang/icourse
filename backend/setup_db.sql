-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create users table
create table if not exists users (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  first_name text,
  phone text,
  role text default 'customer',
  referral_code text unique,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create courses table
create table if not exists courses (
  id uuid default uuid_generate_v4() primary key,
  slug text unique not null,
  title text not null,
  price decimal(10, 2) not null,
  description text not null,
  thumbnail_url text,
  video_urls text[],
  active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create orders table
create table if not exists orders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id) not null,
  course_ids uuid[] not null,
  amount_paid decimal(10, 2) not null,
  payment_provider text default 'paystack',
  provider_txn_id text unique,
  status text default 'pending',
  synced_to_sheets boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create sheets_sync_log table
create table if not exists sheets_sync_log (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) not null,
  synced_at timestamp with time zone default now(),
  status text not null,
  error_message text
);

-- Create indexes
create index if not exists idx_users_email on users(email);
create index if not exists idx_courses_slug on courses(slug);
create index if not exists idx_courses_active on courses(active);
create index if not exists idx_orders_user_id on orders(user_id);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_provider_txn_id on orders(provider_txn_id);

-- Insert test course
insert into courses (slug, title, price, description, thumbnail_url, video_urls, active)
values (
  'shoe-making-tutorial',
  'Shoe Making Tutorial',
  3000.00,
  'You will learn all kinds of shoe and slippers making',
  'https://placehold.co/600x400/10B981/FFFFFF/png?text=Shoe+Making',
  array['https://example.com/video1.mp4'],
  true
) on conflict (slug) do nothing;
