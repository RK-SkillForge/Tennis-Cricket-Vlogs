# Feature 01 (Easy): Platform Config & Community

> **Difficulty:** Easy • **Prerequisites:** Shared Foundation (`core/database.py`, `core/cache.py`, `main.py`)

---

## 1. HLD & LLD Summary

- **Goal:** Load built-in team icons, conditional `LIFELINE_RULES`, voluntary UPI support ID/QR, and WhatsApp/social links in one heavily cached call—with zero login required.
- **Data Flow:** `React App` → `GET /api/v1/config` → `config_service` checks `core/cache.py` → on cache miss, reads `app_config` (`_id = "global_config"`) from MongoDB Atlas M0 → returns `200 OK`.
- **LLD Rules:**
  - Seed `global_config` automatically on backend startup if it does not exist.
  - Cache `global_config` in memory so repeated page loads cost **0 MongoDB reads**.
  - Static team SVG icons live in `frontend/public/icons/` and are served directly by the CDN.

---

## 2. Where to Write Code (Both Sides)

### Backend Side
| File | What to Implement |
| :--- | :--- |
| `backend/app/data/default_config.py` | Define `LIFELINE_RULES` (`6–11→3`, `4–5→2`, `3→1`, `1–2→0`), 6 `team_icons`, `upi_id`, `whatsapp_url`, and `social_links`. |
| `backend/app/schemas/config.py` | Define Pydantic models: `TeamIcon`, `SocialLink`, `LifelineRule`, and `ConfigResponse`. |
| `backend/app/services/config_service.py` | Implement `seed_default_config()` and `get_platform_config()` (read-through in-memory cache). |
| `backend/app/api/v1/config.py` | Expose `GET /api/v1/config` returning `ConfigResponse`. |

### Frontend Side
| File | What to Implement |
| :--- | :--- |
| `frontend/public/icons/*.svg` | Place the 6 static icon files (`fire.svg`, `thunder.svg`, `crown.svg`, `cricket.svg`, `shield.svg`, `trophy.svg`). |
| `frontend/src/api/configApi.js` | Implement `fetchPlatformConfig()` calling `GET /api/v1/config` via `api/client.js`. |
| `frontend/src/components/TeamIconPicker.jsx` | PascalCase component rendering the 6 icon buttons with active selection state. |
| `frontend/src/components/UpiSupportCard.jsx` | PascalCase component displaying UPI ID (with copy button) + WhatsApp/social links. |

---

## 3. Which Way to Write Code (Step-by-Step Order)

1. **Backend Data:** Write `default_config.py` constants first.
2. **Backend Schema:** Create `ConfigResponse` in `schemas/config.py`.
3. **Backend Service:** Write `seed_default_config()` and `get_platform_config()` in `config_service.py`, hooking `seed_default_config()` into `main.py` lifespan.
4. **Backend Route:** Wire `GET /api/v1/config` in `api/v1/config.py` and test in `http://localhost:8000/docs`.
5. **Frontend Icons & API:** Add SVG files to `public/icons/` and `fetchPlatformConfig()` in `api/configApi.js`.
6. **Frontend Components:** Build `TeamIconPicker.jsx` and `UpiSupportCard.jsx` in `src/components/`.

---

## 4. Security, Edge Cases & Testing Checklist

- **Fallback Safety:** If the backend is cold-starting on Render, `TeamIconPicker.jsx` can fall back to the local static icon list in `public/icons/`.
- **Verification:** Confirm `GET /api/v1/config` returns `200 OK` on first call (DB) and hits in-memory cache on the second call.
