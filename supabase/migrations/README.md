# Supabase migrations

Applied to project `espresso-street` (ref `ponczoicgvtedzagvzve`, London) on 30 Nov 2026 via the Supabase connector:

1. `init_schema` — tables (business_settings, scheduled_events, menu_items, shop_products, catering_enquiries, admins), RLS
2. `seed_content` — settings row, full menu from the A2 menu, shop products (prices TBC)
3. `allow_anon_admin_check` — lets public read policies evaluate `private.is_admin()`

## Access rules
- Public: read settings, published events, available menu items, shop products; **insert** catering enquiries only.
- Admins (rows in `public.admins`): full read/write on everything, including enquiries.
- Signing in alone is **not** enough to edit anything — the user must also be listed in `admins`.

Add an admin after creating their login (Authentication → Users):
```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'name@example.com';
```
