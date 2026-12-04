# Supabase setup

This repository has a Supabase CLI project scaffold and migrations for the product catalog, admin membership, and product image storage. The React storefront and admin page use the Project URL and publishable key configured in `.env.local`.

## Create and link a hosted project

1. Create a Supabase project in the [Supabase Dashboard](https://supabase.com/dashboard/projects). Keep the database password in a password manager; it is not needed in the browser app.
2. Install the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started), run `supabase login`, and link this repository with `supabase link --project-ref <project-ref>`.
3. Review the pending schema changes with `npx supabase db push --dry-run --remote`, then apply them with `npx supabase db push --remote`. This applies both migrations, including the legacy product IDs used to import the existing catalog and the 5 MB image limit.
4. In the Supabase Dashboard, disable public sign-ups and create/invite the owner account from **Authentication → Users**.
5. Copy that user's UUID and run this in the project's SQL Editor, replacing the placeholder:

   ```sql
   insert into public.admin_users (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

6. Copy the Project URL and **publishable** key into `.env.local` using `.env.example` as a guide. Never put a secret/service-role key in a `VITE_` variable or browser code.
7. For password recovery during local development, add `http://localhost:5173/admin/reset-password` under **Authentication → URL Configuration → Redirect URLs**. If Vite uses a different port, add the URL with that port instead.

The migrations make products publicly readable, while product changes and image uploads require an authenticated user whose ID is in `admin_users`. Product images are public so the storefront can display them. After signing in at `/admin`, use **Import current catalog** once to copy the current products and images into Supabase Storage and the products table.

For local development, the CLI can run the local Supabase stack with Docker after installation. Use `supabase start`; the CLI prints local URLs and keys. Hosted-project setup and local-stack setup are separate workflows.
