git add README.md
git commit -m 'docs: add project README with setup instructions and API reference


Co-authored-by: Google Antigravity <Antigravity@users.noreply.github.com>'
git log --oneline


---

## My AI Usage

### AI Tools Used
- **Google Gemini / Google Antigravity:** Used as an interactive pair-programming assistant across system architecture, full-stack implementation, debugging, automated testing, and documentation.

### How I Used AI
- **System & Database Architecture:** Brainstormed the normalized Prisma relational schema (`User`, `Event`, and `Booking` models), role-based access control (`USER` vs `ADMIN`), and RESTful endpoint structure before writing code.
- **Backend Development & Concurrency Safety:** Guided the implementation of Express routes, JWT authentication middleware, and atomic Prisma `$transaction` blocks to safely decrement event seat counts during booking and restore them upon cancellation.
- **Automated Integration Testing:** Structured the Jest and Supertest integration test suite (`auth`, `events`, and `bookings` specs) to validate edge cases such as overbooking prevention, unauthorized admin access, and seat restoration.
- **Frontend UI & TypeScript Architecture:** Built the typed REST client (`frontend/src/api/client.ts`) and modular React + Tailwind CSS components (`Navbar`, `AuthModal`, `EventList`, `BookingModal`, `MyBookings`, and `AdminDashboard`).
- **Git Workflow & Documentation:** Maintained atomic, conventional Git commits with co-author attribution and authored this project documentation.

### Problems Solved
- **Preventing Ticket Overbooking & Race Conditions:** Solved the risk of inconsistent seat counts during concurrent ticket bookings or cancellations by wrapping seat validation, booking record creation, and seat decrement/restoration inside atomic Prisma `$transaction` operations.
- **Role-Based Security & Ownership Enforcement:** Prevented unauthorized event mutations and cross-user booking cancellations by implementing JWT verification middleware alongside role guards (`ADMIN`-only event CRUD and global booking logs) and owner checks (`PATCH /api/bookings/:id/cancel`).
- **TypeScript `verbatimModuleSyntax` Build Errors (`TS1484`):** Resolved strict Vite/TypeScript compilation failures across 7 frontend modules by separating runtime values from TypeScript interfaces using explicit `import type` statements.
- **Backend CommonJS & `ts-node` Module Resolution (`TS1286`):** Fixed `ts-node` crashes caused by inherited `verbatimModuleSyntax` settings during `nodemon` development runs by explicitly setting `"verbatimModuleSyntax": false` in `backend/tsconfig.json`.
- **Clean Repository State with Local SQLite:** Prevented binary database churn in Git history by ignoring `prisma/*.db` and `prisma/*.db-journal` while preserving reproducible schema migrations and seed scripts (`prisma/seed.ts`).

### Reflection on Workflow Impact
Collaborating with AI significantly accelerated end-to-end delivery while keeping the codebase well-structured and modular. Instead of spending excessive time on boilerplate setup, configuration troubleshooting, or repetitive CRUD wiring, I was able to focus on core engineering problems—such as transactional seat integrity, role-based authorization rules, and end-to-end user experience. Reviewing, testing, and iteratively refining every generated module also reinforced best practices around strict TypeScript typing, automated API verification, and clean version control hygiene.