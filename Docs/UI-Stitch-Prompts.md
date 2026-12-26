# Tennis Cricket Challenges — UI Design System & Google Stitch Prompts

> **Source HLD:** `System-Design/High-Level-Design/Tennis_Cricket_Challenges_HLD.docx`  
> **Brand Inspiration:** Uploaded **"tennis Cricket vlogs"** logo (Deep Pitch Navy, Sunset Amber, Tennis-Ball Lime, Crisp White)  
> **Tool:** [Google Stitch](https://stitch.withgoogle.com/) — Run **one phase at a time**, attaching the previous phase's approved design as your reference.

---

## 1. Shared Design System (Anti-"AI-Generated" Sports Broadcast Style)

To make the app look like a **real, utilitarian sports product** (like Cricbuzz / ESPNcricinfo) and **not** an AI-generated template:

- **Color Palette (High-Sunlight Outdoor Contrast):**
  - **Primary Header & Brand Surface:** Deep Pitch Navy `#0B1F3A`
  - **Page Background:** Crisp Chalk Off-White `#F8FAFC` (legible in bright sunlight)
  - **Card Surfaces:** Pure White `#FFFFFF` with `1px solid #E2E8F0` borders and `12px` radius
  - **Primary CTA Accent:** Deep Tennis-Ball Green `#4D7C0F` with crisp white text (`#84CC16` only for small live status dots/tags)
  - **Highlight / Toss / Lifeline Accent:** Sunset Amber `#EA580C` (Soft tint `#FFF7ED`)
  - **Error Accent:** Crisp Crimson `#DC2626` (Soft tint `#FEF2F2`)
  - **Text:** Slate `#0F172A` (primary), `#475569` (secondary)
- **Strictly Avoid:** Purple/cyan neon gradients, glassmorphism, glowing borders, floating 3D blobs, or fake marketing metrics.
- **Typography & Ergonomics:** `Plus Jakarta Sans` or `Inter` with `tabular-nums` for counts/timers, and minimum **48px** tap targets for one-handed cricket-ground use.

---

## 2. Phase 1 Prompt — Match Setup & Challenge Pool Selector

> **Run this first in Google Stitch.** Review it before moving to Phase 2.

```text
Design a mobile-first web application UI (with clean responsive desktop support) for "Tennis Cricket Challenges", a real-world outdoor tennis-ball cricket match organizer.

BRAND & VISUAL DIRECTION (CRITICAL — DO NOT LOOK AI-GENERATED):
- Base the palette on a sports broadcast aesthetic inspired by a navy, sunset-orange, and tennis-ball-lime cricket logo:
  - Primary Header & Brand Surface: Deep Pitch Navy (#0B1F3A)
  - Page Background: Crisp Chalk Off-White (#F8FAFC) for high legibility in outdoor sunlight
  - Card Surfaces: Pure White (#FFFFFF) with sharp 1px #E2E8F0 borders and 12px border radius
  - Primary CTA Accent: Deep Tennis-Ball Green (#4D7C0F) with crisp white text (use bright lime #84CC16 only for small live status dots/tags)
  - Secondary Accent: Sunset Amber (#EA580C) reserved strictly for Toss / Lifeline / Difficulty highlights
  - Typography: Plus Jakarta Sans or Inter, bold clear hierarchy, tabular numbers for counts.
- STRICTLY AVOID: purple/blue neon gradients, glassmorphism, glowing cards, floating 3D shapes, fake testimonials, or generic SaaS dashboards. Keep it flat, crisp, tactile, and utilitarian like a real sports scoring app (e.g., Cricbuzz / ESPNcricinfo).

SCOPE FOR PHASE 1 ONLY (DO NOT GENERATE LIVE MATCH ARENA OR EVENT LOG YET):
Design two connected views / steps for setting up a match before play begins:
1. Top App Bar: Compact Deep Pitch Navy (#0B1F3A) header with the "Tennis Cricket Challenges" logo mark on the left, a subtle "Schedule" toggle, and a clean "Support / Community" icon button on the right.
2. Screen 1 — Match & Team Setup:
   - Two clear, side-by-side or stacked Team Cards (Team A and Team B) with:
     - Editable Team Name input (e.g., "Street Kings" vs "Gully Warriors")
     - Selectable built-in Team Icon picker (small crisp icon grid: Fire, Thunder, Crown, Bat, etc.)
     - Player Roster builder (1 to 11 players): quick-add player input + "Add" button, numbered player chips/rows with an "Impact" tag toggle and remove (×) button.
     - Live auto-calculated Lifeline badge per team (e.g., "5 Players • 2 Swap Lifelines").
     - Optional "Schedule Match Date & Time" collapsible row.
   - Sticky bottom primary CTA: "Next: Select Challenges (20)" (minimum 48px height for one-handed mobile use).
3. Screen 2 — Challenge Pool Selector:
   - Search & Filter bar: Category pills (All, Batting, Bowling, Power, Fielding, Fun, Team) + Difficulty filter (All, Easy, Medium, Hard).
   - "Select All (20)" / "Clear" quick actions + "+ Add Custom Challenge" button (opens a clean compact modal with Name, Category, Difficulty, and Rule/Example).
   - Clean checklist cards for the 20 pre-defined challenges (e.g., "Dhurandhar Batsman", "Yorker King", "One-Hand Cricket") showing category tag, difficulty pill, 1-line rule, and checkbox.
   - Sticky bottom primary CTA: "Start Match" (plus secondary "Back to Teams").

STATES & ACCESSIBILITY:
- Include clear focus states, 48px+ touch targets, high-contrast text (WCAG AA), and an inline validation hint if a team has 0 players or >11 players.
- No login/signup buttons anywhere.
```

---

## 3. Phase 2 Prompt — Live Match Arena

> **Reference your approved Phase 1 design** when running this in Stitch.

```text
Continue from the approved Phase 1 design for "Tennis Cricket Challenges" using the EXACT same design system, typography, spacing, and anti-AI-slop sports broadcast aesthetic:
- Primary Header & Brand Surface: Deep Pitch Navy (#0B1F3A)
- Page Background: Crisp Chalk Off-White (#F8FAFC)
- Card Surfaces: Pure White (#FFFFFF) with 1px solid #E2E8F0 borders and 12px radius
- Primary CTA: Deep Tennis-Ball Green (#4D7C0F) with white text (#84CC16 only for live status dot/tags)
- Highlight Accent: Sunset Amber (#EA580C) for Toss Winner, Lifeline, and Impact Player badges
- Typography: Plus Jakarta Sans or Inter with tabular-nums for all counts and timers.
- STRICTLY AVOID: neon gradients, glassmorphism, glowing borders, 3D blobs, or cluttered dashboard sidebars. Keep it flat, crisp, and legible in bright outdoor sunlight.

SCOPE FOR PHASE 2 ONLY (DO NOT GENERATE FULL EVENT LOG SCREEN OR UPI/COMMUNITY DRAWER YET):
Design the "Live Match Arena" mobile-first screen (with clean responsive desktop layout) for an active match:

1. Top App Bar & Sub-Navigation:
   - Compact Deep Pitch Navy (#0B1F3A) header showing "LIVE" status dot + Match Title (e.g., "Street Kings vs Gully Warriors") and a "Share Match" icon button on the right.
   - Segmented 2-tab bar directly below header: "Live Arena" (active) and "Event Log (4)" (badge count; full screen deferred to Phase 3).

2. Team Scoreboard / Resource Strip (Compact 2-Column Summary):
   - Side-by-side compact cards for Team A and Team B showing:
     - Team Icon + Team Name
     - Remaining Swap Lifelines badge (e.g., "2 Lifelines Left")
     - Unplayed Players count (e.g., "3 Unplayed")
     - Impact Player status pill ("Impact: Available" in amber, or "Impact: Used" muted)

3. Active Matchup & First-Turn Toss Card (Hero Focus):
   - Top Toss Banner: High-contrast Sunset Amber (#EA580C) or Navy highlight bar showing the unbiased toss result, e.g., "TOSS: Gully Warriors (Sagar) Plays First".
   - Head-to-Head Player Pairing:
     - Left: Team A Selected Player (Name + Team Icon + "Plays 2nd" or "Plays 1st" tag)
     - Center: Clean "VS" divider badge
     - Right: Team B Selected Player (Name + Team Icon + "Plays 1st" tag)
   - Active Challenge Box inside the card:
     - Category pill (e.g., "Batting"), Difficulty pill ("Medium"), Challenge Title (e.g., "Power Hitter"), and 1-line rule ("Maximum runs in 12 balls").

4. Host Action Controls (48px+ One-Handed Touch Targets):
   - Primary Sticky/Bottom CTA: "Next Random Turn & Toss" (#4D7C0F, full-width on mobile).
   - Secondary Action Row (per team or segmented):
     - "Swap Player (Lifeline)" button — opens a clean bottom-sheet modal listing ONLY unplayed teammates from that team to swap in, showing "Costs 1 Lifeline".
     - "Use Impact Player" button — opens a compact modal to substitute the team's 1 designated Impact Player for an unplayed player.
   - Explicit Disabled State: Show how "Swap Player" looks disabled with helper text when 0 lifelines or 0 unplayed players remain.
   - Explicit Spectator Mode Note: Include a subtle read-only view indicator ("Viewing Live — Host Controls Locked") where Host action buttons are hidden for spectators.

5. Accessibility & States:
   - Minimum 48px button height, WCAG AA contrast, clear focus rings, and a clean "Match Completed — All Players Played" banner state when no unplayed players remain.
```

---

## 4. Phase 3 Prompt — Live Event Log & Community / UPI Support

> **Reference your approved Phase 2 design** when running this in Stitch.

```text
Continue from the approved Phase 1 and Phase 2 designs for "Tennis Cricket Challenges" using the EXACT same design system, typography, spacing, and anti-AI-slop sports broadcast aesthetic:
- Primary Header & Brand Surface: Deep Pitch Navy (#0B1F3A)
- Page Background: Crisp Chalk Off-White (#F8FAFC)
- Card Surfaces: Pure White (#FFFFFF) with 1px solid #E2E8F0 borders and 12px radius
- Primary CTA: Deep Tennis-Ball Green (#4D7C0F) with white text (#84CC16 for live indicator dot)
- Highlight Accent: Sunset Amber (#EA580C) for Toss, Lifeline Swap, and Impact Player event badges
- Typography: Plus Jakarta Sans or Inter with tabular-nums for timestamps and lifeline counts.
- STRICTLY AVOID: neon gradients, glassmorphism, glowing borders, 3D blobs, or fake analytics charts.

SCOPE FOR PHASE 3 ONLY:
Design two connected UI views that complete the core match experience:

1. Screen 4 — "Event Log" Tab (inside the Phase 2 Live Match shell):
   - Same Deep Pitch Navy (#0B1F3A) header and segmented tab bar with "Event Log" active.
   - Compact Live Sync Strip: Subtle status pill ("Live • Auto-updating" with green dot) on the left and a manual "Refresh" icon button on the right for spotty ground networks.
   - Event Filter Pills: "All", "Turns & Toss", "Swaps", "Impact".
   - Chronological Event Timeline (clean vertical timeline with crisp white event cards, left-aligned event badge, and right-aligned tabular timestamp e.g. "10:11 AM"):
     - TURN_SELECTED card: Shows "Team A Player vs Team B Player", Challenge Name, and "First to Play: [Team]".
     - LIFELINE_SWAP card (Sunset Amber accent tag): Shows "[Team] used 1 Lifeline • Swapped Out: [Player A] → In: [Player B] • Remaining: 1 Lifeline".
     - IMPACT_PLAYER_USED card: Shows "[Team] deployed Impact Player: [Player C] replaced [Player D]".
     - TOSS_COMPLETED card: Shows "First-Turn Toss Won by [Team]".
   - Empty State: Clean card ("No match events yet. Start the toss or pick the first turn in Live Arena.").

2. Community & Voluntary Support Bottom Sheet / Modal (triggered from the header "Support / Community" button):
   - Prominent WhatsApp Community Card: Deep Pitch Navy or crisp green-bordered card with WhatsApp icon, "Join Our Tennis Cricket Community" title, and a 48px+ "Open WhatsApp Group" button.
   - Social Links Row: Clean horizontal buttons for YouTube and Instagram.
   - Voluntary UPI Support Card:
     - Clean QR code display box + readable UPI ID (e.g., "tenniscricket@upi") with a 48px "Copy UPI ID" button (showing "Copied!" confirmation state).
     - Subtle helper text: "Voluntary support to keep the platform free. No in-app payments."

STATES & ACCESSIBILITY:
- Minimum 48px touch targets on filter pills, Refresh, Copy UPI ID, and WhatsApp buttons.
- High-contrast text (WCAG AA), clear keyboard focus rings, and smooth mobile-first scrolling.
```

---

## 5. Phase 4 Prompt — Resilience, Cold-Start, Offline & Error States

> **Reference your approved Phase 1–3 designs** when running this in Stitch.

```text
Continue from the approved Phase 1, Phase 2, and Phase 3 designs for "Tennis Cricket Challenges" using the EXACT same design system, typography, spacing, and anti-AI-slop sports broadcast aesthetic:
- Primary Header: Deep Pitch Navy (#0B1F3A)
- Page Background: Crisp Chalk Off-White (#F8FAFC)
- Card Surfaces: Pure White (#FFFFFF) with 1px solid #E2E8F0 borders and 12px radius
- Primary CTA: Deep Tennis-Ball Green (#4D7C0F) with white text
- Warning / Offline / Cold-Start Accent: Sunset Amber (#EA580C) / Soft Amber Tint (#FFF7ED)
- Error Accent: Crisp Crimson (#DC2626) / Soft Red Tint (#FEF2F2)
- Typography: Plus Jakarta Sans or Inter, WCAG AA high contrast for outdoor sunlight.
- STRICTLY AVOID: neon gradients, glassmorphism, cute 3D mascots, or vague "Something went wrong" messages.

SCOPE FOR PHASE 4 ONLY:
Design a clean component-state sheet showing the 4 real-world resilience and error states needed for outdoor cricket-ground usage on a free-tier backend:

1. Free-Tier Cold-Start Loading Card (Render 20–50s Wake-Up):
   - Clean centered card inside the app shell (under the Navy header):
   - Subtle animated spinner/progress bar + clear message: "Waking up match server..."
   - Reassuring subtext: "Free-tier servers sleep when idle. First load takes ~20–40 seconds."
   - Secondary button (48px): "Continue with Local Draft" so users aren't stuck waiting.

2. Offline & localStorage Draft Recovery States:
   - Non-blocking Top Network Banner (Soft Amber #FFF7ED with #EA580C border): "Offline on the ground — changes are saved to this device" + compact "Retry" button.
   - Draft Recovery Card (shown on Home/Setup when an unsaved match exists in localStorage):
     - Title: "Resume Unfinished Match Setup?"
     - Subtitle: "Street Kings (5 players) vs Gully Warriors (3 players) • Saved 5 mins ago"
     - Two 48px+ buttons: "Resume Draft" (primary #4D7C0F) and "Start Fresh" (secondary outline).

3. Match Not Found / Expired State (HTTP 404):
   - Clean centered card: "Match Not Found"
   - Helpful text: "This match link may be invalid or automatically expired after 30 days."
   - Primary 48px CTA: "Create a New Match" (returns to Phase 1 Setup).

4. Rule-Violation & Rate-Limit Alerts (HTTP 409 Conflict & 429 Too Many Requests):
   - Inline Conflict Banner/Toast (Crisp Crimson #FEF2F2 with #DC2626 border): "Action blocked: No swap lifelines remaining for Team A. Match state synced."
   - Rate-Limit Banner (Soft Amber): "Too many taps — please wait a few seconds before trying again."

ACCESSIBILITY:
- All alerts use clear icons + text (never color alone), ARIA-live friendly layout, and 48px+ tap targets for Retry / Resume / Create New Match buttons.
```
