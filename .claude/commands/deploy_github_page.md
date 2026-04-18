# Deploy to GitHub Pages

Deploy this React treasure game to GitHub Pages and return the live URL.

> **Note:** GitHub Pages hosts static files only. The Express backend (auth/login) will not run — the game will operate in guest mode. Only the frontend game is deployed.

## Steps

### 1. Gather info

Ask the user for:
- Their GitHub username (e.g. `cwbomber1224`)
- The desired GitHub repository name (e.g. `treasure-game`)

Set these as variables:
```
GITHUB_USER=<username>
REPO_NAME=<repo-name>
```

The live URL will be: `https://<GITHUB_USER>.github.io/<REPO_NAME>/`

---

### 2. Check prerequisites

Run these checks and fix any issues before continuing:

```bash
# Verify git is installed
git --version

# Verify gh CLI is installed (needed to create repo)
gh --version

# Verify npm is available
npm --version
```

If `gh` is missing, tell the user to install GitHub CLI from https://cli.github.com and run `gh auth login` to authenticate.

---

### 3. Install gh-pages package

```bash
npm install --save-dev gh-pages
```

---

### 4. Update vite.config.ts — set base path

GitHub Pages serves the app from a subdirectory `/<REPO_NAME>/`. Vite must know this.

Edit `vite.config.ts` and add `base: '/<REPO_NAME>/'` inside `defineConfig({`:

```ts
export default defineConfig({
  base: '/<REPO_NAME>/',   // <-- add this line
  plugins: [react()],
  // ... rest unchanged
```

Replace `<REPO_NAME>` with the actual repo name.

---

### 5. Add deploy script to package.json

Edit `package.json` scripts section to add:
```json
"predeploy": "npm run build",
"deploy": "gh-pages -d build"
```

---

### 6. Initialize git and create GitHub repo

```bash
# Initialize git if not already done
git init

# Set main as default branch
git branch -M main

# Stage all files (exclude node_modules via .gitignore)
git add .
git commit -m "Initial commit: treasure game"

# Create public GitHub repo (requires gh auth login)
gh repo create <REPO_NAME> --public --source=. --remote=origin --push
```

If the repo already exists, skip creation and just add the remote:
```bash
git remote add origin https://github.com/<GITHUB_USER>/<REPO_NAME>.git
git push -u origin main
```

---

### 7. Deploy to GitHub Pages

```bash
npm run deploy
```

This runs `vite build` then pushes the `build/` folder to the `gh-pages` branch on GitHub.

---

### 8. Enable GitHub Pages (if first deploy)

GitHub Pages may need to be enabled on the repository:

```bash
gh api repos/<GITHUB_USER>/<REPO_NAME>/pages \
  --method POST \
  -f source[branch]=gh-pages \
  -f source[path]=/ \
  2>/dev/null || echo "Pages already enabled or will auto-enable"
```

---

### 9. Report result

After deployment completes, output:

```
Deployment complete!

Live URL: https://<GITHUB_USER>.github.io/<REPO_NAME>/

Note: GitHub Pages may take 1–2 minutes to go live after the first deploy.
You can check deployment status at:
  https://github.com/<GITHUB_USER>/<REPO_NAME>/actions

The game runs in guest mode on GitHub Pages (no login/backend).
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `gh: command not found` | Install from https://cli.github.com, then run `gh auth login` |
| `gh auth` not logged in | Run `gh auth login` and follow prompts |
| 404 on live URL | Wait 2 minutes; GitHub Pages takes time to propagate |
| Blank page on live URL | Check that `base` in `vite.config.ts` matches the repo name exactly |
| Assets not loading | Same as above — `base` path mismatch |
| Backend auth doesn't work | Expected — GitHub Pages is static only; login is unavailable |
