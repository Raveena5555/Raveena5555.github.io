# Raveena S — Portfolio Website

A single-page portfolio built with plain HTML, CSS and JavaScript. No build step, backend or paid service.

## Folder structure

```
.
├── index.html                  # All page content
├── assets/
│   ├── css/styles.css          # Design and responsive layout
│   ├── js/config.js            # GitHub, LinkedIn, resume path, phone visibility
│   ├── js/main.js              # Menu, links, active navigation
│   ├── js/projects-data.js     # Self Projects content
│   ├── js/projects.js          # Builds the project cards
│   ├── img/favicon.svg         # Browser tab icon
│   └── resume/Raveena_S_Resume.pdf
├── .nojekyll                   # Tells GitHub Pages to serve files as they are
├── .gitignore
└── README.md
```

## Run locally

From the project folder:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. Press `Ctrl+C` to stop. You can also double-click `index.html`.

## Upload to GitHub

1. Sign in at <https://github.com> and create a **new public repository**. Do not add a README, licence or `.gitignore` there.
   - Name it `<your-username>.github.io` for the address `https://<your-username>.github.io/`
   - Or name it `portfolio` for `https://<your-username>.github.io/portfolio/`
2. In the project folder, run (replace the two placeholders):

```bash
git init
git add .
git commit -m "Add portfolio website"
git branch -M main
git remote add origin https://github.com/<your-username>/<repository-name>.git
git push -u origin main
```

When Git asks for a password, use a [personal access token](https://github.com/settings/tokens), not your account password. If this computer is signed in to a different GitHub account (for example a work one), check which account you are using before pushing.

Git also records an author name and email in each commit, which are public. To set your own for this project only:

```bash
git config user.name "Raveena S"
git config user.email "<your-personal-email>"
```

Run these after `git init` and before `git commit`.

## Enable GitHub Pages

1. Open the repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main**, folder **/ (root)**, then **Save**.
4. Wait a few minutes. The Pages screen then shows your site's address.

GitHub Pages is free for public repositories.

### Check after deployment

- Each menu link scrolls to its section.
- **Download Resume** downloads the PDF.
- The email link opens your mail app.
- GitHub and LinkedIn links open the right profiles.
- The mobile menu opens and closes on a phone.

## Update later

### Resume PDF
Replace `assets/resume/Raveena_S_Resume.pdf` with your new file, keeping the same name. File names are case-sensitive on GitHub Pages. To use another name, change `resume` in `assets/js/config.js`.

The included PDF was generated from the details on this site. Review it, or replace it with your own resume.

### GitHub and LinkedIn links
Edit `assets/js/config.js`:

```js
github: "https://github.com/<your-username>",
linkedin: "https://www.linkedin.com/in/<your-profile>",
```

A link stays hidden while its value is empty.

### Self Projects
Edit `assets/js/projects-data.js`: copy one project block, change the values and give it a unique `id`. Cards are not fetched from GitHub automatically, so update this file when a repository changes.

- **Private repositories:** a project with `private: true` shows "Private repository" instead of a link. Delete that line after making the repository public.
- **Order:** **Edit Order → Save Order** stores the order in that browser only. Visitors see the order of the list in `projects-data.js`, so move the blocks there to change it for everyone.

### Colours
The six palette colours are variables at the top of `assets/css/styles.css`.

### Page content
Edit `index.html`. Each section is marked with a comment such as `<!-- ===== Experience ===== -->`.

### Publish changes

```bash
git add .
git commit -m "Update portfolio"
git push
```

The site updates within a few minutes. If you still see the old version, hard refresh with `Ctrl+Shift+R`.
