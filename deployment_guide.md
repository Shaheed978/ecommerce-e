# Beginner Deployment Guide - PrintStyle Store

This guide outlines how to deploy the **PrintStyle Store** full-stack application for free in under 30 minutes without using Docker, Kubernetes, or complex AWS setups.

### ⏱️ Setup Summary
* **Estimated Setup Time**: 25-30 minutes.
* **Target Stack**: Vercel (Frontend), Render (Backend API), Supabase (PostgreSQL Database), Cloudinary (Personalized Images Upload).

---

## 🛠️ Step 1: Create Accounts (All Free)
Before starting, sign up for a free account at these platforms using your email or GitHub:
1. **GitHub** (to store code) - [github.com](https://github.com)
2. **Supabase** (PostgreSQL Database) - [supabase.com](https://supabase.com)
3. **Cloudinary** (Image Storage) - [cloudinary.com](https://cloudinary.com)
4. **Render** (Node.js API host) - [render.com](https://render.com)
5. **Vercel** (Next.js Frontend host) - [vercel.com](https://vercel.com)

---

## 📦 Step 2: Push Code to GitHub
1. Create a new repository on your GitHub account named `printstyle-store`.
2. Open Git Bash or your terminal in the root of your `ecommerce` workspace directory and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit for PrintStyle Store"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/printstyle-store.git
   git push -u origin main
   ```
*(Replace `YOUR_USERNAME` with your actual GitHub username).*

---

## 🗄️ Step 3: Create Supabase PostgreSQL Database
Supabase provides a hosted PostgreSQL database with a visual editor:
1. Log in to [Supabase](https://supabase.com) and click **New Project**.
2. Select your Organization, name the project `printstyle-db`, and set a strong **Database Password** (write this down!).
3. Select the region closest to you and click **Create Project**.
4. Once the database is ready, go to **Project Settings** (gear icon) -> **Database** in the sidebar.
5. Scroll down to the **Connection string** section, choose **URI**, and copy the connection string.
   * *Example*: `postgresql://postgres.[username]:[password]@aws-0-us-east-1.pooler.supabase.com:5432/postgres`
   * **Important**: Replace `[password]` in the copied string with your actual Database Password.

---

## 🖼️ Step 4: Configure Cloudinary for Image Uploads
Cloudinary handles saving user customized designs:
1. Log in to [Cloudinary](https://cloudinary.com) and navigate to the **Dashboard**.
2. Copy your **Cloud Name** (e.g. `dpxxxxxxx`).
3. In the left navigation bar, click on **Settings** (gear icon at the bottom-left).
4. Click on **Upload** under Product Settings.
5. Scroll down to the **Upload presets** section and click **Add upload preset**.
6. Set the **Upload preset name** to `printstyle_presets`.
7. Change the **Signing Mode** from *Signed* to **Unsigned**.
8. Click **Save** in the top-right corner.

---

## 🚀 Step 5: Deploy Backend to Render
Render builds and serves our Node.js Express server with automatic SSL/HTTPS certificates:
1. Log in to [Render](https://render.com) and click the blue **New +** button, then select **Web Service**.
2. Click **Connect Repository** and choose your `printstyle-store` repository.
3. Configure the web service settings:
   * **Name**: `printstyle-backend`
   * **Region**: Choose the region closest to your users.
   * **Branch**: `main`
   * **Runtime**: `Node`
   * **Build Command**: `cd backend && npm install && npx prisma generate && npm run build`
   * **Start Command**: `cd backend && npx prisma db push && npm start`
     *(This start command pushes the database schema definitions automatically on every deploy!)*
4. Scroll down and click **Advanced**, then click **Add Environment Variable** to add these keys:
   * `PORT`: `10000`
   * `NODE_ENV`: `production`
   * `DATABASE_URL`: *(Your Supabase connection URI from Step 3)*
   * `JWT_SECRET`: *(A random, strong secret string like `mysecret_92839482`)*
   * `CLOUDINARY_CLOUD_NAME`: *(Your Cloudinary Cloud Name from Step 4)*
   * `CLOUDINARY_UPLOAD_PRESET`: `printstyle_presets`
5. Select the **Free instance tier** and click **Create Web Service**.
6. Wait for the deploy logs to finish. Render will output your live API URL (e.g. `https://printstyle-backend.onrender.com`).

---

## 🎨 Step 6: Deploy Frontend to Vercel
Vercel hosts Next.js applications:
1. Log in to [Vercel](https://vercel.com) and click **Add New** -> **Project**.
2. Click **Import** next to your `printstyle-store` repository.
3. Configure the project:
   * **Framework Preset**: `Next.js`
   * **Root Directory**: Click *Edit* and select the **`frontend`** directory.
4. Expand **Environment Variables** and add:
   * **Name**: `NEXT_PUBLIC_API_URL`
   * **Value**: *(Your Render live URL from Step 5, e.g. `https://printstyle-backend.onrender.com`)*
5. Click **Deploy**. Vercel will build your Next.js application. Once finished, click the card preview to view your live store.

---

## 🛡️ Admin Panel & Automatic Seeding
* On your very first deployment, the backend detects if the database is empty. It automatically creates the necessary database tables, populates product collections, and registers your Admin account.
* **Log In** to the Admin Panel:
  * **Email**: `admin@printstyle.com`
  * **Password**: `Admin@123`
* Once logged in, go to the top-right corner avatar dropdown -> **My Profile** to update/change your Admin password.

---

## 🔧 Troubleshooting

### CORS Policy block errors
* **Symptoms**: The console shows `CORS error: Blocked by CORS policy`.
* **Fix**: In your Render Backend environment variables, add `FRONTEND_URL` and set it to your live Vercel URL (e.g. `https://printstyle-store.vercel.app`). Re-deploy the backend.

### Supabase Connection Timeouts
* **Symptoms**: Render logs say `PrismaClientInitializationError: Can't reach database server`.
* **Fix**: Supabase pauses database engines in their free tier if there is no activity for a week. Log in to the Supabase console, check project status, and click **Restore Project** if it was paused.
