import { useState } from "react";
import Button from "./Button";

export default function UpiSupportCard({ upiId, whatsappUrl, socialLinks = [] }) {
  const [copied, setCopied] = useState(false);

  const handleCopyUpi = async () => {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Community and Support"
      style={{
        backgroundColor: "var(--tcc-card)",
        border: "1px solid var(--tcc-outline)",
        borderRadius: "14px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <div>
        <h2 style={{ margin: 0, fontSize: "1rem", color: "var(--tcc-text)" }}>
          Support Us &amp; Social Impact
        </h2>
        <p style={{ margin: "6px 0 0", fontSize: "0.85rem", color: "var(--tcc-text-muted)", lineHeight: 1.5 }}>
          We use your contributions for good causes—supporting charities, old-age homes, and running awareness campaigns to help people stay free from nicotine, tobacco, drugs, and alcohol.
        </p>
        <p style={{ margin: "6px 0 0", fontSize: "0.85rem", color: "var(--tcc-text)", fontWeight: 600, lineHeight: 1.5 }}>
          Our goal: instead of spending money on harmful habits, start by sharing just 10% of that amount here so we can turn it into positive impact together.
        </p>
        <p style={{ margin: "8px 0 0", fontSize: "0.85rem", color: "var(--tcc-text-muted)", lineHeight: 1.5 }}>
          Join our WhatsApp channel to stay connected—all relevant updates, announcements, and social impact progress are shared there.
        </p>
      </div>

      {upiId && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            backgroundColor: "var(--tcc-card-subtle)",
            border: "1px solid var(--tcc-outline)",
            borderRadius: "10px",
            padding: "10px 12px",
          }}
        >
          <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--tcc-text)" }}>
            UPI: {upiId}
          </span>
          <Button variant="outline" onClick={handleCopyUpi}>
            {copied ? "Copied!" : "Copy UPI"}
          </Button>
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              minHeight: "44px",
              padding: "10px 14px",
              borderRadius: "10px",
              backgroundColor: "#15803d",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "0.9rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            Join WhatsApp Channel
          </a>
        )}
        {socialLinks.map((link) => (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              minHeight: "44px",
              padding: "10px 14px",
              borderRadius: "10px",
              backgroundColor: "var(--tcc-card-subtle)",
              color: "var(--tcc-text)",
              border: "1px solid var(--tcc-outline)",
              fontWeight: 600,
              fontSize: "0.9rem",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              textTransform: "capitalize",
            }}
          >
            {link.platform}
          </a>
        ))}
      </div>
    </section>
  );
}
