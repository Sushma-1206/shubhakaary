import React, { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, Users, BriefcaseBusiness, UserRound, ShieldCheck, Tags, CalendarDays, Zap, FolderKanban, Wallet, CircleDollarSign, Star, Megaphone, Sparkles, FileBarChart, Headphones, Bell, Settings, Menu, X, LogOut, RefreshCw } from "lucide-react";
import { supabase } from "./lib/supabase.js";
import { adminSections, money } from "./adminData.js";
import "./admin.css";

const icons = { dashboard: LayoutDashboard, customers: Users, vendors: BriefcaseBusiness, managers: UserRound, verification: ShieldCheck, categories: Tags, bookings: CalendarDays, urgent: Zap, events: FolderKanban, finance: Wallet, commissions: CircleDollarSign, reviews: Star, marketing: Megaphone, assistant: Sparkles, analytics: FileBarChart, support: Headphones, notifications: Bell, team: Users, settings: Settings };
const collections = ["customers","vendors","managers","categories","bookings","urgent","events","expenses","reviews","marketing","assistant","support","notifications","team"];
const emptyData = () => Object.fromEntries(collections.map(key => [key, []]));
const routeSection = () => {
  const id = window.location.hash.split("/")[2] || "dashboard";
  return adminSections.some(([key]) => key === id) ? id : "dashboard";
};
const sections = {
  customers: ["Customer profiles", ["name","email","created_at"]],
  vendors: ["Vendor profiles", ["business_name","category","address","experience"]],
  bookings: ["Bookings", ["customer_name","service","event_date","location","amount","paid","status"]],
  events: ["Events", ["customer_name","event_type","event_date","location","status"]],
  reviews: ["Reviews", ["rating","review","vendor_response","created_at"]]
};
const labels = { business_name:"Business", category:"Category", address:"Address", experience:"Experience", name:"Name", email:"Email", created_at:"Created", customer_name:"Customer", service:"Service", event_date:"Event date", location:"Location", amount:"Amount", paid:"Paid", status:"Status", event_type:"Event type", rating:"Rating", review:"Review", vendor_response:"Response" };
async function readRows(table, fields) {
  const rows = [];
  for (let start = 0; ; start += 500) {
    const { data, error } = await supabase.from(table).select(fields).order("id").range(start, start + 499);
    if (error) throw new Error("Records could not be retrieved.");
    rows.push(...(data || []));
    if (!data || data.length < 500) return rows;
  }
}
async function loadRecords() {
  const specs = [
    ["profiles","id,name,email,role,created_at"],
    ["vendor_profiles","id,business_name,category,address,experience"],
    ["bookings","id,customer_name,service,event_date,location,amount,paid,status,event_type"],
    ["vendor_reviews","id,rating,review,vendor_response,created_at"]
  ];
  const results = await Promise.allSettled(specs.map(([table, fields]) => readRows(table, fields)));
  const next = emptyData();
  const unavailable = [];
  results.forEach((result, i) => {
    if (result.status !== "fulfilled") { unavailable.push(specs[i][0]); return; }
    const rows = result.value;
    if (i === 0) next.customers = rows.filter(r => r.role === "customer");
    if (i === 1) next.vendors = rows;
    if (i === 2) { next.bookings = rows; next.events = rows.filter(r => r.event_date); }
    if (i === 3) next.reviews = rows;
  });
  return { data: next, unavailable };
}
function exportBookings(rows) {
  const keys = ["id","event_date","service","amount","paid","status"];
  const cell = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const csv = [keys, ...rows.map(r => keys.map(k => r[k]))].map(row => row.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a"); link.href=url; link.download="shubhakaary-bookings.csv"; link.click(); URL.revokeObjectURL(url);
}
export default function AdminDashboard({ onExit }) {
  const [section,setSection] = useState(routeSection);
  const [data,setData] = useState(emptyData);
  const [unavailable,setUnavailable] = useState([]);
  const [state,setState] = useState("loading");
  const [menu,setMenu] = useState(false);
  const [query,setQuery] = useState("");
  const [page,setPage] = useState(0);
  const refresh = useCallback(async () => {
    if (!supabase) { setState("unconfigured"); return; }
    setState("loading");
    try { const result = await loadRecords(); setData(result.data); setUnavailable(result.unavailable); setState("ready"); }
    catch { setState("error"); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    const change = () => { setSection(routeSection()); setQuery(""); setPage(0); setMenu(false); };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const go = id => { window.location.hash = "/admin/" + id; setSection(id); setQuery(""); setPage(0); setMenu(false); };
  const info = adminSections.find(([id]) => id === section);
  const ready = state === "ready" && !unavailable.includes("bookings");
  const tableFor = { customers: "profiles", vendors: "vendor_profiles", bookings: "bookings" };
  const count = key => state !== "ready" || unavailable.includes(tableFor[key]) ? "—" : data[key].length;
  const paid = data.bookings.reduce((sum,r) => sum + Number(r.paid || 0), 0);
  const stats = [["Customers",count("customers"),Users],["Vendors",count("vendors"),BriefcaseBusiness],["Bookings",count("bookings"),CalendarDays],["Recorded payments",ready ? money(paid) : "—",Wallet]];
  const config = sections[section];
  const source = section === "finance" || section === "analytics" ? "bookings" : section;
  const keys = config?.[1] || (["finance","analytics"].includes(section) ? ["event_date","amount","paid","status"] : []);
  const filtered = (data[source] || []).filter(r => Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()));
  const pageCount = Math.max(1,Math.ceil(filtered.length/20));
  const safePage = Math.min(page,pageCount-1);
  const shown = filtered.slice(safePage*20,(safePage+1)*20);
  return <div className="adm-app">
    {menu && <button className="adm-scrim" onClick={()=>setMenu(false)} aria-label="Close navigation"/>}
    <aside className={'adm-sidebar '+(menu?"open":"")}>
      <div className="adm-brand"><img src="/shubhakaary-logo.png" alt=""/><div><strong>Shubhakaary</strong><small>Admin workspace</small></div><button className="adm-mobile-close" onClick={()=>setMenu(false)} aria-label="Close navigation"><X size={19}/></button></div>
      <div className="adm-side-label">PLATFORM MANAGEMENT</div>
      <nav>{adminSections.map(([id,label])=>{const Icon=icons[id];return <button key={id} className={section===id?"active":""} onClick={()=>go(id)}><Icon size={17}/><span>{label}</span></button>;})}</nav>
      <button className="adm-exit" onClick={onExit}><LogOut size={17}/> Exit workspace</button>
    </aside>
    <main className="adm-main">
      <header className="adm-top"><button className="adm-menu" onClick={()=>setMenu(true)} aria-label="Open navigation"><Menu size={21}/></button><div><span className="adm-kicker">SHUBHAKAARY ADMIN</span><strong>{info[1]}</strong></div><button className="adm-button secondary" onClick={refresh} disabled={state==="loading"}><RefreshCw size={16}/> Refresh</button></header>
      <div className="adm-content">
        <div className="adm-heading"><div><span className="adm-kicker">PLATFORM OPERATIONS</span><h1>{info[1]}</h1><p>{info[2]}</p></div></div>
        <div className="adm-disclaimer" role="status">{state==="loading" ? "Loading database records…" : state==="unconfigured" ? "Database connection is unavailable in this deployment." : state==="error" ? "Unable to retrieve records. Please refresh." : unavailable.length ? "Some records could not be retrieved. Totals are unavailable." : "Showing records available from the connected database. No sample records are generated."}</div>
        {section==="dashboard" && <><div className="adm-stats">{stats.map(([label,value,Icon])=><article className="adm-stat" key={label}><span className="adm-stat-icon"><Icon size={21}/></span><div><small>{label}</small><strong>{value}</strong></div></article>)}</div>
          <section className="adm-panel"><div className="adm-panel-head"><div><h2>Recent bookings</h2><p>Latest records returned by the database.</p></div><button className="adm-link" onClick={()=>go("bookings")}>View bookings</button></div>
          {data.bookings.length ? [...data.bookings].sort((a,b)=>String(b.event_date||"").localeCompare(String(a.event_date||""))).slice(0,6).map(r=><p key={r.id}>{r.service || "Booking"} · {r.event_date || "Date not set"} · {r.status}</p>) : <div className="adm-empty">No booking records available.</div>}</section></>}
        {section!=="dashboard" && (keys.length ? <section className="adm-panel">
          <div className="adm-panel-head"><div><h2>Database records</h2><p>{filtered.length} available records</p></div></div>
          <div className="adm-controls"><div className="adm-search"><input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search records"/></div>
          {["finance","analytics"].includes(section)&&<button className="adm-button secondary" onClick={()=>exportBookings(filtered)}>Export CSV</button>}</div>
          {shown.length ? <div className="adm-table-wrap"><table className="adm-table"><thead><tr>{keys.map(k=><th key={k}>{labels[k]||k}</th>)}</tr></thead><tbody>{shown.map(r=><tr key={r.id}>{keys.map(k=><td key={k}>{["amount","paid"].includes(k)?money(r[k]):String(r[k]??"—")}</td>)}</tr>)}</tbody></table></div> : <div className="adm-empty">No records available for this section.</div>}
          <div className="adm-pagination"><span>Page {safePage+1} of {pageCount}</span><button disabled={!safePage} onClick={()=>setPage(safePage-1)}>Previous</button><button disabled={safePage+1>=pageCount} onClick={()=>setPage(safePage+1)}>Next</button></div>
        </section> : <section className="adm-panel"><h2>Records unavailable</h2><p>This section has no connected data source in the current application.</p></section>)}
      </div>
    </main>
  </div>;
}
