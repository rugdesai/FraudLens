# 🚀 How to Upload FraudLens to GitHub
## Step-by-step — no experience needed

---

## STEP 1 — Install Git (if you don't have it)

Go to https://git-scm.com/downloads and download for your OS.
After installing, open a terminal and check it worked:
```
git --version
```
You should see something like: `git version 2.43.0`

---

## STEP 2 — Create a GitHub account (if you don't have one)

Go to https://github.com and sign up for free.

---

## STEP 3 — Create a new repository on GitHub

1. Go to https://github.com/new
2. Fill in:
   - **Repository name:** `fraudlens`
   - **Description:** `Rule-Based Fraud Detection System — DBMS Project Team 4`
   - **Visibility:** Public (or Private — your choice)
   - ❌ Do NOT check "Add a README file" (we already have one)
3. Click **"Create repository"**
4. GitHub will show you a page — **copy the URL** at the top (looks like `https://github.com/YOUR_USERNAME/fraudlens.git`)

---

## STEP 4 — Extract the zip file

Unzip `fraudlens.zip` anywhere on your computer.
You'll get a folder called `fraudlens/`.

---

## STEP 5 — Open terminal in the fraudlens folder

**Windows:** Right-click inside the `fraudlens` folder → "Open in Terminal" (or Git Bash)
**Mac:** Right-click the folder → "New Terminal at Folder"

---

## STEP 6 — Run these commands ONE BY ONE

Copy and paste each line, press Enter after each:

```bash
git init
```
_(initialises git in the folder)_

```bash
git add .
```
_(stages all files — the dot means "everything")_

```bash
git commit -m "Initial commit: FraudLens fraud detection system"
```
_(saves a snapshot with a message)_

```bash
git branch -M main
```
_(renames the branch to "main")_

```bash
git remote add origin https://github.com/YOUR_USERNAME/fraudlens.git
```
⚠️ **Replace YOUR_USERNAME** with your actual GitHub username!

```bash
git push -u origin main
```
_(uploads everything to GitHub)_

---

## STEP 7 — Verify it worked

Go to `https://github.com/YOUR_USERNAME/fraudlens` in your browser.
You should see all your files there! 🎉

---

## If GitHub asks for your password

GitHub no longer accepts passwords — you need a **Personal Access Token**:

1. Go to https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Give it a name, set expiry to 90 days
4. Check the **"repo"** checkbox
5. Click **"Generate token"** and **copy it immediately** (it only shows once)
6. When git asks for your password, paste the token instead

---

## STEP 8 — Add your teammates as collaborators (optional)

1. Go to your repo on GitHub
2. Click **Settings** → **Collaborators**
3. Click **"Add people"**
4. Type each teammate's GitHub username and invite them

---

## 📁 What's in the repo

```
fraudlens/
├── demo/fraudlens.html     ← Open this in a browser for the full UI demo
├── database/               ← All SQL: schema, seed, triggers, procedures, queries
├── backend/                ← Node.js + Express API
├── frontend/               ← React + Vite app
├── docs/                   ← Original project document
└── README.md               ← Project overview (auto-shown on GitHub)
```

---

## 🆘 Common errors and fixes

| Error | Fix |
|-------|-----|
| `fatal: not a git repository` | Make sure you're inside the `fraudlens` folder |
| `remote origin already exists` | Run `git remote remove origin` then add it again |
| `Authentication failed` | Use a Personal Access Token instead of password (see Step 7) |
| `src refspec main does not match` | Run `git add .` and `git commit` first |

---

That's it! Your project is on GitHub. Share the link with your professor or teammates.
