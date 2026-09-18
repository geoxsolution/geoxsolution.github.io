# GeoX Spatial Solution

**Making Spatial Skills Simple.**

A static website for GeoX Spatial Solution — a GIS and Remote Sensing education, portfolio, data, and learning platform. Built with plain HTML5, CSS3, and vanilla JavaScript (plus Leaflet.js for the small map on the Data page). No build step, no backend, no database.

## Folder structure

```
/
├── index.html          Homepage
├── courses.html         Buy Courses + Upcoming Courses
├── projects.html         Featured Projects (filterable)
├── data.html             GeoX Data Repository
├── blog.html             Blog listing
├── about.html            About GeoX
├── contact.html          Contact: WhatsApp channel + email/social links
├── favicon.ico
├── site.webmanifest
├── robots.txt
├── sitemap.xml
├── README.md
│
├── assets/
│   ├── images/          Photos, banners, placeholder graphics
│   ├── logo/             GeoX logo files (PNG + SVG, as provided — not redesigned)
│   ├── icons/             Favicon PNGs at multiple sizes
│   └── maps/              (empty — reserved for future map assets)
│
├── css/
│   ├── style.css          Design system + components
│   └── responsive.css     Breakpoints
│
├── js/
│   ├── main.js            Scroll-reveal animation, back-to-top, footer year
│   ├── navigation.js      Sticky header, mobile menu
│   ├── filters.js         Category filters (Projects, Blog, Data)
│   └── components.js      Data-page Leaflet map
│
├── courses/
│   ├── applied-gis-remote-sensing.html      Buy-course detail page (real example)
│   └── advanced-gis-remote-sensing.html     Upcoming-course detail page (real example)
│
├── projects/
│   ├── flood-mapping-bangladesh.html        Full worked example project page
│   └── project-template.html                Duplicate this for every new project
│
└── blog/
    ├── getting-started-with-earth-engine.html   Full worked example article
    └── project-template.html                     Duplicate this for every new post
```

## What's real vs. placeholder

Per the brief this was built from, nothing was invented that you didn't provide:

- **Real:** the GeoX logo (used as-is, untouched), brand colors (sampled directly from the logo), the YouTube channel (`youtube.com/@geox_solution`), LinkedIn, the WhatsApp updates channel, the contact email (`geoxsolution@gmail.com`), GitHub (`github.com/geoxsolution`), and Facebook.
- **Placeholder:** course prices/lesson counts, dataset metadata (source/license/date), and project/blog body content.

Search the codebase for `Placeholder` and `[` bracketed text to find everything that still needs your real content before launch.

## Hero welcome GIF

`assets/images/welcome-globe.gif` is the animated globe/logo intro shown in the homepage hero. It was compressed from a 5.7MB source down to ~1.9MB (resized to 300×169, reduced color palette, thinned frames) to keep the homepage reasonably fast — it's still the heaviest single file on the site, so if you swap in a new version, keep an eye on its size or convert it to an MP4 for a much smaller file at the same quality.

## Editing content

- **Add a course:** duplicate a card block in `courses.html` (Buy Courses or Upcoming Courses section) and, if it needs its own page, duplicate `courses/applied-gis-remote-sensing.html`.
- **Add a project:** duplicate a card in `projects.html`, set `data-category` to match the filter buttons (`gis`, `remote-sensing`, `flood`, `environment`, `disaster`, `research`, `web-gis`), and duplicate `projects/project-template.html` for its detail page.
- **Add a dataset:** duplicate a card in `data.html` and set its `data-category`, then fill in the real metadata and an external download link (GitHub, Google Drive, Zenodo, etc.) — don't upload large files into this repo.
- **Add a blog post:** duplicate a card in `blog.html` and duplicate `blog/project-template.html` for the article page.
- **Social/contact links:** all appear in the footer of every page and in `contact.html`, and are already pointed at real URLs.

## Local preview

No build step is required. Either open `index.html` directly in a browser, or serve the folder locally so relative paths and the Leaflet map behave exactly like production:

```bash
# Python
python -m http.server 8080

# Node
npx serve .
```

Then visit `http://localhost:8080`.

## Deploying to GitHub Pages

1. Create a new GitHub repository (or reuse one) and push this folder's contents to it.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to "Deploy from a branch".
4. Choose the branch (e.g. `main`) and the root folder (`/`), then save.
5. GitHub will publish the site at `https://<your-username>.github.io/<repo-name>/`. If you're using a custom domain, add a `CNAME` file with your domain name at the project root and configure your DNS accordingly.
6. Update `robots.txt`, `sitemap.xml`, and the `<link rel="canonical">` / Open Graph URLs in each page's `<head>` to match your real published domain.

## Deploying to Hostinger

1. In hPanel, open **File Manager** (or connect via FTP/SFTP) for your hosting plan.
2. Navigate to `public_html` (or the subdirectory for your domain).
3. Upload the entire contents of this project folder — everything *inside* `GeoX-Website/`, not the folder itself — so `index.html` sits directly in `public_html`.
4. Make sure file/folder permissions are standard (644 for files, 755 for folders); Hostinger's File Manager sets these by default on upload.
5. Point your domain's DNS (or use a domain already on Hostinger) at the hosting account, and confirm SSL is issued (Hostinger provides free SSL — enable it in hPanel if it isn't automatic).
6. Because this is a fully static site with only relative paths, it will run identically on Hostinger without any server configuration.

## Future expansion (already designed for)

The structure supports adding, without a rebuild: more courses, embedded YouTube videos, a real payment gateway on the "Buy Course" buttons, user accounts/certificates, real dataset downloads, interactive Leaflet maps on more pages, Google Earth Engine embeds, research publication listings, a newsletter, on-site search, a blog CMS, and analytics — each of these is a scoped addition to an existing page/template rather than a redesign.
