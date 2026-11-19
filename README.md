# Spironova AI — Coming Soon

A single-page website displaying the supplied image. It fits the whole image
inside the browser window without cropping or stretching, with a dark background
where the screen and image proportions differ. On small screens, the whole poster
scales down; its text is part of the image.

## Local preview

Run from this folder with Python 3:

```sh
python3 app.py
```

Open http://localhost:8000. Stop with Ctrl+C. Use `python3 app.py --port 8080`
to choose another port. No package installation or virtual environment is needed.

## Files

- `public/index.html`: page and accessible image description.
- `public/styles.css`: responsive sizing and background.
- `public/script.js`: message if the image fails to load.
- `public/assets/coming-soon.png`: copy of the original poster used by the page.
- `app.py`: Python local preview server, serving only `public/`.
- `vercel.json`: static hosting configuration for Vercel.

## Deploy to Vercel

From this folder:

```sh
npx vercel login
npx vercel --prod
```

Complete the account login and project setup prompts. Use this folder (`.`) as
the project directory. The included configuration selects the Other framework,
skips installation and building, and publishes `public/`.

Alternatively, push this folder to a Git repository and import it into Vercel.
Choose **Other** for the framework, leave the build command empty, and set the
output directory to `public` if prompted.

Vercel serves the HTML, CSS, JavaScript, and image directly. Python runs the
local preview; no production backend is needed to display an image.

To replace the poster, update `public/assets/coming-soon.png` and redeploy.
