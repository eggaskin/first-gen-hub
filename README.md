# First-Gen Resource Hub (BYU student mockup)

A one-stop site for first-generation college students at BYU, built for a Global and Community Impact (GCI) class implementation project. **This is a student mockup, not an official BYU page.**

The main resource is the **First-Gen Roadmap**: six stages from high school to graduation, each with a checklist of what to do and when, plus a separate path for returned missionaries.

## What's on the site

| Page | What it covers |
| --- | --- |
| `index.html` | Home page: the roadmap banner, then the other sections |
| `roadmap.html` and `roadmap-*.html` | The roadmap and its checklist pages, one per stage |
| `resources.html`, `terms-to-know.html` | College vocabulary and campus offices by topic |
| `get-help.html` | Counseling, advising, accessibility, belonging |
| `paying-for-college.html`, `scholarships.html` | FAFSA, scholarships, tuition, and a scholarships finder by college |
| `starting-points.html` | Transfer, international, and returning students |
| `opportunities.html`, `internships.html`, `research.html`, `careers.html` | Finders: pick your college and major to see where to go |
| `porting-guide.html` | How to rebuild each page in BYU's Brightspot web system |

## View it locally

Open `index.html` in a browser. Everything uses relative links, so no server is needed.

## Publish with GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, pick the `main` branch and the `/ (root)` folder, and save.
4. After a minute or two the site is live at `https://<your-username>.github.io/<repo-name>/`.

The empty `.nojekyll` file tells GitHub Pages to serve the files as they are.

## Keeping it accurate

Campus pages move often. Open every link in a browser at the start of each semester; in one check, 45 of about 200 links were broken or pointed to the wrong kind of page.
