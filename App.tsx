import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  AlertTriangle, ArrowDown, ArrowLeft, ArrowUpRight, Check, Code2, Cuboid, Eraser, Eye, EyeOff, Image as ImageIcon, Layers, Lock, LogOut,
  Mail, MapPin, Menu, MousePointer2, Palette, Phone, Plus, RotateCcw, Save, Send, SlidersHorizontal, Sparkles, Trash2, Type, X,
} from "lucide-react";
import heroImg from "container:///mnt/data/src/assets/684d7d7638c87c4c-image_47bf78a7c5df.webp";
import img2 from "container:///mnt/data/src/assets/e3c8b7e67a7cd60a-image_5b33424c3b47.webp";
import img3 from "container:///mnt/data/src/assets/2f1a006b12010c8e-image_310928b53f4c.webp";
import dmakePoster from "container:///mnt/data/src/assets/051ba4ac8e0c49e4-img-u7540224473684241590-4.jpg";
import natdemyPoster from "container:///mnt/data/src/assets/9a3a24e9092b4793-img-u7540224473684241590-3.jpg";
import diginetPoster from "container:///mnt/data/src/assets/b37155fa6e2f200e-img-u7540224473684241590-2.jpg";
import masteredPoster from "container:///mnt/data/src/assets/32ef6e700fad05e6-img-u7540224473684241590-1.jpg";

/* Built-in gallery artwork only. The owner's personal portrait used to be
   index 3; it has been removed everywhere, and saved gallery records still
   pointing at that old index are filtered out on load (see reload). */
const IMAGES = [heroImg, img2, img3];
const IMAGE_NAMES = ["3D artwork", "Workspace artwork", "Digital art"];
const REMOVED_PORTRAIT_IMAGE = 3;
/* Project cards have their own image pool: the three artworks first (indices
   already saved on project records keep pointing at the same image), then the
   four portrait posters the owner uploaded. Indices >= POSTER_START render
   contained in a portrait frame so the whole poster stays readable. */
const PROJECT_IMAGES = [heroImg, img2, img3, dmakePoster, natdemyPoster, diginetPoster, masteredPoster];
const PROJECT_IMAGE_NAMES = [
  "3D artwork", "Workspace artwork", "Digital art",
  "DMAKE Technologies Poster", "NATDEMY SSLC / +2 Poster",
  "Diginet Academy Poster", "Mastered Skill Academy Poster",
];
const POSTER_START = 3;
const ADMIN_EMAIL = "mswabeeh500@gmail.com";
/* Previous admin email: no longer accepted for login. A saved profile still
   carrying it as the contact email is migrated to the new address on load;
   any other admin-edited contact email is kept as saved. */
const OLD_ADMIN_EMAIL = "mswabeeh500@proton.me";
/* Front-end only check (see the login disclaimer): it gates the admin UI,
   it does not protect the saved records, which stay shared. */
const ADMIN_PASSWORD = "swabeeh@9497458513";

type Rec = { id: string; value: any; created_at?: string };
/* recordId = saved record backing this item; baseId = built-in item it overrides.
   Editing/deleting a built-in item saves an override/tombstone record, so the
   admin truly controls every item, including the defaults. */
type Item = { id: string; recordId?: string; baseId?: string };
type Project = Item & { title: string; description: string; tag: string; image: number };
type GalleryItem = Item & { caption: string; image: number | string; pos: string };
type Skill = Item & { name: string; level: number; note: string };

/* Everything the admin controls about look & wording lives in one saved
   "profile" record: texts, colours, section visibility and effects. */
type Settings = {
  // texts
  logoName: string; navAbout: string; navSkills: string; navProjects: string;
  navGallery: string; navContact: string; navAdmin: string; adminHeading: string;
  heroBadge: string; name: string; title: string; intro: string;
  heroBtn1: string; heroBtn2: string; heroCardTitle: string; heroCardSub: string;
  marquee: string;
  aboutHeading: string; about: string; skillsHeading: string;
  projectsHeading: string; galleryHeading: string; galleryText: string;
  contactHeading: string; contactText: string;
  email: string; phone: string; location: string; socialLabel: string; footer: string;
  // colours
  primary: string; accent: string; bg: string; ink: string; bgDarkness: number;
  // sections & effects
  showAbout: boolean; showSkills: boolean; showProjects: boolean;
  showGallery: boolean; showContact: boolean;
  cursorOn: boolean; tiltOn: boolean; glow: number;
};

const DEFAULT_SETTINGS: Settings = {
  logoName: "Muhammed Swabeeh TS",
  navAbout: "About", navSkills: "Skills", navProjects: "Projects",
  navGallery: "Gallery", navContact: "Contact", navAdmin: "Admin",
  adminHeading: "Admin panel",
  heroBadge: "Move your mouse — the cursor is alive",
  name: "Muhammed Swabeeh TS",
  title: "Creative Developer",
  intro: "I build interactive websites where motion, depth and colour do the talking — interfaces you can feel, not just click.",
  heroBtn1: "See my work", heroBtn2: "Know all about me",
  heroCardTitle: "Depth, motion, purple.", heroCardSub: "Tilt me with your mouse",
  marquee: "Creative Developer, 3D Experiences, Animated Cursor, Colour Everything, Interactive Design, Motion & Depth",
  aboutHeading: "About me",
  about: "I'm Muhammed Swabeeh TS, a creative developer who loves turning plain pages into living experiences. My work sits where design meets code: 3D scenes, animated cursors, parallax layers and bold gradients. This site is my playground and my portfolio in one — everything you see here, from the tilting cards to the glowing cursor trailing your mouse, is the kind of detail I bring to every project.",
  skillsHeading: "What I do best",
  projectsHeading: "Selected projects",
  galleryHeading: "Photo gallery",
  galleryText: "Tap any piece to view it full-screen.",
  contactHeading: "Let's build something 3D.",
  contactText: "Have an idea, a project, or just want to say hello? Leave a note — it lands straight in my admin inbox.",
  email: ADMIN_EMAIL, phone: "", location: "", socialLabel: "",
  footer: "Muhammed Swabeeh TS — Creative Developer. Built with depth, motion and colour.",
  primary: "#a855f7", accent: "#d946ef", bg: "#0d0618", ink: "#f4efff", bgDarkness: 50,
  showAbout: true, showSkills: true, showProjects: true, showGallery: true, showContact: true,
  cursorOn: true, tiltOn: true, glow: 70,
};

const TEXT_KEYS = [
  "logoName", "navAbout", "navSkills", "navProjects", "navGallery", "navContact", "navAdmin",
  "adminHeading", "heroBadge", "name", "title", "intro", "heroBtn1", "heroBtn2",
  "heroCardTitle", "heroCardSub", "marquee", "aboutHeading", "about", "skillsHeading",
  "projectsHeading", "galleryHeading", "galleryText", "contactHeading", "contactText",
  "email", "phone", "location", "socialLabel", "footer",
] as const;

const PRESETS: { name: string; primary: string; accent: string; bg: string; ink: string }[] = [
  { name: "Purple", primary: "#a855f7", accent: "#d946ef", bg: "#0d0618", ink: "#f4efff" },
  { name: "Blue", primary: "#3b82f6", accent: "#06b6d4", bg: "#050b1a", ink: "#eff6ff" },
  { name: "Pink", primary: "#ec4899", accent: "#f43f5e", bg: "#180510", ink: "#fff1f7" },
  { name: "Green", primary: "#22c55e", accent: "#84cc16", bg: "#04150a", ink: "#f0fdf4" },
  { name: "Orange", primary: "#f97316", accent: "#f59e0b", bg: "#170b03", ink: "#fff7ed" },
  { name: "Red", primary: "#ef4444", accent: "#f97316", bg: "#170505", ink: "#fef2f2" },
  { name: "Cyan", primary: "#06b6d4", accent: "#2dd4bf", bg: "#031417", ink: "#ecfeff" },
];

const DEFAULT_PROJECTS: Project[] = [
  { id: "d1", baseId: "d1", title: "3D Portfolio Experience", description: "A personal site built around depth — mouse-parallax layers, tilting glass cards and a glowing animated cursor.", tag: "WebGL · Motion", image: 0 },
  { id: "d2", baseId: "d2", title: "Interactive Gallery", description: "A photo gallery with 3D-tilt cards, varied crops and a full-screen lightbox for browsing creative work.", tag: "UI · Gallery", image: 1 },
  { id: "d3", baseId: "d3", title: "Glass Interfaces", description: "Glassmorphism panels, neon gradients and soft shadows that make dashboards feel premium and alive.", tag: "Design · CSS", image: 2 },
  { id: "d4", baseId: "d4", title: "DMAKE Technologies Poster", description: "Digital marketing agency poster design", tag: "Poster Design", image: 3 },
  { id: "d5", baseId: "d5", title: "NATDEMY SSLC / +2 Poster", description: "Education admission poster design", tag: "Poster Design", image: 4 },
  { id: "d6", baseId: "d6", title: "Diginet Academy Poster", description: "AI Digital Marketing course poster design", tag: "Poster Design", image: 5 },
  { id: "d7", baseId: "d7", title: "Mastered Skill Academy Poster", description: "Skill academy admission poster design", tag: "Poster Design", image: 6 },
];

/* One-tap re-add presets for the uploaded posters, used in the admin
   "Add a project" form after a poster has been removed. */
const POSTER_PRESETS = DEFAULT_PROJECTS.slice(POSTER_START).map((p) => ({
  title: p.title, description: p.description, tag: p.tag, image: p.image,
}));

const DEFAULT_GALLERY: GalleryItem[] = [
  { id: "g1", baseId: "g1", caption: "Creative Work", image: 0, pos: "center" },
  { id: "g2", baseId: "g2", caption: "Workspace", image: 1, pos: "center" },
  { id: "g3", baseId: "g3", caption: "Digital Art", image: 2, pos: "center" },
  { id: "g4", baseId: "g4", caption: "3D Study", image: 0, pos: "top left" },
  { id: "g5", baseId: "g5", caption: "Colour & Light", image: 2, pos: "bottom right" },
  { id: "g6", baseId: "g6", caption: "Design Detail", image: 1, pos: "top right" },
];

const DEFAULT_SKILLS: Skill[] = [
  { id: "s1", baseId: "s1", name: "Creative Coding", level: 92, note: "Motion, canvas and interactive scenes that respond to the visitor." },
  { id: "s2", baseId: "s2", name: "3D & Parallax", level: 88, note: "Perspective transforms, layered depth and tilt that follows the mouse." },
  { id: "s3", baseId: "s3", name: "Front-End Development", level: 90, note: "Responsive React interfaces, from phone to widescreen." },
  { id: "s4", baseId: "s4", name: "UI Design", level: 85, note: "Bold colour systems, glassmorphism and typography with presence." },
  { id: "s5", baseId: "s5", name: "Animation", level: 89, note: "Cursors, trails, reveals and micro-interactions with easing that feels right." },
];

/* ---------- colour helpers ---------- */
const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v.trim());
function rgb(hex: string): [number, number, number] {
  const h = isHex(hex) ? hex.trim() : "#a855f7";
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
const toHex = (c: number[]) => "#" + c.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("");
const mix = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
const rgba = (hex: string, a: number) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
/* bgDarkness 50 = the picked colour; higher darkens, lower lightens. */
function adjustBg(bg: string, darkness: number) {
  if (darkness > 50) return mix(bg, "#000000", ((darkness - 50) / 50) * 0.75);
  if (darkness < 50) return mix(bg, "#ffffff", ((50 - darkness) / 50) * 0.5);
  return isHex(bg) ? bg : DEFAULT_SETTINGS.bg;
}
function themeVars(s: Settings): React.CSSProperties {
  const bg = adjustBg(s.bg, s.bgDarkness);
  return {
    "--bg": bg,
    "--bg2": mix(bg, s.primary, 0.1),
    "--surface": mix(bg, s.primary, 0.16),
    "--surface2": mix(bg, s.primary, 0.26),
    "--ink": isHex(s.ink) ? s.ink : DEFAULT_SETTINGS.ink,
    "--muted": mix(s.ink, bg, 0.32),
    "--faint": mix(s.ink, bg, 0.5),
    "--primary": isHex(s.primary) ? s.primary : DEFAULT_SETTINGS.primary,
    "--primary2": isHex(s.accent) ? s.accent : DEFAULT_SETTINGS.accent,
    "--accent": isHex(s.accent) ? s.accent : DEFAULT_SETTINGS.accent,
    "--line": rgba(s.accent, 0.32),
    "--glow": String(Math.max(0, Math.min(100, s.glow)) / 100),
  } as React.CSSProperties;
}

async function api(action: string, args: any) {
  const r = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || `Request failed (${r.status})`);
  return j.data;
}

/* Merge built-in defaults with saved records: overrides replace a default,
   tombstones (deleted:true) remove it, plain records are additions. */
function mergeItems<T extends Item>(defaults: T[], records: Rec[], fromValue: (v: any, base: T | null) => Omit<T, keyof Item>): T[] {
  const overrides = new Map<string, Rec>();
  const additions: Rec[] = [];
  for (const r of records) {
    if (r.value?.baseId) overrides.set(r.value.baseId, r);
    else if (!r.value?.deleted) additions.push(r);
  }
  const merged: T[] = [];
  for (const d of defaults) {
    const rec = overrides.get(d.id);
    if (rec?.value?.deleted) continue;
    if (rec) merged.push({ ...d, ...fromValue(rec.value, d), id: d.id, baseId: d.id, recordId: rec.id } as T);
    else merged.push(d);
  }
  for (const r of additions) merged.push({ ...fromValue(r.value, null), id: r.id, recordId: r.id } as T);
  return merged;
}

/* Heading with the last word in the theme gradient. */
function Heading({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return <span className={className}>{text}</span>;
  return (
    <span className={className}>
      {parts.slice(0, -1).join(" ")} <span className="text-gradient">{parts[parts.length - 1]}</span>
    </span>
  );
}

/* ---------- Animated cursor: glowing dot + trailing ring + canvas trail ---------- */
function AnimatedCursor({ color, glow }: { color: string; glow: number }) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [r, g, b] = rgb(color);
  const glowA = 0.25 + (glow / 100) * 0.75;

  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    document.body.classList.add("custom-cursor");
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    let mx = -100, my = -100, rx = -100, ry = -100, hovering = false, down = false, raf = 0;
    const trail: { x: number; y: number; life: number }[] = [];

    const move = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      trail.push({ x: mx, y: my, life: 1 });
      if (trail.length > 42) trail.shift();
    };
    const over = (e: MouseEvent) => {
      hovering = !!(e.target as HTMLElement).closest("a,button,input,textarea,select,[data-hover]");
    };
    const dn = () => (down = true);
    const up = () => (down = false);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    window.addEventListener("mousedown", dn);
    window.addEventListener("mouseup", up);

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      const scale = down ? 0.75 : hovering ? 2.1 : 1;
      if (dotRef.current) dotRef.current.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%) scale(${down ? 1.8 : 1})`;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%) scale(${scale})`;
        ringRef.current.style.background = hovering ? `rgba(${r},${g},${b},.14)` : "transparent";
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= 0.045;
        if (p.life <= 0) { trail.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5 * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${0.4 * glowA * p.life})`;
        ctx.shadowColor = `rgba(${r},${g},${b},${glowA})`;
        ctx.shadowBlur = 14 * glowA * p.life;
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("custom-cursor");
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      window.removeEventListener("mousedown", dn);
      window.removeEventListener("mouseup", up);
    };
  }, [r, g, b, glowA]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] hidden [@media(hover:hover)_and_(pointer:fine)]:block" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div ref={ringRef} className="absolute left-0 top-0 h-9 w-9 rounded-full border-2 transition-[background] duration-200"
        style={{ borderColor: rgba(color, 0.85), boxShadow: `0 0 ${18 * glowA}px ${rgba(color, 0.55 * glowA)}, inset 0 0 12px ${rgba(color, 0.35 * glowA)}` }} />
      <div ref={dotRef} className="absolute left-0 top-0 h-2 w-2 rounded-full"
        style={{ background: mix(color, "#ffffff", 0.45), boxShadow: `0 0 12px 4px ${rgba(color, 0.85 * glowA)}` }} />
    </div>
  );
}

/* ---------- 3D tilt wrapper (admin can switch it off) ---------- */
const TiltContext = createContext(true);
function Tilt({ children, className = "", max = 10 }: { children: React.ReactNode; className?: string; max?: number }) {
  const enabled = useContext(TiltContext);
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState("rotateX(0deg) rotateY(0deg)");
  const [glare, setGlare] = useState("50% 50%");
  return (
    <div style={{ perspective: "1000px" }} className={className}>
      <div
        ref={ref}
        data-hover
        onMouseMove={(e) => {
          if (!enabled) return;
          const rect = ref.current!.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          setT(`rotateX(${(0.5 - py) * max * 2}deg) rotateY(${(px - 0.5) * max * 2}deg) translateZ(0)`);
          setGlare(`${px * 100}% ${py * 100}%`);
        }}
        onMouseLeave={() => setT("rotateX(0deg) rotateY(0deg)")}
        className="relative h-full transition-transform duration-200 ease-out will-change-transform"
        style={{ transform: enabled ? t : "none", transformStyle: "preserve-3d" }}
      >
        {children}
        {enabled && <div className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: `radial-gradient(circle at ${glare}, rgba(255,255,255,.16), transparent 55%)` }} />}
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-[var(--line)] bg-black/30 px-4 py-3 text-[var(--ink)] placeholder:text-[var(--faint)]";
const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--faint)]";
const saveBtnCls = "btn-grad flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50";
const ghostBtnCls = "rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)] disabled:opacity-50";

/* Delete button with inline confirmation (no browser confirm dialog). */
function DeleteButton({ label, busy, onDelete }: { label: string; busy: boolean; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button disabled={busy} onClick={() => setConfirming(true)} className="flex items-center gap-1.5 rounded-full border border-[var(--line)] px-4 py-2.5 text-sm font-semibold text-[var(--muted)] transition hover:border-red-400 hover:text-red-300 disabled:opacity-50">
        <Trash2 size={15} /> Delete
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-red-200">Delete {label}?</span>
      <button disabled={busy} onClick={onDelete} className="rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-50">Yes, delete</button>
      <button disabled={busy} onClick={() => setConfirming(false)} className="rounded-full border border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Keep it</button>
    </span>
  );
}

/* Destructive bulk action with inline confirmation. */
function DangerButton({ label, confirmText, confirmLabel, busy, onConfirm, icon }: {
  label: string; confirmText: string; confirmLabel: string; busy: boolean;
  onConfirm: () => void; icon?: React.ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button disabled={busy} onClick={() => setConfirming(true)} className="flex items-center gap-1.5 rounded-full border border-red-400/50 px-4 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/15 hover:text-red-100 disabled:opacity-50">
        {icon || <Trash2 size={15} />} {label}
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-red-200">{confirmText}</span>
      <button disabled={busy} onClick={() => { setConfirming(false); onConfirm(); }} className="rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-50">
        {busy ? "Working…" : confirmLabel}
      </button>
      <button disabled={busy} onClick={() => setConfirming(false)} className="rounded-full border border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Keep them</button>
    </span>
  );
}

/* On/off switch for sections and effects. */
function Toggle({ label, desc, value, onChange }: { label: string; desc?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
      <span className="min-w-0">
        <span className="block font-semibold">{label}</span>
        {desc && <span className="mt-0.5 block text-sm text-[var(--muted)]">{desc}</span>}
      </span>
      <button type="button" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${value ? "btn-grad" : "border border-[var(--line)] bg-black/40"}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${value ? "left-7" : "left-1 opacity-70"}`} />
        <span className="sr-only">{value ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

/* One colour: picker + hex box, kept in sync. */
function ColorRow({ label, desc, value, onChange }: { label: string; desc: string; value: string; onChange: (v: string) => void }) {
  const valid = isHex(value);
  return (
    <div className="flex flex-wrap items-center gap-4 py-3.5">
      <span className="h-12 w-12 shrink-0 rounded-2xl border border-[var(--line)] glow-shadow" style={{ background: valid ? value : "transparent" }} aria-hidden="true" />
      <span className="min-w-0 flex-1 basis-40">
        <span className="block font-semibold">{label}</span>
        <span className="mt-0.5 block text-sm text-[var(--muted)]">{desc}</span>
      </span>
      <span className="flex items-center gap-2">
        <input type="color" aria-label={`${label} colour picker`} value={valid ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)} className="h-11 w-14 rounded-xl border border-[var(--line)] bg-black/30" />
        <input aria-label={`${label} hex value`} value={value} onChange={(e) => onChange(e.target.value)}
          className={`w-28 rounded-xl border bg-black/30 px-3 py-2.5 font-mono text-sm uppercase text-[var(--ink)] ${valid ? "border-[var(--line)]" : "border-red-400"}`}
          placeholder="#a855f7" spellCheck={false} />
      </span>
      {!valid && <span className="w-full text-sm text-red-200">Use a hex colour like #a855f7.</span>}
    </div>
  );
}

/* Public empty state shown when a whole section has been cleared. */
function EmptyState({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="glass card-shadow mt-8 rounded-3xl px-6 py-12 text-center">
      <span className="btn-grad mx-auto grid h-14 w-14 place-items-center rounded-full">{icon}</span>
      <p className="mt-4 font-display text-2xl italic">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">{text}</p>
    </div>
  );
}

/* Built-in image picker used for gallery entries and project cards.
   Portrait posters (index >= containFrom) are contained, not cropped. */
function ImagePicker({ value, onChange, label, images = IMAGES, names = IMAGE_NAMES, containFrom }: {
  value: number; onChange: (i: number) => void; label: string;
  images?: string[]; names?: string[]; containFrom?: number;
}) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <button key={i} type="button" onClick={() => onChange(i)} aria-pressed={value === i} aria-label={`Use ${names[i]}`}
            className={`relative w-24 overflow-hidden rounded-2xl border-2 transition ${value === i ? "border-[var(--accent)] glow-shadow" : "border-[var(--line)] opacity-70 hover:opacity-100"}`}>
            <img src={src} alt={names[i]}
              className={`h-24 w-full ${containFrom !== undefined && i >= containFrom ? "bg-black/60 object-contain" : "object-cover"}`} />
            {value === i && (
              <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: "var(--primary2)" }}><Check size={14} /></span>
            )}
            <span className="block bg-black/60 px-2 py-1 text-left text-[11px] leading-tight text-white">{names[i]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ProjectEditor({ project, busy, onSave, onDelete }: { project: Project; busy: boolean; onSave: (v: any) => void; onDelete: () => void }) {
  const [draft, setDraft] = useState({ title: project.title, description: project.description, tag: project.tag, image: project.image % PROJECT_IMAGES.length });
  const isPoster = draft.image >= POSTER_START;
  return (
    <div className="glass overflow-hidden rounded-3xl">
      <img src={PROJECT_IMAGES[draft.image]} alt={draft.title || PROJECT_IMAGE_NAMES[draft.image]}
        className={`w-full ${isPoster ? "aspect-[4/5] bg-black/50 object-contain" : "aspect-[16/10] object-cover"}`} />
      <div className="space-y-4 p-5">
        <div><label className={labelCls}>Project title</label>
          <input aria-label="Project title" className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
        <div><label className={labelCls}>Description</label>
          <textarea aria-label="Project description" rows={3} className={inputCls} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
        <div><label className={labelCls}>Tag</label>
          <input aria-label="Project tag" className={inputCls} value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })} /></div>
        <ImagePicker label="Project image" value={draft.image} onChange={(i) => setDraft({ ...draft, image: i })}
          images={PROJECT_IMAGES} names={PROJECT_IMAGE_NAMES} containFrom={POSTER_START} />
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={busy} onClick={() => onSave(draft)} className={saveBtnCls}><Save size={15} /> Save project</button>
          <DeleteButton label={`“${project.title}”`} busy={busy} onDelete={onDelete} />
        </div>
      </div>
    </div>
  );
}

function GalleryEditor({ item, busy, onSave, onDelete }: { item: GalleryItem; busy: boolean; onSave: (v: any) => void; onDelete: () => void }) {
  const [caption, setCaption] = useState(item.caption);
  const [image, setImage] = useState<number | string>(item.image);
  return (
    <div className="glass overflow-hidden rounded-3xl">
      <img src={typeof image === "string" ? image : IMAGES[image]} alt={caption} className="aspect-[16/9] w-full object-cover" style={{ objectPosition: item.pos }} />
      <div className="space-y-4 p-5">
        <div><label className={labelCls}>Caption</label>
          <input aria-label="Gallery caption" className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} /></div>
        {typeof image === "number" ? <ImagePicker label="Photo" value={image} onChange={setImage} /> : <p className="text-xs text-[var(--muted)]">Uploaded image</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={busy} onClick={() => onSave({ caption, image, pos: item.pos })} className={saveBtnCls}><Save size={15} /> Save photo</button>
          <DeleteButton label={`“${item.caption}”`} busy={busy} onDelete={onDelete} />
        </div>
      </div>
    </div>
  );
}

function SkillEditor({ skill, busy, onSave, onDelete }: { skill: Skill; busy: boolean; onSave: (v: any) => void; onDelete: () => void }) {
  const [draft, setDraft] = useState({ name: skill.name, level: skill.level, note: skill.note });
  return (
    <div className="glass rounded-3xl p-5">
      <div className="space-y-3">
        <div><label className={labelCls}>Skill name</label>
          <input aria-label="Skill name" className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
        <div>
          <label className={labelCls}>Level — {draft.level}%</label>
          <input aria-label="Skill level" type="range" min={0} max={100} className="w-full" value={draft.level}
            onChange={(e) => setDraft({ ...draft, level: Number(e.target.value) })} />
        </div>
        <div><label className={labelCls}>Note</label>
          <textarea aria-label="Skill note" rows={2} className={inputCls} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button disabled={busy} onClick={() => onSave(draft)} className={saveBtnCls}><Save size={15} /> Save skill</button>
        <DeleteButton label={`“${skill.name}”`} busy={busy} onDelete={onDelete} />
      </div>
    </div>
  );
}

type Tab = "colors" | "texts" | "gallery" | "projects" | "skills" | "sections" | "messages" | "danger";

const TEXT_GROUPS: { title: string; fields: { key: keyof Settings; label: string; rows?: number; wide?: boolean; placeholder?: string }[] }[] = [
  {
    title: "Site name & navigation",
    fields: [
      { key: "logoName", label: "Site / logo name (top bar)" },
      { key: "adminHeading", label: "Admin heading" },
      { key: "navAbout", label: "Nav label — About" },
      { key: "navSkills", label: "Nav label — Skills" },
      { key: "navProjects", label: "Nav label — Projects" },
      { key: "navGallery", label: "Nav label — Gallery" },
      { key: "navContact", label: "Nav label — Contact" },
      { key: "navAdmin", label: "Nav label — Admin button" },
    ],
  },
  {
    title: "Hero (first screen)",
    fields: [
      { key: "heroBadge", label: "Hero badge", wide: true },
      { key: "name", label: "Name (big heading)" },
      { key: "title", label: "Professional title" },
      { key: "intro", label: "Hero intro", rows: 3, wide: true },
      { key: "heroBtn1", label: "Hero button 1" },
      { key: "heroBtn2", label: "Hero button 2" },
      { key: "heroCardTitle", label: "Hero photo card title" },
      { key: "heroCardSub", label: "Hero photo card subtitle" },
      { key: "marquee", label: "Scrolling words strip (separate with commas)", rows: 2, wide: true },
    ],
  },
  {
    title: "Section headings & text",
    fields: [
      { key: "aboutHeading", label: "About heading" },
      { key: "skillsHeading", label: "Skills heading" },
      { key: "about", label: "About text", rows: 6, wide: true },
      { key: "projectsHeading", label: "Projects heading" },
      { key: "galleryHeading", label: "Gallery heading" },
      { key: "galleryText", label: "Gallery intro line", wide: true },
      { key: "contactHeading", label: "Contact heading", wide: true },
      { key: "contactText", label: "Contact text", rows: 3, wide: true },
    ],
  },
  {
    title: "Contact details & footer",
    fields: [
      { key: "email", label: "Contact email" },
      { key: "phone", label: "Phone (optional)", placeholder: "Leave empty to hide" },
      { key: "location", label: "Location (optional)", placeholder: "e.g. Kerala, India" },
      { key: "socialLabel", label: "Social label (optional)", placeholder: "e.g. @yourhandle" },
      { key: "footer", label: "Footer text", wide: true },
    ],
  },
];

export default function App() {
  const [view, setView] = useState<"site" | "login" | "admin">("site");
  const [tab, setTab] = useState<Tab>("colors");
  const [activeNav, setActiveNav] = useState("");
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState<Settings>(DEFAULT_SETTINGS);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [skills, setSkills] = useState<Skill[]>(DEFAULT_SKILLS);
  const [messages, setMessages] = useState<Rec[]>([]);
  /* Raw saved records, so "reset to defaults" can also remove tombstones
     that hide built-in items. */
  const [raw, setRaw] = useState<{ profile: Rec[]; projects: Rec[]; gallery: Rec[]; skills: Rec[] }>(
    { profile: [], projects: [], gallery: [], skills: [] });
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [projectLightbox, setProjectLightbox] = useState<Project | null>(null);
  const [skill, setSkill] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // admin draft (separate from saved data until Save; previewed live in admin)
  const [draft, setDraft] = useState<Settings>(DEFAULT_SETTINGS);
  const [newProject, setNewProject] = useState({ title: "", description: "", tag: "", image: 0 });
  const [newPhoto, setNewPhoto] = useState<{ caption: string; image: number | string }>({ caption: "", image: 0 });
  const [newSkill, setNewSkill] = useState({ name: "", level: 80, note: "" });
  const [contact, setContact] = useState({ name: "", message: "" });
  const [contactMsg, setContactMsg] = useState("");
  const [loginEmail, setLoginEmail] = useState(ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [shaking, setShaking] = useState(false);

  async function reload() {
    const [p, pr, g, sk, m] = await Promise.all([
      api("records.list", { collection: "profile" }),
      api("records.list", { collection: "projects" }),
      api("records.list", { collection: "gallery" }),
      api("records.list", { collection: "skills" }),
      api("records.list", { collection: "messages" }),
    ]);
    const prof: Rec[] = p.records || [];
    setRaw({ profile: prof, projects: pr.records || [], gallery: g.records || [], skills: sk.records || [] });
    if (prof.length) {
      const latest = prof[prof.length - 1];
      const val: Settings = { ...DEFAULT_SETTINGS, ...latest.value };
      if (val.email?.trim() === OLD_ADMIN_EMAIL) val.email = ADMIN_EMAIL;
      setProfile(val); setDraft(val); setProfileId(latest.id);
    } else {
      setProfile(DEFAULT_SETTINGS); setDraft(DEFAULT_SETTINGS); setProfileId(null);
    }
    setProjects(mergeItems(DEFAULT_PROJECTS, pr.records || [], (v, b) => ({
      title: v.title || b?.title || "Untitled",
      description: v.description ?? b?.description ?? "",
      tag: v.tag || b?.tag || "Project",
      image: Math.abs(Number(v.image ?? b?.image ?? 0)) % PROJECT_IMAGES.length,
    })));
    /* Drop any saved gallery entry still pointing at the removed personal
       portrait (old image index 3), including overrides of built-in items,
       so the photo never reappears. The old g0 portrait default is gone,
       so its saved override/tombstone no longer matches a default either. */
    setGallery(mergeItems(DEFAULT_GALLERY, g.records || [], (v, b) => ({
      caption: v.caption || b?.caption || "Creative Work",
      image: Number(v.image ?? b?.image ?? 0),
      pos: v.pos || b?.pos || "center",
    })).filter((item) => ((item.image % 4) + 4) % 4 !== REMOVED_PORTRAIT_IMAGE));
    setSkills(mergeItems(DEFAULT_SKILLS, sk.records || [], (v, b) => ({
      name: v.name || b?.name || "Skill",
      level: Math.max(0, Math.min(100, Number(v.level ?? b?.level ?? 80))),
      note: v.note ?? b?.note ?? "",
    })));
    setMessages(m.records || []);
  }

  useEffect(() => {
    reload().catch(() => setNotice("Saved changes can't load right now — showing the built-in portfolio."));
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") { e.preventDefault(); setView("login"); window.scrollTo({ top: 0 }); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal:not(.in)");
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [view, projects, gallery, skills, profile]);

  const fail = (e: any) => setNotice(e?.message ? `Couldn't save: ${e.message}` : "Couldn't save. Try again.");

  /* Run a write, then reload so the portfolio reflects saved data immediately. */
  async function write(fn: () => Promise<void>, success: string) {
    setBusy(true);
    try {
      await fn();
      await reload();
      setNotice(success);
    } catch (e) { fail(e); }
    setBusy(false);
  }

  /* Save the whole settings draft (colours + texts + sections + effects). */
  const saveSettings = (success = "Saved — the portfolio now shows your changes for everyone.") => write(async () => {
    if (!draft.name.trim()) throw new Error("The name can't be empty.");
    for (const [label, v] of [["Primary", draft.primary], ["Accent / glow", draft.accent], ["Background", draft.bg], ["Text", draft.ink]] as const) {
      if (!isHex(v)) throw new Error(`${label} colour must be a hex value like #a855f7.`);
    }
    if (profileId) await api("records.replace", { collection: "profile", id: profileId, value: draft });
    else {
      const rec = await api("records.create", { collection: "profile", value: draft, idempotency_key: `profile-${Date.now()}` });
      setProfileId(rec.id);
    }
  }, success);

  const cancelDraft = () => { setDraft(profile); setNotice("Unsaved changes discarded — back to the saved look."); };
  const unsaved = JSON.stringify(draft) !== JSON.stringify(profile);

  /* Save an edited item: replace its record, or create an override for a built-in. */
  const saveItem = (collection: string, item: Item, value: any, success: string) => write(async () => {
    const val = item.baseId ? { ...value, baseId: item.baseId } : value;
    if (item.recordId) await api("records.replace", { collection, id: item.recordId, value: val });
    else await api("records.create", { collection, value: val, idempotency_key: `${collection}-${item.baseId || Date.now()}-${Date.now()}` });
  }, success);

  /* Delete one item: remove its record, or save a tombstone for a built-in. */
  async function deleteOneRaw(collection: string, item: Item) {
    if (item.baseId) {
      const tombstone = { baseId: item.baseId, deleted: true };
      if (item.recordId) await api("records.replace", { collection, id: item.recordId, value: tombstone });
      else await api("records.create", {
        collection, value: tombstone,
        idempotency_key: `${collection}-del-${item.baseId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    } else if (item.recordId) {
      await api("records.delete", { collection, id: item.recordId });
    }
  }

  const deleteItem = (collection: string, item: Item, success: string) =>
    write(() => deleteOneRaw(collection, item), success);

  /* Run many writes one by one; stop at the first failure, always reload,
     and report how many finished and how many remain. */
  async function runBulk(ops: Array<() => Promise<void>>, success: string, noun: string) {
    setBusy(true);
    let saved = 0;
    let error: string | null = null;
    try {
      for (const op of ops) {
        await op();
        saved += 1;
      }
    } catch (e: any) {
      error = e?.message || String(e);
    }
    let reloadError: string | null = null;
    try {
      await reload();
    } catch (e: any) {
      reloadError = e?.message || String(e);
    }
    if (error) {
      setNotice(`Couldn't finish: ${saved} of ${ops.length} ${noun} done, ${ops.length - saved} remaining. ${error}`);
    } else if (reloadError) {
      setNotice(`Saved, but the portfolio couldn't reload: ${reloadError}`);
    } else {
      setNotice(success);
    }
    setBusy(false);
  }

  /* Remove every item in a section (photos / projects / skills). */
  const removeAll = (collection: string, items: Item[], noun: string, success: string) => {
    const unique = [...new Map(items.map((i) => [i.id, i])).values()];
    if (collection === "skills") setSkill(0);
    return runBulk(unique.map((item) => () => deleteOneRaw(collection, item)), success, noun);
  };

  /* Reset just the texts to defaults, keeping saved colours/sections/effects. */
  const resetTexts = () => write(async () => {
    const next: Settings = { ...profile };
    for (const k of TEXT_KEYS) (next as any)[k] = DEFAULT_SETTINGS[k];
    if (profileId) await api("records.replace", { collection: "profile", id: profileId, value: next });
    else {
      const rec = await api("records.create", { collection: "profile", value: next, idempotency_key: `profile-reset-${Date.now()}` });
      setProfileId(rec.id);
    }
    setDraft(next);
  }, "Texts reset to defaults — colours and sections kept as saved.");

  /* Reset everything: delete every saved record behind settings, photos,
     projects and skills (including tombstones), so all defaults return.
     Messages are kept. */
  const resetAllContent = () => {
    const ops: Array<() => Promise<void>> = [];
    (["profile", "projects", "gallery", "skills"] as const).forEach((col) => {
      raw[col].forEach((rec) => {
        ops.push(async () => { await api("records.delete", { collection: col, id: rec.id }); });
      });
    });
    setSkill(0);
    return runBulk(ops, "All content reset to defaults — original colours, texts, photos, projects and skills are back.", "saved changes");
  };

  const addProject = () => {
    if (!newProject.title.trim()) { fail(new Error("Give the project a title first.")); return; }
    write(async () => {
      await api("records.create", { collection: "projects", value: { ...newProject, title: newProject.title.trim() }, idempotency_key: `project-${Date.now()}` });
      setNewProject({ title: "", description: "", tag: "", image: 0 });
    }, "Project added to the portfolio.");
  };

  const addPhoto = () => {
    if (!newPhoto.caption.trim()) { fail(new Error("Write a caption for the photo first.")); return; }
    if (typeof newPhoto.image !== "string") { fail(new Error("Choose an image file first.")); return; }
    write(async () => {
      await api("records.create", {
        collection: "gallery",
        value: { caption: newPhoto.caption.trim(), image: newPhoto.image, pos: "center" },
        idempotency_key: `gallery-${Date.now()}`,
      });
      setNewPhoto({ caption: "", image: 0 });
    }, "Photo added to the gallery.");
  };

  const addSkill = () => {
    if (!newSkill.name.trim()) { fail(new Error("Give the skill a name first.")); return; }
    write(async () => {
      await api("records.create", { collection: "skills", value: { ...newSkill, name: newSkill.name.trim() }, idempotency_key: `skill-${Date.now()}` });
      setNewSkill({ name: "", level: 80, note: "" });
    }, "Skill added to the portfolio.");
  };

  const deleteMessage = (id: string) => write(async () => {
    await api("records.delete", { collection: "messages", id });
  }, "Message deleted.");

  async function sendMessage() {
    if (!contact.name.trim() || !contact.message.trim()) { setContactMsg("Add your name and a message first."); return; }
    setBusy(true);
    try {
      await api("records.create", { collection: "messages", value: { name: contact.name.trim(), message: contact.message.trim() }, idempotency_key: `msg-${Date.now()}` });
      setContact({ name: "", message: "" });
      setContactMsg(`Thanks — your message was saved for ${profile.name.split(/\s+/)[0] || "the owner"}.`);
      await reload().catch(() => {});
    } catch (e: any) { setContactMsg(`Couldn't save your message: ${e.message || "try again"}`); }
    setBusy(false);
  }

  /* In admin the draft is previewed live; the public site always shows saved. */
  const s = view === "admin" ? draft : profile;
  const set = (patch: Partial<Settings>) => setDraft((d) => ({ ...d, ...patch }));

  const nav = [
    ...(s.showAbout ? [[s.navAbout, "#about"]] : []),
    ...(s.showSkills ? [[s.navSkills, "#skills"]] : []),
    ...(s.showProjects ? [[s.navProjects, "#projects"]] : []),
    ...(s.showGallery ? [[s.navGallery, "#gallery"]] : []),
    ...(s.showContact ? [[s.navContact, "#contact"]] : []),
  ] as [string, string][];
  const go = (hash: string) => { setView("site"); setMenu(false); setActiveNav(hash); setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 60); };
  /* Every Admin entry lands on the dedicated Admin Only login space first;
     entering from there opens the panel on the requested tab. */
  const openAdmin = (t: Tab = "colors") => { setTab(t); setView("login"); setMenu(false); setLoginError(""); setLoginPassword(""); window.scrollTo({ top: 0 }); };
  const enterAdmin = () => { setView("admin"); window.scrollTo({ top: 0 }); };
  /* Front-end password check only — the saved records stay shared with
     everyone who has the link (see the disclaimer on the login screen). */
  const tryLogin = () => {
    if (loginEmail.trim() === ADMIN_EMAIL && loginPassword === ADMIN_PASSWORD) {
      setLoginPassword("");
      setLoginError("");
      setShowPassword(false);
      enterAdmin();
    } else {
      setLoginError("Wrong email or password — check both fields and try again.");
      setShaking(false);
      requestAnimationFrame(() => setShaking(true));
    }
  };
  const logout = () => { setView("site"); setMenu(false); window.scrollTo({ top: 0 }); };
  const heroTarget1 = s.showProjects ? "#projects" : s.showGallery ? "#gallery" : s.showContact ? "#contact" : "#about";
  const heroTarget2 = s.showAbout ? "#about" : s.showSkills ? "#skills" : heroTarget1;

  const nameParts = s.name.trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || s.name;
  const restName = nameParts.slice(1).join(" ");
  const activeSkill = skills.length ? skills[Math.min(skill, skills.length - 1)] : null;
  const marqueeWords = s.marquee.split(",").map((w) => w.trim()).filter(Boolean);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "colors", label: "Colors", icon: <Palette size={16} /> },
    { id: "texts", label: "Texts", icon: <Type size={16} /> },
    { id: "gallery", label: "Photos", icon: <ImageIcon size={16} /> },
    { id: "projects", label: "Projects", icon: <Cuboid size={16} /> },
    { id: "skills", label: "Skills", icon: <Sparkles size={16} /> },
    { id: "sections", label: "Sections / Effects", icon: <SlidersHorizontal size={16} /> },
    { id: "messages", label: `Messages${messages.length ? ` (${messages.length})` : ""}`, icon: <Mail size={16} /> },
    { id: "danger", label: "Danger Zone", icon: <AlertTriangle size={16} /> },
  ];

  const dangerRows = [
    {
      title: "Remove all photos",
      desc: `Clears every photo from the public gallery (${gallery.length} right now). Single photos can also be removed in Photos.`,
      empty: gallery.length === 0, emptyLabel: "Gallery already empty",
      label: "Remove all photos", confirmText: `Remove all ${gallery.length} photos?`, confirmLabel: "Yes, remove all",
      icon: <Trash2 size={15} />,
      action: () => removeAll("gallery", gallery, "photos", "Gallery cleared — all photos removed."),
    },
    {
      title: "Remove all projects",
      desc: `Clears every project from the portfolio (${projects.length} right now).`,
      empty: projects.length === 0, emptyLabel: "No projects to remove",
      label: "Remove all projects", confirmText: `Remove all ${projects.length} projects?`, confirmLabel: "Yes, remove all",
      icon: <Trash2 size={15} />,
      action: () => removeAll("projects", projects, "projects", "Projects cleared — all projects removed."),
    },
    {
      title: "Remove all skills",
      desc: `Clears every skill from the portfolio (${skills.length} right now).`,
      empty: skills.length === 0, emptyLabel: "No skills to remove",
      label: "Remove all skills", confirmText: `Remove all ${skills.length} skills?`, confirmLabel: "Yes, remove all",
      icon: <Trash2 size={15} />,
      action: () => removeAll("skills", skills, "skills", "Skills cleared — all skills removed."),
    },
    {
      title: "Reset all content to defaults",
      desc: "Brings back the original purple theme, texts, photos, projects and skills, undoing every admin change. Messages are kept.",
      empty: false, emptyLabel: "",
      label: "Reset all content", confirmText: "Reset everything to the original defaults?", confirmLabel: "Yes, reset all",
      icon: <RotateCcw size={15} />,
      action: () => resetAllContent(),
    },
  ];

  /* Save / cancel row shared by Colors, Texts and Sections tabs. */
  const saveBar = (label: string) => (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button disabled={busy} onClick={() => saveSettings()} className={saveBtnCls}><Save size={16} /> {busy ? "Saving…" : label}</button>
      <button disabled={busy || !unsaved} onClick={cancelDraft} className={ghostBtnCls}>Cancel changes</button>
      <span className="flex items-center gap-1.5 text-sm text-[var(--muted)]">
        <Eye size={15} className="shrink-0 text-[var(--accent)]" />
        {unsaved ? "Live preview on — this admin shows your unsaved look. Save to publish it on the portfolio." : "Live preview on — changes show here instantly, Save publishes them."}
      </span>
    </div>
  );

  return (
    <div data-safe-area-inset-root="" className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)] transition-colors duration-300"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", ...themeVars(s) }}>
      {s.cursorOn && <AnimatedCursor color={s.accent} glow={s.glow} />}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full blur-[130px] transition-colors duration-300"
          style={{ background: rgba(s.primary, 0.1 + (s.glow / 100) * 0.22) }} />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full blur-[120px] transition-colors duration-300"
          style={{ background: rgba(s.accent, 0.06 + (s.glow / 100) * 0.16) }} />
        <div className="absolute left-0 top-1/2 h-80 w-80 rounded-full blur-[110px] transition-colors duration-300"
          style={{ background: rgba(s.primary, 0.05 + (s.glow / 100) * 0.14) }} />
      </div>

      <TiltContext.Provider value={s.tiltOn}>
        <header data-safe-area-sticky-top className="header-bg sticky z-40 border-b border-[var(--line)] backdrop-blur-xl" style={{ top: "var(--safe-area-inset-top)" }}>
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            <button onClick={() => { setView("site"); setActiveNav("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`flex items-center gap-2.5 rounded-2xl px-2 py-1 text-left transition ${activeNav === "home" ? "tint-strong" : ""}`}>
              <span className="btn-grad grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-lg italic">{(s.logoName || s.name).charAt(0) || "S"}</span>
              <span className="leading-tight">
                <span className="block text-sm font-bold tracking-wide [overflow-wrap:anywhere]">{s.logoName || s.name}</span>
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[var(--faint)] [overflow-wrap:anywhere]">{s.title}</span>
              </span>
            </button>
            <nav className="ml-auto hidden items-center gap-1 md:flex">
              {nav.map(([label, hash]) => (
                <button key={hash} onClick={() => go(hash)} aria-current={activeNav === hash || undefined}
                  className={`rounded-full px-3.5 py-2 text-sm transition hover:bg-[var(--surface2)] hover:text-[var(--ink)] ${activeNav === hash && view === "site" ? "btn-grad font-semibold" : "text-[var(--muted)]"}`}>{label}</button>
              ))}
              <button onClick={() => (view === "site" ? openAdmin() : logout())} aria-current={view !== "site" || undefined}
                className={`ml-2 flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${view !== "site" ? "btn-grad" : "border border-[var(--line)] text-[var(--accent)] hover:bg-[var(--surface2)]"}`}>
                <Lock size={15} /> {s.navAdmin}
              </button>
            </nav>
            <button className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] md:hidden" onClick={() => setMenu(!menu)} aria-label="Toggle menu">
              {menu ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
          {menu && (
            <nav className="flex flex-wrap gap-1 px-4 pb-3 md:hidden">
              {nav.map(([label, hash]) => (
                <button key={hash} onClick={() => go(hash)} className="tint rounded-full px-4 py-2 text-sm">{label}</button>
              ))}
              <button onClick={() => (view === "site" ? openAdmin() : logout())} className="tint-strong flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold"><Lock size={14} /> {s.navAdmin}</button>
            </nav>
          )}
        </header>

        <main className="relative mx-auto max-w-6xl px-4 sm:px-6">
          {notice && (
            <div className="tint mt-4 flex items-start justify-between gap-3 rounded-2xl border border-[var(--line)] px-4 py-3 text-sm" role="status">
              <span className="[overflow-wrap:anywhere]">{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss" className="shrink-0 text-[var(--muted)]"><X size={16} /></button>
            </div>
          )}

          {view === "login" ? (
            <section className="flex min-h-[calc(100dvh-12rem)] items-center justify-center py-10" aria-label="Admin login">
              <Tilt max={5} className="w-full max-w-4xl">
                <div className="glass deep-shadow grid overflow-hidden rounded-[2rem] md:grid-cols-[.9fr_1.1fr]">
                  <div className="relative hidden md:block">
                    <img src={heroImg} alt="3D artwork" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute bottom-6 left-6 rounded-2xl bg-black/55 px-4 py-3 text-white backdrop-blur-md">
                      <span className="block font-display text-lg italic">Admin Login</span>
                      <span className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Owner space</span>
                    </span>
                  </div>
                  <div className="p-7 sm:p-10">
                    <span className="btn-grad grid h-14 w-14 place-items-center rounded-2xl">
                      <Lock size={26} />
                    </span>
                    <h1 className="mt-5 font-display text-4xl italic sm:text-5xl"><Heading text="Admin Only" /></h1>
                    <p className="mt-3 font-semibold text-[var(--accent)]">This space is for admin only.</p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                      Enter the admin email and password to open the panel that controls the colours, texts, photos, projects, skills, sections and effects on this portfolio.
                    </p>

                    <form
                      noValidate
                      className={shaking ? "animate-shake" : ""}
                      onAnimationEnd={() => setShaking(false)}
                      onSubmit={(e) => { e.preventDefault(); tryLogin(); }}
                    >
                      <div className="mt-7">
                        <label className={labelCls} htmlFor="admin-email">Admin Email</label>
                        <div className="relative">
                          <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent)]" aria-hidden="true" />
                          <input
                            id="admin-email"
                            type="email"
                            autoComplete="username"
                            className={`${inputCls} py-4 pl-11 text-base`}
                            placeholder="Admin email"
                            value={loginEmail}
                            onChange={(e) => { setLoginEmail(e.target.value); setLoginError(""); }}
                          />
                        </div>
                      </div>

                      <div className="mt-5">
                        <label className={labelCls} htmlFor="admin-password">Password</label>
                        <div className="relative">
                          <Lock size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent)]" aria-hidden="true" />
                          <input
                            id="admin-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            className={`${inputCls} py-4 pl-11 pr-14 text-base`}
                            placeholder="Enter admin password"
                            value={loginPassword}
                            onChange={(e) => { setLoginPassword(e.target.value); setLoginError(""); }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-[var(--muted)] transition hover:text-[var(--ink)]"
                          >
                            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                          </button>
                        </div>
                      </div>

                      {loginError && (
                        <p className="mt-4 rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200" role="alert">
                          {loginError}
                        </p>
                      )}

                      <button type="submit" className="btn-grad mt-6 flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 font-semibold transition">
                        <Lock size={17} /> Enter Admin Panel
                      </button>
                    </form>
                    <button onClick={logout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[var(--line)] px-7 py-3.5 font-semibold transition hover:border-[var(--accent)] hover:bg-[var(--surface2)]">
                      <ArrowLeft size={16} /> Back to portfolio
                    </button>

                    <p className="mt-6 text-xs leading-relaxed text-[var(--faint)]">
                      Front-end login space, not real account security: the password is checked in your browser only and doesn't protect the saved portfolio — anyone with the link can still open it and make changes.
                    </p>
                  </div>
                </div>
              </Tilt>
            </section>
          ) : view === "admin" ? (
            <section className="py-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="font-display text-4xl italic sm:text-5xl"><Heading text={s.adminHeading || "Admin panel"} /></h1>
                  <p className="tint mt-3 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--line)] px-4 py-1.5 text-sm">
                    <Mail size={14} className="shrink-0 text-[var(--accent)]" />
                    <span className="text-[var(--muted)]">Admin email:</span>
                    <span className="font-semibold [overflow-wrap:anywhere]">{ADMIN_EMAIL}</span>
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                    Control everything here — colours, every text, sections, effects, photos, projects, skills and messages. Changes preview live in this panel; press Save and they appear on the portfolio immediately for everyone who opens it.
                    The Admin Only login space is a front-end check, not real account security: the password is verified in the browser only, and anyone with the link can still open this panel and make changes.
                  </p>
                  {unsaved && (
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-black/30 px-4 py-1.5 text-sm font-semibold">
                      <span className="h-2 w-2 rounded-full" style={{ background: "var(--primary2)" }} />
                      Unsaved changes — previewing now, not yet on the portfolio
                    </p>
                  )}
                </div>
                <button onClick={logout} className="flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]">
                  <LogOut size={16} /> Log out
                </button>
              </div>

              <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
                {tabs.map((t) => (
                  <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                    className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === t.id ? "btn-grad" : "border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"}`}>
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>

              {tab === "colors" && (
                <div className="glass card-shadow mt-6 rounded-3xl p-6 sm:p-8">
                  <h2 className="text-lg font-bold">Colour theme</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">Pick a preset or your own colours — buttons, headings, cards, gradients and the cursor glow all follow.</p>

                  <h3 className={`${labelCls} mt-6`}>Preset themes</h3>
                  <div className="flex flex-wrap gap-3">
                    {PRESETS.map((p) => {
                      const active = draft.primary.toLowerCase() === p.primary && draft.accent.toLowerCase() === p.accent && draft.bg.toLowerCase() === p.bg;
                      return (
                        <button key={p.name} type="button" aria-pressed={active}
                          onClick={() => set({ primary: p.primary, accent: p.accent, bg: p.bg, ink: p.ink, bgDarkness: 50 })}
                          className={`flex items-center gap-2.5 rounded-full border py-2 pl-2 pr-4 text-sm font-semibold transition ${active ? "border-[var(--accent)] glow-shadow tint-strong" : "border-[var(--line)] hover:border-[var(--accent)]"}`}>
                          <span className="h-8 w-8 rounded-full border border-white/25" style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.accent})` }} aria-hidden="true" />
                          {p.name}
                          {active && <Check size={15} className="text-[var(--accent)]" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 divide-y divide-[var(--line)]">
                    <ColorRow label="Primary colour" desc="Buttons, gradients and card glows start here." value={draft.primary} onChange={(v) => set({ primary: v })} />
                    <ColorRow label="Accent / glow colour" desc="Gradient end, headings, cursor trail and highlights." value={draft.accent} onChange={(v) => set({ accent: v })} />
                    <ColorRow label="Background colour" desc="The page behind everything." value={draft.bg} onChange={(v) => set({ bg: v })} />
                    <ColorRow label="Text colour" desc="Main reading text; softer shades are mixed from it." value={draft.ink} onChange={(v) => set({ ink: v })} />
                  </div>

                  <div className="mt-2 border-t border-[var(--line)] pt-5">
                    <label className={labelCls} htmlFor="bg-darkness">Background darkness — {draft.bgDarkness}%</label>
                    <input id="bg-darkness" type="range" min={0} max={100} className="w-full max-w-md" value={draft.bgDarkness}
                      onChange={(e) => set({ bgDarkness: Number(e.target.value) })} />
                    <p className="mt-1 text-sm text-[var(--muted)]">50% is exactly the background colour above; slide right for darker, left for lighter.</p>
                  </div>

                  <div className="tint mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--line)] px-5 py-4">
                    <span className="font-display text-2xl italic"><Heading text="Preview heading" /></span>
                    <span className="btn-grad rounded-full px-5 py-2.5 text-sm font-semibold">Preview button</span>
                    <span className="text-sm text-[var(--muted)]">Move your mouse — the cursor glow uses the accent colour.</span>
                  </div>

                  {saveBar("Save colours")}
                  <div className="mt-4">
                    <button disabled={busy} onClick={() => set({ primary: PRESETS[0].primary, accent: PRESETS[0].accent, bg: PRESETS[0].bg, ink: PRESETS[0].ink, bgDarkness: 50 })}
                      className="flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] transition hover:brightness-125 disabled:opacity-50">
                      <RotateCcw size={15} /> Back to the original purple (then Save)
                    </button>
                  </div>
                </div>
              )}

              {tab === "texts" && (
                <div className="glass card-shadow mt-6 rounded-3xl p-6 sm:p-8">
                  <h2 className="text-lg font-bold">All portfolio texts</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">Every word on the site lives here. Headings colour their last word with the theme gradient.</p>
                  {TEXT_GROUPS.map((group) => (
                    <div key={group.title} className="mt-8">
                      <h3 className="font-display text-xl italic"><Heading text={group.title} /></h3>
                      <div className="mt-4 grid gap-5 sm:grid-cols-2">
                        {group.fields.map((f) => (
                          <div key={f.key} className={f.wide ? "sm:col-span-2" : ""}>
                            <label className={labelCls} htmlFor={`t-${f.key}`}>{f.label}</label>
                            {f.rows ? (
                              <textarea id={`t-${f.key}`} rows={f.rows} className={inputCls} placeholder={f.placeholder}
                                value={String(draft[f.key])} onChange={(e) => set({ [f.key]: e.target.value } as Partial<Settings>)} />
                            ) : (
                              <input id={`t-${f.key}`} className={inputCls} placeholder={f.placeholder}
                                value={String(draft[f.key])} onChange={(e) => set({ [f.key]: e.target.value } as Partial<Settings>)} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  {saveBar("Save texts")}
                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-5">
                    {(draft.intro || draft.about) && (
                      <button disabled={busy} onClick={() => set({ intro: "", about: "" })} className="flex items-center gap-1.5 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold text-red-200 transition hover:border-red-400 disabled:opacity-50">
                        <Eraser size={15} /> Clear intro &amp; about
                      </button>
                    )}
                    <DangerButton label="Reset texts to defaults" confirmText="Reset all texts to the original defaults? Unsaved colour changes will be discarded." confirmLabel="Yes, reset texts"
                      busy={busy} onConfirm={resetTexts} icon={<RotateCcw size={15} />} />
                  </div>
                  <p className="mt-3 text-xs text-[var(--faint)]">Clearing edits the draft only — press Save texts to publish it, or Cancel changes to undo. Resetting texts saves immediately and keeps your saved colours.</p>
                </div>
              )}

              {tab === "sections" && (
                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <div className="glass card-shadow rounded-3xl p-6 sm:p-8">
                    <h2 className="text-lg font-bold">Sections</h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">Hidden sections also leave the navigation menu.</p>
                    <div className="mt-2 divide-y divide-[var(--line)]">
                      <Toggle label={`${draft.navAbout || "About"} section`} value={draft.showAbout} onChange={(v) => set({ showAbout: v })} />
                      <Toggle label={`${draft.navSkills || "Skills"} section`} value={draft.showSkills} onChange={(v) => set({ showSkills: v })} />
                      <Toggle label={`${draft.navProjects || "Projects"} section`} value={draft.showProjects} onChange={(v) => set({ showProjects: v })} />
                      <Toggle label={`${draft.navGallery || "Gallery"} section`} value={draft.showGallery} onChange={(v) => set({ showGallery: v })} />
                      <Toggle label={`${draft.navContact || "Contact"} section`} desc="Hiding this also hides the message form." value={draft.showContact} onChange={(v) => set({ showContact: v })} />
                    </div>
                  </div>
                  <div className="glass card-shadow rounded-3xl p-6 sm:p-8">
                    <h2 className="text-lg font-bold">Effects</h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">Motion and glow, your way. Effects preview here instantly.</p>
                    <div className="mt-2 divide-y divide-[var(--line)]">
                      <Toggle label="Animated cursor" desc="Glowing dot, trailing ring and sparkle trail (mouse devices)." value={draft.cursorOn} onChange={(v) => set({ cursorOn: v })} />
                      <Toggle label="3D tilt cards" desc="Cards lean toward the mouse with a light glare." value={draft.tiltOn} onChange={(v) => set({ tiltOn: v })} />
                    </div>
                    <div className="mt-4">
                      <label className={labelCls} htmlFor="glow">Glow intensity — {draft.glow}%</label>
                      <input id="glow" type="range" min={0} max={100} className="w-full" value={draft.glow}
                        onChange={(e) => set({ glow: Number(e.target.value) })} />
                      <p className="mt-1 text-sm text-[var(--muted)]">Controls button shadows, background light blobs and the cursor glow.</p>
                    </div>
                  </div>
                  <div className="lg:col-span-2">{saveBar("Save sections & effects")}</div>
                </div>
              )}

              {tab === "gallery" && (
                <div className="mt-6">
                  <div className="glass rounded-3xl p-6">
                    <h2 className="flex items-center gap-2 text-lg font-bold"><Plus size={18} className="text-[var(--accent)]" /> Add a photo</h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">Upload a JPG, PNG, WEBP or GIF from your device. Photos are saved with your gallery record.</p>
                    <div className="mt-5 space-y-4">
                      <div>
                        <label className={labelCls} htmlFor="gallery-upload">Choose image file</label>
                        <input id="gallery-upload" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className={inputCls}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 2 * 1024 * 1024) { fail(new Error("Please choose an image smaller than 2 MB.")); e.target.value = ""; return; }
                            const reader = new FileReader();
                            reader.onload = () => setNewPhoto((old) => ({ ...old, image: String(reader.result || "") }));
                            reader.onerror = () => fail(new Error("Could not read that image file."));
                            reader.readAsDataURL(file);
                          }} />
                        {typeof newPhoto.image === "string" && <img src={newPhoto.image} alt="Selected upload preview" className="mt-3 max-h-48 rounded-xl object-contain" />}
                      </div>
                      <div><label className={labelCls} htmlFor="g-caption">Caption</label>
                        <input id="g-caption" className={inputCls} placeholder="e.g. Behind the scenes" value={newPhoto.caption} onChange={(e) => setNewPhoto({ ...newPhoto, caption: e.target.value })} /></div>
                      <button disabled={busy} onClick={addPhoto} className={saveBtnCls}><Plus size={16} /> Add photo to gallery</button>
                    </div>
                  </div>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Photos on the portfolio ({gallery.length})</h2>
                    {gallery.length > 0 && (
                      <DangerButton label="Remove all photos" confirmText={`Remove all ${gallery.length} photos?`} confirmLabel="Yes, remove all"
                        busy={busy} onConfirm={() => removeAll("gallery", gallery, "photos", "Gallery cleared — all photos removed.")} />
                    )}
                  </div>
                  {gallery.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--faint)]">No photos — the public gallery is empty. Add one above.</p>
                  ) : (
                    <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {gallery.map((g) => (
                        <GalleryEditor key={g.id} item={g} busy={busy}
                          onSave={(v) => saveItem("gallery", g, v, `Photo “${v.caption}” saved.`)}
                          onDelete={() => deleteItem("gallery", g, `Photo “${g.caption}” removed from the gallery.`)} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "projects" && (
                <div className="mt-6">
                  <div className="glass rounded-3xl p-6">
                    <h2 className="flex items-center gap-2 text-lg font-bold"><Plus size={18} className="text-[var(--accent)]" /> Add a project</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div><label className={labelCls} htmlFor="pr-title">Project title</label>
                        <input id="pr-title" className={inputCls} placeholder="e.g. Neon Music Player" value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })} /></div>
                      <div><label className={labelCls} htmlFor="pr-tag">Tag</label>
                        <input id="pr-tag" className={inputCls} placeholder="e.g. React · 3D" value={newProject.tag} onChange={(e) => setNewProject({ ...newProject, tag: e.target.value })} /></div>
                      <div className="sm:col-span-2"><label className={labelCls} htmlFor="pr-desc">Description</label>
                        <textarea id="pr-desc" rows={3} className={inputCls} placeholder="What did you build?" value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} /></div>
                    </div>
                    <div className="mt-5">
                      <ImagePicker label="Project image" value={newProject.image} onChange={(i) => setNewProject({ ...newProject, image: i })}
                        images={PROJECT_IMAGES} names={PROJECT_IMAGE_NAMES} containFrom={POSTER_START} />
                    </div>
                    <div className="mt-5">
                      <span className={labelCls}>Re-add a poster</span>
                      <div className="flex flex-wrap gap-2">
                        {POSTER_PRESETS.map((p) => (
                          <button key={p.image} type="button" onClick={() => setNewProject({ ...p })}
                            aria-pressed={newProject.image === p.image && newProject.title === p.title}
                            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${newProject.image === p.image && newProject.title === p.title ? "border-[var(--accent)] tint-strong" : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"}`}>
                            {p.title}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-[var(--muted)]">Tap a poster to fill this form with its title, description and image, then press Add project.</p>
                    </div>
                    <button disabled={busy} onClick={addProject} className={`${saveBtnCls} mt-5`}><Plus size={16} /> Add project</button>
                  </div>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Projects on the portfolio ({projects.length})</h2>
                    {projects.length > 0 && (
                      <DangerButton label="Remove all projects" confirmText={`Remove all ${projects.length} projects?`} confirmLabel="Yes, remove all"
                        busy={busy} onConfirm={() => removeAll("projects", projects, "projects", "Projects cleared — all projects removed.")} />
                    )}
                  </div>
                  {projects.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--faint)]">No projects — add one above.</p>
                  ) : (
                    <div className="mt-4 grid gap-5 lg:grid-cols-2">
                      {projects.map((p) => (
                        <ProjectEditor key={p.id} project={p} busy={busy}
                          onSave={(v) => saveItem("projects", p, v, `Project “${v.title}” saved.`)}
                          onDelete={() => deleteItem("projects", p, `Project “${p.title}” removed.`)} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "skills" && (
                <div className="mt-6">
                  <div className="glass rounded-3xl p-6">
                    <h2 className="flex items-center gap-2 text-lg font-bold"><Plus size={18} className="text-[var(--accent)]" /> Add a skill</h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div><label className={labelCls} htmlFor="sk-name">Skill name</label>
                        <input id="sk-name" className={inputCls} placeholder="e.g. Video Editing" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} /></div>
                      <div>
                        <label className={labelCls} htmlFor="sk-level">Level — {newSkill.level}%</label>
                        <input id="sk-level" type="range" min={0} max={100} className="w-full" value={newSkill.level}
                          onChange={(e) => setNewSkill({ ...newSkill, level: Number(e.target.value) })} />
                      </div>
                      <div className="sm:col-span-2"><label className={labelCls} htmlFor="sk-note">Note</label>
                        <textarea id="sk-note" rows={2} className={inputCls} placeholder="What does this skill look like in your work?" value={newSkill.note} onChange={(e) => setNewSkill({ ...newSkill, note: e.target.value })} /></div>
                    </div>
                    <button disabled={busy} onClick={addSkill} className={`${saveBtnCls} mt-5`}><Plus size={16} /> Add skill</button>
                  </div>
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Skills on the portfolio ({skills.length})</h2>
                    {skills.length > 0 && (
                      <DangerButton label="Remove all skills" confirmText={`Remove all ${skills.length} skills?`} confirmLabel="Yes, remove all"
                        busy={busy} onConfirm={() => removeAll("skills", skills, "skills", "Skills cleared — all skills removed.")} />
                    )}
                  </div>
                  {skills.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--faint)]">No skills — add one above.</p>
                  ) : (
                    <div className="mt-4 grid gap-5 lg:grid-cols-2">
                      {skills.map((sk) => (
                        <SkillEditor key={sk.id} skill={sk} busy={busy}
                          onSave={(v) => saveItem("skills", sk, v, `Skill “${v.name}” saved.`)}
                          onDelete={() => deleteItem("skills", sk, `Skill “${sk.name}” removed.`)} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "messages" && (
                <div className="mt-6">
                  <h2 className="text-lg font-bold">Messages received ({messages.length})</h2>
                  {messages.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--faint)]">No messages yet — notes from the contact form land here.</p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {messages.map((m) => (
                        <li key={m.id} className="glass flex flex-wrap items-start justify-between gap-3 rounded-3xl px-5 py-4">
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold [overflow-wrap:anywhere]">{m.value.name || "Anonymous"}</span>
                            <span className="mt-1 block text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{m.value.message || ""}</span>
                          </span>
                          <DeleteButton label="this message" busy={busy} onDelete={() => deleteMessage(m.id)} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {tab === "danger" && (
                <div className="mt-6 rounded-3xl border border-red-400/40 bg-red-500/[0.06] p-6 shadow-[0_30px_60px_-25px_rgba(220,38,38,.45)] sm:p-8">
                  <h2 className="flex items-center gap-2 text-lg font-bold">
                    <AlertTriangle size={19} className="text-red-300" /> Danger Zone
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                    These actions change the live portfolio for everyone and can't be undone. Each one asks for confirmation first, and the public site updates as soon as it saves.
                  </p>
                  <div className="mt-4 divide-y divide-[var(--line)]">
                    {dangerRows.map((row) => (
                      <div key={row.title} className="flex flex-wrap items-center justify-between gap-4 py-5">
                        <div className="min-w-0 max-w-xl">
                          <h3 className="font-bold">{row.title}</h3>
                          <p className="mt-1 text-sm text-[var(--muted)]">{row.desc}</p>
                        </div>
                        {row.empty ? (
                          <span className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--faint)]">{row.emptyLabel}</span>
                        ) : (
                          <DangerButton label={row.label} confirmText={row.confirmText} confirmLabel={row.confirmLabel}
                            busy={busy} onConfirm={row.action} icon={row.icon} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : (
            <>
              {/* ---------- HERO ---------- */}
              <section className="grid items-center gap-10 pb-16 pt-12 lg:grid-cols-[1.05fr_.95fr] lg:pt-20">
                <div>
                  {s.heroBadge && (
                    <p className="tint inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                      <MousePointer2 size={13} /> <span className="[overflow-wrap:anywhere]">{s.heroBadge}</span>
                    </p>
                  )}
                  <h1 className="mt-6 text-[clamp(2.6rem,8vw,5.2rem)] font-black leading-[0.98] tracking-tight [overflow-wrap:anywhere]">
                    {firstName}
                    {restName && <><br /><span className="text-gradient font-display italic font-bold">{restName}</span></>}
                  </h1>
                  <p className="mt-4 text-xl font-semibold text-[var(--accent)] [overflow-wrap:anywhere]">{s.title}</p>
                  {s.intro && <p className="mt-3 max-w-lg text-base leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">{s.intro}</p>}
                  <div className="mt-8 flex flex-wrap gap-3">
                    {s.heroBtn1 && (
                      <button onClick={() => go(heroTarget1)} className="btn-grad flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition">
                        {s.heroBtn1} <ArrowDown size={17} />
                      </button>
                    )}
                    {s.heroBtn2 && (
                      <button onClick={() => go(heroTarget2)} className="rounded-full border border-[var(--line)] px-7 py-3.5 font-semibold transition hover:border-[var(--accent)] hover:bg-[var(--surface2)]">
                        {s.heroBtn2}
                      </button>
                    )}
                  </div>
                  <div className="mt-10 flex flex-wrap gap-6 text-sm text-[var(--faint)]">
                    <span className="flex items-center gap-2"><Cuboid size={16} className="text-[var(--accent)]" /> 3D interfaces</span>
                    <span className="flex items-center gap-2"><Layers size={16} className="text-[var(--accent)]" /> Parallax depth</span>
                    <span className="flex items-center gap-2"><Code2 size={16} className="text-[var(--accent)]" /> Creative code</span>
                  </div>
                </div>

                <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                  <div className="animate-spin-slow pointer-events-none absolute -right-4 -top-8 h-28 w-28 rounded-full border border-dashed border-[var(--line)]" aria-hidden="true" />
                  <Tilt max={9}>
                    <div className="glass deep-shadow relative overflow-hidden rounded-[2rem] p-3">
                      <img src={heroImg} alt="Purple 3D abstract artwork" className="aspect-[4/5] w-full rounded-[1.6rem] object-cover sm:aspect-[5/5]" />
                      {(s.heroCardTitle || s.heroCardSub) && (
                        <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between gap-3" style={{ transform: "translateZ(45px)" }}>
                          <div className="rounded-2xl bg-black/55 px-4 py-3 text-white backdrop-blur-md">
                            {s.heroCardTitle && <p className="font-display text-lg italic [overflow-wrap:anywhere]">{s.heroCardTitle}</p>}
                            {s.heroCardSub && <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)] [overflow-wrap:anywhere]">{s.heroCardSub}</p>}
                          </div>
                          <span className="btn-grad grid h-11 w-11 shrink-0 place-items-center rounded-full">
                            <Sparkles size={19} />
                          </span>
                        </div>
                      )}
                    </div>
                  </Tilt>
                  <div className="animate-floaty absolute -left-3 top-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 px-4 py-3 shadow-xl backdrop-blur sm:-left-8" style={{ "--r": "-4deg" } as React.CSSProperties}>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--faint)]">Speciality</p>
                    <p className="font-bold">Animated cursors</p>
                  </div>
                  <div className="animate-floaty absolute -right-2 bottom-16 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 px-4 py-3 shadow-xl backdrop-blur sm:-right-6" style={{ "--r": "3deg", animationDelay: "1.4s" } as React.CSSProperties}>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--faint)]">Theme</p>
                    <p className="font-bold text-[var(--accent)]">Deep colour 3D</p>
                  </div>
                </div>
              </section>

              {marqueeWords.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-[var(--line)] py-4 font-display text-base italic text-[var(--accent)] sm:text-lg" aria-hidden="true">
                  {marqueeWords.map((w) => (
                    <span key={w} className="flex items-center gap-6">{w} <Sparkles size={14} /></span>
                  ))}
                </div>
              )}

              {/* ---------- ABOUT ---------- */}
              {s.showAbout && (
                <section id="about" className="reveal grid items-center gap-10 py-20 lg:grid-cols-2">
                  <Tilt max={7} className="order-2 lg:order-1">
                    <div className="card-shadow relative overflow-hidden rounded-[2rem] border border-[var(--line)]">
                      <img src={img2} alt="Creative workspace artwork" className="aspect-[4/3] w-full object-cover" />
                      <span className="absolute left-5 top-5 rounded-full bg-black/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">Workspace</span>
                    </div>
                  </Tilt>
                  <div className="order-1 lg:order-2">
                    <h2 className="font-display text-4xl italic sm:text-5xl"><Heading text={s.aboutHeading} /></h2>
                    {s.about && <p className="mt-5 leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">{s.about}</p>}
                    <div className="mt-7 grid grid-cols-3 gap-3 text-center">
                      {[["3D", "First design"], ["100%", "Colour energy"], ["∞", "Curiosity"]].map(([big, small]) => (
                        <div key={small} className="glass rounded-2xl px-2 py-4">
                          <p className="font-display text-2xl italic text-[var(--accent)]">{big}</p>
                          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[var(--faint)]">{small}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* ---------- SKILLS ---------- */}
              {s.showSkills && (
                <section id="skills" className="reveal py-10">
                  <h2 className="font-display text-4xl italic sm:text-5xl"><Heading text={s.skillsHeading} /></h2>
                  {activeSkill ? (
                    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.9fr]">
                      <div className="flex flex-wrap content-start gap-2.5">
                        {skills.map((sk, i) => (
                          <button key={sk.id} onClick={() => setSkill(i)}
                            className={`rounded-full px-5 py-3 text-sm font-semibold transition [overflow-wrap:anywhere] ${activeSkill.id === sk.id ? "btn-grad" : "border border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"}`}>
                            {sk.name}
                          </button>
                        ))}
                      </div>
                      <Tilt max={6}>
                        <div className="glass card-shadow h-full rounded-3xl p-7">
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="text-xl font-bold [overflow-wrap:anywhere]">{activeSkill.name}</h3>
                            <span className="font-display text-4xl italic text-[var(--accent)]">{activeSkill.level}%</span>
                          </div>
                          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/40">
                            <div className="h-full rounded-full transition-all duration-700"
                              style={{ width: `${activeSkill.level}%`, background: "linear-gradient(92deg, var(--primary), var(--primary2))" }} />
                          </div>
                          <p className="mt-4 text-[var(--muted)] [overflow-wrap:anywhere]">{activeSkill.note}</p>
                        </div>
                      </Tilt>
                    </div>
                  ) : (
                    <EmptyState icon={<Sparkles size={24} />} title="No skills listed yet" text="Skills will appear here once they're added in the admin panel." />
                  )}
                </section>
              )}

              {/* ---------- PROJECTS ---------- */}
              {s.showProjects && (
                <section id="projects" className="reveal py-20">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <h2 className="font-display text-4xl italic sm:text-5xl"><Heading text={s.projectsHeading} /></h2>
                    <button onClick={() => openAdmin("projects")} className="flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:brightness-125">
                      Manage in admin <ArrowUpRight size={16} />
                    </button>
                  </div>
                  {projects.length === 0 ? (
                    <EmptyState icon={<Cuboid size={24} />} title="No projects yet" text="New work will land here soon — check back for the next build." />
                  ) : (
                    <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {projects.map((p) => {
                        const imageIndex = p.image % PROJECT_IMAGES.length;
                        const isPoster = imageIndex >= POSTER_START;
                        return (
                          <Tilt key={p.id} max={8}>
                            <article className="group card-shadow flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)]/70">
                              <button type="button" onClick={() => setProjectLightbox(p)} aria-label={`Open ${p.title} full view`}
                                className="relative block w-full shrink-0 overflow-hidden text-left">
                                <img src={PROJECT_IMAGES[imageIndex]} alt={p.title}
                                  className={`w-full transition duration-500 group-hover:scale-105 ${isPoster ? "aspect-[4/5] bg-black/50 object-contain" : "aspect-[4/5] object-cover"}`} />
                                <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
                                  Tap to enlarge
                                </span>
                              </button>
                              <div className="p-6" style={{ transform: "translateZ(30px)" }}>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)] [overflow-wrap:anywhere]">{p.tag}</p>
                                <h3 className="mt-2 text-lg font-bold [overflow-wrap:anywhere]">{p.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] [overflow-wrap:anywhere]">{p.description}</p>
                              </div>
                            </article>
                          </Tilt>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* ---------- GALLERY ---------- */}
              {s.showGallery && (
                <section id="gallery" className="reveal py-10">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <h2 className="font-display text-4xl italic sm:text-5xl"><Heading text={s.galleryHeading} /></h2>
                    <button onClick={() => openAdmin("gallery")} className="flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:brightness-125">
                      Add or remove photos <ArrowUpRight size={16} />
                    </button>
                  </div>
                  {s.galleryText && <p className="mt-3 max-w-xl text-sm text-[var(--muted)] [overflow-wrap:anywhere]">{s.galleryText}</p>}
                  {gallery.length === 0 ? (
                    <EmptyState icon={<ImageIcon size={24} />} title="The gallery is empty" text="Photos will appear here once they're added in the admin panel." />
                  ) : (
                    <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-3">
                      {gallery.map((g, i) => (
                        <Tilt key={g.id} max={9} className={i % 3 === 1 ? "lg:translate-y-6" : ""}>
                          <button onClick={() => setLightbox(g)} className="group card-shadow relative block h-full w-full overflow-hidden rounded-3xl border border-[var(--line)] text-left" aria-label={`Open ${g.caption}`}>
                            <img src={(typeof g.image === "string" ? g.image : IMAGES[g.image % IMAGES.length])} alt={g.caption} className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-110 sm:aspect-square" style={{ objectPosition: g.pos }} />
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-4 pt-12 text-white">
                              <span className="block font-display text-lg italic [overflow-wrap:anywhere]">{g.caption}</span>
                              <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">Tap to enlarge</span>
                            </span>
                          </button>
                        </Tilt>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ---------- CONTACT ---------- */}
              {s.showContact && (
                <section id="contact" className="reveal py-20">
                  <Tilt max={4}>
                    <div className="glass deep-shadow relative overflow-hidden rounded-[2rem] p-7 sm:p-12">
                      <img src={img3} alt="" aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full object-cover opacity-30 blur-[1px]" />
                      <div className="relative grid gap-10 lg:grid-cols-2">
                        <div>
                          <h2 className="font-display text-4xl italic leading-tight sm:text-5xl"><Heading text={s.contactHeading} /></h2>
                          {s.contactText && <p className="mt-4 max-w-md text-[var(--muted)] [overflow-wrap:anywhere]">{s.contactText}</p>}
                          <p className="mt-6 text-sm text-[var(--faint)] [overflow-wrap:anywhere]">{s.name} · {s.title}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {s.email && (
                              <a href={`mailto:${s.email}`} className="tint inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]">
                                <Mail size={15} className="shrink-0" /> <span className="[overflow-wrap:anywhere]">{s.email}</span>
                              </a>
                            )}
                            {s.phone && (
                              <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`} className="tint inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]">
                                <Phone size={15} className="shrink-0" /> <span className="[overflow-wrap:anywhere]">{s.phone}</span>
                              </a>
                            )}
                            {s.location && (
                              <span className="tint inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold">
                                <MapPin size={15} className="shrink-0 text-[var(--accent)]" /> <span className="[overflow-wrap:anywhere]">{s.location}</span>
                              </span>
                            )}
                            {s.socialLabel && (
                              <span className="tint inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold">
                                <Sparkles size={15} className="shrink-0 text-[var(--accent)]" /> <span className="[overflow-wrap:anywhere]">{s.socialLabel}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div><label className={labelCls} htmlFor="c-name">Your name</label>
                            <input id="c-name" className={inputCls} placeholder="Who's writing?" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
                          <div><label className={labelCls} htmlFor="c-msg">Message</label>
                            <textarea id="c-msg" rows={4} className={inputCls} placeholder="Tell me about your idea…" value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} /></div>
                          <button disabled={busy} onClick={sendMessage} className="btn-grad flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition disabled:opacity-50">
                            <Send size={16} /> {busy ? "Sending…" : "Send message"}
                          </button>
                          {contactMsg && <p className="text-sm text-[var(--accent)]" role="status">{contactMsg}</p>}
                        </div>
                      </div>
                    </div>
                  </Tilt>
                </section>
              )}
            </>
          )}

          <footer className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] py-8 text-sm text-[var(--faint)]">
            <span className="[overflow-wrap:anywhere]">© {new Date().getFullYear()} {s.footer}</span>
            <span className="ml-auto flex items-center gap-4">
              <span className="hidden sm:inline">Psst — Ctrl + Shift + A opens the admin login</span>
              <button onClick={() => (view === "site" ? openAdmin() : logout())} className="flex items-center gap-1.5 rounded-full border border-[var(--line)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:border-[var(--accent)]">
                <Lock size={13} /> {s.navAdmin}
              </button>
            </span>
          </footer>
        </main>
      </TiltContext.Provider>

      {lightbox && gallery.length > 0 && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/90 px-4 pb-8 pt-[max(1rem,var(--safe-area-inset-top))] text-white backdrop-blur-md" role="dialog" aria-modal="true" aria-label={lightbox.caption}
          style={themeVars(s)}>
          <div className="flex min-h-full items-center justify-center">
            <figure className="w-full max-w-3xl">
              <div className="mb-4 flex items-center justify-between gap-3">
                <figcaption className="font-display text-2xl italic [overflow-wrap:anywhere]">{lightbox.caption}</figcaption>
                <button onClick={() => setLightbox(null)} aria-label="Close" className="tint grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] transition hover:border-[var(--accent)]">
                  <X size={20} />
                </button>
              </div>
              <img src={(typeof lightbox.image === "string" ? lightbox.image : IMAGES[lightbox.image % IMAGES.length])} alt={lightbox.caption} className="max-h-[calc(100dvh-var(--safe-area-inset-top)-9rem)] w-full rounded-3xl border border-[var(--line)] object-contain"
                style={{ boxShadow: `0 40px 90px ${rgba(s.primary, 0.35 + (s.glow / 100) * 0.3)}` }} />
              <div className="mt-5 flex justify-between gap-3">
                <button className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold" onClick={() => { const i = gallery.findIndex((g) => g.id === lightbox.id); setLightbox(gallery[(i - 1 + gallery.length) % gallery.length]); }}>← Previous</button>
                <button className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold" onClick={() => { const i = gallery.findIndex((g) => g.id === lightbox.id); setLightbox(gallery[(i + 1) % gallery.length]); }}>Next →</button>
              </div>
            </figure>
          </div>
        </div>
      )}

      {projectLightbox && projects.length > 0 && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/90 px-4 pb-8 pt-[max(1rem,var(--safe-area-inset-top))] text-white backdrop-blur-md" role="dialog" aria-modal="true" aria-label={projectLightbox.title}
          style={themeVars(s)}>
          <div className="flex min-h-full items-center justify-center">
            <figure className="w-full max-w-2xl">
              <div className="mb-4 flex items-start justify-between gap-3">
                <figcaption className="min-w-0">
                  <span className="block font-display text-2xl italic [overflow-wrap:anywhere]">{projectLightbox.title}</span>
                  {projectLightbox.description && (
                    <span className="mt-1 block text-sm text-white/70 [overflow-wrap:anywhere]">{projectLightbox.description}</span>
                  )}
                </figcaption>
                <button onClick={() => setProjectLightbox(null)} aria-label="Close" className="tint grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] transition hover:border-[var(--accent)]">
                  <X size={20} />
                </button>
              </div>
              <img src={PROJECT_IMAGES[projectLightbox.image % PROJECT_IMAGES.length]} alt={projectLightbox.title}
                className="mx-auto max-h-[calc(100dvh-var(--safe-area-inset-top)-11rem)] w-auto max-w-full rounded-3xl border border-[var(--line)] object-contain"
                style={{ boxShadow: `0 40px 90px ${rgba(s.primary, 0.35 + (s.glow / 100) * 0.3)}` }} />
              <div className="mt-5 flex justify-between gap-3">
                <button className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold" onClick={() => { const i = projects.findIndex((p) => p.id === projectLightbox.id); setProjectLightbox(projects[(i - 1 + projects.length) % projects.length]); }}>← Previous</button>
                <button className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold" onClick={() => { const i = projects.findIndex((p) => p.id === projectLightbox.id); setProjectLightbox(projects[(i + 1) % projects.length]); }}>Next →</button>
              </div>
            </figure>
          </div>
        </div>
      )}
    </div>
  );
}
