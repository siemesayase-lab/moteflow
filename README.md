# MoteFlow 🚀
**Nordens smartaste mötesboknings- och säljplattform för B2B-team.**

Byggd i Skellefteå av Siem 🇸🇪.

---

## 🏗️ Produktionsarkitektur

1. **Frontend:** Responsiv, modern app & landing page med Tailwind CSS och interaktiv pipeline.
2. **Databas & Auth:** [Supabase](https://supabase.com) (PostgreSQL med Row Level Security och Realtime).
3. **Hosting & CDN:** [Vercel](https://vercel.com) (Edge-routing via `vercel.json`).
4. **Versionshantering:** GitHub (`main`-branch).

---

## ⚡ Snabbstart för produktion

### 1. GitHub
Projektet är initialiserat med Git på `main`-branchen.
Skapa ett nytt tomt repository på GitHub (t.ex. `moteflow`) och kör:
```bash
git remote add origin https://github.com/<DITT_GITHUB_ANVANDARNAMN>/moteflow.git
git push -u origin main
```

### 2. Supabase (PostgreSQL & Auth)
1. Skapa ett gratis projekt på [supabase.com](https://supabase.com).
2. Gå till **SQL Editor** i Supabase-panelen.
3. Klistra in och kör innehållet från [`supabase_schema.sql`](./supabase_schema.sql).
4. Hämta din **Project URL** och **Anon Key** från `Project Settings -> API`.
5. Klistra in dem under *Inställningar* i MoteFlow-appen för direkt synk!

### 3. Vercel (Live Hosting)
1. Logga in på [vercel.com](https://vercel.com) och klicka **"Add New..." -> "Project"**.
2. Välj ditt `moteflow`-repository från GitHub och klicka **"Deploy"**.
3. Klart! Din sajt får en live-URL på sekunder (t.ex. `moteflow.vercel.app`) och uppdateras automatiskt vid varje `git push`.

---

© 2026 MoteFlow AB. Made in Skellefteå by Siem.
