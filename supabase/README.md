# Supabase setup for Veyora

## 1. Create the database and secure admin access

1. Create a Supabase project.
2. Open **SQL Editor** and run `migrations/20261129000000_veyora_cms.sql`.
3. In **Authentication → Users**, create the admin account you want to use. Disable public sign-ups.
4. In SQL Editor, grant that account admin access (replace the email):
   ```sql
   insert into public.veyora_admins (user_id)
   select id from auth.users where lower(email) = lower('admin@yourdomain.com')
   on conflict (user_id) do nothing;
   ```
5. Add the Supabase project URL and publishable/anon key to the frontend environment as `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY`. Copy the names from `frontend/.env.example`.
6. Never put the Supabase service-role key in the frontend or commit it. It bypasses Row Level Security.

The admin panel is at `/admin/login`. The browser client checks the admin allowlist via `is_veyora_admin()`; authenticated users who are not in `veyora_admins` are signed out. Row Level Security also protects every CMS write and image upload.

## 2. Copy existing MongoDB content

The migration script reads the existing MongoDB values from `backend/.env`. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to that local, ignored file (do not share or commit them). If old image objects still live in Emergent storage, also set `EMERGENT_LLM_KEY` there so the script can copy them into Supabase Storage.

From the `backend` folder, first run a count-only dry run:

```bash
python3 migrate_mongo_to_supabase.py
```

If the counts look right and the SQL migration has already run, apply the upsert:

```bash
python3 migrate_mongo_to_supabase.py --apply
```

It upserts records and does not delete Supabase rows. Take a backup before importing into a Supabase project that already has Veyora content. The script copies legacy images when it can reach their local or Emergent storage file; images it cannot reach keep their old URLs and are listed in a warning. New uploads use the `veyora-images` Storage bucket.

## 3. Deploy the frontend

Set `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY` in the frontend host's build environment, then redeploy. Do not deploy the MongoDB backend for the site once the frontend is using Supabase.

## Data access model

- Visitors can read homepage, settings, FAQs, published services and portfolio, and visible categories.
- Only the user ID explicitly listed in `public.veyora_admins` can see drafts or change CMS content.
- The image bucket is public for display, but upload/update/delete require the admin account.

