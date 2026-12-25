import React, { useEffect, useMemo, useRef, useState } from "react";
import VendorDashboard from "./VendorDashboard.jsx";
const AdminDashboard = React.lazy(() => import("./AdminDashboard.jsx"));
import { occasions, services as serviceCatalog, themes, cityAreas } from "./catalog.js";
import { signInWithEmail, signInWithGoogle, supabase } from "./lib/supabase.js";
import {
  ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Heart, MapPin,
  Menu, MessageCircle, Search, ShieldCheck, Sparkles, Star, Wallet,
  Users, X, Zap, Camera, Music, Utensils, Flower2, PartyPopper, Building2,
  ClipboardList, Send, Plus, Trash2, LayoutDashboard, Phone, Mail, Instagram, BriefcaseBusiness
} from "lucide-react";

const sampleVendors = [
  { id: 1, name: "Royal Petals Decor", category: "Decorators", area: "Jubilee Hills", price: 18000, rating: 4.8, reviews: 36, icon: Flower2, desc: "Elegant floral stages, mandapam styling and custom themes.", tags: ["Wedding", "Engagement"], specialisations: ["Wedding Décor", "Floral Styling", "Stage Decoration"], color: "rose" },
  { id: 2, name: "FrameStory Studio", category: "Photography", area: "Madhapur", price: 22000, rating: 4.9, reviews: 52, icon: Camera, desc: "Candid photography, portraits and cinematic event films.", tags: ["Wedding", "Birthday"], specialisations: ["Wedding Photography", "Candid Wedding Shoot", "Birthday Celebration Shoot", "Event Photography"], color: "blue" },
  { id: 3, name: "Rhythm Box Events", category: "DJ & Sound", area: "Kukatpally", price: 12000, rating: 4.7, reviews: 28, icon: Music, desc: "DJ, sound systems and lighting for celebrations.", tags: ["College", "Party"], specialisations: ["Wedding DJ", "Live Sound", "Party DJ"], color: "violet" },
  { id: 4, name: "Saffron Table Catering", category: "Catering", area: "Gachibowli", price: 450, rating: 4.6, reviews: 41, icon: Utensils, desc: "Flexible menus for traditional and contemporary events.", tags: ["Wedding", "Housewarming"], specialisations: ["Wedding Catering", "Private Dining"], color: "gold" },
  { id: 5, name: "The Grand Courtyard", category: "Venues", area: "Kondapur", price: 35000, rating: 4.8, reviews: 19, icon: Building2, desc: "A versatile event space for intimate and large gatherings.", tags: ["Wedding", "Corporate"], specialisations: ["Wedding Venue", "Conference Venue"], color: "green" },
  { id: 6, name: "Glow & Grace Makeup", category: "Makeup Artists", area: "Banjara Hills", price: 8500, rating: 4.7, reviews: 31, icon: Sparkles, desc: "Event makeup and styling with personalized consultations.", tags: ["Wedding", "Engagement"], specialisations: ["Bridal Makeup", "Party Makeup", "Hair Styling"], color: "pink" }
];

const categories = [
  { name: "Decorators", icon: Flower2, text: "Themes, florals & stages" },
  { name: "Photography", icon: Camera, text: "Photos & cinematic films" },
  { name: "Catering", icon: Utensils, text: "Menus for every gathering" },
  { name: "DJ & Sound", icon: Music, text: "Music, sound & lighting" },
  { name: "Venues", icon: Building2, text: "Find your perfect place" },
  { name: "Makeup Artists", icon: Sparkles, text: "Beauty & event styling" }
];

const brandingSubcategories = [
  "Brand Launch", "Product Launch", "New Business Opening", "Shop / Showroom Opening",
  "Salon / Parlour Opening", "Promotional Events", "Corporate Branding Events",
  "Brand Awareness Campaigns", "Influencer & Marketing Events", "Store Anniversary Celebrations"
];
const brandingServices = ["Decorations", "Photography", "Videography", "Promotions", "Digital Marketing", "Influencer Outreach", "Venue", "Catering", "Audio & Lighting", "Event Management"];

const initialTasks = [
  { id: 1, title: "Confirm event date and venue", done: true },
  { id: 2, title: "Shortlist preferred vendors", done: false },
  { id: 3, title: "Finalize guest list", done: false },
  { id: 4, title: "Confirm decoration theme", done: false },
  { id: 5, title: "Send invitations", done: false }
];

function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
}

function loadSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

  function PageShell({ eyebrow, title, description, children, onHome }) {
    return <main className="page-shell"><div className="page-hero"><div className="container"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p><div className="breadcrumb"><button onClick={() => onHome}>Home</button><span>/</span><span>{eyebrow.toLowerCase()}</span></div></div></div><div className="container page-content">{children}</div></main>;
  }


    function GoogleMark() { return <svg aria-hidden="true" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.38 37.94 46.98 31.8 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.2a24 24 0 0 0 0 21.58l7.98-6.2Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.74-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.2C6.51 42.62 14.62 48 24 48Z"/></svg>; }


function Modal({ modal, profile, setModal, saveRequest, authBusy, setAuthBusy, authError, setAuthError, authNotice, setAuthNotice, logout }) {
    if (!modal) return null;
    const [name, setName] = useState(modal.name || profile?.name || "");
    const [phone, setPhone] = useState(modal.phone || "");
    const [date, setDate] = useState(modal.date || "");
    const [message, setMessage] = useState(modal.message || "");
    const [email, setEmail] = useState(modal.email || profile?.email || "");
    const [role, setRole] = useState(modal.role || "customer");
    const vendor = modal.vendor;
    const requestEmailSignIn = async () => {
      setAuthError("");
      setAuthNotice("");
      if (!email.trim()) { setAuthError("Enter your email address to receive a sign-in link."); return; }
      if (!supabase) { setAuthError("Supabase is not configured for this deployment yet."); return; }
      setAuthBusy(true);
      try {
        await signInWithEmail(email.trim(), role, name.trim());
        setAuthNotice(`A secure sign-in link is on its way to ${email.trim()}.`);
      } catch (error) {
        setAuthError(error.message || "We could not send the sign-in link. Check your email and try again.");
      } finally {
        setAuthBusy(false);
      }
    };
    return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(null)}><div className={modal.type === "login" ? "modal-card login-card" : "modal-card"}><button className="modal-close" onClick={() => setModal(null)} aria-label="Close"><X size={20} /></button>{modal.type === "vendor-profile" ? <div className="profile-preview"><img src={serviceCatalog.find(s => s.name === vendor.category)?.image} alt={vendor.category + " portfolio inspiration"} /><span className="eyebrow dark">{vendor.category}</span><h3>{vendor.name}</h3><p><MapPin size={15}/> {vendor.area}, Hyderabad · ★ {vendor.rating} ({vendor.reviews} sample reviews)</p><p>{vendor.desc}</p><div className="specialty-list">{(vendor.specialisations || []).map(s => <span key={s}>{s}</span>)}</div><button className="btn btn-full" onClick={() => setModal({ type: "booking", vendor })}>Enquire about this vendor <ArrowRight size={16}/></button></div> : modal.type === "booking" ? <><span className="modal-icon"><CalendarDays size={22} /></span><h3>Enquire about {vendor.name}</h3><p>Send a demo enquiry. This prototype does not contact the vendor.</p><form onSubmit={e => { e.preventDefault(); saveRequest({ kind: "Vendor enquiry", service: vendor.category, vendor: vendor.name, area: vendor.area, name, phone, date, message }); }}><label>Your name *<input required value={name} onChange={e => setName(e.target.value)} /></label><label>Mobile number *<input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></label><label>Event date<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><label>Message<textarea rows="3" value={message} onChange={e => setMessage(e.target.value)} placeholder="Tell us about your event..." /></label><button className="btn btn-full" type="submit">Save enquiry <ArrowRight size={16} /></button></form></> : <div className="login-content"><span className="modal-icon"><Users size={22} /></span><h3>Welcome to Shubhakaary</h3><p>Choose your workspace. You’ll land on the dashboard for your role after signing in.</p><div className="role-choice"><button className={role === "customer" ? "selected" : ""} onClick={() => setRole("customer")} type="button"><Users size={19}/><span><strong>Customer</strong><small>Plan celebrations and manage requests</small></span></button><button className={role === "vendor" ? "selected" : ""} onClick={() => setRole("vendor")} type="button"><BriefcaseBusiness size={19}/><span><strong>Vendor</strong><small>Manage services, bookings, and earnings</small></span></button></div><button className="google-signin" disabled={authBusy} onClick={async()=>{setAuthError("");setAuthBusy(true);try{await signInWithGoogle(role);}catch(error){setAuthError(/Unsupported provider|provider is not enabled/i.test(error.message)?"Google sign-in is not enabled in Supabase yet. Use the secure email link below, or enable Google under Supabase Authentication → Providers.":error.message);}finally{setAuthBusy(false);}}}><GoogleMark/>{authBusy?"Connecting…":"Continue with Google"}</button><div className="login-divider"><span>SECURE SIGN-IN OPTIONS</span></div><form onSubmit={e => { e.preventDefault(); requestEmailSignIn(); }}><label>Your name<input value={name} onChange={e => setName(e.target.value)} placeholder="How should we greet you?" /></label><label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label><button className="btn btn-outline btn-full" type="button" disabled={authBusy} onClick={requestEmailSignIn}><Mail size={16}/>{authBusy?"Sending link…":"Send secure sign-in link"}</button>{authNotice&&<div className="auth-notice" role="status">{authNotice}</div>}{authError&&<div className="auth-error">{authError}</div>}{profile && <button className="text-link profile-clear" type="button" onClick={logout}>Sign out</button>}</form><small className="demo-caption">Sign in with Google or receive a sign-in link by email.</small></div>}</div></div>;
  }


function App() {
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash.startsWith("#/admin"));
  useEffect(() => {
    const onHash = () => setAdminOpen(window.location.hash.startsWith("#/admin"));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const [page, setPage] = useState(() => { const stored = loadSaved("shubhakaary-demo-profile", null); return stored?.role === "vendor" ? "vendor-dashboard" : stored ? "dashboard" : "home"; });
  const adminSnapshot = useMemo(() => loadSaved("shubhakaary-admin-sample-v1", null), [adminOpen]);
  const normalizeCategory = name => ({ Decoration: "Decorators", Makeup: "Makeup Artists" }[name] || name);
  const marketServices = adminSnapshot?.categories
    ? adminSnapshot.categories.filter(c => c.status === "Active").map(c => {
        const name = normalizeCategory(c.name);
        const base = serviceCatalog.find(s => s.name === name);
        return { name, image: c.image || base?.image || serviceCatalog[0].image, subcategories: String(c.specialty || "").split(",").map(x=>x.trim()).filter(Boolean) };
      })
    : serviceCatalog;
  const vendors = adminSnapshot?.vendors
    ? adminSnapshot.vendors.filter(v => v.status === "Approved").map(v => ({
        id: v.id, name: v.name, category: normalizeCategory(v.category), area: v.location,
        price: Number(v.price), rating: Number(v.rating) || 0, reviews: Number(v.reviews) || 0,
        desc: v.description || "Event services and tailored packages.", specialisations: String(v.specialty || "").split(",").map(x=>x.trim()).filter(Boolean),
        availability: v.availability, featured: v.featured === "Yes"
      }))
    : sampleVendors;
  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountMenu, setAccountMenu] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("All services");
  const [vendorSearch, setVendorSearch] = useState("");
  const [subFilter, setSubFilter] = useState("All specialisations");
  const [cityFilter, setCityFilter] = useState("All cities");
  const [areaFilter, setAreaFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("Any rating");
  const [budgetFilter, setBudgetFilter] = useState("Any budget");
  const [availabilityFilter, setAvailabilityFilter] = useState("Any availability");
  const [favorites, setFavorites] = useState(() => loadSaved("shubhakaary-favorites", []));
  const [requests, setRequests] = useState(() => loadSaved("shubhakaary-requests", []));
  const [tasks, setTasks] = useState(() => loadSaved("shubhakaary-tasks", initialTasks));
  const [profile, setProfile] = useState(() => loadSaved("shubhakaary-demo-profile", null));
  const handledAuthUser = useRef("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState(null);
  const [events, setEvents] = useState(() => loadSaved("shubhakaary-events", []));
  const [eventForm, setEventForm] = useState(() => loadSaved("shubhakaary-event-form", { type: "Wedding", date: "", city: "Hyderabad", area: "", budget: "80000", guests: "100", services: ["Decorators", "Photography"], brandName: "", subcategory: "", influencerNeed: "Not needed", influencerDetails: "" }));
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState(() => loadSaved("shubhakaary-chat", [{ role: "bot", text: "Hi! 👋 Welcome to Shubhakaary. I can help you start an event plan or explore services. What are you planning?" }]));

  const finishAuth = async (user) => {
    if (!user || handledAuthUser.current === user.id) return;
    handledAuthUser.current = user.id;
    const pendingRole = sessionStorage.getItem("shubhakaary-pending-role");
    let userProfile = null;
    if (supabase) {
      const { data } = await supabase.from("profiles").select("name,email,role").eq("id", user.id).maybeSingle();
      if (data) userProfile = data;
      else {
        userProfile = { name: user.user_metadata?.full_name || user.user_metadata?.name || "", email: user.email || "", role: pendingRole || "customer" };
        const { data: saved, error } = await supabase.from("profiles").upsert({ id: user.id, ...userProfile }).select("name,email,role").single();
        if (!error && saved) userProfile = saved;
      }
    }
    sessionStorage.removeItem("shubhakaary-pending-role");
    const nextProfile = { ...userProfile, name: userProfile?.name || user.user_metadata?.full_name || user.user_metadata?.name || "", email: user.email || userProfile?.email || "", role: userProfile?.role || pendingRole || "customer", id: user.id, auth: "supabase" };
    setProfile(nextProfile);
    localStorage.setItem("shubhakaary-demo-profile", JSON.stringify(nextProfile));
    setPage(nextProfile.role === "vendor" ? "vendor-dashboard" : "dashboard");
    setModal(null);
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => finishAuth(data.session?.user));
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user && event !== "TOKEN_REFRESHED") queueMicrotask(() => finishAuth(session.user));
      if (event === "SIGNED_OUT") { handledAuthUser.current = ""; setProfile(null); setPage("home"); localStorage.removeItem("shubhakaary-demo-profile"); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem("shubhakaary-event-form", JSON.stringify(eventForm));
  }, [eventForm]);

  useEffect(() => {
    const targets = document.querySelectorAll(".section, .urgent-banner, .page-shell .panel, .dashboard-welcome, .summary-card, .stat-card");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    targets.forEach((element, index) => {
      element.classList.add("scroll-reveal");
      element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 80}ms`);
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [page]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };
  const navigate = (next) => {
    setPage(next);
    setMobileMenu(false);
    window.scrollTo(0, 0);
  };
  const saveFavorites = (next) => {
    setFavorites(next);
    localStorage.setItem("shubhakaary-favorites", JSON.stringify(next));
  };
  const toggleFavorite = (id) => {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    saveFavorites(next);
    notify(favorites.includes(id) ? "Removed from saved vendors" : "Vendor saved to your shortlist");
  };
  const saveRequest = (request) => {
    const next = [{ ...request, id: Date.now(), status: "Request submitted", createdAt: new Date().toLocaleDateString("en-IN") }, ...requests];
    setRequests(next);
    localStorage.setItem("shubhakaary-requests", JSON.stringify(next));
    setModal(null);
    notify("Your demo request has been saved. The team would need to confirm availability.");
  };
  const updateTasks = (next) => {
    setTasks(next);
    localStorage.setItem("shubhakaary-tasks", JSON.stringify(next));
  };

  const saveEvent = (event) => {
    const next = [{ ...event, id: Date.now(), status: "Planning" }, ...events];
    setEvents(next);
    localStorage.setItem("shubhakaary-events", JSON.stringify(next));
  };
  const saveProfile = (nextProfile) => {
    setProfile(nextProfile);
    localStorage.setItem("shubhakaary-demo-profile", JSON.stringify(nextProfile));
    setModal(null);
    setPage(nextProfile.role === "vendor" ? "vendor-dashboard" : "dashboard");
    notify(`Welcome, ${nextProfile.name || nextProfile.email.split("@")[0]}! Your ${nextProfile.role} dashboard is ready.`);
  };

  const logout = async () => {
    if (supabase && profile?.auth === "supabase") await supabase.auth.signOut();
    setProfile(null); setPage("home"); localStorage.removeItem("shubhakaary-demo-profile");
  };

  const switchRole = async (role) => {
    if (!profile) { openLogin(role); return; }
    const next = { ...profile, role };
    setProfile(next);
    localStorage.setItem("shubhakaary-demo-profile", JSON.stringify(next));
    if (supabase && profile.auth === "supabase") {
      const { error } = await supabase.from("profiles").update({ role }).eq("id", profile.id);
      if (error) notify(`Could not update account role: ${error.message}`);
    }
    setPage(role === "vendor" ? "vendor-dashboard" : "dashboard");
  };

  const openLogin = (role = "customer") => { setAuthError(""); setAuthNotice(""); setModal({ type: "login", role }); };

  const navItems = [
    ["Home", "home"], ["Find Vendors", "vendors"], ["AI Event Planner", "planner"],
    ["Last-Minute Booking", "urgent"], ["Budget Planner", "budget"], [profile?.role === "vendor" ? "Vendor Dashboard" : "My Dashboard", profile?.role === "vendor" ? "vendor-dashboard" : "dashboard"]
  ];

  function Header() {
    return <header className="header">
      <div className="container nav-wrap">
        <button className="brand" onClick={() => navigate("home")} aria-label="Shubhakaary home">
          <img className="brand-logo-full" src="/shubhakaary-logo.png" alt="Shubhakaary logo" />
          <span className="brand-copy"><small>Plan it. Manage it. Celebrate it.</small></span>
        </button>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          {navItems.map(([label, key]) => <button key={key} className={page === key ? "nav-link active" : "nav-link"} onClick={() => profile || key !== "vendor-dashboard" && key !== "dashboard" ? navigate(key) : openLogin(key === "vendor-dashboard" ? "vendor" : "customer")}>{label}</button>)}
          <div className="account-menu-wrap"><button className="btn btn-small" onClick={() => profile ? setAccountMenu(open => !open) : openLogin("customer")}>{profile ? `Hi, ${profile.name || profile.email?.split("@")[0] || "there"}` : "Sign in"} <ArrowRight size={15} /></button>{profile && accountMenu && <div className="account-menu"><span>Signed in as <strong>{profile.name || profile.email}</strong></span><button onClick={() => { navigate(profile.role === "vendor" ? "vendor-dashboard" : "dashboard"); setAccountMenu(false); }}>Open {profile.role === "vendor" ? "vendor" : "customer"} dashboard</button><button onClick={() => { setAccountMenu(false); switchRole(profile.role === "vendor" ? "customer" : "vendor"); }}>Switch to {profile.role === "vendor" ? "customer" : "vendor"} dashboard</button><button className="account-signout" onClick={() => { setAccountMenu(false); logout(); }}>Sign out</button></div>}</div>
        </nav>
        <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X /> : <Menu />}</button>
      </div>
    </header>;
  }

  function vendorService(vendor) {
    return marketServices.find(service => service.name === vendor.category);
  }

  function VendorCard({ vendor }) {
    const service = vendorService(vendor);
    return <article className="vendor-card">
      <div className="vendor-image photo-card">
        <img src={service?.image} alt={vendor.category + " portfolio inspiration"} loading="lazy" />
        <span className="demo-badge">Sample listing</span>
        <button className={favorites.includes(vendor.id) ? "favorite saved" : "favorite"} onClick={() => toggleFavorite(vendor.id)} aria-label="Save vendor"><Heart size={18} fill={favorites.includes(vendor.id) ? "currentColor" : "none"} /></button>
      </div>
      <div className="vendor-content">
        <div className="vendor-meta"><span>{vendor.category}</span><span className="rating"><Star size={14} fill="currentColor" /> {vendor.rating} <small>({vendor.reviews} reviews)</small></span></div>
        <h3>{vendor.name}</h3>
        <p className="vendor-location"><MapPin size={14} /> {vendor.area}, Hyderabad</p>
        <p className="vendor-desc">{vendor.desc}</p>
        <div className="specialty-list">{(vendor.specialisations || []).slice(0, 2).map(item => <span key={item}>{item}</span>)}</div>
        <div className="vendor-bottom"><button className="btn btn-outline btn-small" onClick={() => setModal({ type: "vendor-profile", vendor })}>View profile <ArrowRight size={14} /></button></div>
      </div>
    </article>;
  }

  function HomePage() {
    const quickSearchRef = useRef(null);
    const buildQuickPlan = () => {
      const form = quickSearchRef.current;
      const nextEvent = {
        ...eventForm,
        type: form.querySelector("select").value,
        city: form.querySelector("input").value
      };
      localStorage.setItem("shubhakaary-event-form", JSON.stringify(nextEvent));
      setEventForm(nextEvent);
      navigate("planner");
    };
    return <>
      {adminSnapshot?.marketing?.filter(m => m.status === "Active" && ["Homepage banner", "Announcement"].includes(m.type)).map(m => <div className="site-announcement" key={m.id}>{m.content}</div>)}
      <section className="hero">
        <div className="hero-glow glow-one"></div><div className="hero-glow glow-two"></div>
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot"></span> MADE FOR YOUR BIG MOMENTS · HYDERABAD</div>
            <h1>Celebrate Moments<br />Worth <em>Celebrating.</em></h1>
            <p>Beautiful celebrations don’t happen by chance. Find your people, shape a plan, and keep every little detail in its place.</p>
            <div className="hero-actions"><button className="btn" onClick={() => navigate("urgent")}><Zap size={17} /> Request Urgent Service</button></div>
            <div className="hero-trust"><div className="trust-icons"><span>✦</span><span>♡</span><span>✧</span></div><span>Plan it. Manage it. Celebrate it.</span></div>
          </div>
          <div className="hero-art">
            <div className="hero-photo photo-main"><img src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1100&q=85" alt="Elegant wedding celebration" /></div>
            <div className="photo-float float-top"><span className="float-icon"><Sparkles size={17} /></span><div><strong>Plan smarter</strong><small>AI-powered assistance</small></div></div>
            <div className="photo-float float-bottom"><span className="float-icon gold"><CalendarDays size={17} /></span><div><strong>Your event, organized</strong><small>Every detail in one place</small></div><Check size={18} className="check-icon" /></div>
            <div className="hero-stamp"><span>MAKE</span><strong>MAGIC</strong><span>HAPPEN ✦</span></div>
          </div>
        </div>

      </section>

      <section className="section section-white occasion-section">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow dark">MOMENTS TO REMEMBER</div><h2>Celebrate Every <em>Occasion.</em></h2><p>Choose an occasion to start shaping your personalized plan.</p></div></div>
          <div className="occasion-grid">{occasions.map(item => <button className="occasion-card" key={item.type} onClick={() => { setEventForm(prev => ({ ...prev, type: item.type, subcategory: "" })); navigate("planner"); }}>
            <img src={item.image} alt="" loading="lazy" /><span>{item.label}<ArrowRight size={17}/></span>
          </button>)}</div>
        </div>
      </section>
      <section className="section soft-section service-showcase"><div className="container">
        <div className="section-heading"><div><div className="eyebrow dark">OUR MARKETPLACE</div><h2>Discover <em>services.</em></h2><p>Explore specialists for every detail of your event.</p></div></div>
        <div className="service-photo-grid">{marketServices.map(service => <button key={service.name} className="service-photo-card" onClick={() => { setCategoryFilter(service.name); setSubFilter("All specialisations"); navigate("vendors"); }}>
          <img src={service.image} alt="" loading="lazy"/><span>{service.name}<ArrowRight size={16}/></span>
        </button>)}</div>
      </div></section>
      <section className="section soft-section">
        <div className="container feature-grid">
          <div className="feature-visual"><img src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=85" alt="Beautifully arranged event table" /><div className="feature-note"><Sparkles size={18} /><span><strong>Your plan, made personal</strong><small>Ideas that fit your event and budget</small></span></div></div>
          <div className="feature-copy"><div className="eyebrow dark">MEET YOUR EVENT SIDEKICK</div><h2>Less stress.<br /><em>More celebration.</em></h2><p>Event planning has many moving parts. Shubhakaary brings your checklist, budget, vendor enquiries and guest details together so you can focus on the moments that matter.</p>
            <div className="feature-list"><div><span><Sparkles size={18} /></span><div><strong>AI event planning</strong><small>Get a tailored checklist and planning ideas.</small></div></div><div><span><Wallet size={18} /></span><div><strong>Budget clarity</strong><small>Track estimates, expenses and what remains.</small></div></div><div><span><ClipboardList size={18} /></span><div><strong>One event dashboard</strong><small>Keep tasks and requests organized.</small></div></div></div>
            <button className="btn" onClick={() => navigate("planner")}>Plan with Shubhakaary <ArrowRight size={16} /></button>
          </div>
        </div>
      </section>

      <section className="urgent-banner"><div className="container urgent-inner"><div className="urgent-symbol"><Zap size={30} /></div><div><span className="eyebrow">SHORT ON TIME?</span><h2>Need an event service <em>at the last minute?</em></h2><p>Tell us what you need, where you need it, and when. Our request flow helps you get started quickly.</p></div><button className="btn btn-light" onClick={() => navigate("urgent")}>Request urgent service <ArrowRight size={16} /></button></div></section>

      <section className="section section-white">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow dark">A PLACE TO START</div><h2>Explore featured <em>vendors.</em></h2><p>Explore sample portfolios, specialisations and reviews.</p></div><button className="text-link" onClick={() => navigate("vendors")}>Explore marketplace <ArrowRight size={16} /></button></div>
          <div className="vendor-grid">{(adminSnapshot ? vendors.filter(v => v.featured) : vendors).slice(0, 3).map(v => <VendorCard key={v.id} vendor={v} />)}</div>
        </div>
      </section>

      <section className="section quote-section"><div className="container quote-box"><span className="quote-mark">“</span><p>Great celebrations are made of little details.<br /><em>Let's make every one count.</em></p><span className="quote-rule"></span><small>SHUBHAKAARY · PLAN IT. MANAGE IT. CELEBRATE IT.</small></div></section>
    </>;
  }

  function VendorsPage() {
    const availableSubs = marketServices.find(s => s.name === categoryFilter)?.subcategories || [];
    const filteredVendors = vendors.filter(v => {
      const spec = v.specialisations || [];
      const matchesSearch = `${v.name} ${v.category} ${v.area} ${v.desc} ${spec.join(" ")}`.toLowerCase().includes(vendorSearch.trim().toLowerCase());
      return matchesSearch && (categoryFilter === "All services" || v.category === categoryFilter)
        && (subFilter === "All specialisations" || spec.includes(subFilter))
        && (cityFilter === "All cities" || cityFilter === "Hyderabad")
        && v.area.toLowerCase().includes(areaFilter.trim().toLowerCase())
        && (ratingFilter === "Any rating" || v.rating >= Number(ratingFilter))
        && (budgetFilter === "Any budget" || (budgetFilter === "Under ₹20,000" ? v.price < 20000 : v.price >= 20000))
        && (availabilityFilter === "Any availability" || (availabilityFilter === "Enquiries open" && v.availability !== "Unavailable"));
    });
    const resetFilters = () => { setVendorSearch(""); setCategoryFilter("All services"); setSubFilter("All specialisations"); setCityFilter("All cities"); setAreaFilter(""); setRatingFilter("Any rating"); setBudgetFilter("Any budget"); setAvailabilityFilter("Any availability"); };
    return <PageShell onHome={() => navigate("home")} eyebrow="THE VENDOR MARKETPLACE" title={<>Meet your event’s <em>dream team.</em></>} description="Find specialists by service, location and preferences. Availability is confirmed directly with each provider.">
      <div className="market-filters">
        <label>Search<input value={vendorSearch} onChange={e => setVendorSearch(e.target.value)} placeholder="Vendor or service" /></label>
        <label>Service category<select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setSubFilter("All specialisations"); }}><option>All services</option>{marketServices.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
        <label>Specialisation<select value={subFilter} onChange={e => setSubFilter(e.target.value)}><option>All specialisations</option>{availableSubs.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>City<select value={cityFilter} onChange={e => setCityFilter(e.target.value)}><option>All cities</option>{Object.keys(cityAreas).map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Area<input value={areaFilter} onChange={e => setAreaFilter(e.target.value)} placeholder="e.g. Madhapur" /></label>
        <label>Rating<select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)}><option>Any rating</option><option value="4.5">4.5 and above</option><option value="4.8">4.8 and above</option></select></label>
        <label>Budget<select value={budgetFilter} onChange={e => setBudgetFilter(e.target.value)}><option>Any budget</option><option>Under ₹20,000</option><option>₹20,000 and above</option></select></label>
        <label>Availability<select value={availabilityFilter} onChange={e => setAvailabilityFilter(e.target.value)}><option>Any availability</option><option>Enquiries open</option><option>Confirmed available</option></select></label>
        <button className="text-link" onClick={resetFilters}>Clear filters</button>
      </div>
      <p className="results-count">{filteredVendors.length} sample listings · Availability requires confirmation.</p>
      {filteredVendors.length ? <div className="vendor-grid vendor-grid-page">{filteredVendors.map(v => <VendorCard key={v.id} vendor={v} />)}</div> : <EmptyState title="No matching vendors" text="Try changing your filters. No sample vendors have confirmed availability." action={resetFilters} />}
    </PageShell>;
  }

  function PlannerPage() {
    const [plan, setPlan] = useState(() => loadSaved("shubhakaary-plan", null));
    const [draft, setDraft] = useState(eventForm);
    const [formError, setFormError] = useState("");
    useEffect(() => {
      localStorage.setItem("shubhakaary-event-form", JSON.stringify(draft));
    }, [draft]);
    const setField = (field, value) => setDraft(prev => ({ ...prev, [field]: value }));
    const setEventType = value => {
      setField("type", value);
      if (value === "Event Branding" && draft.type !== "Event Branding") setField("services", ["Decorations", "Photography"]);
      if (value !== "Event Branding" && draft.type === "Event Branding") setField("services", ["Decorators", "Photography"]);
    };
    const toggleService = (service) => setField("services", draft.services.includes(service) ? draft.services.filter(s => s !== service) : [...draft.services, service]);
    const makePlan = (e) => {
      e.preventDefault();
      const start = new Date(`${draft.date}T${draft.time || "00:00"}`);
      if (!draft.date || !draft.time || !Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) {
        setFormError("Choose a future event date and time.");
        return;
      }
      if (!draft.services.length) { setFormError("Select at least one required service."); return; }
      setFormError("");
      setEventForm(draft);
      const total = Number(draft.budget || 0);
      const isBranding = draft.type === "Event Branding";
      const nextPlan = {
        title: isBranding ? `${draft.subcategory || "Event Branding"} plan` : `${draft.type} plan`,
        items: isBranding ? [
          { title: `Shape the ${draft.brandName || "brand"} event story`, detail: `Set the launch message, audience, and success measures for ${draft.subcategory || "your branding event"}.` },
          { title: "Confirm venue, date and guest experience", detail: `Plan a smooth experience for ${draft.guests || "your"} guests in ${draft.area || draft.city}.` },
          { title: "Build the brand look and event setup", detail: `Coordinate event décor, signage, product displays and photo moments${draft.services.includes("Decorations") ? " with your decoration team" : ""}.` },
          { title: "Coordinate promotion and media", detail: `Organize ${draft.services.filter(service => ["Promotions", "Digital Marketing", "Influencer Outreach", "Photography", "Videography"].includes(service)).join(", ") || "promotions, digital marketing, photography and video"} before, during and after the event.` },
          { title: draft.influencerNeed === "Not needed" ? "Prepare guest and press communications" : "Confirm influencer or celebrity participation", detail: draft.influencerNeed === "Not needed" ? "Prepare invitations, press notes and a follow-up message for guests." : `${draft.influencerNeed}${draft.influencerDetails ? ` · ${draft.influencerDetails}` : ""}. Confirm availability, deliverables and terms.` },
          { title: "Review the run of show and budget", detail: `Set aside a contingency from your ${money(total)} budget, then confirm vendors, timing and responsibilities.` }
        ] : [
          { title: "Define your event priorities", detail: `Plan for around ${draft.guests || "your"} guests and confirm the venue requirements.` },
          { title: "Shortlist essential vendors", detail: `Start with ${draft.services.join(", ") || "your required services"}.` },
          { title: "Set budget allocations", detail: `Your starting budget is ${money(total)}. Keep a contingency reserve of around 10%.` },
          { title: "Prepare guest communication", detail: "Create your guest list, decide invitation timing and track RSVPs." },
          { title: "Confirm final details", detail: "Check vendor availability, timings, payments and setup requirements directly." }
        ],
        details: { ...draft },
        recommended: vendors.filter(v => draft.services.some(service => service === v.category || (service === "Decorations" && v.category === "Decorators")) && (v.area === draft.area || draft.city === "Hyderabad")).map(v => v.id),
        brandName: draft.brandName || "",
        subcategory: draft.subcategory || "",
        allocations: isBranding
          ? [{ name: "Venue & event production", amount: total * .20 }, { name: "Brand setup & decorations", amount: total * .20 }, { name: "Promotions & digital marketing", amount: total * .20 }, { name: "Photography & video", amount: total * .15 }, { name: "Influencer & media", amount: total * .15 }, { name: "Contingency", amount: total * .10 }]
          : [{ name: "Venue & setup", amount: total * .25 }, { name: "Food & catering", amount: total * .30 }, { name: "Decor & flowers", amount: total * .20 }, { name: "Photo & entertainment", amount: total * .15 }, { name: "Contingency", amount: total * .10 }]
      };
      setPlan(nextPlan);
      localStorage.setItem("shubhakaary-plan", JSON.stringify(nextPlan));
      notify("Your sample plan is ready");
    };
    return <PageShell onHome={() => navigate("home")} eyebrow="YOUR PERSONAL EVENT ASSISTANT" title={<>A plan that feels <em>like you.</em></>} description="Share a few details to create a practical starting checklist and suggested budget. This demo uses local rules, not a live AI model.">
      <div className="planner-layout"><form className="panel planner-form" onSubmit={makePlan}>
        <div className="panel-title"><span className="panel-icon"><Sparkles size={20} /></span><div><h3>Tell us about your event</h3><p>We'll shape a starting plan around your details.</p></div></div>
        <div className="form-grid"><label>Event type<select value={draft.type} onChange={e => { setEventType(e.target.value); setField("subcategory", ""); }}>{[...occasions.map(o => o.type), "Celebration", "Traditional Ceremony"].map(v => <option key={v}>{v}</option>)}</select></label>
          {draft.type !== "Event Branding" && <label>Event subtype<select required value={draft.subcategory || ""} onChange={e => setField("subcategory", e.target.value)}><option value="">Choose a subtype</option>{(occasions.find(o => o.type === draft.type)?.subtypes || ["General Celebration", "Family Gathering", "Custom"]).map(v => <option key={v}>{v}</option>)}</select></label>}
          <label>Event theme<select required value={draft.theme || ""} onChange={e => setField("theme", e.target.value)}><option value="">Choose a theme</option>{themes.map(v => <option key={v}>{v}</option>)}</select></label>
          {draft.type === "Event Branding" && <>
            <label>Branding event type<select required value={draft.subcategory || ""} onChange={e => setField("subcategory", e.target.value)}><option value="">Choose a subcategory</option>{brandingSubcategories.map(item => <option key={item}>{item}</option>)}</select></label>
            <label className="branding-field-wide">Brand / Business Name<input required value={draft.brandName || ""} onChange={e => setField("brandName", e.target.value)} placeholder="e.g. Shubhakaary Studio" /></label>
          </>}
          <label>Event date<input type="date" required min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)} value={draft.date || ""} onChange={e => setField("date", e.target.value)} /></label>
          <label>Event time<input type="time" required value={draft.time || ""} onChange={e => setField("time", e.target.value)} /></label>
          <label>City<select required value={draft.city || ""} onChange={e => setDraft(prev => ({ ...prev, city: e.target.value, area: "" }))}><option value="">Choose city</option>{Object.keys(cityAreas).map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Area / venue location<input required list="planner-areas" value={draft.area || ""} onChange={e => setField("area", e.target.value)} placeholder="Select or enter an area" /><datalist id="planner-areas">{(cityAreas[draft.city] || []).map(a => <option key={a} value={a}/>)}</datalist></label>
          <label>Estimated budget (₹)<input type="number" min="0" value={draft.budget} onChange={e => setField("budget", e.target.value)} required /></label>
          <label>Expected guests<input type="number" min="1" value={draft.guests} onChange={e => setField("guests", e.target.value)} required /></label></div>
        <div className="field-block"><span className="field-label">What services do you need?</span><div className="service-chips">{(draft.type === "Event Branding" ? brandingServices : marketServices.map(category => category.name)).map(service => <button type="button" key={service} className={draft.services.includes(service) ? "chip selected" : "chip"} onClick={() => toggleService(service)}>{draft.services.includes(service) && <Check size={13} />}{service}</button>)}</div></div>
        {draft.type === "Event Branding" && <div className="branding-extra-fields">
          <label>Influencer or celebrity support<select value={draft.influencerNeed || "Not needed"} onChange={e => setField("influencerNeed", e.target.value)}><option>Not needed</option><option>I have someone in mind</option><option>Recommend an influencer / celebrity</option></select></label>
          {draft.influencerNeed && draft.influencerNeed !== "Not needed" && <label>Who would you like, or what are you looking for?<textarea rows="3" value={draft.influencerDetails || ""} onChange={e => setField("influencerDetails", e.target.value)} placeholder="Name, social platform, audience, or preferred style" /></label>}
        </div>}
        <label className="extra-requirements">Additional requirements<textarea rows="3" value={draft.requirements || ""} onChange={e => setField("requirements", e.target.value)} placeholder="Tell us about preferences or special requests" /></label>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="planner-actions"><button className="btn btn-full" type="submit"><Sparkles size={17} /> Generate my starting plan</button><button className="btn btn-outline" type="button" onClick={() => { const blank = { type: "Wedding", date: "", time: "", city: "Hyderabad", area: "", budget: "", guests: "", services: [], subcategory: "", theme: "", requirements: "", brandName: "", influencerNeed: "Not needed", influencerDetails: "" }; setDraft(blank); setEventForm(blank); setPlan(null); setFormError(""); localStorage.removeItem("shubhakaary-plan"); }}>Clear / Reset</button></div>
      </form>
      <div className="planner-result panel">{plan ? <><div className="result-heading"><span className="success-icon"><Check size={21} /></span><div><span className="eyebrow dark">YOUR STARTING PLAN</span><h3>{plan.title}</h3><p>{eventForm.type === "Event Branding" && eventForm.brandName ? `${eventForm.brandName} · ${eventForm.subcategory || "Event Branding"} · ` : ""}{eventForm.city}{eventForm.area ? ` · ${eventForm.area}` : ""} · {eventForm.guests} guests</p></div></div><div className="plan-budget"><small>Estimated event budget</small><strong>{money(eventForm.budget)}</strong><div className="budget-meter"><span style={{ width: "100%" }} /></div></div>{eventForm.type === "Event Branding" && <div className="branding-plan-summary"><strong>Branding brief</strong><span>{eventForm.subcategory || "Event Branding"} for {eventForm.brandName || "your business"}</span><span>Influencer / celebrity: {eventForm.influencerNeed || "Not needed"}{eventForm.influencerDetails ? ` · ${eventForm.influencerDetails}` : ""}</span><span>Services: {(eventForm.services || []).join(", ") || "To be decided"}</span></div>}<div className="branding-plan-summary"><strong>Theme & timeline</strong><span>{plan.details?.theme || "Custom"} theme · {plan.details?.date || "Date to be confirmed"} {plan.details?.time || ""}</span><span>Confirm venue and vendors first, prepare invitations next, then review the schedule before the event.</span>{plan.details?.requirements && <span>Additional requirements: {plan.details.requirements}</span>}</div><h4>Suggested budget split</h4>{plan.allocations.map(a => <div className="allocation" key={a.name}><span>{a.name}</span><strong>{money(a.amount)}</strong></div>)}<h4 className="mt-24">Your checklist</h4>{plan.items.map((item, i) => <div className="plan-item" key={item.title}><span className="step-number">{i + 1}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div></div>)}<h4>Matching sample vendors</h4>{plan.recommended?.length ? vendors.filter(v => plan.recommended.includes(v.id)).map(v => <button key={v.id} className="recommendation" onClick={() => setModal({ type: "vendor-profile", vendor: v })}>{v.name} · {v.area} <ArrowRight size={14}/></button>) : <p className="disclaimer">No matching sample vendors in this city. Try the marketplace.</p>}<p className="disclaimer">These are general planning suggestions, not live AI advice or vendor quotes. Confirm actual costs and availability with providers.</p><button className="btn btn-outline btn-full" onClick={() => { const nextTasks = plan.items.map((item, i) => ({ id: Date.now() + i, title: item.title, done: false })); updateTasks(nextTasks); saveEvent({ type: eventForm.type, date: eventForm.date, city: eventForm.city, area: eventForm.area, budget: Number(eventForm.budget), guests: Number(eventForm.guests), services: eventForm.services, brandName: eventForm.brandName || "", subcategory: eventForm.subcategory || "", influencerNeed: eventForm.influencerNeed || "Not needed", influencerDetails: eventForm.influencerDetails || "" }); navigate("dashboard"); notify("Your event and checklist are saved to the dashboard"); }}>Save event & checklist to dashboard</button></> : <div className="empty-plan"><div className="planner-inspiration"><img src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85" alt="A warmly lit wedding celebration arranged with flowers and candles" /><span>Start imagining your day</span></div><div className="empty-illustration"><Sparkles size={34} /></div><h3>Your event plan starts here</h3><p>Fill in your event details and generate a checklist, suggested budget split and practical next steps.</p><div className="mini-benefits"><span><Check size={15} /> Personalized checklist</span><span><Check size={15} /> Budget suggestions</span><span><Check size={15} /> Vendor priorities</span></div></div>}</div></div>
    </PageShell>;
  }

  function UrgentPage() {
    const [form, setForm] = useState(() => loadSaved("shubhakaary-urgent-draft", { type: "Wedding", services: ["Decorators"], date: "", time: "", city: "Hyderabad", area: "", budget: "", details: "", name: "", phone: "" }));
    const set = (k, v) => setForm(prev => {
      const next = { ...prev, [k]: v };
      localStorage.setItem("shubhakaary-urgent-draft", JSON.stringify(next));
      return next;
    });
    const [urgentError, setUrgentError] = useState("");
    const selected = form.services || (form.service ? [form.service] : []);
    const submit = e => {
      e.preventDefault();
      if (new Date(`${form.date}T${form.time || "00:00"}`).getTime() <= Date.now()) { setUrgentError("Choose a future event date and time."); return; }
      if (!selected.length) { setUrgentError("Choose at least one service."); return; }
      setUrgentError("");
      const matches = vendors.filter(v => selected.includes(v.category) && form.city === "Hyderabad" && (!form.area || v.area.toLowerCase().includes(form.area.toLowerCase())));
      saveRequest({ ...form, services: selected, service: selected.join(", "), suggestedVendors: matches.map(v => v.name), kind: "Last-minute service" });
    };
    return <PageShell onHome={() => navigate("home")} eyebrow="LAST-MINUTE SUPPORT" title={<>Plans changed? Let's find a <em>way forward.</em></>} description="Tell us what you need and when. This form records a request in this demo; it does not check live availability or send it to a real team.">
      <div className="urgent-layout"><div className="urgent-info"><div className="urgent-big-icon"><Zap size={34} /></div><h3>Fast requests.<br /><em>Clear next steps.</em></h3><p>Whether you need a decorator, DJ, photographer or another event service, share the details so the Shubhakaary team can check suitable options.</p><div className="urgent-step"><span>01</span><div><strong>Tell us what you need</strong><small>Service, date, location and budget.</small></div></div><div className="urgent-step"><span>02</span><div><strong>Availability gets checked</strong><small>Providers must confirm their availability.</small></div></div><div className="urgent-step"><span>03</span><div><strong>Review your options</strong><small>Confirm details before committing.</small></div></div></div>
        <form className="panel urgent-form" onSubmit={submit}><h3>Request a service</h3><p className="form-intro">Fields marked * are required.</p><div className="form-grid"><label>Event type *<select value={form.type || "Wedding"} onChange={e => set("type", e.target.value)}>{occasions.map(o => <option key={o.type}>{o.type}</option>)}</select></label><label>Event date *<input type="date" required min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)} value={form.date} onChange={e => set("date", e.target.value)} /></label><label>Preferred time *<input type="time" required value={form.time} onChange={e => set("time", e.target.value)} /></label><label>City *<select required value={form.city || "Hyderabad"} onChange={e => set("city", e.target.value)}>{Object.keys(cityAreas).map(c => <option key={c}>{c}</option>)}</select></label><label>Area / location *<input required list="urgent-areas" value={form.area} onChange={e => set("area", e.target.value)} placeholder="e.g. Gachibowli" /><datalist id="urgent-areas">{(cityAreas[form.city || "Hyderabad"] || []).map(a => <option key={a} value={a}/>)}</datalist></label><label>Approximate budget (₹)<input type="number" min="0" value={form.budget} onChange={e => set("budget", e.target.value)} placeholder="e.g. 15000" /></label><label>Your name *<input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="Full name" /></label><label className="full-field">Mobile number *<input required type="tel" pattern="[0-9+() -]{8,18}" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="Contact number" /></label><label className="full-field">Additional details<textarea rows="3" value={form.details} onChange={e => set("details", e.target.value)} placeholder="Describe your event and requirements..." /></label></div><div className="field-block"><span className="field-label">Required services *</span><div className="service-chips">{marketServices.map(s => <button type="button" key={s.name} className={selected.includes(s.name) ? "chip selected" : "chip"} onClick={() => set("services", selected.includes(s.name) ? selected.filter(x => x !== s.name) : [...selected, s.name])}>{s.name}</button>)}</div></div>{urgentError && <p role="alert" className="form-error">{urgentError}</p>}<button className="btn btn-full" type="submit">Submit service request <ArrowRight size={16} /></button><small className="privacy-note">Demo only: do not enter sensitive personal information. This request stays in this browser.</small></form></div>
    </PageShell>;
  }

  function BudgetPage() {
    const [items, setItems] = useState(() => loadSaved("shubhakaary-budget-items", [{ id: 1, name: "Venue", planned: 20000, actual: 0 }, { id: 2, name: "Catering", planned: 24000, actual: 0 }, { id: 3, name: "Decoration", planned: 16000, actual: 0 }, { id: 4, name: "Photography", planned: 12000, actual: 0 }, { id: 5, name: "Entertainment", planned: 8000, actual: 0 }]));
    const [newName, setNewName] = useState("");
    const storeItems = next => { setItems(next); localStorage.setItem("shubhakaary-budget-items", JSON.stringify(next)); };
    const updateItem = (id, field, value) => storeItems(items.map(item => item.id === id ? { ...item, [field]: Number(value) } : item));
    const totalPlanned = items.reduce((sum, item) => sum + item.planned, 0);
    const totalActual = items.reduce((sum, item) => sum + item.actual, 0);
    const addExpense = () => { if (!newName.trim()) return; storeItems([...items, { id: Date.now(), name: newName.trim(), planned: 0, actual: 0 }]); setNewName(""); };
    return <PageShell onHome={() => navigate("home")} eyebrow="PLAN WITH CLARITY" title={<>Make your budget work <em>for you.</em></>} description="Track planned allocations against actual expenses. Your budget is saved in this browser as you edit it.">
      <div className="budget-summary-grid"><div className="summary-card navy"><span>Total planned</span><strong>{money(totalPlanned)}</strong><small>Across {items.length} categories</small></div><div className="summary-card"><span>Actual expenses</span><strong>{money(totalActual)}</strong><small>Entered by you</small></div><div className="summary-card"><span>Budget remaining</span><strong>{money(totalPlanned - totalActual)}</strong><small>{totalActual > totalPlanned ? "Over planned allocation" : "Compared with your planned amount"}</small></div></div>
      <div className="panel expense-panel"><div className="panel-title"><span className="panel-icon"><Wallet size={20} /></span><div><h3>Expense breakdown</h3><p>Adjust the plan and enter actual expenses as you go.</p></div></div><div className="expense-table"><div className="expense-row expense-header"><span>Category</span><span>Planned (₹)</span><span>Actual (₹)</span><span>Progress</span><span></span></div>{items.map(item => <div className="expense-row" key={item.id}><strong>{item.name}</strong><input type="number" min="0" value={item.planned} onChange={e => updateItem(item.id, "planned", e.target.value)} /><input type="number" min="0" value={item.actual} onChange={e => updateItem(item.id, "actual", e.target.value)} /><div className="expense-progress"><span style={{ width: `${Math.min(100, item.planned ? item.actual / item.planned * 100 : item.actual ? 100 : 0)}%` }} /></div><button className="icon-btn" onClick={() => storeItems(items.filter(i => i.id !== item.id))} aria-label="Remove category"><Trash2 size={16} /></button></div>)}</div><div className="add-expense"><input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Add expense category..." onKeyDown={e => e.key === "Enter" && addExpense()} /><button className="btn btn-outline btn-small" onClick={addExpense}><Plus size={15} /> Add category</button></div><p className="disclaimer">This is a simple budget calculator. It does not process payments or verify vendor quotes.</p></div>
    </PageShell>;
  }

  function DashboardPage() {
    const completed = tasks.filter(t => t.done).length;
    const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    const [newTask, setNewTask] = useState("");
    const toggleTask = id => updateTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
    const addTask = () => { if (!newTask.trim()) return; updateTasks([...tasks, { id: Date.now(), title: newTask.trim(), done: false }]); setNewTask(""); };
    return <PageShell onHome={() => navigate("home")} eyebrow="YOUR EVENT SPACE" title={<>Your celebration, <em>at a glance.</em></>} description="A simple local demo dashboard to keep planning tasks and service enquiries together.">
      <div className="dashboard-welcome"><div><span className="eyebrow">WELCOME TO YOUR PLANNING SPACE</span><h3>{profile?.name ? `Let’s make it happen, ${profile.name.split(" ")[0]}. ✨` : "Let’s make it happen. ✨"}</h3><p>Keep moving forward, one little detail at a time.</p></div><button className="btn" onClick={() => navigate("planner")}>Plan an event <Plus size={16} /></button></div>
      <button className="customer-vendor-link" onClick={() => switchRole("vendor")}><BriefcaseBusiness size={16}/> I provide event services <ArrowRight size={14}/></button>
      <div className="dashboard-stats"><div className="stat-card"><span className="stat-icon"><CalendarDays /></span><div><small>Events being planned</small><strong>{events.length}</strong></div></div><div className="stat-card"><span className="stat-icon"><ClipboardList /></span><div><small>Tasks completed</small><strong>{completed}/{tasks.length}</strong></div></div><div className="stat-card"><span className="stat-icon"><MessageCircle /></span><div><small>Service requests</small><strong>{requests.length}</strong></div></div><div className="stat-card"><span className="stat-icon"><Heart /></span><div><small>Saved vendors</small><strong>{favorites.length}</strong></div></div></div>
      <div className="panel event-list-panel"><div className="panel-title"><span className="panel-icon"><CalendarDays size={20} /></span><div><h3>My events</h3><p>Plans you’ve saved from the event planner.</p></div><button className="text-link" onClick={() => navigate("planner")}>Add event <Plus size={15} /></button></div>{events.length ? <div className="event-list">{events.map(event => <article className="event-row" key={event.id}><span className="event-date"><CalendarDays size={18} /><small>{event.date ? new Date(`${event.date}T12:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "Date TBD"}</small></span><div className="event-info"><strong>{event.type}{event.subcategory ? ` · ${event.subcategory}` : ""}</strong><small>{event.brandName ? `${event.brandName} · ` : ""}{event.city}{event.area ? ` · ${event.area}` : ""} · {event.guests} guests</small></div><span className="event-budget">{money(event.budget)}</span><span className="status-pill">{event.status}</span></article>)}</div> : <div className="event-empty"><p>Your saved event plans will show up here.</p><button className="btn btn-outline btn-small" onClick={() => navigate("planner")}>Create your first plan <ArrowRight size={15} /></button></div>}</div>
      <div className="dashboard-grid"><div className="panel checklist-panel"><div className="panel-title"><span className="panel-icon"><ClipboardList size={20} /></span><div><h3>Event checklist</h3><p>Your next steps in one place.</p></div><span className="progress-label">{progress}%</span></div><div className="budget-meter"><span style={{ width: `${progress}%` }} /></div><div className="task-list">{tasks.map(t => <label key={t.id} className={t.done ? "task-row done" : "task-row"}><input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} /><span className="custom-check"><Check size={13} /></span><span>{t.title}</span></label>)}</div><div className="add-task"><input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Add a planning task..." onKeyDown={e => e.key === "Enter" && addTask()} /><button className="btn btn-small" onClick={addTask}><Plus size={15} /> Add</button></div></div>
      <div className="panel request-panel"><div className="panel-title"><span className="panel-icon"><MessageCircle size={20} /></span><div><h3>My service requests</h3><p>Requests saved in this browser.</p></div></div>{requests.length ? requests.map(r => <div className="request-row" key={r.id}><div><strong>{r.service || r.vendor?.name || r.kind}</strong><small>{r.area || r.vendor?.area || r.date || "Details provided"}</small></div><span className="status-pill">{r.status}</span>{r.suggestedVendors?.length > 0 && <small>Possible matches: {r.suggestedVendors.join(", ")} · Availability unconfirmed</small>}</div>) : <div className="empty-small"><MessageCircle size={24} /><p>No requests yet.</p><button className="text-link" onClick={() => navigate("urgent")}>Request urgent service <ArrowRight size={14} /></button></div>}<button className="btn btn-outline btn-full mt-16" onClick={() => navigate("vendors")}>Find a vendor</button></div></div>
      <div className="panel saved-panel"><div className="panel-title"><span className="panel-icon"><Heart size={20} /></span><div><h3>Saved vendors</h3><p>Vendors you've added to your shortlist.</p></div></div>{favorites.length ? <div className="saved-list">{vendors.filter(v => favorites.includes(v.id)).map(v => <div className="saved-vendor" key={v.id}><div><strong>{v.name}</strong><small>{v.category} · {v.area}</small></div><button className="text-link" onClick={() => setModal({ type: "booking", vendor: v })}>Enquire <ArrowRight size={14} /></button></div>)}</div> : <p className="muted">Tap the heart on a vendor card to save a vendor here.</p>}</div>
    </PageShell>;
  }

  function EmptyState({ title, text, action }) {
    return <div className="empty-state"><Search size={28} /><h3>{title}</h3><p>{text}</p><button className="btn btn-outline" onClick={action}>Reset filters</button></div>;
  }

  function ChatWidget() {
    const send = (e) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      const input = chatInput.trim();
      const next = [...chatMessages, { role: "user", text: input }];
      let reply = "I can help you get started. Please share your event type, date, Hyderabad area and approximate budget. This demo assistant does not check live vendor availability.";
      if (/decor|vendor|photograph|cater|dj|makeup|venue/i.test(input)) reply = "We can help you explore that service. What is your event date, which area is the venue in, and what budget would you like to work with? Please note: this demo does not check live availability.";
      else if (/budget|cost|price/i.test(input)) reply = "A useful starting point is to list your must-have services and set aside a small contingency. Open the Budget Planner to enter your own estimates. Actual prices must be confirmed with vendors.";
      else if (/urgent|today|tomorrow|last.minute/i.test(input)) reply = "For a last-minute requirement, open Last-Minute Booking and share the service, date, area and contact details. Availability must be confirmed by the provider.";
      else if (/hello|hi|hey/i.test(input)) reply = "Hi there! 🎉 Are you planning a wedding, birthday, engagement, housewarming, college event or something else?";
      const updatedMessages = [...next, { role: "bot", text: reply }];
      setChatMessages(updatedMessages);
      localStorage.setItem("shubhakaary-chat", JSON.stringify(updatedMessages));
      setChatInput("");
    };
    return <><button className="chat-launcher" onClick={() => setChatOpen(!chatOpen)} aria-label="Open Shubhakaary assistant">{chatOpen ? <X size={22} /> : <MessageCircle size={22} />}<span>Ask Shubhakaary</span></button>{chatOpen && <div className="chat-window"><div className="chat-head"><span className="chat-avatar"><Sparkles size={18} /></span><div><strong>Shubhakaary Assistant</strong><small><span className="online-dot"></span> Planning guide</small></div><button onClick={() => setChatOpen(false)} aria-label="Close chat"><X size={18} /></button></div><div className="chat-body">{chatMessages.map((m, i) => <div className={`chat-bubble ${m.role}`} key={i}>{m.text}</div>)}<div className="chat-shortcuts"><button onClick={() => { setChatOpen(false); navigate("planner"); }}>Plan an event</button><button onClick={() => { setChatOpen(false); navigate("vendors"); }}>Find vendors</button><button onClick={() => { setChatOpen(false); navigate("urgent"); }}>Urgent service</button><button onClick={() => { setChatOpen(false); navigate("budget"); }}>Budget planner</button></div>{import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER && <a className="whatsapp-link" href={`https://wa.me/${String(import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER).replace(/\D/g, "")}?text=${encodeURIComponent("Hello Shubhakaary, I need help planning an event.")}`} target="_blank" rel="noreferrer">Continue on WhatsApp <ArrowRight size={14}/></a>}</div><form className="chat-input" onSubmit={send}><input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Type your message..." /><button aria-label="Send message" type="submit"><Send size={17} /></button></form></div>}</>;
  }

  function Footer() {
    return <footer className="footer"><div className="container footer-main"><div className="footer-brand"><button className="brand footer-logo" onClick={() => navigate("home")}><img className="brand-logo-full" src="/shubhakaary-logo.png" alt="Shubhakaary logo" /><span className="brand-copy"><small>Plan it. Manage it. Celebrate it.</small></span></button><p>Bringing your event plans, vendor enquiries and little details together in one place.</p><div className="social-links"><a href="https://www.instagram.com/shubhakaary_360/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a><a href="mailto:shubhakaary@gmail.com" aria-label="Email"><Mail size={17} /></a></div></div><div><h4>Explore</h4><button onClick={() => navigate("vendors")}>Find vendors</button><button onClick={() => navigate("planner")}>AI event planner</button><button onClick={() => navigate("urgent")}>Last-minute booking</button><button onClick={() => navigate("budget")}>Budget planner</button></div><div><h4>For partners</h4><button onClick={() => openLogin("vendor")}>Become a vendor</button><button onClick={() => openLogin("customer")}>Sign in</button><button onClick={() => notify("Contact form will be added in the next phase.")}>Contact support</button><a className="admin-entry" href="#/admin/dashboard">Admin workspace</a></div><div className="footer-contact"><h4>Let's connect</h4><p><Mail size={15} /> shubhakaary@gmail.com</p><p><MapPin size={15} /> Hyderabad, Telangana</p><span className="footer-note">Vendor availability and prices require confirmation.</span></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Shubhakaary. All rights reserved.</span><span>Built for better celebrations ✦</span></div></footer>;
  }

  if (adminOpen) return <React.Suspense fallback={<div className="adm-loading">Opening admin workspace…</div>}><AdminDashboard onExit={() => { window.location.hash = ""; setAdminOpen(false); navigate("home"); }} /></React.Suspense>;

  if (page === "vendor-dashboard") return <VendorDashboard profile={profile} onLogout={logout} onCustomerDashboard={() => switchRole("customer")} />;

  return <><Header />{page === "home" && <HomePage />}{page === "vendors" && VendorsPage()}{page === "planner" && <PlannerPage />}{page === "urgent" && <UrgentPage />}{page === "budget" && <BudgetPage />}{page === "dashboard" && <DashboardPage />}<Footer />{ChatWidget()}{modal && <Modal {...{ modal, profile, setModal, saveRequest, authBusy, setAuthBusy, authError, setAuthError, authNotice, setAuthNotice, logout }} />}{toast && <div className="toast"><Check size={17} />{toast}</div>}</>;
}

export default App;
