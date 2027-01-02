import { useEffect, useState } from "react";
import { subscribeSlowRequests } from "./api/client";
import { fetchPlatformConfig } from "./api/configApi";
import { createMatch } from "./api/matchesApi";
import Button from "./components/Button";
import LoadingBanner from "./components/LoadingBanner";
import Modal from "./components/Modal";
import Navbar from "./components/Navbar";
import UpiSupportCard from "./components/UpiSupportCard";
import ChallengesPage from "./pages/ChallengesPage";
import EventLogPage from "./pages/EventLogPage";
import LiveMatchPage from "./pages/LiveMatchPage";
import MatchSetupPage from "./pages/MatchSetupPage";
import {
  clearDraftCustomChallenges,
  clearMatchDraft,
  loadActiveMatchId,
  loadMatchDraft,
  saveActiveMatchId,
  saveHostToken,
} from "./utils/storage";

const FALLBACK_CONFIG = {
  team_icons: [
    { id: "icon_fire", label: "Fire", url: "/icons/fire.svg" },
    { id: "icon_thunder", label: "Thunder", url: "/icons/thunder.svg" },
    { id: "icon_crown", label: "Crown", url: "/icons/crown.svg" },
    { id: "icon_cricket", label: "Cricket", url: "/icons/cricket.svg" },
    { id: "icon_shield", label: "Shield", url: "/icons/shield.svg" },
    { id: "icon_trophy", label: "Trophy", url: "/icons/trophy.svg" },
  ],
  upi_id: "sindhibharat567-1@okicici",
  whatsapp_url: "https://whatsapp.com/channel/0029Vb7n89uIt5rvZjzTyf31",
  social_links: [
    { platform: "instagram", url: "https://www.instagram.com/tennis_cricket_vlogs/" },
    { platform: "youtube", url: "https://www.youtube.com/@tennis_cricket_vlogs" },
  ],
  lifeline_rules: [],
};

const STEP_META = {
  setup: { step: "Step 1 of 2: Match & Team Setup", phase: "Phase 1 • Pre-Match" },
  challenges: { step: "Step 2 of 2: Select Challenges", phase: "Phase 1 • Pre-Match" },
  live: { step: "Live Match & First-Turn Toss", phase: "Phase 2 • Live Play" },
  events: { step: "Live Event Log & Audit", phase: "Phase 2 • Live Play" },
};

function getInitialMatchId() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("match_id");
    return fromUrl || loadActiveMatchId();
  } catch {
    return loadActiveMatchId();
  }
}

export default function App() {
  const [config, setConfig] = useState(FALLBACK_CONFIG);
  const [activeMatchId, setActiveMatchId] = useState(getInitialMatchId);
  const [activeTab, setActiveTab] = useState(() => (getInitialMatchId() ? "live" : "setup"));
  const [pendingDraft, setPendingDraft] = useState(null);
  const [createdMatch, setCreatedMatch] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [wakingServer, setWakingServer] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return window.localStorage.getItem("tcc_theme_v1") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    try {
      window.localStorage.setItem("tcc_theme_v1", darkMode ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    return subscribeSlowRequests((isSlow) => setWakingServer(isSlow));
  }, []);

  useEffect(() => {
    let active = true;

    fetchPlatformConfig()
      .then((data) => {
        if (active) setConfig(data);
      })
      .catch(() => {
        // Keep offline fallback config if backend is sleeping or offline
      });
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmChallenges = async (selectedChallengeIds, draftCustomChallenges = []) => {
    const draftToSubmit = pendingDraft || loadMatchDraft(null);
    if (
      !draftToSubmit ||
      !draftToSubmit.teamA?.players?.length ||
      !draftToSubmit.teamB?.players?.length
    ) {
      setErrorMsg("Please add at least 1 player to both Team A and Team B in Step 1 first.");
      setActiveTab("setup");
      return;
    }
    setErrorMsg("");
    try {
      const selectedDraftIds = new Set(
        selectedChallengeIds.filter((id) => id.startsWith("draft_custom_"))
      );
      const existingChallengeIds = selectedChallengeIds.filter(
        (id) => !id.startsWith("draft_custom_")
      );
      const customChallengesPayload = (draftCustomChallenges || [])
        .filter((item) => selectedDraftIds.has(item.id))
        .map(({ category, name, example, difficulty }) => ({
          category,
          name,
          example,
          difficulty,
        }));

      const response = await createMatch({
        status: draftToSubmit.scheduledAt ? "SCHEDULED" : "LIVE",
        scheduled_at: draftToSubmit.scheduledAt
          ? new Date(draftToSubmit.scheduledAt).toISOString()
          : null,
        team_a: draftToSubmit.teamA,
        team_b: draftToSubmit.teamB,
        selected_challenge_ids: existingChallengeIds,
        custom_challenges: customChallengesPayload,
      });
      saveHostToken(response.match_id, response.host_token);
      saveActiveMatchId(response.match_id);
      setActiveMatchId(response.match_id);
      const url = new URL(window.location.href);
      url.searchParams.set("match_id", response.match_id);
      window.history.replaceState({}, "", url.toString());
      clearMatchDraft();
      clearDraftCustomChallenges();
      setCreatedMatch(response);
      setActiveTab("live");
    } catch (err) {
      setErrorMsg(err.message || "Could not create match.");
    }
  };

  const meta = STEP_META[activeTab] || STEP_META.setup;

  return (
    <div className="tcc-shell">
      <Navbar
        stepLabel={meta.step}
        phaseLabel={meta.phase}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onSupportClick={() => setSupportOpen(true)}
        onBrandClick={() => {
          setActiveTab("setup");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      <main className="tcc-container tcc-main">
        <div className="tcc-nav-tabs" role="tablist" aria-label="Match workflow steps">
          <Button
            variant={activeTab === "setup" ? "secondary" : "outline"}
            onClick={() => setActiveTab("setup")}
            style={{ flexShrink: 0, minHeight: "40px", padding: "6px 14px", fontSize: "0.84rem" }}
          >
            1. Setup
          </Button>
          <Button
            variant={activeTab === "challenges" ? "secondary" : "outline"}
            onClick={() => setActiveTab("challenges")}
            style={{ flexShrink: 0, minHeight: "40px", padding: "6px 14px", fontSize: "0.84rem" }}
          >
            2. Challenges
          </Button>
          <Button
            variant={activeTab === "live" ? "secondary" : "outline"}
            onClick={() => setActiveTab("live")}
            style={{ flexShrink: 0, minHeight: "40px", padding: "6px 14px", fontSize: "0.84rem" }}
          >
            3. Live
          </Button>
          <Button
            variant={activeTab === "events" ? "secondary" : "outline"}
            onClick={() => setActiveTab("events")}
            style={{ flexShrink: 0, minHeight: "40px", padding: "6px 14px", fontSize: "0.84rem" }}
          >
            4. Events
          </Button>
        </div>

        <LoadingBanner visible={wakingServer} />

        {createdMatch && (
          <div style={{ padding: "12px 14px", borderRadius: "10px", backgroundColor: "var(--tcc-success-bg)", color: "var(--tcc-success-text)", fontSize: "0.9rem", fontWeight: 700, border: "1px solid var(--tcc-live-lime)" }}>
            Match created: {createdMatch.match_id} ({createdMatch.status})
          </div>
        )}
        {errorMsg && (
          <div style={{ padding: "12px 14px", borderRadius: "10px", backgroundColor: "var(--tcc-error-bg)", color: "var(--tcc-error-text)", fontSize: "0.9rem" }}>
            {errorMsg}
          </div>
        )}

        {activeTab === "setup" && (
          <MatchSetupPage
            icons={config.team_icons}
            onNext={(draft) => {
              setPendingDraft(draft);
              setActiveTab("challenges");
            }}
          />
        )}

        {activeTab === "challenges" && (
          <ChallengesPage onProceed={handleConfirmChallenges} />
        )}

        {activeTab === "live" && (
          <LiveMatchPage
            matchId={activeMatchId}
            onGoHome={() => {
              saveActiveMatchId(null);
              setActiveMatchId(null);
              const url = new URL(window.location.href);
              url.searchParams.delete("match_id");
              window.history.replaceState({}, "", url.toString());
              setActiveTab("setup");
            }}
          />
        )}

        {activeTab === "events" && (
          <EventLogPage matchId={activeMatchId} />
        )}
      </main>

      <Modal
        isOpen={supportOpen}
        title="Support Us"
        onClose={() => setSupportOpen(false)}
      >
        <UpiSupportCard
          upiId={config.upi_id}
          whatsappUrl={config.whatsapp_url}
          socialLinks={config.social_links}
        />
      </Modal>
    </div>
  );
}
