# CLAUDE.md

Coding conventions for this project (Next.js App Router + shadcn/ui `base-nova`/base-ui style + Zustand). Follow these for all new code — don't fall back to raw HTML elements, ad hoc `useState` forms, or scattered `localStorage` calls just because it's faster.

## UI components — always use shadcn/ui

- Never hand-roll a `<button>`, `<input>`, `<select>`, dialog, dropdown, etc. Use the components in `components/ui/`.
- If a needed primitive doesn't exist yet, add it first — `pnpm dlx shadcn@latest add <component>` — then use it. Don't copy markup from another project or fake it with raw Tailwind on a native element.
- Style/spacing tweaks go through the `className` prop (merged via `cn()` from `@/lib/utils`), not by forking the component file.

## Forms — React Hook Form + Zod

Every form uses `react-hook-form` for form state and `zod` for validation via `@hookform/resolvers/zod`. No manual `useState` per field, no hand-written `if (!email) setError(...)` checks.

1. Define the schema in the feature's `schema.ts` and infer the type from it — don't hand-write a parallel interface.
2. `useForm({ resolver: zodResolver(schema) })` in the screen or form component.
3. Wire inputs with `register()` (or `Controller` for non-native fields like `Select`/`Checkbox`), read errors from `formState.errors`, render them under the existing `Input`/`Label`.

`features/login/schema.ts`:

```ts
import { z } from "zod"

export const loginSchema = z.object({
  email: z.email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
})

export type LoginFormValues = z.infer<typeof loginSchema>
```

Usage in the screen:

```tsx
const form = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

<Input {...form.register("email")} />
{form.formState.errors.email && (
  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
)}
```

> This project's shadcn style (`base-nova`, base-ui primitives) doesn't ship a `Form` wrapper component. Wire RHF directly to `Input`/`Label` as above instead of importing shadcn's Radix-based `Form`.

> **Chrome autofill gotcha:** once an `Input` gets a real `name` via `register()` plus a credential-like `autoComplete` (`username`, `current-password`, `email`, etc.), Chrome's own password-manager UI may inject a transient `style="caret-color: transparent"` right around hydration — not something our code or base-ui sets. This trips React's hydration-mismatch warning even though nothing is actually broken. Add `suppressHydrationWarning` to that specific `Input` when you see this (see `features/login/components/login-form.tsx`); don't try to "fix" it in application code.

## Feature folder structure

`app/` only holds route files that import and render a screen — no logic, no markup beyond that.

```
app/<route>/page.tsx          → thin route, imports the screen from features/
features/<feature>/
  index.tsx                   → main screen component (the one app/ imports)
  components/                 → sub-components used only by this feature
    <thing>.tsx
  schema.ts                   → zod schemas for this feature's forms/data
  types.ts                    → TS types not already covered by a zod schema's z.infer
```

Only add `components/`, `schema.ts`, `types.ts` when the feature actually needs them — don't scaffold empty files for a feature with no form and no sub-component.

Shared, cross-feature UI stays in top-level `components/` (e.g. `components/ui/`) — never duplicated inside a feature.

## State — Zustand with persist

All user/session/app data — anything more than one component needs, or that should survive a page reload — lives in a Zustand store under `stores/`. Not in component `useState`, not in raw `localStorage.getItem`/`setItem` calls from a component.

- One store per domain (e.g. `stores/auth-store.ts`), not one giant store.
- Wrap with `persist` (`zustand/middleware`) whenever the data should survive a reload — user session, saved user data, etc. Purely ephemeral UI state (a dropdown being open) stays local `useState` and does not belong in a store.
- Persisted stores must expose a `hasHydrated` flag and components must gate redirects/conditional rendering on it before trusting the store's data — this app is SSR'd, so reading persisted state before hydration finishes causes a mismatch. See `stores/auth-store.ts`.
- Components read/act through store selectors and actions (`useAuthStore((s) => s.user)`, `useAuthStore((s) => s.login)`) — never reach into `localStorage` directly from a component.

Reference implementation: `stores/auth-store.ts`, consumed by `features/login/index.tsx` and `features/dashboard/index.tsx`.
