# The Investor Radar website

Static site built with Eleventy, hosted on Netlify, with a Decap CMS content manager at `/admin` for articles and guides.
DRAFT. Not approved by compliance. Keep `site.draft` set to `true` in `src/_data/settings.json` until Nicole Tindall signs off.

## How it fits together

- **GitHub repo** holds everything. Every save in the CMS is a commit.
- **Netlify** builds the site from the repo (`npm run build`, publish folder `_site`) about a minute after each commit.
- **Decap CMS** at `/admin/` lets editors add and edit **Articles** (/learn) and **Guides** (/guides) only. Pages, design, footer, settings and compliance text are code and cannot be changed from the CMS.
- **Decap Turbo** handles editor sign-in, so editors don't need GitHub accounts.

## One-time setup (Emily)

All accounts in Wade's name, on Wade's card (Dec 5 rule).

1. **GitHub:** this repository, in Wade's GitHub account (`wadebetz2027/the-investor-radar`). Keep it private.
2. **Netlify:** Add new site → Import an existing project → GitHub → pick this repo. Build settings come from `netlify.toml`.
3. **Decap Turbo:** sign up at https://turbo.decapcms.org/signup.
   - Create a site, connect the GitHub repo, branch `main`.
   - On the site's Overview tab, copy the site ID and paste it into `src/admin/config.yml` (`turbo_site_id`). Commit.
   - Add admin URLs on the Overview tab, main URL first:
     `https://theinvestorradar.com/admin/`
     `https://YOUR-SITE.netlify.app/admin/`
     `https://*--YOUR-SITE.netlify.app/admin/`
     `http://localhost:8080/admin/`
   - Invite Madison (and anyone else posting) as a site member. The Free plan covers 1 seat; more editors need a paid plan.
4. Open `https://YOUR-SITE.netlify.app/admin/`, choose **Login with Turbo**, and confirm the sample article opens.

## How Madison posts an article

1. Go to `/admin/` and choose **Login with Turbo**.
2. **Articles → New Article.** Fill in the title (as a question), the direct answer, card summary, category, body, YouTube link, FAQ and sources. Hints under each field explain what goes there.
3. Leave **Compliance status** on *Draft* while writing. Set *Ready for Nicole* when done.
4. Click **Publish → Publish now**. The site rebuilds in about a minute.
5. Only Wade or Emily set *Approved by Nicole*, with the approval date, after Nicole signs off in writing.

Rules shown to editors: no rates, APRs, "as low as," guarantees or timing promises; a source and as-of date for every number; no MLS photos or listing descriptions. While the site is in draft, each article shows a yellow compliance box if it mentions watch words (list in `settings.json`).

## Draft vs. live

`src/_data/settings.json` → `site.draft`:

| | `true` (now) | `false` (after Nicole signs off) |
|---|---|---|
| Draft banner | shown | hidden |
| Search engines | noindex on every page, robots.txt blocks all | indexable, sitemap listed |
| Articles and guides | all build, with a compliance badge | only *Approved by Nicole* items build at all |

## Work on it locally

```
npm install
npm start          # site at http://localhost:8080
npm run cms        # in a second terminal; then open http://localhost:8080/admin/ and choose Login
```

## Where things live

| What | File |
|---|---|
| LO profile, company, NMLS numbers, markets, consent text, watch words | `src/_data/settings.json` (the one settings file) |
| Home page, buy box, DSCR calculator | `src/index.njk` |
| Article page template (direct answer, author box, video, FAQ, sources, guide form, structured data) | `src/_includes/layouts/article.njk` and `eleventy.config.js` |
| Header and footer | `src/_includes/partials/` |
| CMS fields | `src/admin/config.yml` |
| Articles / guides (written by the CMS) | `src/learn/posts/`, `src/guides/items/` |
| Uploaded images and PDFs | `src/uploads/` |
| Logo badge and favicon | `src/assets/img/*.b64` (base64 text; the build turns them back into image files). Replace with Madison's SVG when it arrives. |

## Still pending

- Turbo site ID and editor invites (Emily)
- Kit connection for the buy box, calculator and guide forms (forms preview the Kit payload; nothing is sent yet)
- More articles and guides from Madison (delete the two SAMPLE files before launch)
- All [PENDING] items flagged on the pages (Nicole, Wade, Madison)
