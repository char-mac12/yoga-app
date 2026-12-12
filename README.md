# Yoga flow practice

Plain HTML, CSS and JavaScript. No build step. Hosted on GitHub Pages, data in Supabase.

| File | What it holds |
|---|---|
| `index.html` | Page markup and the sign-in form |
| `styles.css` | All styles, light and dark |
| `data.js` | Built-in positions, body areas, starter flows and routines |
| `app.js` | All app logic, including the Supabase connection |
| `config.js` | Your Supabase URL and anon key |
| `manifest.webmanifest`, `icons/` | Home screen install (name, icon, full screen) |
| `supabase/schema.sql` | Database table and security rules |
| `.nojekyll`, `robots.txt` | Tell GitHub Pages to serve the files as they are and ask search engines to stay away |

## Set up

1. **GitHub.** Create a public repo and push this folder to `main`.
2. **Supabase.** Create a project. In SQL Editor, run `supabase/schema.sql`.
3. **Turn sign-ups off.** Authentication > Sign In / Providers > Email: switch off "Allow new users to sign up".
4. **Add users.** Authentication > Users > Add user > Create new user, tick "Auto Confirm User".
5. **Add the keys.** Project Settings > API: copy the Project URL and the anon public key into `config.js`, then commit and push.
6. **GitHub Pages.** Repo Settings > Pages > Build and deployment: Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.
   The site appears at `https://YOUR-USERNAME.github.io/yoga-app/` after a minute or two.
7. **Supabase URL setting.** Authentication > URL Configuration: set Site URL to that address.

## Is it safe to have a public repo?

Yes, as long as nothing secret is in it.

- The anon key in `config.js` is designed to be public. Row level security in `schema.sql` means it can read and write nothing without a signed-in session, and a signed-in user can only touch their own rows.
- Sign-ups are off, so only users you add in the dashboard can sign in.
- Never commit the `service_role` key or your database password.
- Your yoga data is not in the repo. It lives in Supabase.

## Add to your iPhone home screen

Open the site in Safari, tap Share, then Add to Home Screen. It opens full screen and stays signed in.

## Moving your existing data

If you used an earlier copy in the same browser, sign in and open Settings. If it finds data saved in the browser, it offers "Copy to my account". Backup and restore in Settings also work.

## Without Supabase

While `config.js` still says `YOUR_SUPABASE_URL`, the app runs in local mode and keeps everything in the browser.

## Updating

Edit the files, then `git add -A`, `git commit -m "..."`, `git push`. Pages redeploys in a minute or so.
If a change doesn't show on your phone, close the app and reopen it, since Pages lets browsers cache files for about 10 minutes.
