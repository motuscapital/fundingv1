# Motus Funding Qualifier v1.0

AI-powered credit report analyzer for funding readiness assessment.

## Deployment Instructions

### Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name it `motus-funding-qualifier`
3. Keep it **Private** (recommended)
4. Click **Create repository**

### Step 2: Upload Files to GitHub

1. Click **"uploading an existing file"** link on GitHub
2. Drag and drop ALL files from this folder
3. Click **Commit changes**

### Step 3: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and log in
2. Click **"Add New"** → **"Project"**
3. Find and select your `motus-funding-qualifier` repo
4. Click **"Deploy"**
5. Wait ~60 seconds for deployment

### Step 4: Add Your API Key

1. In Vercel, go to your project
2. Click **"Settings"** tab
3. Click **"Environment Variables"**
4. Add:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** Your API key from console.anthropic.com
5. Click **"Save"**
6. Go to **"Deployments"** tab
7. Click the **"..."** menu on the latest deployment
8. Click **"Redeploy"**

### Done! 🎉

Your app is now live at `your-project-name.vercel.app`

---

## Features

- PDF credit report upload
- AI-powered analysis via Claude
- 4-Phase qualification system:
  - Phase 0: Credit Repair
  - Phase 1: Build
  - Phase 2: Optimize  
  - Phase 3: Ready
- Tier 1 bank relationship detection
- Profile flags for thin credit indicators
- Collection/derogatory account tracking
- Funding potential estimation

## Security

- API key is stored securely as an environment variable
- Never exposed to the frontend
- All API calls go through your serverless backend
