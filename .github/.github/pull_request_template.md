## Summary

<!-- Briefly describe what this PR does and why it is needed. -->

- **Related Issue / Feature:** <!-- e.g., Feature 05 - Lifelines Swap, #12 -->

---

## Type of Change

- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Breaking change (fix or feature causing existing functionality to change)
- [ ] Documentation update (`README.md`, `Docs/`, `contributor.md`, etc.)
- [ ] Refactoring / chore (no functional changes)

---

## Affected Areas

- [ ] `frontend/` (React + Vite SPA)
- [ ] `backend/` (FastAPI + MongoDB)
- [ ] `Docs/` / `System-Design/` / `Feature-Wise-Guidance/`

---

## Testing & Verification

<!-- Describe how you tested your changes and confirm checks pass locally. -->

- [ ] Backend unit & API tests pass (`cd backend && pytest`)
- [ ] Frontend production build succeeds (`cd frontend && npm run build`)
- [ ] Tested on mobile viewport (if UI changes were made)

---

## Checklist

- [ ] My code follows the project naming conventions (`PascalCase` for React pages/components, `camelCase` for hooks/API/utils, `snake_case` for Python).
- [ ] FastAPI route handlers in `backend/app/api/v1/` remain thin and delegate logic to `services/`.
- [ ] No `.env` files, `MONGODB_URI`, `HOST_TOKEN_SECRET`, or other secrets are committed.
- [ ] If new environment variables were added, `.env.example` and `Docs/How-To-Run-Frontend-And-Backend.md` are updated.
- [ ] Changes respect the `$0/month` free-tier architecture (no paid services, unnecessary DB reads, or heavy background workers).

---

## Screenshots / Screen Recordings (if applicable)

<!-- Attach mobile/desktop screenshots or recordings for UI changes. -->
