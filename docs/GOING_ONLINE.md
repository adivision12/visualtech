# Going online

Steps 1 to 3 were done on 2027-01-01. The site is at [visualtech-two.vercel.app](https://visualtech-two.vercel.app).

## 1. Choose the GitHub account

Use a personal account, not one from work: this is a personal project, and an account from work can be closed.

Every commit shows its author's email to everyone. GitHub gives you a hidden address for this, under
**Settings → Emails → Keep my email addresses private**. It ends in `@users.noreply.github.com`.

Set it for this project only, before the first commit:

```bash
git config user.email "YOUR-HIDDEN-ADDRESS"
```

## 2. Put the code on GitHub

1. Create an empty repository named `visualtech` on GitHub, without a README. Public is better for a resume,
   and the feedback link needs it: visitors cannot open a private repository.
2. Make the first commit and push it.

## 3. Put the site on Vercel

1. Sign up on vercel.com with the same GitHub account, and choose the free **Hobby** plan.
   It is only for personal or non-commercial use.
2. Import the `visualtech` repository.
3. Turn on **Enable access to System Environment Variables** in the project's environment variable settings.
   Without it, the site does not know its own address or its repository, so shared links and the feedback
   link do not work.
4. Deploy. If the site was deployed before step 3, deploy it again.

After that, every push to `main` updates the site.

## 4. Check the live site

- `/robots.txt` and `/sitemap.xml` show the real address, not `localhost`.
- A lesson link sent in a chat shows its picture.
- "Something wrong or unclear? Tell us" opens a GitHub issue that is already filled in.
- Play one DSA and one system design lesson on a real phone, in Safari and in Firefox.

## 5. Let people find it

- Add the site to Google Search Console and give it the address of `sitemap.xml`.
- Show it to 5 to 10 people, and write down where they get stuck.

## Settings, only if needed

| Variable | Use |
|---|---|
| `SITE_URL` | The address on another host, such as `https://example.com` |
| `FEEDBACK_URL` | A form for feedback, for visitors without a GitHub account |
