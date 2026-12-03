import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Baby, BookOpen, Circle, Heart, ScanFace, Smile } from "lucide-react";
import { CARD_SECTIONS, COACHING_CARDS, type CoachingCard } from "@/lib/content/coaching-cards";
import { getContent } from "@/lib/content/store";
import { pageMeta } from "@/lib/seo";
import styles from "./cards.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(await getContent(), {
    title: "Fitness, Nutrition & Baby Care Cards",
    description: "Free movement demos, Indian recipe cards and age-by-age caregiver activities from Royal Fitness Club.",
    path: "/coaching-cards",
  });
}

const babyIcons = { smile: Smile, mirror: ScanFace, peek: Baby, ball: Circle, book: BookOpen };
const groupColors = { fitness: "fitness", nutrition: "nutrition", "baby-care": "baby" } as const;

function CardArt({ visual }: { visual: CoachingCard["visual"] }) {
  if (visual === "chair" || visual === "wall" || visual === "heels" || visual === "bridge" || visual === "bird-dog" || visual === "row" || visual === "raise") {
    const poses = {
      chair: { head: [128, 44], body: "M124 62l-10 46h39l8 41h18m-53-84 37 27h22", prop: "M70 76v75m0-41h54m-3 0v41" },
      wall: { head: [154, 55], body: "M146 70l-21 37-34 41H72m72-74 33 15 16-14", prop: "M198 38v112" },
      heels: { head: [124, 45], body: "M124 62v47l-6 28 8 12h13m-15-83 37 24h20", prop: "M184 78v73m0-43h31v43" },
      bridge: { head: [59, 136], body: "M76 145l62-41 28-18 22 62h18m-85-32-28 28h-7", prop: "M50 156h170" },
      "bird-dog": { head: [165, 85], body: "M153 102l-44 10-50-4H43m66 4-5 34H78m68-42v45h12m-10-46 41-9 24-9", prop: "M50 157h171" },
      row: { head: [181, 57], body: "M168 71l-48 27-21 26-15 25H72m48-51 13 50h16m15-72 27 30m-33-26-29-1 8 28", prop: "M176 107h39m-28 0v43m21-43v43m-79-48 15 10" },
      raise: { head: [130, 45], body: "M130 62v45l-16 42H98m32-42 16 42h16m-32-78-29-1-23 8m52-7 29-1 23 8", prop: "M70 70v16m15-16v16m90-16v16m15-16v16" },
    };
    const pose = poses[visual];
    return <svg aria-hidden="true" viewBox="0 0 260 175" className={styles.art} fill="none">
      <path d="M52 151h165" stroke="currentColor" opacity=".28" strokeWidth="2" />
      <path d={pose.prop} stroke="currentColor" opacity=".55" strokeWidth="4" strokeLinecap="round" />
      <circle cx={pose.head[0]} cy={pose.head[1]} r="12" stroke="currentColor" strokeWidth="5" />
      <path d={pose.body} stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>;
  }
  if (visual === "moong" || visual === "paneer" || visual === "chana" || visual === "chilla" || visual === "curd" || visual === "poha" || visual === "barley" || visual === "toast") {
    const palette = { moong: ["#a3db78", "#ec8b70", "#d4e399"], paneer: ["#f4da9d", "#79c36b", "#eea35a"], chana: ["#d49956", "#acd475", "#f8ad6c"],
      chilla: ["#e2aa49", "#7dc477", "#edc66b"], curd: ["#f9efcf", "#f4d46e", "#ad7045"],
      poha: ["#eecc75", "#84ca72", "#fff0bd"], barley: ["#d6b982", "#cc8757", "#a97ebd"], toast: ["#ac6937", "#e4b26f", "#d77853"],
    }[visual];
    return <svg aria-hidden="true" viewBox="0 0 260 175" className={styles.art} fill="none">
      <circle cx="130" cy="88" r="66" stroke="currentColor" opacity=".25" strokeWidth="2" />
      <circle cx="130" cy="88" r="56" fill="currentColor" opacity=".09" />
      {visual === "chana"
        ? <><path d="M98 112l42-64 32 21-39 65z" fill={palette[0]} /><path d="M140 48l11-4 24 15-3 10z" fill={palette[1]} /><path d="M98 112l35 22" stroke={palette[2]} strokeWidth="4" /></>
        : visual === "chilla"
        ? <><path d="M81 90a39 39 0 0 1 78 0z" fill={palette[2]} transform="rotate(-24 120 90)" /><path d="M106 112a39 39 0 0 1 78 0z" fill={palette[0]} transform="rotate(16 145 112)" /><path d="M119 101l12-9m11 15 9-9" stroke={palette[1]} strokeWidth="4" strokeLinecap="round" /></>
        : visual === "toast"
        ? <><rect x="94" y="55" width="72" height="66" rx="10" fill={palette[0]} transform="rotate(-12 130 88)" /><rect x="101" y="62" width="58" height="52" rx="7" fill={palette[1]} transform="rotate(-12 130 88)" /><circle cx="114" cy="82" r="5" fill={palette[2]} /><circle cx="143" cy="87" r="6" fill={palette[2]} /><circle cx="127" cy="100" r="4" fill={palette[2]} /></>
        : <>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
          const angle = i * 2.4;
          const radius = 12 + i * 2.7;
          const x = 130 + Math.cos(angle) * radius;
          const y = 88 + Math.sin(angle) * radius;
          return visual === "paneer" && i % 3 === 0
            ? <rect key={i} x={x - 7} y={y - 7} width="14" height="14" rx="3" fill={palette[0]} transform={`rotate(${i * 11} ${x} ${y})`} />
            : <circle key={i} cx={x} cy={y} r={5 + i % 3} fill={palette[i % 3]} />;
        })}</>}
    </svg>;
  }
  const Icon = babyIcons[visual];
  return <div aria-hidden="true" className={styles.babyArt}><Icon size={72} strokeWidth={1.5} /><Heart size={18} strokeWidth={1.5} /></div>;
}

function Card({ card }: { card: CoachingCard }) {
  const external = card.cta.href.startsWith("https://");
  return <article id={card.id} aria-labelledby={`${card.id}-title`} className={`${styles.card} ${styles[groupColors[card.section]]}`}>
    <div className={styles.panel}>
      <span className={styles.watermark}>ROYAL FITNESS CLUB</span>
      <CardArt visual={card.visual} />
      <span className={styles.panelLabel}>{card.section === "baby-care" ? "Caregiver activity" : card.section === "nutrition" ? "One-recipe card" : "Movement demo"}</span>
    </div>
    <div className={styles.content}>
      <p className={styles.tag}>{card.tag}</p>
      <h3 id={`${card.id}-title`}>{card.title}</h3>
      <p className={styles.note}>{card.note}</p>
      {card.ingredients && <div><h4>Ingredients</h4><ul>{card.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul></div>}
      <div><h4>{card.ingredients ? "How to make it" : "Try it step by step"}</h4><ol>{card.steps.map((step) => <li key={step}>{step}</li>)}</ol></div>
      {card.safety && <p className={styles.safety}>{card.safety}</p>}
      {card.source && <a className={styles.reference} href={card.source.href}>{card.source.label}</a>}
      {external
        ? <a className={styles.cta} href={card.cta.href}>{card.cta.label}<ArrowRight size={16} aria-hidden="true" /></a>
        : <Link className={styles.cta} href={card.cta.href}>{card.cta.label}<ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
  </article>;
}

export default function CoachingCardsPage() {
  return <div className={styles.library}>
    <header className={styles.hero}>
      <p>ROYAL FITNESS CLUB · FREE CARD LIBRARY</p>
      <h1>One card.<br />One thing to try.</h1>
      <p>Build a movement, cook a meal or share a moment with your little one. Each card has a single activity and clear steps.</p>
      <nav aria-label="Card categories" className={styles.nav}>
        {CARD_SECTIONS.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}<ArrowDown size={15} aria-hidden="true" /></a>)}
      </nav>
    </header>
    {CARD_SECTIONS.map((section) => {
      const cards = COACHING_CARDS.filter((card) => card.section === section.id);
      return <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className={styles.section}>
        <div className={styles.sectionHeading}>
          <p>{String(cards.length).padStart(2, "0")} CARDS</p>
          <h2 id={`${section.id}-title`}>{section.label}</h2>
          <span>{section.description}</span>
        </div>
        {section.id !== "baby-care" && <nav className={styles.focusLinks} aria-label={`${section.label} goals`}>
          {cards.map((card) => <a key={card.id} href={`#${card.id}`}>{card.focus}</a>)}
        </nav>}
        {section.id === "nutrition" && <p className={styles.disclaimer}>These are adult meal ideas, not a personalised diet plan. Check ingredients for your own allergies.</p>}
        {section.id === "baby-care" && <p className={styles.disclaimer}>These are supervised play ideas, not a milestone checklist or medical advice. Ages are approximate. If you have concerns, speak with your child’s clinician.</p>}
        <div className={styles.grid}>
          {cards.map((card, index) => {
            const next = section.id === "baby-care" ? cards[index + 1] : undefined;
            return <Card key={card.id} card={next ? { ...card, cta: { ...card.cta, href: `#${next.id}` } } : card} />;
          })}
        </div>
        {section.id === "fitness" && <aside className={styles.trial}>
          <div><h3>Want a coach to check your form?</h3><p>Try these movements with the team at Royal Fitness Club, Sector 93, Noida.</p></div>
          <Link href="/contact?from=coaching-cards#trial">Book a free trial <ArrowRight size={16} aria-hidden="true" /></Link>
        </aside>}
      </section>;
    })}
  </div>;
}
