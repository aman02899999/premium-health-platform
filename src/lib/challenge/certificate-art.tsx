import React from "react";
// Certificate of Achievement artwork (A4 landscape, 1754 x 1240), black and gold to match the
// brand's premium look. Pure: the route passes the record and the loaded assets, and a script can
// render samples. Wording: "Certificate of Achievement", never "certified" (no accreditation).
import { levelName, monthLabel, scorePct, tierFor, QUESTIONS_PER_ATTEMPT, type LevelId, type Tier } from "./levels";

export const CERT_SIZE = { width: 1754, height: 1240 } as const;

export type CertificateArtProps = {
  name: string;
  level: LevelId;
  month: string;
  correct: number;
  code: string;
  issued: string;
  logo: string;
  qr: string;
};

const GOLD = "#d9b45a";
const MEDAL: Record<Tier, { ring: string; face: string; label: string }> = {
  gold: { ring: "#f3d27a", face: "linear-gradient(145deg,#f7dc8c,#b8892e)", label: "GOLD" },
  silver: { ring: "#e3e7ec", face: "linear-gradient(145deg,#f1f3f6,#9aa2ad)", label: "SILVER" },
  bronze: { ring: "#e0a46a", face: "linear-gradient(145deg,#eab47e,#8f5524)", label: "BRONZE" },
};

const Corner = ({ top, left }: { top: boolean; left: boolean }) => (
  <div
    style={{
      position: "absolute",
      [top ? "top" : "bottom"]: 34,
      [left ? "left" : "right"]: 34,
      width: 70,
      height: 70,
      display: "flex",
      borderTop: top ? `4px solid ${GOLD}` : "none",
      borderBottom: top ? "none" : `4px solid ${GOLD}`,
      borderLeft: left ? `4px solid ${GOLD}` : "none",
      borderRight: left ? "none" : `4px solid ${GOLD}`,
    }}
  />
);

/** Medal on the seal: gold 90%+, silver 80%+, bronze for a pass (certificates exist only for passes). */
export const medalFor = (correct: number) => MEDAL[tierFor(correct) ?? "bronze"];

export function CertificateArt(p: CertificateArtProps) {
  const medal = medalFor(p.correct);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", padding: 26, background: "#060607", fontFamily: "Inter", color: "#fff" }}>
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "54px 110px 50px",
          border: `3px solid ${GOLD}`,
          background: "radial-gradient(ellipse at 50% 0%, rgba(217,180,90,.16), transparent 60%), radial-gradient(ellipse at 50% 110%, rgba(217,180,90,.10), transparent 55%), linear-gradient(180deg,#111114,#09090b)",
        }}
      >
        <div style={{ position: "absolute", top: 14, left: 14, right: 14, bottom: 14, display: "flex", border: "1px solid rgba(217,180,90,.45)" }} />
        <Corner top left />
        <Corner top left={false} />
        <Corner top={false} left />
        <Corner top={false} left={false} />

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 150, height: 74, background: "#fff", borderRadius: 12 }}>
            <img src={p.logo} height={60} alt="Royal Fitness Club" style={{ objectFit: "contain" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Cinzel", fontSize: 34, letterSpacing: 4, color: "#fff" }}>ROYAL FITNESS CLUB</div>
            <div style={{ fontSize: 18, letterSpacing: 6, color: GOLD }}>SECTOR 93 · NOIDA · SINCE 2019</div>
          </div>
        </div>

        <div style={{ fontFamily: "Cinzel", fontSize: 112, letterSpacing: 10, marginTop: 34, backgroundImage: "linear-gradient(180deg,#f8e2a0,#c99a3c)", backgroundClip: "text", color: "transparent" }}>CERTIFICATE</div>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 2 }}>
          <div style={{ width: 120, height: 2, display: "flex", background: GOLD }} />
          <div style={{ fontFamily: "Cinzel", fontSize: 34, letterSpacing: 12, color: GOLD }}>OF ACHIEVEMENT</div>
          <div style={{ width: 120, height: 2, display: "flex", background: GOLD }} />
        </div>

        <div style={{ fontSize: 28, color: "rgba(255,255,255,.72)", marginTop: 44, letterSpacing: 1 }}>This certificate is proudly presented to</div>
        <div style={{ fontFamily: "Great Vibes", fontSize: 140, lineHeight: 1.15, marginTop: 4, color: "#fff" }}>{p.name}</div>
        <div style={{ width: 760, height: 2, display: "flex", background: "linear-gradient(90deg,transparent,#d9b45a,transparent)" }} />
        <div style={{ fontSize: 30, color: "rgba(255,255,255,.88)", marginTop: 26, textAlign: "center", lineHeight: 1.45, maxWidth: 1180, display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
          {`for passing the ${levelName(p.level)} level of the Royal Knowledge Challenge with a score of ${scorePct(p.correct)}% (${p.correct}/${QUESTIONS_PER_ATTEMPT}), ${monthLabel(p.month)}.`}
        </div>

        <div style={{ display: "flex", width: "100%", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 380 }}>
            <div style={{ fontFamily: "Great Vibes", fontSize: 62, color: "#f1d48a" }}>Aman Sharma</div>
            <div style={{ width: 320, height: 2, display: "flex", background: GOLD }} />
            <div style={{ fontFamily: "Cinzel", fontSize: 24, marginTop: 10, letterSpacing: 2 }}>AMAN SHARMA</div>
            <div style={{ fontSize: 19, color: "rgba(255,255,255,.7)" }}>Founder and Head Coach</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 200, height: 200, borderRadius: 100, display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${medal.ring}`, background: medal.face, boxShadow: "0 10px 30px rgba(0,0,0,.6)" }}>
              <div style={{ width: 160, height: 160, borderRadius: 80, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "2px dashed rgba(0,0,0,.35)", color: "#1a1206" }}>
                <div style={{ width: 60, height: 3, display: "flex", background: "rgba(26,18,6,.6)", marginBottom: 8 }} />
                <div style={{ fontFamily: "Cinzel", fontSize: 30, letterSpacing: 2 }}>{medal.label}</div>
                <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: 2 }}>{levelName(p.level).toUpperCase()}</div>
                <div style={{ width: 60, height: 3, display: "flex", background: "rgba(26,18,6,.6)", marginTop: 8 }} />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 380 }}>
            <div style={{ display: "flex", padding: 8, background: "#fff", borderRadius: 10 }}>
              <div style={{ display: "flex", width: 130, height: 130, backgroundImage: `url(${p.qr})`, backgroundSize: "cover" }} />
            </div>
            <div style={{ fontSize: 19, color: "rgba(255,255,255,.75)", marginTop: 10 }}>{`Verify: ${p.code}`}</div>
            <div style={{ fontSize: 19, color: "rgba(255,255,255,.6)" }}>{`Issued ${p.issued}`}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
