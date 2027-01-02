# Left to update

Things on the site that are dummy or missing. Ask the owner for the real value, put it in, and delete the row.

| What | Where in the code | What visitors see now |
|---|---|---|
| YouTube, X, Discord | `followLinks` in `lib/to-update.ts` | Nothing, the footer leaves them out. LinkedIn is there |
| Contact email | `contactEmail` in `lib/to-update.ts` | Nothing. Feedback goes through GitHub |
| Who makes it: photo, role, skills, short story | `app/about/page.tsx` | Only the name. LinkedIn shows a profile only after a login, so nothing was copied from there |
| What learners say | No section yet, on purpose | Nothing. Never invent a quote or a number of users |
| Own domain | `SITE_URL` on Vercel | visualtech-two.vercel.app |
| Time of each path | `time` in `lib/paths.ts` | Our estimate, at the speed it names |
| Order of the coming subjects | `isNext` in `lib/coming.ts` | Git and AI as "next" |
| Terms of use | No page yet | Nothing. Needed before the site earns money |
