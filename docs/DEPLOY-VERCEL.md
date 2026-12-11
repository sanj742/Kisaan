# Publish a personal demo on Vercel

Vercel Hobby hosts the React interface and Express API at one HTTPS address. Neon Free stores accounts, listings, uploads and orders in PostgreSQL. A personal, non-commercial demonstration fits the Hobby plan. A marketplace taking real commercial orders needs a hosting plan and weather-data licence that permit that use.

1. Extract the Vercel deployment ZIP and open the folder containing **vercel.json**. Upload its contents to a repository in your **personal GitHub account**. The repository can be private. On GitHub, **Add file → Upload files → Commit changes** works. Split the files across two uploads if GitHub shows its 100-file limit. The repository root should show **vercel.json**, **package.json**, **src**, **server**, **scripts** and **prisma**. Keep your local .env file private.
2. In **Neon**, create a Free project. Choose **Connect**, turn **Connection pooling** off, and copy the full direct PostgreSQL connection string. Keep its password and TLS query parameters intact. This setup uses one database URL for migrations and for a small connection pool per warm function. A separate database for this demo keeps practice orders isolated.
3. Open **Vercel → Add New → Project**, select your personal Hobby account, connect GitHub and **Import** the repo. Set **Framework Preset** to **Other**, **Root Directory** to the folder containing vercel.json (normally the repository root) and **Node.js Version** to **24.x**. Leave the Build Command and Output Directory overrides off. The included configuration builds the website, packages the API and runs migrations on production deployments.
4. Under **Environment Variables**, add **DATABASE_URL** with the Neon connection string, scoped to **Production**. Leave Vercel's automatic system environment variables enabled so the project uses its assigned production domain for sign-in. Click **Deploy**.
5. When the production deployment says **Ready**, open **Visit** and use the production domain shown under **Project → Domains**. Open **/api/v1/health** at that domain and look for **ok**. Choose **Marketplace → Add New Product → Try as demo farmer** to publish a labelled practice listing. Use **View listing** to open its shareable detail page. Use a separate browser session with a consumer account to try ordering and messaging. A new database starts empty.
6. Open the production URL in an incognito window, then share it with anyone. Google indexing is optional. The production site generates **/sitemap.xml** and supports Search Console HTML-file verification through the **public** directory.

## Terminal option without GitHub

Install Node.js 24 LTS on your laptop, extract the ZIP and open a terminal in the folder that contains **vercel.json**. Create the Neon Free database as described above. Run these commands one at a time:

```sh
npx vercel@latest login
npx vercel@latest link
npx vercel@latest env add DATABASE_URL production
npx vercel@latest deploy --prod
```

At the link prompts choose your personal Hobby account and create a new project in the current directory. Keep the settings from vercel.json. Paste the database connection string when the environment-variable command asks for its value. The last command uploads the source, builds remotely and prints the production address. Use **Project → Domains** to find the stable link for sharing.

**If deployment fails**, read the first error in **Deployments → Build Logs**. A Prisma connection error usually means the database URL, password or TLS options are incomplete. After editing an environment variable, redeploy. When using a custom domain, set **APP_ORIGIN** to its exact HTTPS origin and redeploy. For preview-branch testing, provision a separate migrated database and scope its URL to Preview. The build applies migrations automatically only in the Production environment.

**Local verification.** Run npm ci and npm run build:vercel. This emits the Build Output API v3 static directory and one traced Node function under .vercel/output. In a local shell with no VERCEL_ENV=production setting the packaging step leaves database migrations to npm run db:deploy. The normal Docker and Render entry points are also supported.

[Vercel import](https://vercel.com/new) · [Vercel Hobby](https://vercel.com/docs/plans/hobby) · [Vercel terms](https://vercel.com/legal/terms) · [Neon Free](https://neon.com/pricing)
