# Kaizen Customer Acquisition website

Static website for Kaizen Customer Acquisition (KAIZEN IO LTD). Plain HTML, CSS and JavaScript: there is no build step.

## Structure
- `index.html`: homepage (packages, results, offer, calculator, FAQ)
- `qualify.html`: 2-minute package fit check
- `lead-check.html`: free lead leak check scorecard
- `blog.html`, `blog-*.html`: acquisition guides
- `privacy.html`, `cookies.html`, `terms.html`, `accessibility.html`, `contact.html`: legal and contact
- `assets/`: styles, scripts and images

## Hosting
Hosted on Vercel: import this repository with Framework preset "Other", no build command, output directory `.` (the root). `vercel.json` sets security headers and `.vercelignore` keeps project files off the site. (`_headers`, `_redirects` and `netlify.toml` are kept for Cloudflare Pages or Netlify.)
- Build command: none (leave empty)
- Publish / output directory: `/` (the repository root)

Every push to `main` updates the live site.

## Leads
Form submissions from the fit check (`qualify.html`) and the lead leak check (`lead-check.html`) are saved to the `leads` table in the Supabase project **kaizen-website** (London region). View them in Supabase → Table Editor → `leads`.
The website uses the publishable key, which can only add leads. Reading leads needs a Supabase login. The table setup is in `supabase/leads.sql`.
