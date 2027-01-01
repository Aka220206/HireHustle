# HireHustle build plan
1. Use one same-origin Flask service serving a Vite React bundle. Flask-SQLAlchemy and Alembic manage MySQL, with SQLite for portable development. Session cookies, CSRF header and per-user queries guard a JSON API. Start with auth, profile, onboarding, application stages and history, topics and tasks.
2. Extend the typed resource catalogue for subjects, problems, projects, milestones, aptitude and logs. Every row belongs to one account. Parent foreign keys cascade on removal. Maintain one immutable reward per action and record.
3. Derive calendar events, reminders, charts and activity from source rows. Add interview children, reflections and timed logs.
4. Seed role templates on demand. Derive badges and insights, persist preferences and notification actions.
5. Test migrations, private records, calculations and UI journeys. Package a built client, source, instructions and production configuration.

## Contract
GET /api/state returns the session token, current profile, field catalogue and grouped records. POST /api/{collection}, PATCH or DELETE /api/{collection}/{id} return updated state. Name, field type, choices and parent selectors come from one server catalogue used by validation and React Hook Form. GET collection accepts q, status and page. Use shared dialog, card, checklist, progress meter, navigation and notification components. Inter and Plus Jakarta Sans, violet primary, lavender surfaces, emerald completions and amber reminders use theme variables. Vite bundles Tailwind, Lucide, Framer Motion, Router, Recharts, FullCalendar and dnd-kit.
