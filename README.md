# Spironova AI website

The public company site includes products, industry solutions, website development, Spironova Mentor, brochures, and company information. Visitors can contact the team by email or phone.

## Local preview

Run `python3 app.py` from this folder and open <http://localhost:8000>. To use a different port, run `python3 app.py --port 8080`.

## Site files

- `public/index.html` contains the homepage and its sections.
- `public/contact.html`, `public/privacy.html`, and `public/terms.html` contain the contact and policy pages.
- `public/brochures/` contains the published PDFs. `public/static/` contains the styles, scripts, and images.
- `wrangler.json` tells Cloudflare Workers to publish `public/`. `public/_redirects` maps the six section URLs to the homepage while preserving the URL in the browser.
- `vercel.json` publishes `public/` and maps the six homepage section URLs to the homepage.

## Deploy to Cloudflare from GitHub

1. Push the site and deployment files to `main` in `spironovaai-sudo/spironova-ai-website`.
2. In Cloudflare, open **Workers & Pages → Create application → GitHub** and select the repository. [Cloudflare Workers Builds guide](https://developers.cloudflare.com/workers/ci-cd/builds/)
3. Use the following settings and select **Save and Deploy**.

   | Setting | Value |
   | --- | --- |
   | Worker name | `test-spironova-website` |
   | Production branch | `main` |
   | Root directory | Repository root (`.`) |
   | Build command | Leave blank |
   | Deploy command | `npx wrangler deploy` |

4. Open the `workers.dev` URL and check `/products`, `/contact`, and `/resources`. Future pushes to `main` deploy automatically.

To preview Cloudflare's routing locally, run `npx wrangler dev` and open the address printed by Wrangler.

## Vercel preview

The existing Vercel project is `test-spironova-website`. It publishes `public/` directly. Create a preview from this folder and review it before promoting it to production.

```sh
npx vercel deploy --project test-spironova-website --environment preview
```
