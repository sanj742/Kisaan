# Publish Kisaan Mitra for free

This setup runs the React website and Express API together on Render. Neon holds the PostgreSQL database, including uploaded product images. The free onrender.com address works with Google Search Console. You can keep your source repository private and still publish the website.

## 1. Put the project on GitHub

Download and extract the deployment ZIP. On GitHub, choose **New repository**, name it **kisaan-mitra**, select **Private**, then **Create repository**. On the empty repository page, click **uploading an existing file**. Open the extracted project folder and drag its **contents** into GitHub. Click **Commit changes**. The root should show **render.yaml**, **Dockerfile**, **package.json**, **src**, **server** and **prisma** side by side. Leave secret files such as **.env** on your computer. The supplied **.env.example** contains examples only. GitHub Desktop is another way to upload the folder with its hidden CI files.

## 2. Create the free database

Open Neon, select the **Free** plan, create a project called **kisaan-mitra**, and select a region near your Render service. In the project dashboard, click **Connect**, choose the direct PostgreSQL connection (turn **Connection pooling** off) and copy the full connection string including its TLS options. It contains a password. Paste it only into Render in step 3.

[Neon console](https://console.neon.tech/) · [Free plan](https://neon.com/pricing)

## 3. Launch the website

In the Render dashboard choose **New → Blueprint**, connect your GitHub account and select the repository. Use its default branch. Choose a Blueprint name and let Render read **render.yaml**. It defines one Docker web service on the **Free** plan. If the service name is taken, edit the name in **render.yaml** in GitHub and retry. Paste the Neon connection string into **DATABASE_URL** when prompted. Review the Free plan and choose **Deploy Blueprint** (or **Apply**). The image builds the project, runs the database migrations and starts the website. The project reads its public address from Render automatically.

When Render says **Live**, open the HTTPS address shown on the service page. Save that address. Open **/api/v1/health** at the same address and look for **ok**. If startup fails, open **Logs** and check that the complete Neon connection string was pasted into the service environment.

[Render dashboard](https://dashboard.render.com/) · [Blueprints](https://render.com/docs/infrastructure-as-code) · [Free limits](https://render.com/docs/free)

## 4. Add the first listing

A fresh database starts empty. Choose **Join as Farmer**, register, open **Dashboard → Add New Product**, enter the price and stock, select **Publish listing** and save. Open **Marketplace** in another browser window to check it. A consumer can place a collection order, and the buyer and farmer can coordinate through **Orders → Order messages**.

Keep this free deployment a non-commercial portfolio demo if you use the included free Open-Meteo endpoint. For commercial sales, configure a suitable weather licence or set **WEATHER_ENABLED=false** in Render's **Environment** before launch. Provide the operator's real terms, privacy and support information for a public trading service. Four labelled sample listings are available through the optional local demo seed. The Blueprint deliberately starts with your own products.

[Open-Meteo terms](https://open-meteo.com/en/terms)

## 5. Verify the public URL with Google

Open Google Search Console, select **Add property → URL prefix**, paste the exact Render HTTPS address including the final slash, and click **Continue**. Select the **HTML file** verification method and download the file Google provides. In GitHub, open the project's **public** folder, choose **Add file → Upload files**, upload Google's file without renaming or editing it and commit. Render normally deploys the new commit automatically. Wait for **Live** and open the verification-file URL shown by Google. It should show Google's verification line. Return to Search Console and click **Verify**. Keep the file in the project.

[Search Console](https://search.google.com/search-console/) · [Verify ownership](https://support.google.com/webmasters/answer/9008080)

## 6. Request indexing

In Search Console open **Sitemaps**, enter **sitemap.xml**, and click **Submit**. The project generates this file using your live website address and published non-demo listings. Next, paste the exact homepage address into **URL inspection**, select **Test live URL**, then **Request indexing**. You can also inspect your first product URL. Use **Pages** in Search Console to follow progress. A new site may take days or weeks to appear. Google decides whether and where to show it. Private account and order pages stay out of the sitemap.

[Request indexing](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## What free hosting feels like

Render's free web service sleeps after 15 minutes without inbound traffic. The next visit can take about a minute to wake it. Neon Free has compute and storage quotas. These plans suit a portfolio or a small demonstration. No custom domain purchase is required.
