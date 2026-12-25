import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownToLine, ArrowLeft, ArrowRight, BarChart3, Bell, BriefcaseBusiness,
  CalendarDays, Check, ChevronLeft, ChevronRight, CircleDollarSign, ClipboardList,
  FileBarChart, FileText, FolderKanban, Headphones, LayoutDashboard, LogOut, Megaphone,
  Menu, MessageCircle, Pencil, Plus, Search, Settings, ShieldCheck, Sparkles, Star,
  Tags, Trash2, Users, UserRound, Wallet, X, Zap
} from "lucide-react";
import { adminSections, adminFields, createAdminData, money } from "./adminData";
import "./admin.css";

const icons = { dashboard: LayoutDashboard, customers: Users, vendors: BriefcaseBusiness,
  managers: UserRound, verification: ShieldCheck, categories: Tags, bookings: CalendarDays,
  urgent: Zap, events: FolderKanban, finance: Wallet, commissions: CircleDollarSign,
  reviews: Star, marketing: Megaphone, assistant: Sparkles, analytics: FileBarChart,
  support: Headphones, notifications: Bell, team: Users, settings: Settings };
const storageKey = "shubhakaary-admin-sample-v1";
const routeSection = () => {
  const section = window.location.hash.split("/")[2] || "dashboard";
  return adminSections.some(([id]) => id === section) ? section : "dashboard";
};
const loadData = () => {
  try { const saved = localStorage.getItem(storageKey); return saved ? JSON.parse(saved) : createAdminData(); }
  catch { return createAdminData(); }
};
const columns = {
  customers: ["name","email","location","registered","status"],
  vendors: ["name","category","location","price","status","featured"],
  verification: ["name","category","documents","status"],
  managers: ["name","organization","experience","assigned","status"],
  categories: ["name","specialty","status"],
  bookings: ["customer","vendor","service","date","amount","payment","status"],
  urgent: ["customer","service","location","date","vendor","status"],
  events: ["name","customer","manager","date","status"],
  finance: ["name","amount","date","status"],
  commissions: ["customer","vendor","amount","commission","payment"],
  reviews: ["customer","vendor","rating","comment","status"],
  marketing: ["name","type","content","status"],
  assistant: ["customer","channel","topic","usage","status"],
  support: ["customer","topic","status"],
  notifications: ["name","message","status"],
  team: ["name","scope","status"]
};
const labels = { name:"Name", email:"Email", category:"Category", location:"Location", registered:"Registered",
  status:"Status", price:"Starting price", featured:"Featured", documents:"Documents", organization:"Organization",
  experience:"Experience", assigned:"Assigned events", customer:"Customer", vendor:"Vendor", service:"Service",
  date:"Date", amount:"Amount", payment:"Payment", commission:"Commission", budget:"Budget", manager:"Manager",
  rating:"Rating", comment:"Review", type:"Type", content:"Content", channel:"Channel", topic:"Topic",
  usage:"Usage", message:"Message", scope:"Responsibilities" };
const numericMoney = ["price","amount","commission","budget","cost"];
const format = (key, value) => value === "" || value == null ? "—" : numericMoney.includes(key) ? money(value) : String(value);
const todayKey = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
const makeId = prefix => `${prefix.toUpperCase().slice(0,3)}-${Date.now().toString(36).toUpperCase()}`;

function Status({ value }) {
  const tone = ["Approved","Verified","Active","Paid","Completed","Published","Read","Resolved","Confirmed"].includes(value) ? "good"
    : ["Pending","New","Unread","Needs support","Open","Assigned","In progress"].includes(value) ? "warm"
    : ["Rejected","Suspended","Blocked","Cancelled","Refunded","Hidden"].includes(value) ? "bad" : "neutral";
  return <span className={`adm-status ${tone}`}>{value || "—"}</span>;
}

function RevenueChart({ bookings }) {
  const now = new Date();
  const months = Array.from({length:6}, (_,i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
    return { label: date.toLocaleDateString("en-IN",{month:"short"}), amount: bookings.filter(b => b.payment === "Paid" && b.date?.startsWith(key)).reduce((sum,b) => sum + Number(b.commission || 0),0) };
  });
  const max = Math.max(4000, Math.ceil(Math.max(...months.map(m=>m.amount))/4000)*4000);
  return <section className="adm-panel adm-chart">
    <div className="adm-panel-head"><div><span className="adm-kicker">FINANCIAL ACTIVITY</span><h2>Monthly revenue</h2><p>Commission from paid bookings over six months.</p></div><span className="adm-chip">Last 6 months</span></div>
    <div className="adm-chart-body"><div className="adm-chart-axis">{[4,3,2,1,0].map(n=><span key={n}>₹{n ? `${max*n/4/1000}K` : "0"}</span>)}</div>
      <div className="adm-chart-plot"><div className="adm-gridlines">{[0,1,2,3,4].map(n=><i key={n}/>)}</div>
        <div className="adm-bars">{months.map(m=><div className="adm-bar-col" key={m.label}><div className="adm-bar-track"><div className="adm-bar" style={{height:`${m.amount/max*100}%`}} title={`${m.label}: ${money(m.amount)}`}/></div><span>{m.label}</span></div>)}</div>
      </div>
    </div>
  </section>;
}

function ReportPrint({ data, rows, period }) {
  const paid = rows.filter(b=>b.payment==="Paid");
  return <div className="adm-print">
    <h1>Shubhakaary financial report</h1><p>{period} · Generated {todayKey()} · Sample workspace</p>
    <p>Booking value {money(rows.reduce((n,b)=>n+Number(b.amount||0),0))} · Revenue {money(paid.reduce((n,b)=>n+Number(b.commission||0),0))}</p>
    <table><thead><tr>{["Booking","Date","Amount","Commission","Payment"].map(x=><th key={x}>{x}</th>)}</tr></thead>
      <tbody>{rows.map(b=><tr key={b.id}><td>{b.id}</td><td>{b.date}</td><td>{money(b.amount)}</td><td>{money(b.commission)}</td><td>{b.payment}</td></tr>)}</tbody>
    </table><p>Expenses recorded in workspace {money(data.expenses.reduce((n,e)=>n+Number(e.amount||0),0))}</p>
  </div>;
}

export default function AdminDashboard({ onExit }) {
  const [section,setSection] = useState(routeSection);
  const [data,setData] = useState(loadData);
  const [query,setQuery] = useState("");
  const [statusFilter,setStatusFilter] = useState("All");
  const [page,setPage] = useState(0);
  const [editor,setEditor] = useState(null);
  const [detail,setDetail] = useState(null);
  const [mobile,setMobile] = useState(false);
  const [period,setPeriod] = useState("Monthly");
  const [financeView,setFinanceView] = useState("Bookings");
  const [notice,setNotice] = useState("");
  useEffect(()=>{
    const onHash = () => { setSection(routeSection()); setQuery(""); setStatusFilter("All"); setPage(0); setMobile(false); };
    window.addEventListener("hashchange",onHash);
    return ()=>window.removeEventListener("hashchange",onHash);
  },[]);
  useEffect(()=>{
    if (!notice) return;
    const timer = setTimeout(()=>setNotice(""),3000);
    return ()=>clearTimeout(timer);
  },[notice]);
  const persist = next => { setData(next); localStorage.setItem(storageKey,JSON.stringify(next)); };
  const go = id => { window.location.hash = `/admin/${id}`; setSection(id); setQuery(""); setStatusFilter("All"); setPage(0); setMobile(false); setEditor(null); setDetail(null); window.scrollTo(0,0); };
  const sectionInfo = adminSections.find(([id])=>id===section) || adminSections[0];
  const source = section === "verification" ? "vendors" : section === "commissions" ? "bookings" : section === "finance" ? (financeView === "Expenses" ? "expenses" : "bookings") : section;
  const rows = Array.isArray(data[source]) ? data[source] : [];
  const sectionRows = section === "verification" ? rows.filter(r=>r.status==="Pending") : rows;
  const filtered = sectionRows.filter(row => (statusFilter === "All" || row.status === statusFilter) && Object.values(row).join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  const pageSize = 12;
  const safePage = Math.min(page,Math.max(0,Math.ceil(filtered.length/pageSize)-1));
  const shown = filtered.slice(safePage*pageSize,(safePage+1)*pageSize);
  const availableStatuses = [...new Set(sectionRows.map(r=>r.status).filter(Boolean))];
  const fields = adminFields[source] || [];
  const canEdit = Boolean(fields.length) && section !== "commissions" && section !== "team";
  const updateRow = (collection,record) => {
    const list = data[collection] || [];
    const exists = list.some(r=>r.id===record.id);
    persist({...data,[collection]:exists ? list.map(r=>r.id===record.id ? record : r) : [record,...list]});
    setEditor(null); setDetail(null); setNotice("Sample record saved");
  };
  const openEditor = (record=null) => {
    const initial = record ? {...record} : {id:makeId(source)};
    if (!record) fields.forEach(([key,,type])=>{initial[key]=Array.isArray(type) ? type[0] : type==="number" ? 0 : type==="date" ? todayKey() : "";});
    setEditor(initial); setDetail(null);
  };
  const changeStatus = (row,status) => updateRow(source,{...row,status});
  const removeCategory = row => {
    if (!window.confirm(`Remove sample category "${row.name}"?`)) return;
    persist({...data,categories:data.categories.filter(r=>r.id!==row.id)});setDetail(null);setNotice("Sample category removed");
  };
  const reportRows = useMemo(()=>{
    const now = new Date(); const day = todayKey();
    const start = new Date(now.getFullYear(),now.getMonth(),now.getDate());
    if (period === "Weekly") start.setDate(start.getDate()-6);
    if (period === "Monthly") start.setDate(1);
    if (period === "Yearly") { start.setMonth(0,1); }
    const from = new Date(start.getTime()-start.getTimezoneOffset()*60000).toISOString().slice(0,10);
    return data.bookings.filter(b=>b.date>=from && b.date<=day);
  },[data.bookings,period]);
  const exportCSV = () => {
    const keys = ["id","customer","vendor","service","date","amount","commission","payment","status"];
    const csv = [keys, ...reportRows.map(r=>keys.map(k=>r[k] ?? ""))].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download=`shubhakaary-${period.toLowerCase()}-report.csv`;a.click();URL.revokeObjectURL(url);
  };
  const paid = data.bookings.filter(b=>b.payment==="Paid");
  const sum = (list,key) => list.reduce((n,r)=>n+Number(r[key]||0),0);
  const revenue = sum(paid,"commission");
  const pending = data.vendors.filter(v=>v.status==="Pending").length;
  const stats = [
    ["Total customers",data.customers.length,Users,"Customer profiles"],
    ["Total vendors",data.vendors.length,BriefcaseBusiness,"Vendor profiles"],
    ["Event managers",data.managers.length,UserRound,"Manager profiles"],
    ["Total bookings",data.bookings.length,CalendarDays,"All bookings"],
    ["Total revenue",money(revenue),CircleDollarSign,"Paid commissions"],
    ["Pending approvals",pending,ShieldCheck,"Vendor applications"],
    ["Urgent requests",data.urgent.filter(r=>["New","Assigned"].includes(r.status)).length,Zap,"Awaiting resolution"],
    ["Completed events",data.bookings.filter(b=>b.status==="Completed").length,Check,"Completed bookings"]
  ];
  const financeStats = [
    ["Booking value",sum(data.bookings.filter(b=>b.status!=="Cancelled"),"amount")],
    ["Platform revenue",revenue],["Vendor payouts",sum(paid,"amount")-revenue],
    ["Pending payments",sum(data.bookings.filter(b=>b.payment==="Pending"),"amount")],
    ["Refunds",sum(data.bookings.filter(b=>b.payment==="Refunded"),"amount")],
    ["Expenses",sum(data.expenses,"amount")],["Net profit",revenue-sum(data.expenses,"amount")]
  ];
  const tableKeys = columns[section] || [];
  const renderTable = (list,keys,interactive=true) => <div className="adm-table-wrap"><table className="adm-table">
    <thead><tr><th>Reference</th>{keys.map(k=><th key={k}>{labels[k]||k}</th>)}{interactive&&<th>Details</th>}</tr></thead>
    <tbody>{list.map(row=><tr key={row.id}><td className="adm-ref">{row.id}</td>{keys.map(k=><td key={k}>{k==="status"||k==="payment" ? <Status value={row[k]}/> : format(k,row[k])}</td>)}
      {interactive&&<td><button className="adm-link" onClick={()=>setDetail(row)}>View <ArrowRight size={14}/></button></td>}</tr>)}</tbody>
  </table></div>;

  return <div className="adm-app">
    <ReportPrint data={data} rows={reportRows} period={period}/>
    {mobile&&<button className="adm-scrim" onClick={()=>setMobile(false)} aria-label="Close navigation"/>}
    <aside className={`adm-sidebar ${mobile?"open":""}`}>
      <div className="adm-brand"><img src="/shubhakaary-logo.png" alt=""/><div><strong>Shubhakaary</strong><small>Admin workspace</small></div><button className="adm-mobile-close" onClick={()=>setMobile(false)} aria-label="Close navigation"><X size={19}/></button></div>
      <div className="adm-side-label">PLATFORM MANAGEMENT</div>
      <nav>{adminSections.map(([id,label])=>{const Icon=icons[id];return <button key={id} className={section===id?"active":""} onClick={()=>go(id)}><Icon size={17}/><span>{label}</span>{id==="urgent"&&data.urgent.filter(r=>r.status==="New").length>0&&<b>{data.urgent.filter(r=>r.status==="New").length}</b>}</button>;})}</nav>
      <button className="adm-exit" onClick={onExit}><LogOut size={17}/> Exit workspace</button>
    </aside>
    <main className="adm-main">
      <header className="adm-top"><button className="adm-menu" onClick={()=>setMobile(true)} aria-label="Open navigation"><Menu size={21}/></button>
        <div><span className="adm-kicker">SHUBHAKAARY ADMIN</span><strong>{sectionInfo[1]}</strong></div>
        <div className="adm-top-right"><span className="adm-sample">Sample workspace</span><button className="adm-top-icon" onClick={()=>go("notifications")} aria-label="Notifications"><Bell size={19}/></button><span className="adm-avatar">A</span></div>
      </header>
      <div className="adm-content">
        <div className="adm-heading"><div><span className="adm-kicker">PLATFORM OPERATIONS</span><h1>{sectionInfo[1]}</h1><p>{sectionInfo[2]}</p></div>
          {section==="dashboard"&&<button className="adm-button secondary" onClick={()=>go("analytics")}><BarChart3 size={16}/> View reports</button>}
          {canEdit&&section!=="verification"&&section!=="finance"&&<button className="adm-button" onClick={()=>openEditor()}><Plus size={16}/> Add record</button>}
        </div>
        <div className="adm-disclaimer">Illustrative records are saved in this browser. Changes here do not affect live accounts, bookings or payments.</div>
        {section==="dashboard"&&<>
          <div className="adm-stats">{stats.map(([label,value,Icon,sub])=><article className="adm-stat" key={label}><span className="adm-stat-icon"><Icon size={21}/></span><div><small>{label}</small><strong>{value}</strong><em>{sub}</em></div></article>)}</div>
          <div className="adm-overview-grid"><RevenueChart bookings={data.bookings}/>
            <section className="adm-panel"><div className="adm-panel-head"><div><span className="adm-kicker">ACTION CENTRE</span><h2>Needs attention</h2></div></div>
              {[["Vendor applications",pending,"verification",ShieldCheck],["Urgent requests",data.urgent.filter(r=>r.status==="New").length,"urgent",Zap],["Support cases",data.support.filter(r=>r.status!=="Resolved").length,"support",Headphones],["Unread notices",data.notifications.filter(r=>r.status==="Unread").length,"notifications",Bell]].map(([label,n,id,Icon])=><button className="adm-attention" key={id} onClick={()=>go(id)}><span><Icon size={17}/>{label}</span><b>{n}</b><ChevronRight size={15}/></button>)}
            </section>
          </div>
          <section className="adm-panel"><div className="adm-panel-head"><div><span className="adm-kicker">OPERATIONS</span><h2>Recent bookings</h2></div><button className="adm-link" onClick={()=>go("bookings")}>All bookings <ArrowRight size={15}/></button></div>{renderTable(data.bookings.slice(0,6),columns.bookings,false)}</section>
        </>}
        {(section==="finance"||section==="analytics")&&<>
          <div className="adm-finance-grid">{financeStats.map(([label,value])=><article className="adm-stat" key={label}><div><small>{label}</small><strong>{money(value)}</strong></div></article>)}</div>
          <RevenueChart bookings={data.bookings}/>
          <section className="adm-panel adm-report"><div className="adm-panel-head"><div><span className="adm-kicker">REPORT EXPORT</span><h2>Financial reports</h2><p>Paid, pending and refunded booking records for the selected period.</p></div></div>
            <div className="adm-controls"><select value={period} onChange={e=>setPeriod(e.target.value)}>{["Daily","Weekly","Monthly","Yearly"].map(x=><option key={x}>{x}</option>)}</select>
              <button className="adm-button secondary" onClick={exportCSV}><ArrowDownToLine size={16}/> Excel CSV</button>
              <button className="adm-button secondary" onClick={()=>window.print()}><FileText size={16}/> Print / PDF</button></div>
            {renderTable(reportRows.slice(0,12),["date","amount","commission","payment"],false)}
          </section>
          {section==="finance"&&<section className="adm-panel"><div className="adm-panel-head"><div><h2>Financial records</h2></div><div className="adm-controls">{["Bookings","Expenses"].map(v=><button className={financeView===v?"adm-button":"adm-button secondary"} key={v} onClick={()=>{setFinanceView(v);setPage(0);}}>{v}</button>)}</div></div>
            {financeView==="Expenses"&&<button className="adm-button" onClick={()=>openEditor()}><Plus size={16}/> Add expense</button>}
            {renderTable(rows.slice(0,12),columns.finance && financeView==="Expenses" ? columns.finance : columns.bookings)}
          </section>}
        </>}
        {!["dashboard","finance","analytics","settings","team"].includes(section)&&<section className="adm-panel">
          <div className="adm-panel-head"><div><span className="adm-kicker">RECORDS</span><h2>{sectionInfo[1]}</h2><p>{filtered.length} matching records</p></div></div>
          <div className="adm-controls"><div className="adm-search"><Search size={17}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search records"/></div>
            {availableStatuses.length>0&&<select value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(0);}}><option>All</option>{availableStatuses.map(s=><option key={s}>{s}</option>)}</select>}
          </div>
          {shown.length ? renderTable(shown,tableKeys) : <div className="adm-empty">No matching records.</div>}
          <div className="adm-pagination"><span>Page {safePage+1} of {Math.max(1,Math.ceil(filtered.length/pageSize))}</span>
            <button disabled={safePage===0} onClick={()=>setPage(safePage-1)} aria-label="Previous page"><ChevronLeft size={17}/></button>
            <button disabled={(safePage+1)*pageSize>=filtered.length} onClick={()=>setPage(safePage+1)} aria-label="Next page"><ChevronRight size={17}/></button></div>
        </section>}
        {section==="team"&&<section className="adm-panel"><div className="adm-panel-head"><div><h2>Team responsibilities</h2><p>Reference for the six team roles.</p></div></div>
          <div className="adm-team-grid">{data.team.map((r,i)=><article key={r.id}><span className="adm-stat-icon"><Users size={19}/></span><h3>{r.name}</h3><p>{r.scope}</p></article>)}</div>
        </section>}
        {section==="settings"&&<section className="adm-panel"><div className="adm-panel-head"><div><h2>Workspace settings</h2><p>These preferences apply to this sample workspace.</p></div></div>
          <form className="adm-settings" onSubmit={e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));persist({...data,settings:values});setNotice("Workspace settings saved");}}>
            {[["platformName","Platform name"],["city","City"],["socialLink","Social link"],["announcement","Announcement"]].map(([key,label])=><label key={key}>{label}<input name={key} defaultValue={data.settings[key]||""}/></label>)}
            <button className="adm-button" type="submit"><Check size={16}/> Save settings</button>
          </form>
        </section>}
      </div>
    </main>
    {detail&&<div className="adm-overlay" onMouseDown={e=>e.target===e.currentTarget&&setDetail(null)}><div className="adm-dialog" role="dialog" aria-modal="true" aria-label="Record details">
      <button className="adm-close" onClick={()=>setDetail(null)} aria-label="Close"><X size={19}/></button><span className="adm-kicker">{detail.id}</span><h2>Record details</h2>
      <dl className="adm-detail-list">{fields.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{format(key,detail[key])}</dd></div>)}</dl>
      {section==="customers"&&<div className="adm-related"><h3>Related bookings</h3>{data.bookings.filter(b=>b.customer===detail.name).length ? data.bookings.filter(b=>b.customer===detail.name).map(b=><p key={b.id}>{b.id} · {b.service} · {b.payment} · {b.status}</p>) : <p>No sample bookings.</p>}</div>}
      {section==="customers"&&<div className="adm-related"><h3>Payment history</h3>{data.bookings.filter(b=>b.customer===detail.name).map(b=><p key={b.id}>{b.id} · {money(b.amount)} · {b.payment}</p>)}</div>}
      {section==="managers"&&<div className="adm-related"><h3>Assigned events</h3>{data.events.filter(e=>e.manager===detail.name).map(e=><p key={e.id}>{e.id} · {e.name} · {e.date} · {e.status}</p>)}</div>}
      {section==="vendors"&&<div className="adm-related"><h3>Related bookings</h3>{data.bookings.filter(b=>b.vendor===detail.name).slice(0,8).map(b=><p key={b.id}>{b.id} · {b.date} · {b.status}</p>)}</div>}
      <div className="adm-controls">
        {canEdit&&<button className="adm-button" onClick={()=>openEditor(detail)}><Pencil size={15}/> Edit</button>}
        {section==="verification"&&<><button className="adm-button" onClick={()=>changeStatus(detail,"Approved")}><Check size={15}/> Approve</button><button className="adm-button secondary" onClick={()=>changeStatus(detail,"Rejected")}>Reject</button></>}
        {section==="urgent"&&<a className="adm-button secondary" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Shubhakaary urgent request ${detail.id}: ${detail.service} in ${detail.location}, ${detail.date} at ${detail.time}.`)}`}>Share on WhatsApp</a>}
        {section==="urgent"&&detail.vendor&&detail.status==="New"&&<button className="adm-button secondary" onClick={()=>changeStatus(detail,"Assigned")}>Mark assigned</button>}
        {section==="categories"&&<button className="adm-button danger" onClick={()=>removeCategory(detail)}><Trash2 size={15}/> Remove</button>}
        {section==="notifications"&&<button className="adm-button secondary" onClick={()=>changeStatus(detail,"Read")}>Mark read</button>}
      </div>
    </div></div>}
    {editor&&<div className="adm-overlay" onMouseDown={e=>e.target===e.currentTarget&&setEditor(null)}><form className="adm-dialog" onSubmit={e=>{e.preventDefault();const record = source==="urgent" && editor.vendor && editor.status==="New" ? {...editor,status:"Assigned"} : editor;updateRow(source,record);}} role="dialog" aria-modal="true" aria-label="Edit record">
      <button type="button" className="adm-close" onClick={()=>setEditor(null)} aria-label="Close"><X size={19}/></button><span className="adm-kicker">{sectionInfo[1]}</span><h2>Edit sample record</h2>
      <div className="adm-edit-grid">{fields.map(([key,label,type])=>{
        const choices = key==="vendor" && ["urgent","bookings"].includes(source) ? data.vendors.map(v=>v.name)
          : key==="category" ? data.categories.map(c=>c.name) : key==="manager" ? data.managers.map(m=>m.name) : key==="customer" ? data.customers.map(c=>c.name) : Array.isArray(type) ? type : null;
        return <label key={key}>{label}{choices ? <select value={editor[key]??""} onChange={e=>setEditor({...editor,[key]:e.target.value})}><option value="">Select</option>{[...new Set([...(editor[key]?[editor[key]]:[]),...choices])].map(v=><option key={v}>{v}</option>)}</select>
          : <input type={typeof type==="string"?type:"text"} min={type==="number"?0:undefined} required={key==="name"} value={editor[key]??""} onChange={e=>setEditor({...editor,[key]:e.target.value})}/>}</label>;
      })}</div>
      <div className="adm-controls"><button className="adm-button" type="submit"><Check size={16}/> Save record</button><button className="adm-button secondary" type="button" onClick={()=>setEditor(null)}>Cancel</button></div>
    </form></div>}
    {notice&&<div className="adm-toast" role="status"><Check size={16}/>{notice}</div>}
  </div>;
}
