import React, { useState, useMemo, useEffect } from "react";
import {
  Bell, Heart, Calendar, MapPin, Star, Check, X, ChevronRight, ChevronLeft,
  Search, Camera, Utensils, Car, Flower2, Brush, Music, Building2, Users,
  Wallet, ListChecks, LogOut, Plus, Clock, ShieldCheck, Ban, Trash2,
  MessageCircle, ArrowLeft, Sparkles, Eye, CircleAlert, PartyPopper, User, Phone
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { db } from "./firebase";
import {
  collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, getDocs, writeBatch,
} from "firebase/firestore";

/* ------------------------------------------------------------------ */
/* Design tokens & global styles                                       */
/* ------------------------------------------------------------------ */

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

    :root {
      --maroon: #7B1E2B;
      --maroon-deep: #5E1620;
      --gold: #E8A33D;
      --gold-soft: #F3D9AE;
      --ivory: #FAF6EF;
      --ivory-2: #F3EDE1;
      --charcoal: #26211C;
      --rose: #C98A8A;
      --rose-soft: #EFDCDC;
      --green: #2E7D4F;
      --green-soft: #DDEEE3;
      --amber: #B97A16;
      --amber-soft: #F7E8CC;
      --shadow: 0 6px 24px -8px rgba(94, 22, 32, 0.14);
      --shadow-sm: 0 2px 10px -3px rgba(94, 22, 32, 0.12);
    }
    * { box-sizing: border-box; }
    .swp { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; color: var(--charcoal); background: var(--ivory); min-height: 100vh; }
    .swp h1, .swp h2, .swp h3, .swp .display { font-family: 'Fraunces', Georgia, serif; }
    .swp button { font-family: inherit; cursor: pointer; }
    .swp button:focus-visible, .swp a:focus-visible, .swp input:focus-visible, .swp select:focus-visible, .swp [tabindex]:focus-visible {
      outline: 2px solid var(--gold); outline-offset: 2px; border-radius: 6px;
    }
    .swp input, .swp select, .swp textarea {
      font-family: inherit; font-size: 15px; color: var(--charcoal);
      background: #fff; border: 1.5px solid #E4DCCB; border-radius: 12px; padding: 12px 14px; width: 100%;
    }
    .swp input:focus, .swp select:focus, .swp textarea:focus { border-color: var(--gold); outline: none; }
    .swp label { font-size: 13px; font-weight: 600; color: #5b5248; display: block; margin-bottom: 6px; }

    .card { background: #fff; border: 1px solid #EEE6D6; border-radius: 16px; box-shadow: var(--shadow-sm); }
    .btn-primary { background: var(--maroon); color: #FAF6EF; border: none; border-radius: 999px; padding: 12px 22px; font-weight: 600; font-size: 15px; transition: background .15s ease, transform .15s ease; }
    .btn-primary:hover { background: var(--maroon-deep); }
    .btn-secondary { background: transparent; color: var(--maroon); border: 1.5px solid var(--maroon); border-radius: 999px; padding: 11px 20px; font-weight: 600; font-size: 15px; transition: background .15s ease; }
    .btn-secondary:hover { background: rgba(123,30,43,0.06); }
    .btn-ghost { background: transparent; border: none; color: var(--maroon); font-weight: 600; font-size: 14px; padding: 8px 10px; border-radius: 10px; }
    .btn-ghost:hover { background: rgba(123,30,43,0.06); }

    .pill { display: inline-flex; align-items: center; gap: 5px; border-radius: 999px; padding: 4px 12px; font-size: 12.5px; font-weight: 600; }
    .pill-amber { background: var(--amber-soft); color: var(--amber); }
    .pill-green { background: var(--green-soft); color: var(--green); }
    .pill-maroon { background: #EFDADD; color: var(--maroon); }
    .pill-rose { background: var(--rose-soft); color: #96504F; }
    .pill-grey { background: #EDE8DD; color: #6b6156; }

    .hover-lift { transition: transform .18s ease, box-shadow .18s ease; }
    .hover-lift:hover { transform: translateY(-3px); box-shadow: var(--shadow); }

    @keyframes riseIn { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes drawLine { from { stroke-dashoffset: 600; } to { stroke-dashoffset: 0; } }
    .reveal-1, .reveal-2, .reveal-3, .reveal-4 { opacity: 0; animation: riseIn .7s cubic-bezier(.2,.7,.2,1) forwards; }
    .reveal-1 { animation-delay: .05s; } .reveal-2 { animation-delay: .22s; }
    .reveal-3 { animation-delay: .4s; } .reveal-4 { animation-delay: .58s; }
    .mehndi-draw path { stroke-dasharray: 600; animation: drawLine 1.6s ease .3s forwards; stroke-dashoffset: 600; }

    @media (prefers-reduced-motion: reduce) {
      .reveal-1, .reveal-2, .reveal-3, .reveal-4 { animation: none; opacity: 1; }
      .mehndi-draw path { animation: none; stroke-dashoffset: 0; }
      .hover-lift, .hover-lift:hover { transform: none; transition: none; }
    }

    .progress-track { background: var(--ivory-2); border-radius: 999px; height: 9px; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 999px; transition: width .4s ease; }

    .table-wrap { overflow-x: auto; }
    .swp table { border-collapse: collapse; width: 100%; font-size: 14px; }
    .swp th { text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #857a6c; padding: 10px 12px; border-bottom: 1px solid #EEE6D6; }
    .swp td { padding: 12px; border-bottom: 1px solid #F3EDE1; }

    .cal-day { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-size: 13px; font-weight: 500; border: 1px solid transparent; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(38,33,28,0.5); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 60; }
    .modal-box { background: var(--ivory); border-radius: 20px; max-width: 480px; width: 100%; max-height: 88vh; overflow-y: auto; box-shadow: 0 24px 60px -12px rgba(38,33,28,.4); }
    @media (max-width: 560px) { .hide-sm { display: none; } }
  `}</style>
);

/* ------------------------------------------------------------------ */
/* Mehndi line — the single signature ornament                         */
/* ------------------------------------------------------------------ */

const MehndiLine = ({ width = 260, animate = false, color = "var(--gold)" }) => (
  <svg
    viewBox="0 0 300 24" width={width} height={width * 0.08} aria-hidden="true"
    className={animate ? "mehndi-draw" : ""} style={{ display: "block" }}
  >
    <path
      d="M0 12 H92 c8 0 10 -7 16 -7 s8 7 16 7 M124 12 c6 0 8 -8 14 -8 m0 0 c4 0 7 3 7 6 0 4 -3 6 -7 6 -6 0 -8 -8 -14 -8 m38 4 c-6 0 -8 8 -14 8 m0 0 c-4 0 -7 -3 -7 -6 0 -4 3 -6 7 -6 6 0 8 8 14 8 M176 12 c8 0 10 7 16 7 s8 -7 16 -7 H300 M145 5 l5 -4 5 4 -5 4 z M145 19 l5 -4 5 4 -5 4 z"
      fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
    />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const taka = (n) => "৳" + Number(n).toLocaleString("en-IN");
const WEDDING_DATE = new Date("2026-12-18T19:00:00");
const daysLeft = (d) => Math.max(0, Math.ceil((new Date(d) - new Date()) / 86400000));
const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const CATEGORY_META = {
  venue: { label: "Venue", icon: Building2, tint: "#8C4A5233" },
  photographer: { label: "Photographer", icon: Camera, tint: "#3E5C7633" },
  caterer: { label: "Caterer", icon: Utensils, tint: "#7A6B2333" },
  vehicle: { label: "Vehicle", icon: Car, tint: "#4A5D4E33" },
  decorator: { label: "Decorator", icon: Flower2, tint: "#A2564233" },
  makeup: { label: "Makeup artist", icon: Brush, tint: "#8A4E7A33" },
  music: { label: "Music / DJ", icon: Music, tint: "#54468833" },
};

const EVENTS_SEED = [
  { id: "e1", name: "Haldi", date: "2026-12-14", venue: "Rooftop, Dhanmondi home", guests: 120, budget: 250000, emoji: "🌼" },
  { id: "e2", name: "Mehendi", date: "2026-12-15", venue: "Gulshan Club lawn", guests: 200, budget: 450000, emoji: "🌿" },
  { id: "e3", name: "Wedding", date: "2026-12-18", venue: "Sena Kunja, Dhaka Cantonment", guests: 550, budget: 1800000, emoji: "💍" },
  { id: "e4", name: "Reception", date: "2026-12-20", venue: "Le Méridien Grand Ballroom", guests: 600, budget: 2200000, emoji: "🎉" },
];

const VENDORS_SEED = [
  {
    id: "v1", name: "Shonar Bangla Convention Hall", category: "venue", location: "Bashundhara, Dhaka",
    priceMin: 350000, priceMax: 900000, rating: 4.8, views: 1240, status: "approved", owner: "Mahmud Hasan",
    phone: "+880 17 1234 5601", palette: ["#7B1E2B", "#A44A57"],
    description: "A grand pillar-free hall for up to 800 guests with in-house stage décor, bridal room, ample parking, and generator backup. Popular for Wedding and Reception nights.",
    blocked: ["2026-12-05", "2026-12-11", "2026-12-12", "2026-12-25"],
    reviews: [
      { id: "r1", by: "Nusrat & Tanvir", stars: 5, text: "Handled our 700-guest reception smoothly. The bridal room was a lifesaver.", flagged: false },
      { id: "r2", by: "Farhana A.", stars: 4, text: "Beautiful hall, though parking got tight after maghrib.", flagged: false },
    ],
  },
  {
    id: "v2", name: "Lens & Lagan Studios", category: "photographer", location: "Banani, Dhaka",
    priceMin: 80000, priceMax: 300000, rating: 4.9, views: 2310, status: "approved", owner: "Riyad Karim",
    phone: "+880 17 1234 5602", palette: ["#3E5C76", "#7595B1"],
    description: "Cinematic wedding films and candid photography. Full multi-day coverage from Haldi to Reception with two shooters, drone, and same-day edit for the reception screen.",
    blocked: ["2026-12-15", "2026-12-19"],
    reviews: [
      { id: "r3", by: "Sadia & Imran", stars: 5, text: "Our Mehendi film made everyone cry (happy tears). Worth every taka.", flagged: false },
    ],
  },
  {
    id: "v3", name: "Dhaka Biye Bari Caterers", category: "caterer", location: "Old Dhaka",
    priceMin: 650, priceMax: 1800, rating: 4.7, views: 1890, status: "approved", owner: "Selim Bepari",
    phone: "+880 17 1234 5603", palette: ["#7A6B23", "#A79A4E"],
    description: "Legendary kacchi biryani and borhani, per-plate pricing. Live roast stations, dedicated serving team, and tasting sessions before you book.",
    blocked: ["2026-12-18"],
    reviews: [
      { id: "r4", by: "Mehnaz R.", stars: 5, text: "Guests are still talking about the kacchi three months later.", flagged: false },
      { id: "r5", by: "Anonymous", stars: 1, text: "Fake review spam text here!!! visit my page", flagged: true },
    ],
  },
  {
    id: "v4", name: "Rose Petal Decor", category: "decorator", location: "Uttara, Dhaka",
    priceMin: 120000, priceMax: 700000, rating: 4.6, views: 980, status: "approved", owner: "Farzana Yasmin",
    phone: "+880 17 1234 5604", email: "farzana@rosepetaldecor.com.bd", palette: ["#A25642", "#CE8A73"],
    description: "Stage, gate, and full-venue décor with fresh flowers flown in from Jashore. Signature marigold-and-fairy-light Haldi setups and royal maroon Wedding stages.",
    blocked: ["2026-12-14", "2026-12-21"],
    reviews: [
      { id: "r6", by: "Lamia & Sajid", stars: 5, text: "The Haldi stage looked straight out of a film set.", flagged: false },
    ],
  },
  {
    id: "v5", name: "Gaaye Holud Glam by Tania", category: "makeup", location: "Dhanmondi, Dhaka",
    priceMin: 15000, priceMax: 80000, rating: 4.9, views: 3020, status: "approved", owner: "Tania Ahmed",
    phone: "+880 17 1234 5605", palette: ["#8A4E7A", "#B77FA8"],
    description: "Bridal makeup for every event look — soft-glam Haldi, traditional Mehendi, and full bridal for the big day. Trial session included in bridal packages.",
    blocked: ["2026-12-16", "2026-12-18"],
    reviews: [],
  },
  {
    id: "v6", name: "Shaadi Wheels BD", category: "vehicle", location: "Mirpur, Dhaka",
    priceMin: 8000, priceMax: 60000, rating: 4.4, views: 640, status: "approved", owner: "Jashim Uddin",
    phone: "+880 17 1234 5606", palette: ["#4A5D4E", "#7C907F"],
    description: "Decorated bridal cars — Premio, Alphard, and vintage convertibles — with uniformed chauffeurs. Flower décor matched to your stage colours.",
    blocked: [],
    reviews: [],
  },
  {
    id: "v7", name: "Baaja Beats Live", category: "music", location: "Tejgaon, Dhaka",
    priceMin: 25000, priceMax: 150000, rating: 4.5, views: 720, status: "approved", owner: "Rafi Chowdhury",
    phone: "+880 17 1234 5607", palette: ["#544688", "#8578B6"],
    description: "Dhol players for the Haldi entrance, live band for Mehendi night, and DJ + sound-light for the Reception. One crew across all your events.",
    blocked: ["2026-12-20"],
    reviews: [],
  },
  {
    id: "v8", name: "Jonaki Lights & Decor", category: "decorator", location: "Mohammadpur, Dhaka",
    priceMin: 90000, priceMax: 400000, rating: 0, views: 12, status: "pending", owner: "Shafiq Islam",
    phone: "+880 17 1234 5608", palette: ["#A25642", "#CE8A73"],
    description: "New studio specialising in fairy-light canopies and eco-friendly paper décor.",
    blocked: [], reviews: [],
  },
  {
    id: "v9", name: "Mezban Catering House", category: "caterer", location: "Chattogram (serves Dhaka)",
    priceMin: 550, priceMax: 1500, rating: 0, views: 8, status: "pending", owner: "Abul Kalam",
    phone: "+880 17 1234 5609", palette: ["#7A6B23", "#A79A4E"],
    description: "Authentic Chittagonian mezban beef and white kacchi, per plate.",
    blocked: [], reviews: [],
  },
];

const BOOKINGS_SEED = [
  { id: "b1", vendorId: "v1", eventId: "e4", type: "booking", date: "2026-12-20", status: "confirmed", amount: 750000 },
  { id: "b2", vendorId: "v4", eventId: "e1", type: "booking", date: "2026-12-14", status: "pending", amount: 180000 },
  { id: "b3", vendorId: "v2", eventId: "e3", type: "appointment", date: "2026-07-24", status: "pending", amount: 0 },
  { id: "b4", vendorId: "v3", eventId: "e3", type: "booking", date: "2026-12-18", status: "confirmed", amount: 495000 },
];

const CHECKLIST_SEED = [
  { section: "12 months before", items: [
    { id: "c1", text: "Fix wedding & reception dates with both families", done: true },
    { id: "c2", text: "Set the total budget with parents", done: true },
    { id: "c3", text: "Book the reception venue (they fill up first)", done: true },
  ]},
  { section: "6 months before", items: [
    { id: "c4", text: "Book photographer & videographer", done: true },
    { id: "c5", text: "Finalise caterer after tasting session", done: false },
    { id: "c6", text: "Book decorator for all events", done: false },
    { id: "c7", text: "Start bridal outfit shopping (lehenga, sari, sherwani)", done: false },
  ]},
  { section: "3 months before", items: [
    { id: "c8", text: "Send save-the-dates on WhatsApp", done: false },
    { id: "c9", text: "Book makeup artist & trial session", done: false },
    { id: "c10", text: "Arrange bridal car & guest transport", done: false },
  ]},
  { section: "1 month before", items: [
    { id: "c11", text: "Send digital invitations with RSVP links", done: false },
    { id: "c12", text: "Confirm guest counts with caterer", done: false },
    { id: "c13", text: "Assign tasks to helping hands", done: false },
  ]},
  { section: "Wedding week", items: [
    { id: "c14", text: "Confirm all vendor arrival times", done: false },
    { id: "c15", text: "Pack emergency kit (safety pins, tissues, glue)", done: false },
    { id: "c16", text: "Hand over payments & envelopes to trusted person", done: false },
  ]},
];

const uid = () => Math.random().toString(36).slice(2, 9);

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

const Stars = ({ value, size = 14 }) => (
  <span style={{ display: "inline-flex", gap: 2, alignItems: "center" }} aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} size={size} fill={i <= Math.round(value) ? "var(--gold)" : "none"}
        color={i <= Math.round(value) ? "var(--gold)" : "#D8CEBB"} strokeWidth={1.6} />
    ))}
  </span>
);

const StatusPill = ({ status }) => {
  const map = {
    pending: ["pill-amber", "Pending"], confirmed: ["pill-green", "Confirmed"],
    completed: ["pill-maroon", "Completed"], declined: ["pill-grey", "Declined"],
    approved: ["pill-green", "Approved"], suspended: ["pill-grey", "Suspended"],
  };
  const [cls, label] = map[status] || ["pill-grey", status];
  return <span className={`pill ${cls}`}>{label}</span>;
};

/* Vendor "photo" — warm generated art instead of stock images */
const VendorArt = ({ vendor, height = 150, radius = "14px 14px 0 0" }) => {
  const Icon = CATEGORY_META[vendor.category].icon;
  const [c1, c2] = vendor.palette;
  return (
    <div aria-hidden="true" style={{
      height, borderRadius: radius, position: "relative", overflow: "hidden",
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
    }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.18 }}>
        <defs><pattern id={`p-${vendor.id}`} width="34" height="34" patternUnits="userSpaceOnUse">
          <circle cx="17" cy="17" r="1.6" fill="#FAF6EF" />
          <path d="M0 17 Q8.5 9 17 17 T34 17" fill="none" stroke="#FAF6EF" strokeWidth="0.8" />
        </pattern></defs>
        <rect width="100%" height="100%" fill={`url(#p-${vendor.id})`} />
      </svg>
      <Icon size={40} color="#FAF6EF" strokeWidth={1.4}
        style={{ position: "absolute", bottom: 12, right: 14, opacity: 0.9 }} />
    </div>
  );
};

const Toast = ({ toast }) => !toast ? null : (
  <div role="status" style={{
    position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", zIndex: 80,
    background: "var(--charcoal)", color: "var(--ivory)", padding: "12px 20px",
    borderRadius: 999, fontSize: 14, fontWeight: 500, boxShadow: "var(--shadow)",
    display: "flex", gap: 8, alignItems: "center", maxWidth: "92vw",
  }}>
    <MessageCircle size={16} color="var(--gold)" /> {toast}
  </div>
);

/* WhatsApp send simulation */
const WhatsAppModal = ({ wa, onClose }) => !wa ? null : (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="WhatsApp message preview">
      <div style={{ background: "#075E54", color: "#fff", padding: "16px 20px", borderRadius: "20px 20px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
        <MessageCircle size={20} />
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>WhatsApp message — demo preview</div>
          <div style={{ fontSize: 12.5, opacity: 0.85 }}>To: {wa.to}</div>
        </div>
      </div>
      <div style={{ padding: 20, background: "#E5DDD5" }}>
        <div style={{ background: "#DCF8C6", borderRadius: "12px 12px 2px 12px", padding: "12px 14px", fontSize: 14, lineHeight: 1.55, whiteSpace: "pre-wrap", boxShadow: "0 1px 2px rgba(0,0,0,.12)", color: "#26211C" }}>
          {wa.message}
        </div>
        <p style={{ fontSize: 12, color: "#6b6156", marginTop: 12, marginBottom: 0 }}>
          In the live product this is sent through the WhatsApp Business API. Nothing was actually sent.
        </p>
      </div>
      <div style={{ padding: 16, textAlign: "right" }}>
        <button className="btn-primary" onClick={onClose}>Close preview</button>
      </div>
    </div>
  </div>
);

/* Notification bell + dropdown */
const NotifBell = ({ items, onClear }) => {
  const [open, setOpen] = useState(false);
  const unread = items.filter((n) => !n.read).length;
  return (
    <div style={{ position: "relative" }}>
      <button className="btn-ghost" aria-label={`Notifications, ${unread} unread`} onClick={() => { setOpen(!open); if (!open) onClear(); }}
        style={{ position: "relative", padding: 10 }}>
        <Bell size={20} />
        {unread > 0 && (
          <span style={{ position: "absolute", top: 4, right: 4, background: "var(--gold)", color: "var(--charcoal)", fontSize: 10.5, fontWeight: 700, borderRadius: 999, minWidth: 17, height: 17, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>{unread}</span>
        )}
      </button>
      {open && (
        <div className="card" style={{ position: "absolute", right: 0, top: 48, width: 320, maxWidth: "86vw", zIndex: 50, padding: 8, maxHeight: 380, overflowY: "auto" }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, padding: "8px 12px", color: "#6b6156" }}>Notifications</div>
          {items.length === 0 && <div style={{ padding: "14px 12px", fontSize: 14, color: "#857a6c" }}>Nothing yet — updates about bookings will appear here.</div>}
          {items.map((n) => (
            <div key={n.id} style={{ padding: "10px 12px", borderTop: "1px solid #F3EDE1", fontSize: 13.5, lineHeight: 1.45 }}>
              <div>{n.text}</div>
              <div style={{ fontSize: 11.5, color: "#a3988a", marginTop: 3 }}>{n.time}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* App shell with top nav */
const Shell = ({ role, page, nav, notifs, clearNotifs, logout, children }) => {
  const links = {
    couple: [["coupleDash", "Home"], ["browse", "Find vendors"], ["checklist", "Checklist"]],
    vendor: [["vendorDash", "Dashboard"]],
    admin: [["adminDash", "Admin panel"]],
  }[role] || [];
  return (
    <div>
      <header style={{ background: "rgba(250,246,239,.92)", backdropFilter: "blur(8px)", borderBottom: "1px solid #EEE6D6", position: "sticky", top: 0, zIndex: 40 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "12px 20px", display: "flex", alignItems: "center", gap: 8 }}>
          <button className="btn-ghost" onClick={() => nav(role ? links[0][0] : "landing")} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px" }}>
            <Sparkles size={18} color="var(--gold)" />
            <span className="display" style={{ fontWeight: 600, fontSize: 17, color: "var(--maroon)" }}>SmartWed</span>
          </button>
          <nav style={{ display: "flex", gap: 2, marginLeft: 10, flexWrap: "wrap" }}>
            {links.map(([key, label]) => (
              <button key={key} className="btn-ghost" onClick={() => nav(key)}
                style={{ color: page === key ? "var(--maroon)" : "#6b6156", background: page === key ? "rgba(123,30,43,.07)" : "transparent" }}>
                {label}
              </button>
            ))}
          </nav>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}>
            <NotifBell items={notifs} onClear={clearNotifs} />
            <button className="btn-ghost" onClick={() => nav("profile")} aria-label="My profile"
              style={{ display: "flex", gap: 6, alignItems: "center", color: page === "profile" ? "var(--maroon)" : "#6b6156", background: page === "profile" ? "rgba(123,30,43,.07)" : "transparent" }}>
              <User size={18} /> <span className="hide-sm">Profile</span>
            </button>
            <button className="btn-ghost" onClick={logout} aria-label="Log out" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <LogOut size={17} /> <span className="hide-sm">Log out</span>
            </button>
          </div>
        </div>
      </header>
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "26px 20px 80px" }}>{children}</main>
    </div>
  );
};

const PageTitle = ({ kicker, title, sub }) => (
  <div style={{ marginBottom: 26 }}>
    {kicker && <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--rose)", marginBottom: 6 }}>{kicker}</div>}
    <h1 style={{ fontSize: "clamp(26px, 4vw, 34px)", fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>{title}</h1>
    <MehndiLine width={190} />
    {sub && <p style={{ color: "#6b6156", marginTop: 10, marginBottom: 0, maxWidth: 640 }}>{sub}</p>}
  </div>
);

/* ------------------------------------------------------------------ */
/* Landing page                                                        */
/* ------------------------------------------------------------------ */

const Landing = ({ nav, vendors }) => {
  const featured = vendors.filter((v) => v.status === "approved").slice(0, 3);
  return (
    <div>
      <header style={{ maxWidth: 1120, margin: "0 auto", padding: "16px 20px", display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={20} color="var(--gold)" />
          <span className="display" style={{ fontWeight: 600, fontSize: 19, color: "var(--maroon)" }}>SmartWed</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button className="btn-ghost" onClick={() => nav("auth")}>Log in</button>
          <button className="btn-primary" onClick={() => nav("auth")} style={{ padding: "10px 18px" }}>Get started</button>
        </div>
      </header>

      {/* Hero */}
      <section style={{ background: "linear-gradient(180deg, #FAF6EF 0%, #F6EEDE 100%)", borderBottom: "1px solid #EEE6D6" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "58px 20px 66px", textAlign: "center" }}>
          <div className="reveal-1" style={{ fontSize: 13, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--rose)" }}>
            Bangladesh's wedding planning home
          </div>
          <h1 className="reveal-2" style={{ fontSize: "clamp(34px, 6vw, 58px)", fontWeight: 600, lineHeight: 1.12, margin: "14px auto 0", maxWidth: 760, color: "var(--maroon-deep)" }}>
            Plan every moment, from&nbsp;Haldi to&nbsp;Reception
          </h1>
          <div className="reveal-2" style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
            <MehndiLine width={280} animate />
          </div>
          <p className="reveal-3" style={{ color: "#6b6156", fontSize: 17, maxWidth: 560, margin: "18px auto 28px", lineHeight: 1.6 }}>
            Find trusted venues, photographers, caterers and more — then manage your events,
            budget, guests and helping hands in one place, together with your partner.
          </p>

          {/* Search bar */}
          <form className="reveal-3 card" onSubmit={(e) => { e.preventDefault(); nav("auth"); }}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, padding: 12, maxWidth: 780, margin: "0 auto", alignItems: "center" }}>
            <select aria-label="Event"><option>Wedding</option><option>Haldi</option><option>Mehendi</option><option>Engagement</option><option>Reception</option></select>
            <select aria-label="Category"><option>Venue</option><option>Photographer</option><option>Caterer</option><option>Decorator</option><option>Makeup artist</option><option>Vehicle</option><option>Music / DJ</option></select>
            <select aria-label="Location"><option>Dhaka</option><option>Chattogram</option><option>Sylhet</option><option>Rajshahi</option></select>
            <button className="btn-primary" type="submit" style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}>
              <Search size={17} /> Search vendors
            </button>
          </form>

          <div className="reveal-4" style={{ display: "flex", gap: 22, justifyContent: "center", marginTop: 30, flexWrap: "wrap", color: "#6b6156", fontSize: 13.5 }}>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><ShieldCheck size={15} color="var(--green)" /> Admin-verified vendors</span>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><MessageCircle size={15} color="var(--green)" /> WhatsApp updates</span>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><Wallet size={15} color="var(--green)" /> Budget in ৳, built for BD</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "54px 20px 10px" }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Everything a biye needs</h2>
        <MehndiLine width={160} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12, marginTop: 20 }}>
          {Object.entries(CATEGORY_META).map(([key, meta]) => {
            const Icon = meta.icon;
            return (
              <button key={key} className="card hover-lift" onClick={() => nav("auth")}
                style={{ padding: "18px 14px", textAlign: "center", border: "1px solid #EEE6D6" }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: meta.tint, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>
                  <Icon size={22} color="var(--maroon)" strokeWidth={1.7} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{meta.label}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured vendors */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "48px 20px 70px" }}>
        <h2 style={{ fontSize: 26, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Loved by couples in Dhaka</h2>
        <MehndiLine width={160} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16, marginTop: 20 }}>
          {featured.map((v) => (
            <div key={v.id} className="card hover-lift" style={{ overflow: "hidden" }}>
              <VendorArt vendor={v} />
              <div style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 15.5 }}>{v.name}</div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", color: "#6b6156", fontSize: 13, margin: "6px 0" }}>
                  <MapPin size={13} /> {v.location}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Stars value={v.rating} /> <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--maroon)" }}>{taka(v.priceMin)}+</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 34 }}>
          <button className="btn-secondary" onClick={() => nav("auth")}>Create your free wedding plan <ChevronRight size={15} style={{ verticalAlign: -2 }} /></button>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid #EEE6D6", padding: "26px 20px", textAlign: "center", color: "#857a6c", fontSize: 13.5 }}>
        <MehndiLine width={140} color="#D8CEBB" />
        <div style={{ marginTop: 10 }}>SmartWed — Smart Wedding Planning Platform · Dhaka, Bangladesh</div>
      </footer>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Auth (role selection + login/register)                              */
/* ------------------------------------------------------------------ */

const Auth = ({ login, nav }) => {
  const [role, setRole] = useState("couple");
  const [mode, setMode] = useState("login");
  const [side, setSide] = useState("bride");
  const roles = [
    { key: "couple", icon: Heart, title: "Couple", desc: "Plan your events, budget and guests together" },
    { key: "vendor", icon: Building2, title: "Vendor", desc: "List your business and receive bookings" },
    { key: "admin", icon: ShieldCheck, title: "Admin", desc: "Approve vendors and keep the platform safe" },
  ];
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "linear-gradient(180deg, #FAF6EF, #F4EBDC)" }}>
      <div style={{ width: "100%", maxWidth: 500 }}>
        <button className="btn-ghost" onClick={() => nav("landing")} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 10 }}>
          <ArrowLeft size={16} /> Back to home
        </button>
        <div className="card" style={{ padding: "28px 26px" }}>
          <div style={{ textAlign: "center" }}>
            <span className="display" style={{ fontSize: 24, fontWeight: 600, color: "var(--maroon-deep)" }}>Welcome to SmartWed</span>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}><MehndiLine width={170} /></div>
          </div>

          <div role="radiogroup" aria-label="Choose your role" style={{ display: "grid", gap: 8, margin: "22px 0" }}>
            {roles.map((r) => {
              const Icon = r.icon; const active = role === r.key;
              return (
                <button key={r.key} role="radio" aria-checked={active} onClick={() => setRole(r.key)}
                  style={{
                    display: "flex", gap: 12, alignItems: "center", textAlign: "left", padding: "12px 14px",
                    borderRadius: 14, border: active ? "1.5px solid var(--maroon)" : "1.5px solid #E4DCCB",
                    background: active ? "rgba(123,30,43,.05)" : "#fff",
                  }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: active ? "var(--maroon)" : "var(--ivory-2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={19} color={active ? "var(--ivory)" : "var(--maroon)"} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{r.title}</div>
                    <div style={{ fontSize: 12.5, color: "#6b6156" }}>{r.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {role !== "admin" && (
            <div style={{ display: "flex", gap: 6, background: "var(--ivory-2)", padding: 4, borderRadius: 999, marginBottom: 18 }}>
              {["login", "register"].map((m) => (
                <button key={m} onClick={() => setMode(m)} style={{
                  flex: 1, padding: "9px 0", borderRadius: 999, border: "none", fontWeight: 600, fontSize: 14,
                  background: mode === m ? "#fff" : "transparent", color: mode === m ? "var(--maroon)" : "#6b6156",
                  boxShadow: mode === m ? "var(--shadow-sm)" : "none",
                }}>{m === "login" ? "Log in" : "Register"}</button>
              ))}
            </div>
          )}

          <div style={{ display: "grid", gap: 12 }}>
            {mode === "register" && role === "couple" && (
              <div>
                <label>I am the</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {["bride", "groom"].map((s) => (
                    <button key={s} onClick={() => setSide(s)} style={{
                      flex: 1, padding: "10px 0", borderRadius: 12, fontWeight: 600, fontSize: 14, textTransform: "capitalize",
                      border: side === s ? "1.5px solid var(--maroon)" : "1.5px solid #E4DCCB",
                      background: side === s ? "rgba(123,30,43,.05)" : "#fff", color: side === s ? "var(--maroon)" : "#6b6156",
                    }}>{s}</button>
                  ))}
                </div>
              </div>
            )}
            {mode === "register" && role === "vendor" && (
              <>
                <div><label>Business name</label><input placeholder="e.g. Jonaki Lights & Decor" /></div>
                <div><label>Category</label><select>{Object.values(CATEGORY_META).map((m) => <option key={m.label}>{m.label}</option>)}<option>Other</option></select></div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div><label>Location</label><input placeholder="Uttara, Dhaka" /></div>
                  <div><label>Price range (৳)</label><input placeholder="90,000 – 4,00,000" /></div>
                </div>
              </>
            )}
            <div><label>Email</label><input type="email" placeholder="you@example.com" /></div>
            <div><label>Password</label><input type="password" placeholder="••••••••" /></div>
            {mode === "register" && role === "couple" && (
              <div><label>Partner's email (optional invite)</label><input type="email" placeholder="Link your accounts as one couple" /></div>
            )}
            <button className="btn-primary" onClick={() => login(role)} style={{ marginTop: 4 }}>
              {mode === "register" && role !== "admin" ? (role === "vendor" ? "Register — pending admin approval" : "Create couple account") : "Log in"}
            </button>
            {role !== "admin" && (
              <button className="btn-secondary" onClick={() => login(role)} style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6c-.3 1.4-1 2.5-2.2 3.3v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.2z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9C4 20.4 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.8 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V7H2.1C1.4 8.5 1 10.2 1 12s.4 3.5 1.1 5l3.7-2.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.5 2.1 15 1 12 1 7.7 1 4 3.6 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>
                Continue with Google
              </button>
            )}
            <p style={{ fontSize: 12.5, color: "#857a6c", textAlign: "center", margin: "4px 0 0" }}>
              Demo mode — any details work. You'll enter as the {role === "couple" ? "sample couple Ayesha & Rafi" : role === "vendor" ? "vendor Rose Petal Decor" : "platform admin"}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Couple dashboard                                                    */
/* ------------------------------------------------------------------ */

const CoupleDash = ({ nav, events, bookings, vendors, checklist, openVendor, coupleNames }) => {
  const dLeft = daysLeft(WEDDING_DATE);
  const allItems = checklist.flatMap((s) => s.items);
  const doneCount = allItems.filter((i) => i.done).length;
  const spent = bookings.filter((b) => b.status !== "declined").reduce((s, b) => s + b.amount, 0);
  const totalBudget = events.reduce((s, e) => s + e.budget, 0);
  const vName = (id) => vendors.find((v) => v.id === id)?.name || "Vendor";
  const eName = (id) => events.find((e) => e.id === id)?.name || "Event";

  return (
    <div>
      <PageTitle kicker={`Assalamu alaikum, ${coupleNames}`} title="Your wedding, on track"
        sub="Everything you and your partner do here stays in sync — bookings, budget and tasks update for both of you." />

      {/* Countdown + snapshot row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
        <div className="card" style={{ padding: 22, background: "linear-gradient(150deg, var(--maroon), var(--maroon-deep))", color: "var(--ivory)", border: "none", textAlign: "center" }}>
          <div style={{ fontSize: 12.5, letterSpacing: ".12em", textTransform: "uppercase", opacity: 0.85 }}>Wedding day countdown</div>
          <div className="display" style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.1, margin: "8px 0 2px", color: "var(--gold-soft)" }}>{dLeft}</div>
          <div style={{ fontSize: 14, opacity: 0.9 }}>days until {fmtDate(WEDDING_DATE)}</div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}><MehndiLine width={150} color="var(--gold)" /></div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700, fontSize: 14.5 }}><Wallet size={16} color="var(--maroon)" /> Budget snapshot</div>
          <div style={{ fontSize: 26, fontWeight: 700, margin: "10px 0 2px" }} className="display">{taka(spent)}</div>
          <div style={{ fontSize: 13, color: "#6b6156", marginBottom: 10 }}>committed of {taka(totalBudget)} planned</div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, (spent / totalBudget) * 100)}%`, background: "var(--gold)" }} /></div>
          <div style={{ fontSize: 12.5, color: "#857a6c", marginTop: 8 }}>Full budget planner arrives in Phase 2.</div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700, fontSize: 14.5 }}><ListChecks size={16} color="var(--maroon)" /> Checklist</div>
          <div style={{ fontSize: 26, fontWeight: 700, margin: "10px 0 2px" }} className="display">{doneCount} / {allItems.length}</div>
          <div style={{ fontSize: 13, color: "#6b6156", marginBottom: 10 }}>tasks completed</div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${(doneCount / allItems.length) * 100}%`, background: "var(--green)" }} /></div>
          <button className="btn-ghost" onClick={() => nav("checklist")} style={{ marginTop: 8, marginLeft: -10 }}>Open checklist <ChevronRight size={14} style={{ verticalAlign: -2 }} /></button>
        </div>
      </div>

      {/* Events timeline */}
      <h2 style={{ fontSize: 21, fontWeight: 600, margin: "34px 0 4px", color: "var(--maroon-deep)" }}>Your events</h2>
      <MehndiLine width={140} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 16 }}>
        {events.map((e) => (
          <div key={e.id} className="card hover-lift" style={{ padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <div style={{ fontSize: 26 }} aria-hidden="true">{e.emoji}</div>
              <span className="pill pill-rose">{daysLeft(e.date)} days left</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 16.5, marginTop: 8 }}>{e.name}</div>
            <div style={{ fontSize: 13, color: "#6b6156", display: "grid", gap: 4, marginTop: 6 }}>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}><Calendar size={13} /> {fmtDate(e.date)}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}><MapPin size={13} /> {e.venue}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}><Users size={13} /> ~{e.guests} guests · {taka(e.budget)}</span>
            </div>
            <button className="btn-ghost" onClick={() => nav("browse")} style={{ marginTop: 10, marginLeft: -10 }}>Find vendors <ChevronRight size={14} style={{ verticalAlign: -2 }} /></button>
          </div>
        ))}
        <button className="card hover-lift" onClick={() => nav("browse")} style={{ padding: 18, border: "1.5px dashed #D8CEBB", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: "#857a6c", minHeight: 160 }}>
          <Plus size={22} /> <span style={{ fontWeight: 600, fontSize: 14 }}>Add a custom event</span>
        </button>
      </div>

      {/* Bookings */}
      <h2 style={{ fontSize: 21, fontWeight: 600, margin: "34px 0 4px", color: "var(--maroon-deep)" }}>Bookings & appointments</h2>
      <MehndiLine width={140} />
      <div className="card table-wrap" style={{ marginTop: 16 }}>
        {bookings.length === 0 ? (
          <div style={{ padding: 28, textAlign: "center", color: "#857a6c", fontSize: 14.5 }}>
            No bookings yet — browse vendors to get started.
            <div style={{ marginTop: 12 }}><button className="btn-primary" onClick={() => nav("browse")}>Browse vendors</button></div>
          </div>
        ) : (
          <table>
            <thead><tr><th>Vendor</th><th>Event</th><th>Type</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td><button className="btn-ghost" style={{ marginLeft: -10 }} onClick={() => openVendor(b.vendorId)}>{vName(b.vendorId)}</button></td>
                  <td>{eName(b.eventId)}</td>
                  <td style={{ textTransform: "capitalize" }}>{b.type}</td>
                  <td>{fmtDate(b.date)}</td>
                  <td>{b.amount ? taka(b.amount) : "—"}</td>
                  <td><StatusPill status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Browse vendors                                                      */
/* ------------------------------------------------------------------ */

const Browse = ({ vendors, openVendor, wishlist, toggleWish }) => {
  const [cat, setCat] = useState("all");
  const [loc, setLoc] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState(0);

  const approved = vendors.filter((v) => v.status === "approved");
  const locations = [...new Set(approved.map((v) => v.location.split(",")[0].trim()))];
  const list = approved.filter((v) =>
    (cat === "all" || v.category === cat) &&
    (loc === "all" || v.location.startsWith(loc)) &&
    (!maxPrice || v.priceMin <= Number(maxPrice)) &&
    v.rating >= minRating
  );

  return (
    <div>
      <PageTitle kicker="Step 2 · Find what you need" title="Browse trusted vendors"
        sub="Every vendor here has been approved by our team. Pick a category, compare, and send a booking request." />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        <button onClick={() => setCat("all")} className="pill" style={{ border: "none", padding: "8px 16px", fontSize: 13.5, background: cat === "all" ? "var(--maroon)" : "#fff", color: cat === "all" ? "var(--ivory)" : "var(--charcoal)", boxShadow: "var(--shadow-sm)" }}>All</button>
        {Object.entries(CATEGORY_META).map(([key, meta]) => (
          <button key={key} onClick={() => setCat(key)} className="pill" style={{ border: "none", padding: "8px 16px", fontSize: 13.5, background: cat === key ? "var(--maroon)" : "#fff", color: cat === key ? "var(--ivory)" : "var(--charcoal)", boxShadow: "var(--shadow-sm)" }}>{meta.label}</button>
        ))}
      </div>

      <div className="card" style={{ padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 20 }}>
        <div><label>Location</label>
          <select value={loc} onChange={(e) => setLoc(e.target.value)}>
            <option value="all">Anywhere</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div><label>Starting price up to (৳)</label>
          <input type="number" placeholder="e.g. 200000" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        </div>
        <div><label>Minimum rating</label>
          <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
            <option value={0}>Any</option><option value={4}>4★ & up</option><option value={4.5}>4.5★ & up</option>
          </select>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card" style={{ padding: 30, textAlign: "center", color: "#857a6c" }}>
          No vendors match these filters — try widening the price limit or choosing "Anywhere".
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
          {list.map((v) => (
            <div key={v.id} className="card hover-lift" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ position: "relative" }}>
                <VendorArt vendor={v} />
                <button aria-label={wishlist.includes(v.id) ? "Remove from wishlist" : "Add to wishlist"}
                  onClick={() => toggleWish(v.id)}
                  style={{ position: "absolute", top: 10, right: 10, background: "rgba(250,246,239,.92)", border: "none", borderRadius: 999, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Heart size={17} color="var(--maroon)" fill={wishlist.includes(v.id) ? "var(--maroon)" : "none"} />
                </button>
              </div>
              <div style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
                <span className="pill pill-rose" style={{ alignSelf: "flex-start", marginBottom: 8 }}>{CATEGORY_META[v.category].label}</span>
                <div style={{ fontWeight: 700, fontSize: 15.5 }}>{v.name}</div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", color: "#6b6156", fontSize: 13, margin: "5px 0" }}><MapPin size={13} /> {v.location}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 8 }}>
                  <div><Stars value={v.rating} /><div style={{ fontSize: 12, color: "#857a6c", marginTop: 2 }}>{v.reviews.filter(r=>!r.flagged).length} reviews</div></div>
                  <div style={{ textAlign: "right", fontSize: 13.5, fontWeight: 700, color: "var(--maroon)" }}>
                    {taka(v.priceMin)}{v.category === "caterer" ? "/plate" : ""}<div style={{ fontSize: 11.5, fontWeight: 500, color: "#857a6c" }}>starting</div>
                  </div>
                </div>
                <button className="btn-secondary" style={{ marginTop: 12, padding: "9px 0", width: "100%" }} onClick={() => openVendor(v.id)}>View & book</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Availability calendar (December 2026)                               */
/* ------------------------------------------------------------------ */

const AvailabilityCalendar = ({ blocked, selected, onPick, editable, onToggle }) => {
  const year = 2026, month = 11; // December 2026
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const iso = (d) => `2026-12-${String(d).padStart(2, "0")}`;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 14.5 }}>December 2026</span>
        <span style={{ fontSize: 12, color: "#857a6c" }}>
          <span style={{ display: "inline-block", width: 10, height: 10, background: "var(--rose-soft)", borderRadius: 3, marginRight: 4 }} />booked
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 11.5, fontWeight: 700, color: "#a3988a", padding: "4px 0" }}>{d}</div>
        ))}
        {Array.from({ length: first }).map((_, i) => <div key={"x" + i} />)}
        {Array.from({ length: days }).map((_, i) => {
          const d = i + 1, dateIso = iso(d);
          const isBlocked = blocked.includes(dateIso);
          const isSel = selected === dateIso;
          return (
            <button key={d} disabled={isBlocked && !editable}
              onClick={() => (editable ? onToggle(dateIso) : onPick && onPick(dateIso))}
              aria-label={`December ${d}${isBlocked ? ", booked" : ""}`}
              className="cal-day"
              style={{
                background: isSel ? "var(--maroon)" : isBlocked ? "var(--rose-soft)" : "#fff",
                color: isSel ? "var(--ivory)" : isBlocked ? "#96504F" : "var(--charcoal)",
                border: "1px solid " + (isSel ? "var(--maroon)" : "#EEE6D6"),
                textDecoration: isBlocked && !editable ? "line-through" : "none",
                cursor: isBlocked && !editable ? "not-allowed" : "pointer",
              }}>
              {d}
            </button>
          );
        })}
      </div>
      {editable && <p style={{ fontSize: 12.5, color: "#857a6c", marginTop: 8, marginBottom: 0 }}>Tap a date to block or unblock it for bookings.</p>}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Vendor profile + booking request                                    */
/* ------------------------------------------------------------------ */

const VendorProfile = ({ vendor, back, events, requestBooking, wishlist, toggleWish, canReview, addReview }) => {
  const [showBook, setShowBook] = useState(null); // 'booking' | 'appointment'
  const [eventId, setEventId] = useState(events[0]?.id);
  const [date, setDate] = useState(null);
  const [revStars, setRevStars] = useState(5);
  const [revText, setRevText] = useState("");
  const visibleReviews = vendor.reviews.filter((r) => !r.flagged);

  return (
    <div>
      <button className="btn-ghost" onClick={back} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 14, marginLeft: -10 }}>
        <ArrowLeft size={16} /> Back to vendors
      </button>

      {/* Gallery */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
        <VendorArt vendor={vendor} height={210} radius="16px" />
        <VendorArt vendor={{ ...vendor, id: vendor.id + "g2", palette: [vendor.palette[1], vendor.palette[0]] }} height={210} radius="16px" />
        <VendorArt vendor={{ ...vendor, id: vendor.id + "g3" }} height={210} radius="16px" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.7fr) minmax(260px, 1fr)", gap: 18, alignItems: "start" }} className="profile-grid">
        <div>
          <span className="pill pill-rose">{CATEGORY_META[vendor.category].label}</span>
          <h1 style={{ fontSize: "clamp(24px, 4vw, 32px)", fontWeight: 600, margin: "10px 0 0", color: "var(--maroon-deep)" }}>{vendor.name}</h1>
          <MehndiLine width={180} />
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "12px 0", color: "#6b6156", fontSize: 14 }}>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><MapPin size={14} /> {vendor.location}</span>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><Stars value={vendor.rating} /> {vendor.rating > 0 ? vendor.rating.toFixed(1) : "New"}</span>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}><Eye size={14} /> {vendor.views.toLocaleString()} views</span>
          </div>
          <p style={{ lineHeight: 1.65, color: "#443d35", maxWidth: 640 }}>{vendor.description}</p>

          {/* Map placeholder */}
          <div className="card" style={{ padding: 0, overflow: "hidden", margin: "16px 0" }}>
            <div style={{ height: 120, background: "repeating-linear-gradient(45deg, #F3EDE1, #F3EDE1 12px, #EFE7D7 12px, #EFE7D7 24px)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#857a6c", fontSize: 13.5 }}>
              <MapPin size={16} color="var(--maroon)" /> Map · {vendor.location} (live map connects in production)
            </div>
          </div>

          {/* Reviews */}
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: "24px 0 4px", color: "var(--maroon-deep)" }}>Reviews</h2>
          <MehndiLine width={120} />
          <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
            {visibleReviews.length === 0 && (
              <div className="card" style={{ padding: 18, color: "#857a6c", fontSize: 14 }}>
                No reviews yet — be the first to review after your event.
              </div>
            )}
            {visibleReviews.map((r) => (
              <div key={r.id} className="card" style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{r.by}</span><Stars value={r.stars} />
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "#443d35" }}>{r.text}</p>
              </div>
            ))}
            {canReview && (
              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Your event with this vendor has passed — leave a review</div>
                <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} onClick={() => setRevStars(s)} aria-label={`${s} stars`} style={{ background: "none", border: "none", padding: 2 }}>
                      <Star size={20} fill={s <= revStars ? "var(--gold)" : "none"} color={s <= revStars ? "var(--gold)" : "#D8CEBB"} />
                    </button>
                  ))}
                </div>
                <textarea rows={3} placeholder="How was the experience?" value={revText} onChange={(e) => setRevText(e.target.value)} />
                <button className="btn-primary" style={{ marginTop: 10 }} disabled={!revText.trim()}
                  onClick={() => { addReview(vendor.id, revStars, revText); setRevText(""); }}>Post review</button>
              </div>
            )}
          </div>
        </div>

        {/* Booking sidebar */}
        <div className="card" style={{ padding: 18, position: "sticky", top: 80 }}>
          <div style={{ fontSize: 13, color: "#857a6c" }}>Starting from</div>
          <div className="display" style={{ fontSize: 27, fontWeight: 700, color: "var(--maroon)" }}>
            {taka(vendor.priceMin)}{vendor.category === "caterer" ? " /plate" : ""}
          </div>
          <div style={{ fontSize: 13, color: "#6b6156", marginBottom: 14 }}>up to {taka(vendor.priceMax)}{vendor.category === "caterer" ? " /plate" : ""}</div>
          <AvailabilityCalendar blocked={vendor.blocked} selected={date} onPick={setDate} />
          <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
            <button className="btn-primary" onClick={() => setShowBook("booking")}>Request booking</button>
            <button className="btn-secondary" onClick={() => setShowBook("appointment")}>Request appointment</button>
            <button className="btn-ghost" onClick={() => toggleWish(vendor.id)} style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center" }}>
              <Heart size={15} fill={wishlist.includes(vendor.id) ? "var(--maroon)" : "none"} />
              {wishlist.includes(vendor.id) ? "In your wishlist" : "Add to wishlist"}
            </button>
          </div>
          <p style={{ fontSize: 12, color: "#857a6c", marginTop: 10, marginBottom: 0 }}>An appointment is a site visit or consultation before you commit.</p>
        </div>
      </div>

      {/* Booking request modal */}
      {showBook && (
        <div className="modal-overlay" onClick={() => setShowBook(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Request form" style={{ padding: 24 }}>
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 600, color: "var(--maroon-deep)" }}>
              Request {showBook === "booking" ? "a booking" : "an appointment"}
            </h2>
            <MehndiLine width={150} />
            <div style={{ display: "grid", gap: 14, marginTop: 16 }}>
              <div><label>For which event?</label>
                <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
                  {events.map((e) => <option key={e.id} value={e.id}>{e.name} — {fmtDate(e.date)}</option>)}
                </select>
              </div>
              <div><label>Pick a date (booked dates are crossed out)</label>
                <div className="card" style={{ padding: 12 }}>
                  <AvailabilityCalendar blocked={vendor.blocked} selected={date} onPick={setDate} />
                </div>
              </div>
              {!date && <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: "var(--amber)" }}><CircleAlert size={15} /> Choose an available date to continue.</div>}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button className="btn-secondary" onClick={() => setShowBook(null)}>Cancel</button>
                <button className="btn-primary" disabled={!date} style={{ opacity: date ? 1 : 0.5 }}
                  onClick={() => { requestBooking(vendor, eventId, date, showBook); setShowBook(null); setDate(null); }}>
                  Send request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <style>{`@media (max-width: 800px){ .profile-grid { grid-template-columns: 1fr !important; } .profile-grid > .card { position: static !important; } }`}</style>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Checklist                                                           */
/* ------------------------------------------------------------------ */

const Checklist = ({ checklist, toggleItem, addItem }) => {
  const [text, setText] = useState("");
  const [section, setSection] = useState(checklist[0].section);
  const [due, setDue] = useState("");
  const all = checklist.flatMap((s) => s.items);
  const done = all.filter((i) => i.done).length;

  return (
    <div>
      <PageTitle kicker="Stay ahead of the biye" title="Wedding checklist"
        sub="A ready-made plan organised by how far out you are. Tick things off as you go, or add your own tasks with due dates." />

      <div className="card" style={{ padding: 18, marginBottom: 22, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 8 }}>{done} of {all.length} tasks done</div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${(done / all.length) * 100}%`, background: "var(--green)" }} /></div>
        </div>
        <PartyPopper size={26} color="var(--gold)" aria-hidden="true" />
      </div>

      <div style={{ display: "grid", gap: 18 }}>
        {checklist.map((sec) => (
          <section key={sec.section} className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 17.5, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>{sec.section}</h2>
            <MehndiLine width={110} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
              {sec.items.map((item) => (
                <label key={item.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "9px 10px", borderRadius: 12, background: item.done ? "var(--green-soft)" : "transparent", cursor: "pointer", fontSize: 14.5, fontWeight: 500, color: item.done ? "#3d5c4a" : "var(--charcoal)", marginBottom: 0 }}>
                  <input type="checkbox" checked={item.done} onChange={() => toggleItem(item.id)}
                    style={{ width: 18, height: 18, accentColor: "var(--maroon)", marginTop: 1, flexShrink: 0 }} />
                  <span style={{ textDecoration: item.done ? "line-through" : "none" }}>
                    {item.text}
                    {item.due && <span style={{ display: "block", fontSize: 12, color: "#857a6c", fontWeight: 500 }}>Due {fmtDate(item.due)} · reminder on WhatsApp</span>}
                  </span>
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="card" style={{ padding: 20, marginTop: 18 }}>
        <h2 style={{ fontSize: 17.5, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Add your own task</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginTop: 14 }}>
          <div style={{ gridColumn: "1 / -1" }}><label>Task</label><input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Order dhol players' snacks" /></div>
          <div><label>Section</label>
            <select value={section} onChange={(e) => setSection(e.target.value)}>
              {checklist.map((s) => <option key={s.section}>{s.section}</option>)}
            </select>
          </div>
          <div><label>Due date (optional)</label><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        </div>
        <button className="btn-primary" style={{ marginTop: 14 }} disabled={!text.trim()}
          onClick={() => { addItem(section, text, due); setText(""); setDue(""); }}>
          <Plus size={15} style={{ verticalAlign: -2, marginRight: 4 }} /> Add task
        </button>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Profile page (all roles)                                            */
/* ------------------------------------------------------------------ */

const Avatar = ({ name, size = 56 }) => (
  <div aria-hidden="true" style={{
    width: size, height: size, borderRadius: "50%", flexShrink: 0,
    background: "linear-gradient(140deg, var(--maroon), var(--maroon-deep))",
    color: "var(--gold-soft)", display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Fraunces', Georgia, serif", fontWeight: 600, fontSize: size * 0.36,
  }}>
    {name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
  </div>
);

const PersonFields = ({ label, person, onChange, linkedBadge }) => {
  const phoneInvalid = person.phone.replace(/[^0-9]/g, "").length < 10;
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
        <Avatar name={person.name || "?"} size={48} />
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: 17.5, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>{label}</h2>
            {linkedBadge && <span className="pill pill-green"><Check size={11} /> Partner account linked</span>}
          </div>
          <div style={{ fontSize: 13, color: "#857a6c" }}>{person.name}</div>
        </div>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        <div><label>Full name</label>
          <input value={person.name} onChange={(e) => onChange({ ...person, name: e.target.value })} />
        </div>
        <div><label>Email</label>
          <input type="email" value={person.email} onChange={(e) => onChange({ ...person, email: e.target.value })} />
        </div>
        <div><label>WhatsApp number</label>
          <div style={{ position: "relative" }}>
            <Phone size={15} color="#857a6c" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
            <input type="tel" value={person.phone} placeholder="+880 1X XXXX XXXX"
              onChange={(e) => onChange({ ...person, phone: e.target.value })} style={{ paddingLeft: 36 }} />
          </div>
          {phoneInvalid && (
            <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12.5, color: "var(--amber)", marginTop: 6 }}>
              <CircleAlert size={14} /> Enter a valid number, e.g. +880 17 1234 5604.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ProfilePage = ({ role, couple, saveCouple, vendor, updateVendor, admin, saveAdmin }) => {
  /* Couple profile */
  const [bride, setBride] = useState(couple.bride);
  const [groom, setGroom] = useState(couple.groom);
  /* Vendor personal info */
  const [vp, setVp] = useState(vendor ? { owner: vendor.owner, phone: vendor.phone, email: vendor.email || "" } : null);
  /* Admin account */
  const [adm, setAdm] = useState(admin);

  const badPhone = (p) => p.replace(/[^0-9]/g, "").length < 10;

  if (role === "couple") {
    const invalid = !bride.name.trim() || !groom.name.trim() || badPhone(bride.phone) || badPhone(groom.phone);
    return (
      <div>
        <PageTitle kicker="Your account" title="Couple profile"
          sub="These details are shared across both partner accounts. WhatsApp numbers here receive booking updates, task reminders and RSVP summaries." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18, alignItems: "start" }}>
          <PersonFields label="Bride" person={bride} onChange={setBride} />
          <PersonFields label="Groom" person={groom} onChange={setGroom} linkedBadge />
        </div>
        <div className="card" style={{ padding: 20, marginTop: 18, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5, display: "flex", gap: 8, alignItems: "center" }}>
              <Calendar size={16} color="var(--maroon)" /> Main wedding date
            </div>
            <div style={{ fontSize: 14, color: "#6b6156", marginTop: 4 }}>
              {fmtDate(WEDDING_DATE)} — {daysLeft(WEDDING_DATE)} days to go. To move the date, edit the Wedding event from your dashboard.
            </div>
          </div>
          <button className="btn-primary" disabled={invalid} style={{ opacity: invalid ? 0.5 : 1 }}
            onClick={() => saveCouple({ bride: { ...bride, name: bride.name.trim() }, groom: { ...groom, name: groom.name.trim() } })}>
            Save profile
          </button>
        </div>
      </div>
    );
  }

  if (role === "vendor" && vp) {
    const invalid = !vp.owner.trim() || badPhone(vp.phone);
    return (
      <div>
        <PageTitle kicker={`Vendor · ${vendor.name}`} title="Your profile"
          sub="Your personal contact details. Booking requests and updates go to this WhatsApp number. Business details (prices, description, photos) live on your dashboard." />
        <div style={{ maxWidth: 520 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
              <Avatar name={vp.owner || "?"} size={48} />
              <div>
                <h2 style={{ fontSize: 17.5, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>{vp.owner}</h2>
                <div style={{ fontSize: 13, color: "#857a6c" }}>Owner · {vendor.name}</div>
              </div>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <div><label>Owner / contact person</label>
                <input value={vp.owner} onChange={(e) => setVp({ ...vp, owner: e.target.value })} />
              </div>
              <div><label>WhatsApp number</label>
                <div style={{ position: "relative" }}>
                  <Phone size={15} color="#857a6c" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
                  <input type="tel" value={vp.phone} onChange={(e) => setVp({ ...vp, phone: e.target.value })} style={{ paddingLeft: 36 }} />
                </div>
              </div>
              <div><label>Email</label>
                <input type="email" value={vp.email} onChange={(e) => setVp({ ...vp, email: e.target.value })} />
              </div>
              {badPhone(vp.phone) && (
                <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: "var(--amber)" }}>
                  <CircleAlert size={15} /> Enter a valid WhatsApp number.
                </div>
              )}
              <button className="btn-primary" disabled={invalid} style={{ opacity: invalid ? 0.5 : 1 }}
                onClick={() => updateVendor(vendor.id, { owner: vp.owner.trim(), phone: vp.phone.trim(), email: vp.email.trim() }, "personal")}>
                Save personal info
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Admin */
  const invalid = !adm.name.trim() || !adm.email.trim();
  return (
    <div>
      <PageTitle kicker="Platform admin" title="Your profile" sub="Account details for the SmartWed admin console." />
      <div style={{ maxWidth: 520 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
            <Avatar name={adm.name || "?"} size={48} />
            <div>
              <h2 style={{ fontSize: 17.5, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>{adm.name}</h2>
              <span className="pill pill-maroon"><ShieldCheck size={12} /> Administrator</span>
            </div>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <div><label>Name</label><input value={adm.name} onChange={(e) => setAdm({ ...adm, name: e.target.value })} /></div>
            <div><label>Email</label><input type="email" value={adm.email} onChange={(e) => setAdm({ ...adm, email: e.target.value })} /></div>
            <div><label>New password (optional)</label><input type="password" placeholder="••••••••" /></div>
            <button className="btn-primary" disabled={invalid} style={{ opacity: invalid ? 0.5 : 1 }} onClick={() => saveAdmin(adm)}>Save profile</button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Vendor dashboard (demo vendor: Rose Petal Decor, v4)                */
/* ------------------------------------------------------------------ */

const VendorDash = ({ vendor, bookings, events, decide, toggleBlock, updateVendor, coupleNames }) => {
  const mine = bookings.filter((b) => b.vendorId === vendor.id);
  const incoming = mine.filter((b) => b.status === "pending");
  const upcoming = mine.filter((b) => b.status === "confirmed");
  const eName = (id) => events.find((e) => e.id === id)?.name || "Event";
  const visibleReviews = vendor.reviews.filter((r) => !r.flagged);

  const [personal, setPersonal] = useState({ owner: vendor.owner, phone: vendor.phone, email: vendor.email || "" });
  const [biz, setBiz] = useState({ name: vendor.name, description: vendor.description, priceMin: vendor.priceMin, priceMax: vendor.priceMax, location: vendor.location });
  const phoneInvalid = personal.phone.replace(/[^0-9]/g, "").length < 10;

  return (
    <div>
      <PageTitle kicker={`Vendor · ${CATEGORY_META[vendor.category].label}`} title={vendor.name}
        sub="Respond to requests quickly — couples book the vendors who reply first. Accepting a request blocks that date automatically." />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 26 }}>
        {[
          [Eye, "Profile views", vendor.views.toLocaleString()],
          [Star, "Rating", vendor.rating ? vendor.rating.toFixed(1) + " ★" : "New"],
          [Clock, "Pending requests", incoming.length],
          [Check, "Confirmed bookings", upcoming.length],
        ].map(([Icon, label, val]) => (
          <div key={label} className="card" style={{ padding: 16 }}>
            <Icon size={17} color="var(--maroon)" />
            <div className="display" style={{ fontSize: 24, fontWeight: 700, margin: "6px 0 0" }}>{val}</div>
            <div style={{ fontSize: 12.5, color: "#857a6c" }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 18 }}>
          {/* Incoming requests */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Incoming requests</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {incoming.length === 0 && <div style={{ color: "#857a6c", fontSize: 14, padding: "10px 0" }}>No new requests — keep your calendar updated so couples can find open dates.</div>}
              {incoming.map((b) => (
                <div key={b.id} style={{ border: "1px solid #EEE6D6", borderRadius: 14, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{coupleNames} · {eName(b.eventId)}</div>
                      <div style={{ fontSize: 13, color: "#6b6156", marginTop: 3, display: "flex", gap: 6, alignItems: "center" }}>
                        <Calendar size={13} /> {fmtDate(b.date)} · <span style={{ textTransform: "capitalize" }}>{b.type}</span>
                      </div>
                    </div>
                    <StatusPill status="pending" />
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button className="btn-primary" style={{ padding: "8px 18px", fontSize: 14 }} onClick={() => decide(b.id, true)}>
                      <Check size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Accept
                    </button>
                    <button className="btn-secondary" style={{ padding: "7px 18px", fontSize: 14 }} onClick={() => decide(b.id, false)}>
                      <X size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Upcoming confirmed</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              {upcoming.length === 0 && <div style={{ color: "#857a6c", fontSize: 14 }}>Nothing confirmed yet.</div>}
              {upcoming.map((b) => (
                <div key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: "var(--green-soft)", borderRadius: 12, fontSize: 14 }}>
                  <span style={{ fontWeight: 600 }}>{eName(b.eventId)} · {fmtDate(b.date)}</span>
                  <span style={{ fontWeight: 700, color: "var(--green)" }}>{b.amount ? taka(b.amount) : "Site visit"}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Reviews from couples</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {visibleReviews.length === 0 && <div style={{ color: "#857a6c", fontSize: 14 }}>No reviews yet — they appear here after couples complete their events.</div>}
              {visibleReviews.map((r) => (
                <div key={r.id} style={{ border: "1px solid #EEE6D6", borderRadius: 12, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 13.5 }}>{r.by}</span><Stars value={r.stars} size={13} />
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "#443d35" }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Profile editor */}
        <div style={{ display: "grid", gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Availability calendar</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ marginTop: 12 }}>
              <AvailabilityCalendar blocked={vendor.blocked} editable onToggle={toggleBlock} />
            </div>
          </div>

          {/* Personal information */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)", display: "flex", gap: 8, alignItems: "center" }}>
              <User size={17} color="var(--maroon)" /> Personal information
            </h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
              <div><label>Owner / contact person</label>
                <input value={personal.owner} onChange={(e) => setPersonal({ ...personal, owner: e.target.value })} />
              </div>
              <div><label>WhatsApp number</label>
                <div style={{ position: "relative" }}>
                  <Phone size={15} color="#857a6c" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
                  <input type="tel" value={personal.phone} placeholder="+880 1X XXXX XXXX"
                    onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} style={{ paddingLeft: 36 }} />
                </div>
                <p style={{ fontSize: 12, color: "#857a6c", margin: "6px 0 0" }}>Booking requests and updates are sent to this number.</p>
              </div>
              <div><label>Email</label>
                <input type="email" value={personal.email} onChange={(e) => setPersonal({ ...personal, email: e.target.value })} />
              </div>
              {phoneInvalid && (
                <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: "var(--amber)" }}>
                  <CircleAlert size={15} /> Enter a valid WhatsApp number, e.g. +880 17 1234 5604.
                </div>
              )}
              <button className="btn-primary" disabled={phoneInvalid || !personal.owner.trim()} style={{ opacity: phoneInvalid || !personal.owner.trim() ? 0.5 : 1 }}
                onClick={() => updateVendor(vendor.id, { owner: personal.owner.trim(), phone: personal.phone.trim(), email: personal.email.trim() }, "personal")}>
                Save personal info
              </button>
            </div>
          </div>

          {/* Business profile */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Business profile</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
              <div><label>Business name</label><input value={biz.name} onChange={(e) => setBiz({ ...biz, name: e.target.value })} /></div>
              <div><label>Description</label><textarea rows={4} value={biz.description} onChange={(e) => setBiz({ ...biz, description: e.target.value })} /></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div><label>Price from (৳)</label><input type="number" value={biz.priceMin} onChange={(e) => setBiz({ ...biz, priceMin: e.target.value })} /></div>
                <div><label>Price to (৳)</label><input type="number" value={biz.priceMax} onChange={(e) => setBiz({ ...biz, priceMax: e.target.value })} /></div>
              </div>
              <div><label>Location</label><input value={biz.location} onChange={(e) => setBiz({ ...biz, location: e.target.value })} /></div>
              <button className="btn-primary" disabled={!biz.name.trim()} style={{ opacity: biz.name.trim() ? 1 : 0.5 }}
                onClick={() => updateVendor(vendor.id, { name: biz.name.trim(), description: biz.description, priceMin: Number(biz.priceMin) || 0, priceMax: Number(biz.priceMax) || 0, location: biz.location.trim() }, "business")}>
                Save business profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Admin panel                                                         */
/* ------------------------------------------------------------------ */

const USAGE_DATA = [
  { m: "Feb", bookings: 42 }, { m: "Mar", bookings: 58 }, { m: "Apr", bookings: 71 },
  { m: "May", bookings: 96 }, { m: "Jun", bookings: 124 }, { m: "Jul", bookings: 87 },
];

const AdminDash = ({ vendors, approveVendor, rejectVendor, toggleSuspend, removeReview }) => {
  const pending = vendors.filter((v) => v.status === "pending");
  const active = vendors.filter((v) => v.status !== "pending");
  const flaggedReviews = vendors.flatMap((v) => v.reviews.filter((r) => r.flagged).map((r) => ({ ...r, vendorName: v.name, vendorId: v.id })));

  return (
    <div>
      <PageTitle kicker="Platform control" title="Admin panel"
        sub="Approve new vendors, keep listings honest, and watch how the platform is growing." />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 26 }}>
        {[["Total couples", "312"], ["Approved vendors", String(vendors.filter(v => v.status === "approved").length)], ["Bookings this month", "87"], ["Pending approvals", String(pending.length)]].map(([label, val]) => (
          <div key={label} className="card" style={{ padding: 16 }}>
            <div className="display" style={{ fontSize: 26, fontWeight: 700, color: "var(--maroon)" }}>{val}</div>
            <div style={{ fontSize: 12.5, color: "#857a6c" }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 18 }}>
          {/* Pending approvals */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Vendor approvals</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {pending.length === 0 && <div style={{ color: "#857a6c", fontSize: 14 }}>All caught up — no vendors waiting for approval.</div>}
              {pending.map((v) => (
                <div key={v.id} style={{ border: "1px solid #EEE6D6", borderRadius: 14, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{v.name}</div>
                      <div style={{ fontSize: 13, color: "#6b6156", marginTop: 2 }}>{CATEGORY_META[v.category].label} · {v.location}</div>
                      <div style={{ fontSize: 13, color: "#6b6156" }}>{taka(v.priceMin)} – {taka(v.priceMax)} · Owner: {v.owner}</div>
                    </div>
                    <span className="pill pill-amber">Awaiting review</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: "#443d35", margin: "8px 0 12px" }}>{v.description}</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-primary" style={{ padding: "8px 18px", fontSize: 14 }} onClick={() => approveVendor(v.id)}>
                      <Check size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Approve
                    </button>
                    <button className="btn-secondary" style={{ padding: "7px 18px", fontSize: 14 }} onClick={() => rejectVendor(v.id)}>
                      <X size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Flagged reviews */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Flagged reviews</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {flaggedReviews.length === 0 && <div style={{ color: "#857a6c", fontSize: 14 }}>No flagged reviews right now.</div>}
              {flaggedReviews.map((r) => (
                <div key={r.id} style={{ border: "1px solid #F0D9C0", background: "#FDF6EC", borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 12.5, color: "var(--amber)", fontWeight: 700, marginBottom: 4 }}>On {r.vendorName}</div>
                  <p style={{ margin: "0 0 10px", fontSize: 13.5 }}>"{r.text}" — {r.by}, {r.stars}★</p>
                  <button className="btn-secondary" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => removeReview(r.vendorId, r.id)}>
                    <Trash2 size={13} style={{ verticalAlign: -2, marginRight: 4 }} />Remove review
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          {/* Usage chart */}
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Bookings per month</h2>
            <MehndiLine width={120} color="#D8CEBB" />
            <div style={{ height: 220, marginTop: 12 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={USAGE_DATA} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#F0E9DB" />
                  <XAxis dataKey="m" tickLine={false} axisLine={{ stroke: "#E4DCCB" }} tick={{ fontSize: 12, fill: "#857a6c" }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#857a6c" }} />
                  <Tooltip cursor={{ fill: "rgba(232,163,61,.12)" }} contentStyle={{ borderRadius: 12, border: "1px solid #EEE6D6", fontFamily: "inherit", fontSize: 13 }} />
                  <Bar dataKey="bookings" fill="#7B1E2B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Users table */}
          <div className="card table-wrap" style={{ padding: "8px 0 0" }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "12px 20px 0", color: "var(--maroon-deep)" }}>Vendors on the platform</h2>
            <div style={{ margin: "0 20px" }}><MehndiLine width={120} color="#D8CEBB" /></div>
            <table style={{ marginTop: 8 }}>
              <thead><tr><th>Vendor</th><th>Category</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {active.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 600 }}>{v.name}</td>
                    <td>{CATEGORY_META[v.category].label}</td>
                    <td><StatusPill status={v.status} /></td>
                    <td style={{ textAlign: "right" }}>
                      <button className="btn-ghost" style={{ fontSize: 13, color: v.status === "suspended" ? "var(--green)" : "#96504F" }} onClick={() => toggleSuspend(v.id)}>
                        <Ban size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                        {v.status === "suspended" ? "Unsuspend" : "Suspend"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root app — state, routing, actions                                  */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Root app — state synced with Firebase Firestore                     */
/* ------------------------------------------------------------------ */

const COUPLE_SEED = {
  bride: { name: "Ayesha Siddiqua", email: "ayesha.s@gmail.com", phone: "+880 17 9876 5432" },
  groom: { name: "Rafi Ahmed", email: "rafi.ahmed@gmail.com", phone: "+880 18 5544 3322" },
  wishlist: ["v2"],
};
const ADMIN_SEED = { name: "Nadia Islam", email: "admin@smartwed.com.bd" };
const NOTIFS_SEED = {
  couple: [{ id: "n1", text: "Shonar Bangla Convention Hall confirmed your Reception booking for 20 Dec 2026.", time: "2 days ago", read: true }],
  vendor: [{ id: "n2", text: "New booking request from Ayesha & Rafi for Haldi on 14 Dec 2026.", time: "5 hours ago", read: false }],
  admin: [{ id: "n3", text: "2 vendors are waiting for approval.", time: "Today", read: false }],
};

/* Seed Firestore once, the first time the app ever runs against this project */
async function seedIfEmpty() {
  const snap = await getDocs(collection(db, "vendors"));
  if (!snap.empty) return;
  const batch = writeBatch(db);
  VENDORS_SEED.forEach((v) => batch.set(doc(db, "vendors", v.id), v));
  BOOKINGS_SEED.forEach((b, i) => batch.set(doc(db, "bookings", b.id), { ...b, createdAt: Date.now() + i }));
  batch.set(doc(db, "meta", "checklist"), { sections: CHECKLIST_SEED });
  batch.set(doc(db, "meta", "couple"), COUPLE_SEED);
  batch.set(doc(db, "meta", "admin"), ADMIN_SEED);
  batch.set(doc(db, "meta", "notifications"), NOTIFS_SEED);
  await batch.commit();
}

export default function App() {
  const [page, setPage] = useState("landing");
  const [role, setRole] = useState(null);
  const [activeVendorId, setActiveVendorId] = useState(null);

  /* All of this state is a live mirror of Firestore via onSnapshot */
  const [vendors, setVendors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [checklist, setChecklist] = useState(CHECKLIST_SEED);
  const [wishlist, setWishlist] = useState([]);
  const [couple, setCouple] = useState({ bride: COUPLE_SEED.bride, groom: COUPLE_SEED.groom });
  const [admin, setAdmin] = useState(ADMIN_SEED);
  const [notifs, setNotifs] = useState({ couple: [], vendor: [], admin: [] });

  const [wa, setWa] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(null);

  const DEMO_VENDOR_ID = "v4"; // Rose Petal Decor
  const events = EVENTS_SEED;
  const now = () => "Just now";

  /* Connect to Firestore: seed on first run, then subscribe in real time */
  useEffect(() => {
    let unsubs = [];
    (async () => {
      try {
        await seedIfEmpty();
        unsubs = [
          onSnapshot(collection(db, "vendors"), (snap) =>
            setVendors(snap.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => a.id.localeCompare(b.id)))),
          onSnapshot(collection(db, "bookings"), (snap) =>
            setBookings(snap.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)))),
          onSnapshot(doc(db, "meta", "checklist"), (d) => d.exists() && setChecklist(d.data().sections)),
          onSnapshot(doc(db, "meta", "couple"), (d) => {
            if (!d.exists()) return;
            const data = d.data();
            setCouple({ bride: data.bride, groom: data.groom });
            setWishlist(data.wishlist || []);
          }),
          onSnapshot(doc(db, "meta", "admin"), (d) => d.exists() && setAdmin(d.data())),
          onSnapshot(doc(db, "meta", "notifications"), (d) => d.exists() && setNotifs(d.data())),
        ];
        setLoading(false);
      } catch (e) {
        console.error("Firebase connection failed:", e);
        setDbError(e.message || String(e));
        setLoading(false);
      }
    })();
    return () => unsubs.forEach((u) => u());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  /* Every write goes through this, so a rules/network problem surfaces as a toast */
  const save = (promise) =>
    promise.catch((e) => {
      console.error(e);
      setToast("Couldn't save to Firebase — check your connection and Firestore rules");
    });

  /* One write for any number of notifications, so none overwrite each other */
  const pushNotifs = (entries) => {
    const next = { ...notifs };
    entries.forEach(({ who, text }) => {
      next[who] = [{ id: uid(), text, time: now(), read: false }, ...(next[who] || [])];
    });
    save(setDoc(doc(db, "meta", "notifications"), next));
  };
  const clearNotifs = (who) =>
    save(setDoc(doc(db, "meta", "notifications"), { ...notifs, [who]: (notifs[who] || []).map((x) => ({ ...x, read: true })) }));

  const first = (full) => full.trim().split(" ")[0];
  const coupleNames = `${first(couple.bride.name)} & ${first(couple.groom.name)}`;

  const login = (r) => { setRole(r); setPage(r === "couple" ? "coupleDash" : r === "vendor" ? "vendorDash" : "adminDash"); };
  const logout = () => { setRole(null); setPage("landing"); };
  const openVendor = (id) => { setActiveVendorId(id); setPage("vendorProfile"); };

  const toggleWish = (id) => {
    const inList = wishlist.includes(id);
    const next = inList ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    save(updateDoc(doc(db, "meta", "couple"), { wishlist: next }));
    setToast(inList ? "Removed from wishlist" : "Added to wishlist — it will feed your budget totals");
  };

  const requestBooking = (vendor, eventId, date, type) => {
    const ev = events.find((e) => e.id === eventId);
    const midPrice = Math.round((vendor.priceMin + vendor.priceMax) / 2);
    const amount = type !== "booking" ? 0 : vendor.category === "caterer" ? midPrice * ev.guests : midPrice;
    save(setDoc(doc(db, "bookings", uid()), { vendorId: vendor.id, eventId, type, date, status: "pending", amount, createdAt: Date.now() }));
    pushNotifs([
      { who: "vendor", text: `New ${type} request from ${coupleNames} for ${ev.name} on ${fmtDate(date)}.` },
      { who: "couple", text: `Your ${type} request to ${vendor.name} for ${ev.name} (${fmtDate(date)}) was sent.` },
    ]);
    setWa({
      to: `${vendor.name} (${vendor.phone})`,
      message: `🔔 SmartWed — new ${type} request\n\nCouple: ${coupleNames}\nEvent: ${ev.name}\nDate: ${fmtDate(date)}\n\nOpen your vendor dashboard to accept or decline.`,
    });
    setToast(`Request sent to ${vendor.name} — status: Pending`);
  };

  const decide = (bookingId, accept) => {
    const b = bookings.find((x) => x.id === bookingId);
    const v = vendors.find((x) => x.id === b.vendorId);
    const ev = events.find((e) => e.id === b.eventId);
    save(updateDoc(doc(db, "bookings", bookingId), { status: accept ? "confirmed" : "declined" }));
    if (accept) save(updateDoc(doc(db, "vendors", b.vendorId), { blocked: [...new Set([...v.blocked, b.date])] }));
    pushNotifs([{ who: "couple", text: `${v.name} ${accept ? "confirmed" : "declined"} your ${b.type} for ${ev.name} on ${fmtDate(b.date)}.` }]);
    setWa({
      to: `${coupleNames} (${couple.bride.phone})`,
      message: `${accept ? "✅" : "❌"} SmartWed — ${b.type} ${accept ? "confirmed" : "declined"}\n\nVendor: ${v.name}\nEvent: ${ev.name}\nDate: ${fmtDate(b.date)}\n\n${accept ? "The date is now reserved for you. Advance payment details will follow." : "Don't worry — similar vendors are one search away."}`,
    });
    setToast(accept ? "Booking confirmed — the couple has been notified" : "Request declined — the couple has been notified");
  };

  const toggleBlock = (dateIso) => {
    const v = vendors.find((x) => x.id === DEMO_VENDOR_ID);
    const next = v.blocked.includes(dateIso) ? v.blocked.filter((d) => d !== dateIso) : [...v.blocked, dateIso];
    save(updateDoc(doc(db, "vendors", DEMO_VENDOR_ID), { blocked: next }));
  };

  const updateVendor = (id, fields, kind) => {
    const before = vendors.find((v) => v.id === id);
    save(updateDoc(doc(db, "vendors", id), fields));
    if (kind === "personal" && fields.phone && fields.phone !== before.phone) {
      setWa({
        to: `${fields.owner} (${fields.phone})`,
        message: `✅ SmartWed — WhatsApp number updated\n\nHi ${fields.owner}, this confirms your vendor account "${before.name}" will now receive booking requests and updates on this number.\n\nIf this wasn't you, reply STOP or contact SmartWed support.`,
      });
      setToast("Personal info saved — a confirmation was sent to your new WhatsApp number");
    } else {
      setToast(kind === "personal" ? "Personal information updated" : "Business profile updated");
    }
  };

  const approveVendor = (id) => {
    const v = vendors.find((x) => x.id === id);
    save(updateDoc(doc(db, "vendors", id), { status: "approved" }));
    setToast(`${v.name} approved — now visible to couples`);
  };
  const rejectVendor = (id) => {
    const v = vendors.find((x) => x.id === id);
    save(deleteDoc(doc(db, "vendors", id)));
    setToast(`${v.name} rejected and removed`);
  };
  const toggleSuspend = (id) => {
    const v = vendors.find((x) => x.id === id);
    save(updateDoc(doc(db, "vendors", id), { status: v.status === "suspended" ? "approved" : "suspended" }));
  };
  const removeReview = (vendorId, reviewId) => {
    const v = vendors.find((x) => x.id === vendorId);
    save(updateDoc(doc(db, "vendors", vendorId), { reviews: v.reviews.filter((r) => r.id !== reviewId) }));
    setToast("Review removed");
  };

  const toggleItem = (id) => {
    const next = checklist.map((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }));
    save(setDoc(doc(db, "meta", "checklist"), { sections: next }));
  };
  const addItem = (section, text, due) => {
    const next = checklist.map((s) => (s.section === section ? { ...s, items: [...s.items, { id: uid(), text, done: false, due: due || null }] } : s));
    save(setDoc(doc(db, "meta", "checklist"), { sections: next }));
    setToast(due ? "Task added — WhatsApp reminder scheduled (demo)" : "Task added");
  };

  const addReview = (vendorId, stars, text) => {
    const v = vendors.find((x) => x.id === vendorId);
    const reviews = [...v.reviews, { id: uid(), by: coupleNames, stars, text, flagged: false }];
    const visible = reviews.filter((r) => !r.flagged);
    const rating = Math.round((visible.reduce((s, r) => s + r.stars, 0) / visible.length) * 10) / 10;
    save(updateDoc(doc(db, "vendors", vendorId), { reviews, rating }));
    setToast("Review posted — thank you!");
  };

  const saveCouple = (next) => {
    const phoneChanged = next.bride.phone !== couple.bride.phone || next.groom.phone !== couple.groom.phone;
    save(setDoc(doc(db, "meta", "couple"), { ...next, wishlist }));
    if (phoneChanged) {
      const changed = next.bride.phone !== couple.bride.phone ? next.bride : next.groom;
      setWa({
        to: `${changed.name} (${changed.phone})`,
        message: `✅ SmartWed — WhatsApp number updated\n\nHi ${first(changed.name)}, this confirms your couple account will now receive wedding updates, booking alerts and reminders on this number.\n\nIf this wasn't you, contact SmartWed support.`,
      });
      setToast("Profile saved — a confirmation was sent to the new WhatsApp number");
    } else {
      setToast("Couple profile updated");
    }
  };
  const saveAdmin = (next) => { save(setDoc(doc(db, "meta", "admin"), next)); setToast("Admin profile updated"); };

  const activeVendor = vendors.find((v) => v.id === activeVendorId);
  const demoVendor = vendors.find((v) => v.id === DEMO_VENDOR_ID);
  const canReview = activeVendor
    ? bookings.some((b) => b.vendorId === activeVendor.id && b.status !== "declined" && new Date(b.date) < new Date())
    : false;

  /* Loading / connection error screens */
  if (loading) {
    return (
      <div className="swp"><GlobalStyles />
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <Sparkles size={28} color="var(--gold)" />
          <span className="display" style={{ fontSize: 22, fontWeight: 600, color: "var(--maroon)" }}>SmartWed</span>
          <MehndiLine width={180} animate />
          <div style={{ fontSize: 14, color: "#857a6c" }}>Connecting to your database…</div>
        </div>
      </div>
    );
  }
  if (dbError) {
    return (
      <div className="swp"><GlobalStyles />
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="card" style={{ maxWidth: 560, padding: 28 }}>
            <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, color: "var(--maroon-deep)" }}>Couldn't reach Firebase</h1>
            <MehndiLine width={160} />
            <p style={{ lineHeight: 1.6, color: "#443d35" }}>
              The app loaded, but Firestore refused the connection. Usually this means one of:
            </p>
            <ol style={{ lineHeight: 1.8, color: "#443d35", fontSize: 14.5, paddingLeft: 20 }}>
              <li>Firestore isn't enabled yet — in the Firebase console open <b>Build → Firestore Database → Create database</b> (start in test mode).</li>
              <li>Security rules are blocking reads/writes — in test mode they allow access for 30 days, then must be updated.</li>
              <li>No internet connection.</li>
            </ol>
            <p style={{ fontSize: 13, color: "#857a6c", marginBottom: 0 }}>Error detail: {dbError}</p>
          </div>
        </div>
      </div>
    );
  }

  let content;
  if (page === "landing") content = <Landing nav={setPage} vendors={vendors} />;
  else if (page === "auth") content = <Auth login={login} nav={setPage} />;
  else {
    const inner =
      page === "coupleDash" ? <CoupleDash nav={setPage} events={events} bookings={bookings} vendors={vendors} checklist={checklist} openVendor={openVendor} coupleNames={coupleNames} /> :
      page === "browse" ? <Browse vendors={vendors} openVendor={openVendor} wishlist={wishlist} toggleWish={toggleWish} /> :
      page === "vendorProfile" && activeVendor ? <VendorProfile vendor={activeVendor} back={() => setPage("browse")} events={events} requestBooking={requestBooking} wishlist={wishlist} toggleWish={toggleWish} canReview={canReview} addReview={addReview} /> :
      page === "checklist" ? <Checklist checklist={checklist} toggleItem={toggleItem} addItem={addItem} /> :
      page === "vendorDash" && demoVendor ? <VendorDash key={demoVendor.owner + demoVendor.phone} vendor={demoVendor} bookings={bookings} events={events} decide={decide} toggleBlock={toggleBlock} updateVendor={updateVendor} coupleNames={coupleNames} /> :
      page === "profile" ? <ProfilePage key={role + couple.bride.name} role={role} couple={couple} saveCouple={saveCouple} vendor={demoVendor} updateVendor={updateVendor} admin={admin} saveAdmin={saveAdmin} /> :
      <div>Page not found.</div>;
    content = (
      <Shell role={role} page={page} nav={setPage} notifs={notifs[role] || []} clearNotifs={() => clearNotifs(role)} logout={logout}>
        {inner}
      </Shell>
    );
  }

  return (
    <div className="swp">
      <GlobalStyles />
      {content}
      <WhatsAppModal wa={wa} onClose={() => setWa(null)} />
      <Toast toast={toast} />
    </div>
  );
}
