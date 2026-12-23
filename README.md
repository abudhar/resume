# Mohammed Abudhar Ghifari — Resume & Portfolio

Responsive, zero-dependency personal resume and portfolio website hosted on GitHub Pages.

**Live URL:** https://abudhar.github.io/resume/

## Features

- **Modern HTML5 / CSS3 / Vanilla JS** — no build step required.
- **Light & dark themes** with `prefers-color-scheme` detection and `localStorage` persistence.
- **Filterable project showcase** highlighting Java, Spring Boot, React, TypeScript, and web tooling projects.
- **Print / Save as PDF** button backed by an ATS-friendly `@media print` stylesheet (A4 / clean black-on-white typography with selectable text).
- **SEO & social metadata** including Open Graph tags and an inline SVG favicon.

## GitHub Pages Setup

In GitHub repository **Settings → Pages**:
- **Source:** Deploy from a branch
- **Branch:** `main`
- **Folder:** `/ (root)`

> **Note:** Previously, Pages was set to `/docs`, which caused build errors because no `/docs` folder exists. Switching the folder to `/ (root)` ensures updates on `main` publish automatically.

## Customization

- Update profile details, dates, impact metrics, and projects directly in [`index.html`](index.html).
- Adjust palette tokens, typography, and print layout in [`styles.css`](styles.css).
- Click **Download Resume (PDF)** to grab the pre-built single-page ATS-ready `resume.pdf`, or click **print this page** to regenerate it after editing.
