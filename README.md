# SikeStudios

Website for Sike Studios, which builds websites, chat, scheduling, invoicing and CRM systems. React, Tailwind CSS and shadcn-style components.

```bash
npm install
npm run dev
```

- Text, services, work and founders: `src/content.ts`
- Form recipient: `CONTACT_EMAIL` in `src/content.ts` (sent through FormSubmit; the first submission emails an activation link to that address)
- Publishing: in GitHub, set Settings > Pages > Source to "GitHub Actions". Each push to `main` then deploys.
