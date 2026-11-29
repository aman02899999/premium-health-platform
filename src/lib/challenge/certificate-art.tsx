import React from "react";
// Certificate of Achievement artwork (A4 landscape, 1754 x 1240), black and gold to match the
// brand's premium look. Pure: the route passes the record and the loaded assets, and a script can
// render samples. Wording: "Certificate of Achievement", never "certified" (no accreditation).
// Every number on it comes from the attempt record; nothing is invented (no ranks that can change).
import { levelName, monthLabel, scorePct, tierFor, QUESTIONS_PER_ATTEMPT, type LevelId, type Tier } from "./levels";

export const CERT_SIZE = { width: 1754, height: 1240 } as const;

export type CertificateArtProps = {
  name: string;
  level: LevelId;
  month: string;
  correct: number;
  /** Time taken for the whole quiz, if recorded. */
  totalMs: number | null;
  code: string;
  issued: string;
  logo: string;
  qr: string;
  verifyUrl: string;
};

const GOLD = "#d9b45a";
const GOLD_SOFT = "rgba(217,180,90,.45)";
const MEDAL: Record<Tier, { ring: string; face: string; label: string; note: string }> = {
  gold: { ring: "#f3d27a", face: "linear-gradient(145deg,#fbe39a,#b8892e)", label: "GOLD", note: "Gold distinction · 90% or more" },
  silver: { ring: "#e3e7ec", face: "linear-gradient(145deg,#f6f7f9,#9aa2ad)", label: "SILVER", note: "Silver distinction · 80% or more" },
  bronze: { ring: "#e0a46a", face: "linear-gradient(145deg,#eeb985,#8f5524)", label: "BRONZE", note: "Passed · 70% or more" },
};

/** What each level's questions cover (same topics as the level cards on /challenge). */
export const LEVEL_TOPICS: Record<LevelId, string[]> = {
  beginner: ["Gym basics", "Desi diet", "Safety"],
  intermediate: ["Training splits", "Protein", "Recovery"],
  advance: ["Programming", "Nutrition science", "Injuries"],
};

/** Medal on the seal: gold 90%+, silver 80%+, bronze for a pass (certificates exist only for passes). */
export const medalFor = (correct: number) => MEDAL[tierFor(correct) ?? "bronze"];

/** "4 min 12 s"; null when the time wasn't recorded. */
export function timeTaken(ms: number | null): string | null {
  if (ms === null || !Number.isFinite(ms) || ms <= 0) return null;
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
}

const Corner = ({ top, left }: { top: boolean; left: boolean }) => (
  <div style={{ position: "absolute", [top ? "top" : "bottom"]: 30, [left ? "left" : "right"]: 30, width: 90, height: 90, display: "flex" }}>
    <svg width="90" height="90" viewBox="0 0 90 90" style={{ transform: `scale(${left ? 1 : -1}, ${top ? 1 : -1})` }}>
      <path d="M2 88 V2 H88" fill="none" stroke={GOLD} strokeWidth="4" />
      <path d="M14 88 V14 H88" fill="none" stroke={GOLD_SOFT} strokeWidth="1.5" />
      <rect x="22" y="22" width="12" height="12" transform="rotate(45 28 28)" fill={GOLD} />
    </svg>
  </div>
);

const Crown = ({ size, color, opacity = 1 }: { size: number; color: string; opacity?: number }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62" style={{ opacity }}>
    <path d="M6 50 L0 10 L28 30 L50 0 L72 30 L100 10 L94 50 Z" fill={color} />
    <rect x="6" y="54" width="88" height="8" rx="2" fill={color} />
    <circle cx="0" cy="10" r="5" fill={color} />
    <circle cx="50" cy="0" r="5" fill={color} />
    <circle cx="100" cy="10" r="5" fill={color} />
  </svg>
);

/** Two laurel branches curving up both sides of the seal. */
function Laurel({ size }: { size: number }) {
  const leaves: React.ReactElement[] = [];
  const r = size * 0.44;
  const c = size / 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const deg = 250 - i * 13; // left branch: from bottom-left up to top-left
      const t = ((side < 0 ? deg : 180 - deg) * Math.PI) / 180;
      const x = c + r * Math.cos(t);
      const y = c - r * Math.sin(t);
      const rot = -((side < 0 ? deg : 180 - deg) + 90) + side * 25;
      leaves.push(<ellipse key={`${side}-${i}`} cx={x} cy={y} rx={size * 0.05} ry={size * 0.02} transform={`rotate(${rot} ${x} ${y})`} fill={i % 2 ? "#c9a24a" : GOLD} />);
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", top: 0, left: 0 }}>
      {leaves}
    </svg>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "14px 30px", minWidth: 210, border: `1.5px solid ${GOLD_SOFT}`, borderRadius: 14, background: "rgba(217,180,90,.06)" }}>
    <div style={{ fontSize: 16, letterSpacing: 4, color: GOLD }}>{label}</div>
    <div style={{ fontFamily: "Cinzel", fontSize: 34, color: "#fff", marginTop: 4 }}>{value}</div>
  </div>
);

export function CertificateArt(p: CertificateArtProps) {
  const tier = tierFor(p.correct) ?? "bronze";
  const medal = MEDAL[tier];
  const time = timeTaken(p.totalMs);
  const stats = [
    { label: "SCORE", value: `${scorePct(p.correct)}%` },
    { label: "CORRECT", value: `${p.correct} / ${QUESTIONS_PER_ATTEMPT}` },
    { label: "LEVEL", value: levelName(p.level) },
    time ? { label: "TIME", value: time } : { label: "MONTH", value: monthLabel(p.month) },
  ];
  const seal = 230;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", padding: 22, background: "#050506", fontFamily: "Inter", color: "#fff" }}>
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "46px 120px 40px",
          border: `3px solid ${GOLD}`,
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(217,180,90,.20), transparent 55%), radial-gradient(ellipse at 50% 115%, rgba(217,180,90,.14), transparent 55%), repeating-linear-gradient(45deg, rgba(217,180,90,.035) 0px, rgba(217,180,90,.035) 2px, transparent 2px, transparent 22px), linear-gradient(180deg,#121215,#08080a)",
        }}
      >
        <div style={{ position: "absolute", top: 12, left: 12, right: 12, bottom: 12, display: "flex", border: `1px solid ${GOLD_SOFT}` }} />
        {/* Faint crown watermark behind the name */}
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Crown size={560} color={GOLD} opacity={0.05} />
        </div>
        <Corner top left />
        <Corner top left={false} />
        <Corner top={false} left />
        <Corner top={false} left={false} />

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 146, height: 72, background: "#fff", borderRadius: 12 }}>
            <img src={p.logo} height={58} alt="Royal Fitness Club" style={{ objectFit: "contain" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Cinzel", fontSize: 34, letterSpacing: 4, color: "#fff" }}>ROYAL FITNESS CLUB</div>
            <div style={{ fontSize: 17, letterSpacing: 6, color: GOLD }}>SECTOR 93 · NOIDA · SINCE 2019</div>
          </div>
        </div>

        {/* Title */}
        <div style={{ display: "flex", marginTop: 22 }}>
          <Crown size={64} color={GOLD} />
        </div>
        <div style={{ fontFamily: "Cinzel", fontSize: 104, lineHeight: 1, letterSpacing: 10, marginTop: 8, backgroundImage: "linear-gradient(180deg,#fbe7ad,#c4922f)", backgroundClip: "text", color: "transparent" }}>CERTIFICATE</div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 12 }}>
          <div style={{ width: 110, height: 2, display: "flex", background: GOLD }} />
          <div style={{ fontFamily: "Cinzel", fontSize: 30, letterSpacing: 12, color: GOLD }}>OF ACHIEVEMENT</div>
          <div style={{ width: 110, height: 2, display: "flex", background: GOLD }} />
        </div>
        <div style={{ fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,.7)", marginTop: 12 }}>{`ROYAL KNOWLEDGE CHALLENGE · ${monthLabel(p.month).toUpperCase()}`}</div>

        {/* Recipient */}
        <div style={{ fontSize: 26, color: "rgba(255,255,255,.72)", marginTop: 26 }}>This certificate is proudly presented to</div>
        <div style={{ fontFamily: "Great Vibes", fontSize: 128, lineHeight: 1.1, color: "#fff" }}>{p.name}</div>
        <div style={{ width: 820, height: 2, display: "flex", background: "linear-gradient(90deg,transparent,#d9b45a,transparent)" }} />
        <div style={{ fontSize: 27, color: "rgba(255,255,255,.88)", marginTop: 18, textAlign: "center", maxWidth: 1200, display: "flex", justifyContent: "center" }}>
          {`for passing the ${levelName(p.level)} level of the Royal Knowledge Challenge${tier === "bronze" ? "" : ` with ${medal.label[0]}${medal.label.slice(1).toLowerCase()} distinction`}.`}
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 22, marginTop: 24 }}>
          {stats.map((s) => (
            <Stat key={s.label} label={s.label} value={s.value} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, fontSize: 21, color: "rgba(255,255,255,.75)" }}>
          <div style={{ color: GOLD, letterSpacing: 4, fontSize: 17 }}>TOPICS</div>
          <div>{LEVEL_TOPICS[p.level].join("  ·  ")}</div>
        </div>
        <div style={{ fontFamily: "Cinzel", fontSize: 24, letterSpacing: 6, color: GOLD, marginTop: 16 }}>GYAAN HI ASLI TAAKAT HAI</div>

        {/* Footer */}
        <div style={{ display: "flex", width: "100%", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 400 }}>
            <div style={{ fontFamily: "Great Vibes", fontSize: 60, color: "#f1d48a" }}>Aman Sharma</div>
            <div style={{ width: 330, height: 2, display: "flex", background: GOLD }} />
            <div style={{ fontFamily: "Cinzel", fontSize: 23, marginTop: 10, letterSpacing: 2 }}>AMAN SHARMA</div>
            <div style={{ fontSize: 18, color: "rgba(255,255,255,.7)" }}>Founder and Head Coach</div>
            <div style={{ fontSize: 15, color: "rgba(255,255,255,.5)", marginTop: 6 }}>Main Road, Gejha Village, Sector 93, Noida</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: -6 }}>
            <div style={{ position: "relative", width: seal, height: seal, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Laurel size={seal} />
              <div style={{ width: 160, height: 160, borderRadius: 80, display: "flex", alignItems: "center", justifyContent: "center", border: `6px solid ${medal.ring}`, background: medal.face, boxShadow: "0 10px 30px rgba(0,0,0,.6)" }}>
                <div style={{ width: 124, height: 124, borderRadius: 62, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "2px dashed rgba(0,0,0,.35)", color: "#1a1206" }}>
                  <Crown size={34} color="rgba(26,18,6,.75)" />
                  <div style={{ fontFamily: "Cinzel", fontSize: 25, letterSpacing: 2, marginTop: 4 }}>{medal.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2 }}>{levelName(p.level).toUpperCase()}</div>
                </div>
              </div>
            </div>
            <div style={{ fontSize: 16, letterSpacing: 2, color: GOLD, marginTop: -8 }}>{medal.note.toUpperCase()}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 400 }}>
            <div style={{ display: "flex", padding: 8, background: "#fff", borderRadius: 10 }}>
              <div style={{ display: "flex", width: 124, height: 124, backgroundImage: `url(${p.qr})`, backgroundSize: "cover" }} />
            </div>
            <div style={{ fontSize: 15, letterSpacing: 3, color: GOLD, marginTop: 10 }}>SCAN TO VERIFY</div>
            <div style={{ fontSize: 18, color: "rgba(255,255,255,.8)" }}>{`Certificate No. ${p.code}`}</div>
            <div style={{ fontSize: 16, color: "rgba(255,255,255,.6)" }}>{`Issued ${p.issued}`}</div>
            <div style={{ fontSize: 15, color: "rgba(255,255,255,.5)" }}>{p.verifyUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/challenge\/certificate\/.*/, "/challenge")}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
