# Admin Management: Giảng viên / Học viên / Phòng học / Lớp học

Date: 2026-08-18
Status: Approved by user, ready for implementation planning

## Purpose

First section of the admin dashboard: search, edit, and delete profiles for
instructors (giảng viên), students (học viên), and rooms (phòng học), with
pagination since lists can grow large. A fourth entity, classes (lớp học),
was added to scope during design — it's the join entity that models which
instructor teaches which room to which students, which the user wants
visible on instructor profiles.

Data is mocked for now (no backend). Scope is explicitly search/edit/delete
only — no "create new" flow in this pass.

## Data model

Four domains, each with its own mock seed file under `lib/mock/` and its
own Zustand store under `stores/`, following the existing
`lib/mock/users.ts` / `stores/auth-store.ts` pattern (one store per domain,
`persist` to localStorage, `hasHydrated` flag gating any read).

```ts
// lib/mock/instructors.ts
type InstructorStatus = "active" | "on_leave"
interface Instructor {
  id: string
  name: string
  email: string
  phone: string
  specialty: string       // môn / chuyên môn
  status: InstructorStatus
}

// lib/mock/students.ts
type StudentStatus = "active" | "on_leave"
interface Student {
  id: string
  name: string
  email: string
  phone: string
  status: StudentStatus
}

// lib/mock/rooms.ts
type RoomStatus = "in_use" | "maintenance"
interface Room {
  id: string
  code: string             // mã phòng, e.g. "P.101"
  capacity: number
  floor: string
  status: RoomStatus
}

// lib/mock/classes.ts
interface Class {
  id: string
  name: string             // tên/mã lớp
  instructorId: string
  roomId: string
  studentIds: string[]
}
```

**Relationship rule:** `Class` is the single source of truth for the
instructor/room/student relationship. Instructors and students do **not**
store a back-reference (no `classId` field). "Which class/room/students is
this instructor currently teaching" and "which class is this student
currently in" are **derived** at render time by scanning the `classes`
store for a matching `instructorId` / entry in `studentIds`. This avoids
two places holding the same relationship and going out of sync when a
class is edited.

Editing an instructor or student only touches that entity's own fields.
Assigning/reassigning instructor, room, or students to a class happens
only from the Lớp học screen.

Deleting an instructor, room, or student that a class still references is
allowed (delete is unconditional, no cascading/blocking validation in this
pass) — dependent screens must resolve the dangling id gracefully by
showing something like "chưa gán / đã bị xoá" instead of crashing or
showing `undefined`.

## Stores

`stores/instructors-store.ts`, `stores/students-store.ts`,
`stores/rooms-store.ts`, `stores/classes-store.ts` — each:

- Seeded from the corresponding `lib/mock/*.ts` array on first load.
- Wrapped in `persist` (localStorage), exposing `hasHydrated` +
  `setHasHydrated`, same shape as `stores/auth-store.ts`.
- Actions: `update(id, patch)`, `remove(id)`. No `add`/`create` action
  (out of scope).

Search text, current page, and status filter are **not** stored in
Zustand — they're ephemeral per-screen UI state (`useState`) per
CLAUDE.md's guidance that only data needing to survive a reload belongs in
a persisted store.

## Routing & navigation

```
app/dashboard/layout.tsx            → shared layout, top nav
app/dashboard/page.tsx              → existing greeting screen (unchanged)
app/dashboard/giang-vien/page.tsx   → features/instructors
app/dashboard/hoc-vien/page.tsx     → features/students
app/dashboard/phong-hoc/page.tsx    → features/rooms
app/dashboard/lop-hoc/page.tsx      → features/classes
```

`app/dashboard/layout.tsx` renders a top nav bar. It reads
`useAuthStore` (`user`, `hasHydrated`) and only renders the four admin
links (Giảng viên / Học viên / Phòng học / Lớp học) when
`user.role === "admin"`. Non-admin users see the dashboard exactly as
today, with no admin nav.

Each of the four admin route screens gates itself the same way
`DashboardScreen` already does:

```ts
useEffect(() => {
  if (!hasHydrated) return
  if (!user) router.replace("/login")
  else if (user.role !== "admin") router.replace("/dashboard")
}, [hasHydrated, user, router])
```

## Feature folder structure

Per entity (`instructors`, `students`, `rooms`, `classes`), following the
existing `features/<feature>/` convention:

```
features/instructors/
  index.tsx                    → InstructorsScreen: search bar + status
                                  filter + table + pagination
  components/
    instructor-table.tsx       → renders rows, Edit/Delete buttons
    instructor-edit-dialog.tsx → Dialog + RHF + zod edit form
  schema.ts                    → zod schema for the edit form
```

Same shape for `students`, `rooms`. `classes` additionally needs Select
inputs (instructor, room) and a checkbox list (students) in its edit
dialog — no ready-made multi-select primitive exists in this project's
shadcn style, so the student picker is a scrollable list of `Checkbox`
rows wired via RHF `Controller`.

Each screen's `index.tsx`:

- Local state: `searchTerm`, `statusFilter`, `page`.
- `useMemo` over the store's items to compute the filtered + paginated
  slice (filter by name/email — or code for rooms/classes — plus status
  when applicable).
- Page size fixed at 10.
- Renders the search `Input`, a status `Select` filter (skipped for
  `classes`, which has no status field), the entity table, and shared
  `components/pagination-controls.tsx` (Prev/Next buttons + "Trang X/Y").

## Shared cross-feature components

Two small app-specific components in top-level `components/` (not
`components/ui/`, since they're composed app pieces, not shadcn
primitives):

- `components/pagination-controls.tsx` — `{ page, totalPages, onPageChange }`.
- `components/confirm-delete-dialog.tsx` — wraps `AlertDialog`, takes the
  record's display name + an `onConfirm` callback, used by all four
  features' delete buttons.

## New shadcn primitives to add

Not yet present in `components/ui/`, must be added via
`pnpm dlx shadcn@latest add <name>` before use, per CLAUDE.md:

`table`, `dialog`, `alert-dialog`, `select`, `checkbox`, `badge` (status
badges in table rows).

## Explicitly out of scope this pass

- No "create new" record flow for any entity.
- No standalone detail/view page — only the edit Dialog.
- No search debounce (mock datasets are small; direct filtering is fine).
- No status field on `Class`.
- No cascading delete or referential-integrity blocking — dangling
  references just render as "chưa gán / đã bị xoá".

## Mock data volume

Seed enough rows per entity that pagination actually spans multiple pages
at 10/page — roughly: 24 instructors, 42 students, 18 rooms, 20 classes.

## Testing plan

- `pnpm typecheck` and `pnpm lint` after implementation.
- Use the `run` skill to launch the dev server and manually exercise, for
  each of the four screens: search, status filter (where applicable),
  pagination across pages, edit (save persists across reload), delete
  (with confirm dialog, persists across reload).
- Specifically verify: deleting an instructor/room/student that a class
  references does not crash the Lớp học screen or the referencing
  instructor/student's derived "current class" display.
