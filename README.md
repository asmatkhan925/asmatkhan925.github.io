# Asmat Ullah — Academic Website

Static, zero-budget, directly deployable academic website built with semantic HTML5, modern CSS3 custom properties, modular vanilla JavaScript, and local JSON data files for GitHub Pages.

## Branch Strategy

- **`main`** — Production branch deployed to GitHub Pages (untouched during redesign).
- **`backup-original`** — Preserved snapshot of the original DevFolio portfolio site.
- **`academic-redesign`** — Active development branch for the new academic website.

Legacy DevFolio files remain in the repository during Phase 2 for reference and license preservation (`Readme.txt`), and are not loaded by the new frontend.

## Website Architecture

```text
/
├── index.html                 # Homepage: Hero, About, Metrics, Research, Selected Pubs, Projects, Journey, News, Awards
├── research.html              # Core research themes, diagram staging area, ongoing directions
├── publications.html          # Searchable/filterable publication manager with BibTeX copy & abstracts
├── projects.html              # Research project gallery (repos, papers, demos)
├── teaching.html              # Courses, lectures, tutorials, educational resources
├── academic-service.html      # Peer reviewing, memberships, conference participation
├── contact.html               # Verified public contact channels (no PHP form)
├── 404.html                   # Styled 404 error page
├── robots.txt                 # Search crawler directives
├── sitemap.xml                # XML sitemap for all primary pages
├── .nojekyll                  # Serves static files directly on GitHub Pages without Jekyll processing
├── README.md                  # Documentation and maintenance guide
├── assets/
│   ├── css/
│   │   ├── academic.css       # Light/dark theme tokens, layout, typography, academic components
│   │   ├── responsive.css     # Responsive breakpoints (360px–1440px+)
│   │   └── animations.css     # Subtle transitions, fade-in sections, prefers-reduced-motion support
│   ├── js/
│   │   ├── theme.js           # System-aware, localStorage-persisted light/dark theme manager (loaded in <head>)
│   │   ├── academic.js        # Mobile menu, keyboard support, back-to-top, JSON section hydration
│   │   ├── publications.js    # Publication search, year/type/topic filtering, sorting, abstract toggle, BibTeX copy
│   │   └── research-dashboard.js # Metrics loader (renders em-dash for null) & SVG citation chart renderer
│   ├── img/
│   │   └── asmat_pp.JPG       # Existing profile photograph (preserve exact uppercase .JPG casing)
│   ├── icons/
│   │   └── favicon.svg        # SVG monogram favicon
│   └── documents/             # Staging folder for verified CV PDF and downloadable documents
└── data/
    ├── profile.json           # Researcher identity, provisional biography, verified links, future sync IDs
    ├── publications.json      # Structured publication records
    ├── research.json          # Research themes, ongoing directions, technical diagrams
    ├── projects.json          # Research project records
    ├── education.json         # Verified education records
    ├── experience.json        # Verified research, employment, and appointment records
    ├── awards.json            # Scholarships, honors, and recognitions
    ├── news.json              # Announcements and milestones
    ├── teaching.json          # Courses, lectures, resources, and academic service records
    └── metrics.json           # Research metrics (publications, citations, hIndex, i10Index, citationsByYear)
```

## How to Update Content

### 1. Update Academic Biography
Edit both `data/profile.json` (`biography` array) and the static HTML paragraphs inside the `#about` section of `index.html` so search engines and non-JavaScript browsers always read the updated biography directly.

### 2. Add Publications
Add entries to the `publications` array in `data/publications.json` following its `recordSchema`:
- `id`, `title`, `authors` (array), `year` (number), `venue`, `type` (`journal` | `conference` | `preprint` | `workshop` | `thesis`), `topics` (array), `featured` (boolean), `abstract`, `doi`, `paperUrl`, `codeUrl`, `bibtex`.
- Publications with `"featured": true` appear on `index.html` under **Selected Publications**; all entries appear in `publications.html` with live search, filtering, sorting, abstract toggles, and BibTeX copying.

### 3. Add Research Projects
Add entries to the `projects` array in `data/projects.json` (`id`, `title`, `description`, `researchArea`, `status`, `featured`, `repoUrl`, `paperUrl`, `demoUrl`, `thumbnail`).

### 4. Update Citation Statistics
Update `data/metrics.json`:
- Set numeric values for `publications`, `citations`, `hIndex`, `i10Index` (keep `null` for unavailable metrics so the UI renders `—` rather than `0`).
- Set `lastUpdated` (e.g., `"2026-12-30"`) and `source` (e.g., `"OpenAlex"`, `"ORCID"`, `"Semantic Scholar"`, or `"Manually verified Google Scholar"`).
- Populate `citationsByYear` with `{"year": 2025, "citations": 12}` objects to activate the SVG bar chart automatically.
- **Note:** Never commit API keys, tokens, or credentials to this public repository, and do not scrape Google Scholar.

### 5. Change Profile Photograph
Replace `assets/img/asmat_pp.JPG` (preserving exact filename casing on Linux/GitHub Pages) or upload an optimized lowercase photo (e.g., `assets/img/asmat-profile.webp`) and update both `data/profile.json` (`photo`) and the `<img src="...">` tag in `index.html`.

### 6. Add a CV PDF
1. Upload the verified CV PDF into `assets/documents/` (e.g., `assets/documents/Asmat_Ullah_CV.pdf`).
2. Update `links.cv` in `data/profile.json`.
3. Enable the **Download CV** link in `index.html` by setting `href="assets/documents/Asmat_Ullah_CV.pdf"` and removing `aria-disabled="true"`.

### 7. Maintenance & GitHub Pages Deployment
- Edit files on `academic-redesign` (or a feature branch) and validate all JSON files before committing.
- No build step or Node.js runtime is required; GitHub Pages serves static HTML/CSS/JS/JSON directly from the repository root (`/`).
- Once reviewed and approved, merge `academic-redesign` into `main` via Pull Request. GitHub Pages will automatically run its `pages build and deployment` workflow from `main`.
- Keep `backup-original` intact as a rollback snapshot.

## Provisional & Missing Information (Pending Verification)

The following items are intentionally left as draft placeholders, `null`, or empty arrays until verified by the owner:

- **Draft identity details pending confirmation:** Name (`Asmat Ullah`), title (`PhD Researcher`), affiliation (`Beihang University`, `School of Computer Science`), location (`Beijing, China`), and provisional biography.
- **Unavailable / unverified profile links:** Academic email, CV PDF, Google Scholar URL, ORCID iD, LinkedIn URL, and ResearchGate URL (only `https://github.com/asmatkhan925` is verified and active).
- **Empty academic datasets:** `publications.json`, `metrics.json` (all metrics `null`), `projects.json`, `education.json`, `experience.json`, `awards.json`, `news.json`, `teaching.json`, and diagrams/ongoing tracks in `research.json`.
