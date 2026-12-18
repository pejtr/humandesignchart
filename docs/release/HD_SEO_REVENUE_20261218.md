# SEO and revenue recovery release gate

Production is pejtr/humandesignchart, Cloudflare Pages humandesignchart-web, deployment eaf7f34d-28cb-4a22-95c5-fe30552fe358 at 02094d8a41878715d951a2469c0d6eaf2524879d. Rollback after an explicitly approved release: restore this verified deployment in the existing Pages project; no schema, DB, credentials or provider changes.
This draft must not be deployed before candidate mobile gates, Playwright, authenticated OAuth and isolated ONYX PAY sandbox checkout/PDF/email are verified. Do not use production payment credentials for QA.
