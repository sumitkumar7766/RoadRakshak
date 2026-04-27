import { useState, useEffect, useRef } from "react";

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:#F0F4FF; --bg2:#E6EDFF; --surface:#FFFFFF; --surface2:#F8FAFF;
    --border:#DDE5F5; --border2:#C5D3EE;
    --blue:#1A56DB; --blue2:#2563EB; --blue3:#3B82F6; --blue-lt:#EFF6FF; --blue-md:#DBEAFE;
    --navy:#0F2367; --navy2:#1E3A8A;
    --red:#EF4444; --red-lt:#FEF2F2;
    --orange:#F97316; --orange-lt:#FFF7ED;
    --yellow:#F59E0B; --yellow-lt:#FFFBEB;
    --green:#10B981; --green-lt:#ECFDF5;
    --text:#0F172A; --text2:#334155; --muted:#64748B; --muted2:#94A3B8;
    --radius:14px;
    --shadow:0 1px 3px rgba(15,35,103,0.06),0 4px 16px rgba(15,35,103,0.08);
    --shadow-md:0 4px 20px rgba(15,35,103,0.12),0 1px 4px rgba(15,35,103,0.08);
  }
  body { background:var(--bg); color:var(--text); font-family:'Inter',sans-serif; min-height:100vh; overflow-x:hidden; }
  h1,h2,h3,h4,h5 { font-family:'Plus Jakarta Sans',sans-serif; color:var(--text); }
  ::-webkit-scrollbar { width:6px; }
  ::-webkit-scrollbar-track { background:var(--bg2); }
  ::-webkit-scrollbar-thumb { background:var(--blue3); border-radius:3px; }
  input,select,textarea { color:var(--text) !important; }
  input::placeholder,textarea::placeholder { color:var(--muted2) !important; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
  @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes ripple { 0%{transform:scale(1);opacity:.5} 100%{transform:scale(2.4);opacity:0} }
  @keyframes float { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-10px) rotate(3deg)} }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
`;

const MOCK_COMPLAINTS = [
  { id:"RR-2024-001", village:"Rampur",    issue:"Pothole",        severity:"Critical", score:92, status:"Pending",     img:"🕳️", date:"2024-01-15", desc:"Large potholes near school entrance causing daily accidents" },
  { id:"RR-2024-002", village:"Shivpur",   issue:"Waterlogging",   severity:"High",     score:75, status:"In Progress", img:"💧", date:"2024-01-16", desc:"Road flooded after rain, ambulance route blocked for 3 days" },
  { id:"RR-2024-003", village:"Kothi",     issue:"Cracked Road",   severity:"Medium",   score:55, status:"Assigned",    img:"🛣️", date:"2024-01-17", desc:"Multiple cracks spreading across 200m stretch near main chowk" },
  { id:"RR-2024-004", village:"Berasia",   issue:"Road Blockage",  severity:"Critical", score:88, status:"Pending",     img:"🚧", date:"2024-01-18", desc:"Landslide debris blocking main village route since last week" },
  { id:"RR-2024-005", village:"Mandideep", issue:"Damaged Culvert",severity:"High",     score:70, status:"Resolved",    img:"🌉", date:"2024-01-19", desc:"Culvert collapsed near fields, farmers unable to transport goods" },
  { id:"RR-2024-006", village:"Sehore",    issue:"Surface Erosion", severity:"Low",     score:35, status:"Pending",     img:"⛰️", date:"2024-01-20", desc:"Gravel surface eroded after heavy rainfall season" },
];

const SEV_COL = { Critical:"#EF4444", High:"#F97316", Medium:"#F59E0B", Low:"#10B981" };
const SEV_BG  = { Critical:"#FEF2F2", High:"#FFF7ED", Medium:"#FFFBEB", Low:"#ECFDF5" };
const STA_COL = { Pending:"#F59E0B", "In Progress":"#2563EB", Assigned:"#F97316", Resolved:"#10B981" };
const STA_BG  = { Pending:"#FFFBEB", "In Progress":"#EFF6FF", Assigned:"#FFF7ED", Resolved:"#ECFDF5" };

// ── ATOMS ─────────────────────────────────────────────────────────────────────
const Btn = ({ children, onClick, variant="primary", style={}, disabled=false }) => {
  const base = { fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.875rem",
    padding:"11px 22px", borderRadius:"10px", border:"none", cursor:disabled?"not-allowed":"pointer",
    transition:"all .18s", opacity:disabled?.5:1, display:"inline-flex", alignItems:"center", gap:"7px" };
  const v = {
    primary:   { background:"linear-gradient(135deg,#1A56DB,#2563EB)", color:"#fff", boxShadow:"0 4px 14px rgba(26,86,219,.35)" },
    secondary: { background:"#fff", color:"#334155", border:"1.5px solid #DDE5F5", boxShadow:"0 1px 3px rgba(15,35,103,.06)" },
    danger:    { background:"linear-gradient(135deg,#EF4444,#F87171)", color:"#fff" },
    ghost:     { background:"#EFF6FF", color:"#1A56DB", border:"1.5px solid #DBEAFE" },
  };
  return <button onClick={onClick} disabled={disabled} style={{...base,...v[variant],...style}}
    onMouseEnter={e=>{ if(!disabled) e.currentTarget.style.transform="translateY(-1px)"; }}
    onMouseLeave={e=>{ e.currentTarget.style.transform=""; }}
  >{children}</button>;
};

const Card = ({ children, style={} }) => (
  <div style={{ background:"var(--surface)", borderRadius:"var(--radius)",
    border:"1.5px solid var(--border)", padding:"24px", boxShadow:"var(--shadow)", ...style }}>
    {children}
  </div>
);

const Badge = ({ label, color, bg }) => (
  <span style={{ background:bg||color+"18", color, border:`1px solid ${color}30`, borderRadius:"6px",
    padding:"3px 10px", fontSize:"0.73rem", fontWeight:700, fontFamily:"'Plus Jakarta Sans',sans-serif",
    whiteSpace:"nowrap", letterSpacing:"0.1px" }}>{label}</span>
);

const ScoreRing = ({ score, size=80 }) => {
  const col = score>=80?"#EF4444":score>=60?"#F97316":score>=40?"#F59E0B":"#10B981";
  const bg  = score>=80?"#FEF2F2":score>=60?"#FFF7ED":score>=40?"#FFFBEB":"#ECFDF5";
  const r=(size/2)-8, circ=2*Math.PI*r, dash=(score/100)*circ;
  return (
    <div style={{ position:"relative", width:size, height:size }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={bg} strokeWidth="7"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={col} strokeWidth="7"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" style={{ transition:"stroke-dasharray 1.2s ease" }}/>
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <span style={{ fontSize:size*.22+"px", fontWeight:800, fontFamily:"'Plus Jakarta Sans',sans-serif", color:col }}>{score}</span>
      </div>
    </div>
  );
};

// ── NAVBAR ────────────────────────────────────────────────────────────────────
const Navbar = ({ page, setPage, isAdmin, setIsAdmin }) => (
  <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:1000,
    background:"rgba(255,255,255,0.93)", backdropFilter:"blur(20px)",
    borderBottom:"1.5px solid var(--border)", padding:"0 32px",
    display:"flex", alignItems:"center", justifyContent:"space-between", height:"64px",
    boxShadow:"0 1px 0 rgba(15,35,103,.06)" }}>
    <div onClick={()=>setPage("home")} style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
      <div style={{ width:38, height:38, borderRadius:10, background:"linear-gradient(135deg,#1A56DB,#3B82F6)",
        display:"flex", alignItems:"center", justifyContent:"center", fontSize:20,
        boxShadow:"0 4px 12px rgba(26,86,219,.3)", animation:"bounce 3s infinite" }}>🛡️</div>
      <div>
        <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.1rem", color:"var(--navy)", lineHeight:1 }}>
          Road<span style={{ color:"#1A56DB" }}>Rakshak</span>
        </div>
        <div style={{ fontSize:"0.6rem", color:"var(--muted)", letterSpacing:"1.5px", textTransform:"uppercase" }}>AI Platform</div>
      </div>
    </div>
    <div style={{ display:"flex", gap:4, alignItems:"center" }}>
      {[["home","🏠","Home"],["report","📸","Report"],["track","🔎","Track"],["map","🗺️","Map"]].map(([p,ic,l])=>(
        <button key={p} onClick={()=>setPage(p)} style={{
          background:page===p?"#EFF6FF":"transparent", color:page===p?"#1A56DB":"#64748B",
          border:page===p?"1.5px solid #DBEAFE":"1.5px solid transparent",
          borderRadius:8, padding:"7px 14px", cursor:"pointer",
          fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:600, fontSize:"0.82rem",
          transition:"all .15s", display:"flex", alignItems:"center", gap:5
        }}>{ic} {l}</button>
      ))}
      <div style={{ width:1, height:24, background:"var(--border)", margin:"0 6px" }}/>
      <Btn onClick={()=>{ setIsAdmin(!isAdmin); setPage(isAdmin?"home":"admin"); }}
        variant={isAdmin?"danger":"ghost"} style={{ padding:"8px 16px", fontSize:"0.8rem" }}>
        {isAdmin?"🚪 Exit Admin":"🔐 Admin"}
      </Btn>
    </div>
  </nav>
);

// ── PAGE: HOME ────────────────────────────────────────────────────────────────
const HomePage = ({ setPage }) => {
  const stats = [
    { icon:"📋", val:"1,247", label:"Total Reports",   color:"#1A56DB", bg:"#EFF6FF" },
    { icon:"🚨", val:"89",    label:"Critical Issues", color:"#EF4444", bg:"#FEF2F2" },
    { icon:"✅", val:"934",   label:"Resolved",        color:"#10B981", bg:"#ECFDF5" },
    { icon:"⏱️", val:"3.2d",  label:"Avg Resolution",  color:"#F59E0B", bg:"#FFFBEB" },
  ];
  const steps = [
    { n:1, icon:"📸", title:"Upload & Report",   desc:"Citizen uploads road damage photo with auto GPS location — works on any mobile device" },
    { n:2, icon:"🤖", title:"AI Analysis",       desc:"System detects damage type, severity and calculates Emergency Impact Score (0–100)" },
    { n:3, icon:"📊", title:"Priority Assigned", desc:"Complaint auto-tagged Normal / Urgent / Critical based on smart contextual scoring" },
    { n:4, icon:"🏛️", title:"Authority Action",  desc:"Officials get dashboard alert, assign repair team and update status in real-time" },
  ];
  const features = [
    { icon:"🤖", title:"AI Severity Detection",  desc:"Automatic image-based classification into Low / Medium / High / Critical", color:"#1A56DB", bg:"#EFF6FF" },
    { icon:"⭐", title:"Emergency Impact Score", desc:"Proximity to schools, hospitals, routes — smart 0–100 urgency scoring",      color:"#F97316", bg:"#FFF7ED" },
    { icon:"🏥", title:"Road Health Score",      desc:"Area-wise road health monitoring to plan preventive maintenance",             color:"#F59E0B", bg:"#FFFBEB" },
    { icon:"🗺️", title:"Complaint Hotspot Map", desc:"Visual cluster map to identify flood-prone and accident-prone roads",          color:"#10B981", bg:"#ECFDF5" },
  ];
  return (
    <div style={{ paddingTop:64 }}>
      {/* Hero */}
      <div style={{ background:"linear-gradient(155deg,#EFF6FF 0%,#F0F4FF 50%,#E8F0FF 100%)",
        borderBottom:"1.5px solid var(--border)", padding:"80px 32px 100px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-80, right:-80, width:400, height:400, borderRadius:"50%",
          background:"radial-gradient(circle,rgba(26,86,219,.1) 0%,transparent 70%)", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", bottom:-40, left:-60, width:300, height:300, borderRadius:"50%",
          background:"radial-gradient(circle,rgba(59,130,246,.07) 0%,transparent 70%)", pointerEvents:"none" }}/>
        {[...Array(5)].map((_,i)=>(
          <div key={i} style={{ position:"absolute", fontSize:28, opacity:.05,
            top:`${10+i*18}%`, left:`${8+i*18}%`, animation:`float ${3+i*.5}s ease-in-out infinite` }}>🛣️</div>
        ))}
        <div style={{ position:"relative", zIndex:1, maxWidth:700, margin:"0 auto", animation:"fadeUp .7s ease" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:7,
            background:"#DBEAFE", border:"1.5px solid #93C5FD", borderRadius:24,
            padding:"5px 18px", marginBottom:28, fontSize:"0.75rem",
            color:"#1A56DB", fontWeight:700, letterSpacing:"0.8px", textTransform:"uppercase" }}>
            🚀 Smart Roads · Safer Villages
          </div>
          <h1 style={{ fontSize:"clamp(2.4rem,5.5vw,4rem)", fontWeight:800, lineHeight:1.1, marginBottom:20,
            background:"linear-gradient(135deg,#0F2367 20%,#1A56DB 70%,#3B82F6 100%)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
            RoadRakshak AI
          </h1>
          <p style={{ fontSize:"1.1rem", color:"var(--muted)", maxWidth:520, margin:"0 auto 40px", lineHeight:1.8 }}>
            AI-powered citizen platform for reporting, tracking, and resolving rural road damage — from potholes to road collapses.
          </p>
          <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <Btn onClick={()=>setPage("report")} style={{ padding:"14px 32px", fontSize:"0.95rem" }}>📸 Report Damage</Btn>
            <Btn onClick={()=>setPage("track")} variant="secondary" style={{ padding:"14px 28px" }}>🔎 Track Complaint</Btn>
            <Btn onClick={()=>setPage("map")} variant="ghost" style={{ padding:"14px 28px" }}>🗺️ Road Status Map</Btn>
          </div>
        </div>
      </div>

      <div style={{ padding:"56px 32px 80px", maxWidth:1100, margin:"0 auto" }}>
        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))", gap:16, marginBottom:80 }}>
          {stats.map((s,i)=>(
            <Card key={i} style={{ textAlign:"center", animation:`fadeUp .4s ${i*.08}s both`,
              transition:"all .2s", cursor:"default" }}
              onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="var(--shadow-md)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow="var(--shadow)"; }}>
              <div style={{ width:52, height:52, borderRadius:14, background:s.bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.6rem", margin:"0 auto 12px" }}>{s.icon}</div>
              <div style={{ fontSize:"2.2rem", fontWeight:800, fontFamily:"'Plus Jakarta Sans',sans-serif", color:s.color, lineHeight:1 }}>{s.val}</div>
              <div style={{ color:"var(--muted)", fontSize:"0.83rem", marginTop:4 }}>{s.label}</div>
            </Card>
          ))}
        </div>

        {/* How it works */}
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <div style={{ display:"inline-block", background:"#EFF6FF", border:"1px solid #DBEAFE",
            borderRadius:20, padding:"4px 16px", marginBottom:12, fontSize:"0.72rem",
            color:"#1A56DB", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase" }}>How It Works</div>
          <h2 style={{ fontSize:"1.9rem", fontWeight:800, color:"var(--navy)" }}>Simple. Fast. <span style={{ color:"#1A56DB" }}>Transparent.</span></h2>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:20, marginBottom:80 }}>
          {steps.map((s,i)=>(
            <Card key={i} style={{ position:"relative", paddingTop:42, animation:`fadeUp .5s ${i*.1}s both` }}>
              <div style={{ position:"absolute", top:-16, left:22, width:32, height:32, borderRadius:"50%",
                background:"linear-gradient(135deg,#1A56DB,#3B82F6)", color:"#fff",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"0.85rem",
                boxShadow:"0 4px 12px rgba(26,86,219,.35)" }}>{s.n}</div>
              <div style={{ fontSize:"2rem", marginBottom:10 }}>{s.icon}</div>
              <h3 style={{ marginBottom:7, fontSize:"0.92rem", color:"var(--navy)" }}>{s.title}</h3>
              <p style={{ color:"var(--muted)", fontSize:"0.81rem", lineHeight:1.7 }}>{s.desc}</p>
            </Card>
          ))}
        </div>

        {/* Features */}
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <div style={{ display:"inline-block", background:"#EFF6FF", border:"1px solid #DBEAFE",
            borderRadius:20, padding:"4px 16px", marginBottom:12, fontSize:"0.72rem",
            color:"#1A56DB", fontWeight:700, letterSpacing:"1px", textTransform:"uppercase" }}>Key Features</div>
          <h2 style={{ fontSize:"1.9rem", fontWeight:800, color:"var(--navy)", marginBottom:10 }}>Why <span style={{ color:"#1A56DB" }}>RoadRakshak</span> is Different</h2>
          <p style={{ color:"var(--muted)", fontSize:"0.92rem" }}>Not just a complaint portal — a smart governance tool for rural road safety</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:20, marginBottom:80 }}>
          {features.map((f,i)=>(
            <Card key={i} style={{ borderTop:`3px solid ${f.color}`, animation:`fadeUp .5s ${i*.1}s both` }}>
              <div style={{ width:46, height:46, borderRadius:12, background:f.bg,
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.4rem", marginBottom:14 }}>{f.icon}</div>
              <h3 style={{ marginBottom:7, fontSize:"0.92rem", color:f.color }}>{f.title}</h3>
              <p style={{ color:"var(--muted)", fontSize:"0.82rem", lineHeight:1.65 }}>{f.desc}</p>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div style={{ background:"linear-gradient(135deg,#1A56DB,#2563EB,#3B82F6)", borderRadius:20,
          padding:"48px 40px", textAlign:"center", boxShadow:"0 8px 40px rgba(26,86,219,.3)", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:-40, right:-40, width:200, height:200, borderRadius:"50%", background:"rgba(255,255,255,.06)" }}/>
          <h2 style={{ color:"#fff", fontSize:"1.7rem", marginBottom:10 }}>See a damaged road? Report it now.</h2>
          <p style={{ color:"rgba(255,255,255,.8)", marginBottom:32, fontSize:"0.95rem" }}>Every report helps authorities prioritize repairs and keep villages safer.</p>
          <Btn onClick={()=>setPage("report")} style={{ background:"#fff", color:"#1A56DB", padding:"14px 36px" }}>📸 Report Road Damage</Btn>
        </div>
      </div>

      <footer style={{ textAlign:"center", padding:"28px 24px", borderTop:"1.5px solid var(--border)",
        color:"var(--muted)", fontSize:"0.8rem", background:"var(--surface)" }}>
        <div style={{ marginBottom:4, fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"var(--navy)", fontSize:"0.88rem" }}>
          🛡️ RoadRakshak AI — Smart Roads, Safer Villages
        </div>
        <div>Hackathon Project · Theme 6: Citizen Grievance + Theme 12: Rural Road Damage</div>
      </footer>
    </div>
  );
};

// ── PAGE: REPORT ──────────────────────────────────────────────────────────────
const ReportPage = ({ setPage, addComplaint }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ village:"", issue:"", desc:"", lat:"", lng:"" });
  const [img, setImg]   = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const handleImg = e => {
    const f = e.target.files[0];
    if(f){ const r=new FileReader(); r.onload=ev=>setImg(ev.target.result); r.readAsDataURL(f); }
  };
  const gps = () => {
    if(navigator.geolocation) navigator.geolocation.getCurrentPosition(
      p=>setForm(f=>({...f,lat:p.coords.latitude.toFixed(4),lng:p.coords.longitude.toFixed(4)})),
      ()=>setForm(f=>({...f,lat:"23.2599",lng:"77.4126"}))
    ); else setForm(f=>({...f,lat:"23.2599",lng:"77.4126"}));
  };
  const analyze = () => {
    if(!form.village||!form.issue) return alert("Please fill required fields");
    setAnalyzing(true);
    setTimeout(()=>{
      const sc={Pothole:85,Waterlogging:72,"Cracked Road":55,"Road Blockage":90,"Damaged Culvert":68,"Surface Erosion":38}[form.issue]||60;
      const sev=sc>=80?"Critical":sc>=60?"High":sc>=40?"Medium":"Low";
      const pri=sc>=80?"Critical":sc>=60?"Urgent":"Normal";
      const id="RR-2024-0"+(Math.floor(Math.random()*90)+10);
      const r={id,severity:sev,score:sc,priority:pri};
      setResult(r);
      addComplaint({...r,...form,img:"🛣️",status:"Pending",date:new Date().toISOString().slice(0,10),lat:parseFloat(form.lat)||23.4,lng:parseFloat(form.lng)||77.3});
      setAnalyzing(false); setStep(3);
    },2500);
  };

  const inp = { width:"100%", background:"var(--surface2)", border:"1.5px solid var(--border)",
    borderRadius:"10px", padding:"12px 16px", color:"var(--text)", fontSize:"0.9rem", outline:"none", fontFamily:"'Inter',sans-serif" };
  const lbl = { display:"block", marginBottom:7, fontSize:"0.81rem", fontWeight:700,
    color:"var(--text2)", fontFamily:"'Plus Jakarta Sans',sans-serif" };

  const stepDot = (n,i) => ({
    width:30, height:30, borderRadius:"50%", flexShrink:0,
    background:step>i?"#10B981":step===i?"#1A56DB":"#E2E8F0",
    color:step>i||step===i?"#fff":"var(--muted2)",
    display:"flex", alignItems:"center", justifyContent:"center",
    fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"0.82rem",
    boxShadow:step===i?"0 4px 12px rgba(26,86,219,.35)":"none", transition:"all .3s"
  });

  return (
    <div style={{ paddingTop:64, minHeight:"100vh", background:"var(--bg)" }}>
      <div style={{ background:"linear-gradient(155deg,#EFF6FF,#F0F4FF)", borderBottom:"1.5px solid var(--border)", padding:"28px 32px" }}>
        <div style={{ maxWidth:640, margin:"0 auto", textAlign:"center" }}>
          <h1 style={{ fontSize:"1.75rem", fontWeight:800, color:"var(--navy)", marginBottom:5 }}>Report <span style={{ color:"#1A56DB" }}>Road Damage</span></h1>
          <p style={{ color:"var(--muted)", fontSize:"0.88rem", marginBottom:24 }}>Upload a photo and let AI assess severity instantly</p>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
            {[["1","Upload"],["2","Details"],["3","Result"]].map(([n,l],i)=>(
              <div key={n} style={{ display:"flex", alignItems:"center", gap:5 }}>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={stepDot(n,i+1)}>{step>i+1?"✓":n}</div>
                  <span style={{ fontSize:"0.78rem", fontWeight:step===i+1?700:400, color:step===i+1?"#1A56DB":"var(--muted)" }}>{l}</span>
                </div>
                {i<2&&<div style={{ width:28, height:2, background:step>i+1?"#10B981":"var(--border)", borderRadius:1, margin:"0 4px" }}/>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:640, margin:"0 auto", padding:"28px 24px 60px", animation:"fadeUp .4s ease" }}>
        {step===1&&(
          <Card>
            <h3 style={{ marginBottom:5, color:"var(--navy)" }}>📸 Upload Road Image</h3>
            <p style={{ color:"var(--muted)", fontSize:"0.84rem", marginBottom:20 }}>Take or upload a clear photo of the road damage</p>
            <div onClick={()=>fileRef.current.click()} style={{
              border:"2px dashed #BFCFE8", borderRadius:12, padding:"48px 24px", textAlign:"center", cursor:"pointer",
              background:img?"var(--surface2)":"linear-gradient(135deg,#F8FAFF,#EFF6FF)", transition:"all .2s",
              minHeight:200, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}
              onMouseEnter={e=>e.currentTarget.style.borderColor="#1A56DB"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="#BFCFE8"}>
              {img&&img!=="demo"
                ? <img src={img} alt="preview" style={{ maxWidth:"100%", maxHeight:260, borderRadius:10, objectFit:"cover" }}/>
                : img==="demo"
                ? <div><div style={{ fontSize:"4rem", marginBottom:8 }}>🕳️</div><div style={{ fontWeight:600, color:"var(--text2)", fontSize:"0.9rem" }}>Demo: Pothole Image</div><div style={{ color:"var(--muted)", fontSize:"0.78rem" }}>Bhopal-Sehore Road, MP</div></div>
                : <><div style={{ width:56,height:56,borderRadius:14,background:"#EFF6FF",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.8rem",marginBottom:12 }}>📷</div><p style={{ color:"var(--text2)",fontWeight:600,marginBottom:4 }}>Click to upload photo</p><p style={{ color:"var(--muted)",fontSize:"0.8rem" }}>JPG, PNG up to 10MB</p></>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleImg} style={{ display:"none" }}/>
            <div style={{ display:"flex", gap:10, marginTop:18 }}>
              <Btn onClick={()=>setStep(2)} style={{ flex:1, justifyContent:"center" }} disabled={!img}>Continue →</Btn>
              {!img&&<Btn onClick={()=>{ setImg("demo"); setStep(2); }} variant="secondary" style={{ flex:1, justifyContent:"center" }}>📋 Use Demo Image</Btn>}
            </div>
          </Card>
        )}

        {step===2&&(
          <Card>
            <h3 style={{ marginBottom:5, color:"var(--navy)" }}>📋 Complaint Details</h3>
            <p style={{ color:"var(--muted)", fontSize:"0.84rem", marginBottom:22 }}>Tell us the location and nature of the damage</p>
            <div style={{ marginBottom:18 }}>
              <label style={lbl}>Village / Area Name <span style={{ color:"#EF4444" }}>*</span></label>
              <input value={form.village} onChange={e=>setForm(f=>({...f,village:e.target.value}))} placeholder="e.g. Rampur, District Vidisha" style={inp}/>
            </div>
            <div style={{ marginBottom:18 }}>
              <label style={lbl}>Issue Type <span style={{ color:"#EF4444" }}>*</span></label>
              <select value={form.issue} onChange={e=>setForm(f=>({...f,issue:e.target.value}))} style={inp}>
                <option value="">-- Select issue type --</option>
                {["Pothole","Cracked Road","Waterlogging","Road Blockage","Damaged Culvert","Surface Erosion"].map(o=><option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:18 }}>
              <label style={lbl}>Description</label>
              <textarea value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))} rows={3}
                placeholder="Briefly describe the road damage..." style={{...inp,resize:"vertical"}}/>
            </div>
            <div style={{ marginBottom:22 }}>
              <label style={lbl}>📍 GPS Location</label>
              <div style={{ display:"flex", gap:8 }}>
                <input readOnly value={form.lat?`${form.lat}, ${form.lng}`:""} placeholder="Click Detect to auto-fill GPS" style={{...inp,flex:1}}/>
                <Btn onClick={gps} variant="ghost" style={{ padding:"11px 16px", whiteSpace:"nowrap" }}>📍 Detect</Btn>
              </div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <Btn onClick={()=>setStep(1)} variant="secondary" style={{ flex:1, justifyContent:"center" }}>← Back</Btn>
              <Btn onClick={analyze} style={{ flex:2, justifyContent:"center" }} disabled={!form.village||!form.issue}>🤖 Analyze with AI</Btn>
            </div>
          </Card>
        )}

        {analyzing&&(
          <Card style={{ textAlign:"center", padding:"60px 24px" }}>
            <div style={{ width:64,height:64,borderRadius:"50%",background:"#EFF6FF",display:"flex",alignItems:"center",
              justifyContent:"center",fontSize:"1.8rem",margin:"0 auto 20px",animation:"spin 1.5s linear infinite" }}>⚙️</div>
            <h3 style={{ color:"var(--navy)", marginBottom:6 }}>Analyzing Road Damage...</h3>
            <p style={{ color:"var(--muted)", fontSize:"0.86rem", marginBottom:28 }}>AI is processing your image and calculating severity</p>
            <div style={{ height:6, background:"var(--border)", borderRadius:3, overflow:"hidden" }}>
              <div style={{ height:"100%", background:"linear-gradient(90deg,#1A56DB,#3B82F6,#1A56DB)",
                backgroundSize:"200% 100%", animation:"shimmer 1.2s infinite", borderRadius:3, width:"70%" }}/>
            </div>
          </Card>
        )}

        {step===3&&result&&(
          <div style={{ animation:"fadeUp .5s ease" }}>
            <div style={{ background:"linear-gradient(135deg,#ECFDF5,#D1FAE5)", border:"1.5px solid #6EE7B7",
              borderRadius:14, padding:"18px 22px", marginBottom:18, display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:40,height:40,borderRadius:"50%",background:"#10B981",display:"flex",alignItems:"center",
                justifyContent:"center",fontSize:"1.1rem",color:"#fff",flexShrink:0 }}>✓</div>
              <div>
                <div style={{ fontWeight:700, color:"#065F46", fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:"0.95rem" }}>Complaint Submitted Successfully!</div>
                <div style={{ fontSize:"0.8rem", color:"#047857" }}>Registered and AI analysis complete</div>
              </div>
            </div>
            <Card>
              <div style={{ textAlign:"center", marginBottom:28 }}>
                <div style={{ fontSize:"0.72rem", color:"var(--muted)", marginBottom:4, textTransform:"uppercase", letterSpacing:"1px" }}>Complaint ID</div>
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.5rem", color:"#1A56DB", marginBottom:24 }}>{result.id}</div>
                <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}><ScoreRing score={result.score} size={110}/></div>
                <div style={{ fontSize:"0.75rem", color:"var(--muted)", marginBottom:20 }}>Emergency Impact Score</div>
                <div style={{ display:"flex", justifyContent:"center", gap:10, flexWrap:"wrap" }}>
                  <Badge label={`Severity: ${result.severity}`} color={SEV_COL[result.severity]} bg={SEV_BG[result.severity]}/>
                  <Badge label={`Priority: ${result.priority}`}
                    color={result.priority==="Critical"?"#EF4444":result.priority==="Urgent"?"#F97316":"#10B981"}
                    bg={result.priority==="Critical"?"#FEF2F2":result.priority==="Urgent"?"#FFF7ED":"#ECFDF5"}/>
                </div>
              </div>
              <div style={{ background:"#F8FAFF", borderRadius:10, padding:"14px 16px", marginBottom:20,
                fontSize:"0.83rem", color:"var(--muted)", lineHeight:1.65, border:"1px solid var(--border)" }}>
                <b style={{ color:"var(--text2)" }}>What happens next?</b> Your complaint has been sent to the concerned authority. Track status anytime using the Complaint ID above.
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <Btn onClick={()=>setPage("track")} variant="secondary" style={{ flex:1, justifyContent:"center" }}>🔎 Track Status</Btn>
                <Btn onClick={()=>{ setStep(1); setForm({village:"",issue:"",desc:"",lat:"",lng:""}); setImg(null); setResult(null); }}
                  style={{ flex:1, justifyContent:"center" }}>➕ New Report</Btn>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

// ── PAGE: TRACK ───────────────────────────────────────────────────────────────
const TrackPage = ({ complaints }) => {
  const [id, setId]         = useState("");
  const [found, setFound]   = useState(null);
  const [searched, setSearched] = useState(false);
  const search = () => { setSearched(true); setFound(complaints.find(c=>c.id.toLowerCase()===id.trim().toLowerCase())||null); };
  const tl = s => ["Pending","Assigned","In Progress","Resolved"].map((t,i)=>({ label:t, done:i<=["Pending","Assigned","In Progress","Resolved"].indexOf(s), active:t===s }));

  return (
    <div style={{ paddingTop:64, minHeight:"100vh", background:"var(--bg)" }}>
      <div style={{ background:"linear-gradient(155deg,#EFF6FF,#F0F4FF)", borderBottom:"1.5px solid var(--border)", padding:"28px 32px" }}>
        <div style={{ maxWidth:680, margin:"0 auto", textAlign:"center" }}>
          <h1 style={{ fontSize:"1.75rem", fontWeight:800, color:"var(--navy)", marginBottom:5 }}>🔎 Track <span style={{ color:"#1A56DB" }}>Complaint</span></h1>
          <p style={{ color:"var(--muted)", fontSize:"0.88rem" }}>Enter your Complaint ID to check real-time repair status</p>
        </div>
      </div>
      <div style={{ maxWidth:680, margin:"0 auto", padding:"28px 24px 60px", animation:"fadeUp .4s ease" }}>
        <Card style={{ marginBottom:20 }}>
          <label style={{ display:"block", marginBottom:8, fontSize:"0.81rem", fontWeight:700, color:"var(--text2)", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>Complaint ID</label>
          <div style={{ display:"flex", gap:10, marginBottom:12 }}>
            <input value={id} onChange={e=>setId(e.target.value)} placeholder="e.g. RR-2024-001"
              onKeyDown={e=>e.key==="Enter"&&search()} style={{
              flex:1, background:"var(--surface2)", border:"1.5px solid var(--border)",
              borderRadius:"10px", padding:"12px 16px", color:"var(--text)", fontSize:"0.9rem", outline:"none" }}/>
            <Btn onClick={search}>Search</Btn>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
            <span style={{ fontSize:"0.76rem", color:"var(--muted)" }}>Quick try:</span>
            {["RR-2024-001","RR-2024-002","RR-2024-004"].map(s=>(
              <button key={s} onClick={()=>setId(s)} style={{ background:"#EFF6FF", border:"1px solid #DBEAFE",
                borderRadius:6, padding:"3px 10px", color:"#1A56DB", cursor:"pointer", fontSize:"0.74rem", fontWeight:600 }}>{s}</button>
            ))}
          </div>
        </Card>

        {searched&&!found&&(
          <Card style={{ textAlign:"center", padding:"48px" }}>
            <div style={{ width:56,height:56,borderRadius:"50%",background:"#FEF2F2",display:"flex",alignItems:"center",
              justifyContent:"center",fontSize:"1.6rem",margin:"0 auto 14px" }}>😕</div>
            <h3 style={{ color:"#EF4444", marginBottom:7 }}>Complaint Not Found</h3>
            <p style={{ color:"var(--muted)", fontSize:"0.86rem" }}>No complaint with ID "<b>{id}</b>". Please check and retry.</p>
          </Card>
        )}

        {found&&(
          <Card style={{ animation:"fadeUp .4s ease" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start",
              paddingBottom:20, borderBottom:"1.5px solid var(--border)", marginBottom:22, flexWrap:"wrap", gap:12 }}>
              <div>
                <div style={{ fontSize:"0.7rem", color:"var(--muted)", marginBottom:4, textTransform:"uppercase", letterSpacing:"1px" }}>Complaint ID</div>
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.3rem", color:"#1A56DB" }}>{found.id}</div>
              </div>
              <Badge label={found.status} color={STA_COL[found.status]} bg={STA_BG[found.status]}/>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20 }}>
              {[["📍 Location",found.village],["🛣️ Issue",found.issue],["📅 Reported",found.date],["⭐ Impact Score",found.score]].map(([l,v])=>(
                <div key={l} style={{ background:"var(--surface2)", borderRadius:10, padding:"11px 14px", border:"1px solid var(--border)" }}>
                  <div style={{ fontSize:"0.7rem", color:"var(--muted)", marginBottom:3 }}>{l}</div>
                  <div style={{ fontWeight:600, color:"var(--text)", fontSize:"0.88rem" }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom:22 }}>
              <Badge label={found.severity} color={SEV_COL[found.severity]} bg={SEV_BG[found.severity]}/>
            </div>

            {/* Timeline */}
            <div style={{ background:"var(--surface2)", borderRadius:12, padding:"18px 16px", marginBottom:found.desc?20:0, border:"1px solid var(--border)" }}>
              <div style={{ fontSize:"0.7rem", fontWeight:700, color:"var(--muted)", textTransform:"uppercase",
                letterSpacing:"1px", marginBottom:18, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>Repair Timeline</div>
              <div style={{ display:"flex" }}>
                {tl(found.status).map((t,i,arr)=>(
                  <div key={t.label} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center" }}>
                    <div style={{ display:"flex", alignItems:"center", width:"100%" }}>
                      {i>0&&<div style={{ flex:1, height:2.5, background:t.done?"#1A56DB":"var(--border)", transition:"all .3s" }}/>}
                      <div style={{ width:28, height:28, borderRadius:"50%", flexShrink:0,
                        background:t.active?"linear-gradient(135deg,#1A56DB,#3B82F6)":t.done?"#DBEAFE":"var(--border)",
                        display:"flex", alignItems:"center", justifyContent:"center",
                        color:t.active?"#fff":t.done?"#1A56DB":"var(--muted2)", fontWeight:700, fontSize:"0.72rem",
                        border:t.active?"2px solid #1A56DB":"none",
                        boxShadow:t.active?"0 0 0 4px #DBEAFE":"none" }}>{t.done&&!t.active?"✓":(i+1)}</div>
                      {i<arr.length-1&&<div style={{ flex:1, height:2.5, background:arr[i+1]?.done?"#1A56DB":"var(--border)" }}/>}
                    </div>
                    <div style={{ marginTop:6, fontSize:"0.66rem", textAlign:"center", fontFamily:"'Plus Jakarta Sans',sans-serif",
                      color:t.active?"#1A56DB":t.done?"var(--text2)":"var(--muted)", fontWeight:t.active||t.done?700:400 }}>{t.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {found.desc&&(
              <div style={{ marginTop:18, padding:"12px 16px", background:"#FFFBEB", borderRadius:10, border:"1px solid #FDE68A" }}>
                <div style={{ fontSize:"0.7rem", fontWeight:700, color:"#92400E", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:4 }}>Citizen Note</div>
                <p style={{ fontSize:"0.86rem", lineHeight:1.6, color:"#78350F" }}>{found.desc}</p>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

// ── PAGE: MAP ─────────────────────────────────────────────────────────────────
const MapPage = ({ complaints }) => {
  const [filter, setFilter]   = useState("all");
  const [selected, setSelected] = useState(null);
  const filtered = filter==="all"?complaints:filter==="critical"?complaints.filter(c=>c.severity==="Critical"||c.severity==="High"):complaints.filter(c=>c.status==="Resolved");
  const areas=["Rampur","Shivpur","Kothi","Berasia","Mandideep","Sehore"];
  const health={ Rampur:32, Shivpur:58, Kothi:71, Berasia:28, Mandideep:85, Sehore:65 };
  const pos={ "RR-2024-001":[100,210],"RR-2024-002":[210,145],"RR-2024-003":[330,240],"RR-2024-004":[450,160],"RR-2024-005":[165,340],"RR-2024-006":[470,325] };

  return (
    <div style={{ paddingTop:64, minHeight:"100vh", background:"var(--bg)" }}>
      <div style={{ background:"linear-gradient(155deg,#EFF6FF,#F0F4FF)", borderBottom:"1.5px solid var(--border)", padding:"20px 32px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
          <div>
            <h1 style={{ fontSize:"1.7rem", fontWeight:800, color:"var(--navy)", marginBottom:3 }}>🗺️ Road Status <span style={{ color:"#1A56DB" }}>Map</span></h1>
            <p style={{ color:"var(--muted)", fontSize:"0.85rem" }}>Live complaint locations and area health scores</p>
          </div>
          <div style={{ display:"flex", gap:0, background:"var(--surface)", padding:4, borderRadius:10, border:"1.5px solid var(--border)" }}>
            {[["all","All"],["critical","⚠️ Critical"],["resolved","✅ Resolved"]].map(([v,l])=>(
              <button key={v} onClick={()=>setFilter(v)} style={{
                background:filter===v?"linear-gradient(135deg,#1A56DB,#2563EB)":"transparent",
                color:filter===v?"#fff":"var(--muted)", border:"none", borderRadius:7,
                padding:"7px 14px", cursor:"pointer", fontSize:"0.8rem", fontWeight:600,
                fontFamily:"'Plus Jakarta Sans',sans-serif", transition:"all .15s" }}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:1200, margin:"0 auto", padding:"20px 32px 60px",
        display:"grid", gridTemplateColumns:"1fr 340px", gap:18 }}>
        <Card style={{ padding:0, overflow:"hidden", minHeight:520 }}>
          <div style={{ padding:"12px 18px", borderBottom:"1.5px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontSize:"0.82rem", color:"var(--muted)" }}>📌 Madhya Pradesh Region · <b style={{ color:"var(--text2)" }}>{filtered.length}</b> shown</span>
            <span style={{ fontSize:"0.7rem", background:"#ECFDF5", color:"#10B981", padding:"3px 10px", borderRadius:6, fontWeight:700, border:"1px solid #6EE7B7" }}>● LIVE</span>
          </div>
          <svg width="100%" viewBox="0 0 600 460" style={{ background:"linear-gradient(135deg,#F8FAFF,#EFF6FF)", display:"block" }}>
            {[...Array(7)].map((_,i)=><line key={`h${i}`} x1="0" y1={i*70+30} x2="600" y2={i*70+30} stroke="#E2E8F0" strokeWidth="1"/>)}
            {[...Array(8)].map((_,i)=><line key={`v${i}`} x1={i*80+20} y1="0" x2={i*80+20} y2="460" stroke="#E2E8F0" strokeWidth="1"/>)}
            <path d="M60 230 Q200 165 330 230 Q460 295 565 220" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round"/>
            <path d="M300 40 L300 440" stroke="#CBD5E1" strokeWidth="3" fill="none"/>
            <path d="M80 90 Q280 200 520 140" stroke="#E2E8F0" strokeWidth="2" fill="none"/>
            {[["Rampur",100,210],["Shivpur",210,145],["Kothi",330,240],["Berasia",450,160],["Mandideep",165,340],["Sehore",470,325]].map(([name,x,y])=>(
              <text key={name} x={x} y={y+26} textAnchor="middle" fontSize="9" fill="#94A3B8" fontFamily="Inter">{name}</text>
            ))}
            {filtered.map(c=>{
              const [x,y]=pos[c.id]||[200,200];
              const col=SEV_COL[c.severity];
              const bg=SEV_BG[c.severity];
              const sel=selected?.id===c.id;
              return (
                <g key={c.id} onClick={()=>setSelected(sel?null:c)} style={{ cursor:"pointer" }}>
                  {c.severity==="Critical"&&<circle cx={x} cy={y} r={20} fill={col} opacity=".15" style={{ animation:"ripple 2s infinite" }}/>}
                  <circle cx={x} cy={y} r={sel?17:13} fill={bg} stroke={col} strokeWidth={sel?2.5:2}
                    style={{ transition:"all .2s", filter:sel?"drop-shadow(0 2px 8px rgba(0,0,0,.12))":"none" }}/>
                  <text x={x} y={y+5} textAnchor="middle" fontSize={sel?11:9} fontFamily="Inter" fontWeight="700" fill={col}>{c.id.slice(-3)}</text>
                </g>
              );
            })}
          </svg>
          <div style={{ padding:"8px 16px", borderTop:"1px solid var(--border)", display:"flex", gap:14, flexWrap:"wrap" }}>
            {Object.entries(SEV_COL).map(([s,c])=>(
              <div key={s} style={{ display:"flex", alignItems:"center", gap:5 }}>
                <div style={{ width:7,height:7,borderRadius:"50%",background:c }}/>
                <span style={{ fontSize:"0.7rem", color:"var(--muted)" }}>{s}</span>
              </div>
            ))}
          </div>
        </Card>

        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {selected&&(
            <Card style={{ animation:"slideIn .25s ease", border:"1.5px solid #DBEAFE" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
                <h4 style={{ color:"#1A56DB", fontSize:"0.88rem" }}>Complaint Detail</h4>
                <button onClick={()=>setSelected(null)} style={{ background:"var(--surface2)", border:"1px solid var(--border)",
                  borderRadius:6, width:25,height:25, cursor:"pointer", color:"var(--muted)", fontSize:"0.85rem" }}>✕</button>
              </div>
              <div style={{ textAlign:"center", marginBottom:14 }}>
                <div style={{ fontSize:"2.2rem" }}>{selected.img}</div>
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color:"#1A56DB", marginTop:6, fontSize:"0.95rem" }}>{selected.id}</div>
                <div style={{ fontSize:"0.78rem", color:"var(--muted)", marginTop:2 }}>{selected.village} · {selected.issue}</div>
              </div>
              <div style={{ display:"flex", gap:6, justifyContent:"center", marginBottom:14, flexWrap:"wrap" }}>
                <Badge label={selected.severity} color={SEV_COL[selected.severity]} bg={SEV_BG[selected.severity]}/>
                <Badge label={selected.status} color={STA_COL[selected.status]} bg={STA_BG[selected.status]}/>
              </div>
              <div style={{ display:"flex", justifyContent:"center" }}><ScoreRing score={selected.score} size={72}/></div>
              <div style={{ fontSize:"0.7rem", color:"var(--muted)", textAlign:"center", marginTop:5 }}>Impact Score</div>
            </Card>
          )}
          <Card>
            <h4 style={{ marginBottom:14, fontSize:"0.88rem", color:"var(--navy)" }}>🏥 Road Health Scores</h4>
            {areas.map(a=>{
              const sc=health[a];
              const col=sc>=80?"#10B981":sc>=60?"#F59E0B":sc>=40?"#F97316":"#EF4444";
              const bg=sc>=80?"#ECFDF5":sc>=60?"#FFFBEB":sc>=40?"#FFF7ED":"#FEF2F2";
              return (
                <div key={a} style={{ marginBottom:11 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:"0.8rem", fontWeight:500 }}>{a}</span>
                    <span style={{ fontSize:"0.76rem", fontWeight:800, color:col, background:bg, padding:"1px 8px", borderRadius:4 }}>{sc}</span>
                  </div>
                  <div style={{ height:7, background:"var(--border)", borderRadius:4, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${sc}%`, background:`linear-gradient(90deg,${col},${col}99)`,
                      borderRadius:4, transition:"width 1.2s ease" }}/>
                  </div>
                </div>
              );
            })}
          </Card>
          <Card style={{ padding:0, overflow:"hidden" }}>
            <div style={{ padding:"12px 16px", borderBottom:"1.5px solid var(--border)" }}>
              <h4 style={{ fontSize:"0.86rem", color:"var(--navy)" }}>📋 Complaints <span style={{ color:"var(--muted)", fontWeight:400 }}>({filtered.length})</span></h4>
            </div>
            <div style={{ maxHeight:260, overflowY:"auto" }}>
              {filtered.map(c=>(
                <div key={c.id} onClick={()=>setSelected(selected?.id===c.id?null:c)} style={{
                  padding:"9px 16px", cursor:"pointer",
                  background:selected?.id===c.id?"#EFF6FF":"transparent",
                  borderLeft:`3px solid ${selected?.id===c.id?"#1A56DB":"transparent"}`,
                  borderBottom:"1px solid var(--border)", transition:"all .15s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ fontSize:"0.76rem", fontWeight:700, color:"#1A56DB", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{c.id}</div>
                      <div style={{ fontSize:"0.7rem", color:"var(--muted)" }}>{c.village} · {c.issue}</div>
                    </div>
                    <Badge label={c.severity} color={SEV_COL[c.severity]} bg={SEV_BG[c.severity]}/>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// ── PAGE: ADMIN LOGIN ─────────────────────────────────────────────────────────
const AdminLogin = ({ setIsAdmin, setPage }) => {
  const [creds, setCreds] = useState({ id:"", pass:"" });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const login = () => {
    setLoading(true); setError("");
    setTimeout(()=>{
      if(creds.id==="admin"&&creds.pass==="1234"){ setIsAdmin(true); setPage("admin"); }
      else{ setError("Invalid credentials. Try admin / 1234"); setLoading(false); }
    },1000);
  };
  const inp = { width:"100%", background:"var(--surface2)", border:"1.5px solid var(--border)",
    borderRadius:"10px", padding:"12px 16px", color:"var(--text)", fontSize:"0.9rem", outline:"none" };
  const lbl = { display:"block", marginBottom:7, fontSize:"0.81rem", fontWeight:700, color:"var(--text2)", fontFamily:"'Plus Jakarta Sans',sans-serif" };
  return (
    <div style={{ paddingTop:64, minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", padding:"80px 24px" }}>
      <div style={{ width:"100%", maxWidth:420, animation:"fadeUp .5s ease" }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ width:72,height:72,borderRadius:20,background:"linear-gradient(135deg,#1A56DB,#3B82F6)",
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:"2rem",
            margin:"0 auto 16px",boxShadow:"0 8px 24px rgba(26,86,219,.35)" }}>🔐</div>
          <h2 style={{ fontWeight:800, color:"var(--navy)", marginBottom:4 }}>Admin Login</h2>
          <p style={{ color:"var(--muted)", fontSize:"0.86rem" }}>Authorized personnel only</p>
        </div>
        <Card>
          <div style={{ marginBottom:16 }}>
            <label style={lbl}>Admin ID</label>
            <input value={creds.id} onChange={e=>setCreds(c=>({...c,id:e.target.value}))} placeholder="Enter admin ID" style={inp}/>
          </div>
          <div style={{ marginBottom:22 }}>
            <label style={lbl}>Password</label>
            <input type="password" value={creds.pass} onChange={e=>setCreds(c=>({...c,pass:e.target.value}))}
              placeholder="Enter password" onKeyDown={e=>e.key==="Enter"&&login()} style={inp}/>
          </div>
          {error&&<div style={{ color:"#EF4444", fontSize:"0.82rem", marginBottom:16,
            background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:8, padding:"8px 12px" }}>⚠️ {error}</div>}
          <Btn onClick={login} disabled={loading} style={{ width:"100%", justifyContent:"center", padding:"13px" }}>
            {loading?"⏳ Logging in...":"🔓 Login to Dashboard"}
          </Btn>
          <div style={{ textAlign:"center", marginTop:14, fontSize:"0.76rem", color:"var(--muted)",
            background:"var(--surface2)", borderRadius:8, padding:"10px", border:"1px solid var(--border)" }}>
            Demo — ID: <b style={{ color:"#1A56DB" }}>admin</b> · Password: <b style={{ color:"#1A56DB" }}>1234</b>
          </div>
        </Card>
      </div>
    </div>
  );
};

// ── PAGE: ADMIN DASHBOARD ─────────────────────────────────────────────────────
const AdminDashboard = ({ complaints, setComplaints, setPage }) => {
  const [filter, setFilter] = useState({ severity:"all", status:"all", search:"" });
  const [selected, setSelected] = useState(null);
  const filtered = complaints.filter(c=>{
    if(filter.severity!=="all"&&c.severity!==filter.severity) return false;
    if(filter.status!=="all"&&c.status!==filter.status) return false;
    if(filter.search&&!c.village.toLowerCase().includes(filter.search.toLowerCase())&&!c.id.toLowerCase().includes(filter.search.toLowerCase())) return false;
    return true;
  });
  const upd = (id,status)=>{ setComplaints(cs=>cs.map(c=>c.id===id?{...c,status}:c)); if(selected?.id===id) setSelected(s=>({...s,status})); };
  const stats=[
    { label:"Total",   val:complaints.length, icon:"📋", color:"#1A56DB", bg:"#EFF6FF" },
    { label:"Pending", val:complaints.filter(c=>c.status==="Pending").length, icon:"⏳", color:"#F59E0B", bg:"#FFFBEB" },
    { label:"Critical",val:complaints.filter(c=>c.severity==="Critical").length, icon:"🚨", color:"#EF4444", bg:"#FEF2F2" },
    { label:"Resolved",val:complaints.filter(c=>c.status==="Resolved").length, icon:"✅", color:"#10B981", bg:"#ECFDF5" },
  ];
  const sel = { background:"var(--surface2)", border:"1.5px solid var(--border)", borderRadius:"10px",
    padding:"9px 14px", color:"var(--text)", fontSize:"0.84rem", outline:"none" };
  return (
    <div style={{ paddingTop:64, minHeight:"100vh", background:"var(--bg)" }}>
      <div style={{ background:"linear-gradient(155deg,#EFF6FF,#F0F4FF)", borderBottom:"1.5px solid var(--border)", padding:"20px 32px" }}>
        <div style={{ maxWidth:1300, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
          <div>
            <h1 style={{ fontSize:"1.7rem", fontWeight:800, color:"var(--navy)", marginBottom:3 }}>📊 Admin <span style={{ color:"#1A56DB" }}>Dashboard</span></h1>
            <p style={{ color:"var(--muted)", fontSize:"0.85rem" }}>Complaint management and resolution tracking</p>
          </div>
          <Btn onClick={()=>setPage("analytics")} variant="ghost">📈 Analytics →</Btn>
        </div>
      </div>

      <div style={{ maxWidth:1300, margin:"0 auto", padding:"20px 32px 60px", animation:"fadeUp .4s ease" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:14, marginBottom:20 }}>
          {stats.map((s,i)=>(
            <Card key={i} style={{ display:"flex", alignItems:"center", gap:14, animation:`fadeUp .3s ${i*.07}s both` }}>
              <div style={{ width:48,height:48,borderRadius:14,background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.4rem",flexShrink:0 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize:"1.7rem", fontWeight:800, fontFamily:"'Plus Jakarta Sans',sans-serif", color:s.color, lineHeight:1 }}>{s.val}</div>
                <div style={{ color:"var(--muted)", fontSize:"0.76rem", marginTop:2 }}>{s.label}</div>
              </div>
            </Card>
          ))}
        </div>

        <Card style={{ marginBottom:14, padding:"14px 18px" }}>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
            <input value={filter.search} onChange={e=>setFilter(f=>({...f,search:e.target.value}))}
              placeholder="🔍 Search by ID or village..." style={{ flex:1, minWidth:180,
              background:"var(--surface2)", border:"1.5px solid var(--border)", borderRadius:"10px",
              padding:"9px 14px", color:"var(--text)", fontSize:"0.84rem", outline:"none" }}/>
            <select value={filter.severity} onChange={e=>setFilter(f=>({...f,severity:e.target.value}))} style={sel}>
              <option value="all">All Severity</option>
              {["Critical","High","Medium","Low"].map(s=><option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filter.status} onChange={e=>setFilter(f=>({...f,status:e.target.value}))} style={sel}>
              <option value="all">All Status</option>
              {["Pending","Assigned","In Progress","Resolved"].map(s=><option key={s} value={s}>{s}</option>)}
            </select>
            {(filter.search||filter.severity!=="all"||filter.status!=="all")&&(
              <button onClick={()=>setFilter({severity:"all",status:"all",search:""})} style={{
                background:"#FEF2F2", border:"1px solid #FECACA", color:"#EF4444",
                borderRadius:8, padding:"9px 14px", cursor:"pointer", fontSize:"0.82rem", fontWeight:600 }}>✕ Clear</button>
            )}
          </div>
        </Card>

        <div style={{ display:"grid", gridTemplateColumns:selected?"1fr 350px":"1fr", gap:18 }}>
          <Card style={{ padding:0, overflow:"hidden" }}>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ background:"var(--surface2)" }}>
                    {["Complaint ID","Village","Issue","Severity","Score","Status","Actions"].map(h=>(
                      <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:"0.7rem",
                        color:"var(--muted)", textTransform:"uppercase", letterSpacing:"0.8px", fontWeight:700,
                        borderBottom:"1.5px solid var(--border)", whiteSpace:"nowrap",
                        fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c,i)=>(
                    <tr key={c.id} onClick={()=>setSelected(selected?.id===c.id?null:c)} style={{
                      background:selected?.id===c.id?"#EFF6FF":i%2===0?"var(--surface)":"var(--surface2)",
                      borderBottom:"1px solid var(--border)", cursor:"pointer", transition:"background .15s",
                      borderLeft:`3px solid ${selected?.id===c.id?"#1A56DB":"transparent"}` }}>
                      <td style={{ padding:"10px 16px" }}>
                        <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#1A56DB", fontSize:"0.81rem" }}>{c.id}</span>
                      </td>
                      <td style={{ padding:"10px 16px", fontSize:"0.84rem", color:"var(--text2)" }}>{c.village}</td>
                      <td style={{ padding:"10px 16px", fontSize:"0.84rem", color:"var(--text2)" }}>{c.issue}</td>
                      <td style={{ padding:"10px 16px" }}><Badge label={c.severity} color={SEV_COL[c.severity]} bg={SEV_BG[c.severity]}/></td>
                      <td style={{ padding:"10px 16px" }}>
                        <span style={{ fontWeight:800, color:SEV_COL[c.severity], fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{c.score}</span>
                      </td>
                      <td style={{ padding:"10px 16px" }}><Badge label={c.status} color={STA_COL[c.status]} bg={STA_BG[c.status]}/></td>
                      <td style={{ padding:"10px 16px" }}>
                        <div style={{ display:"flex", gap:6 }}>
                          {c.status!=="Resolved"&&<button onClick={e=>{e.stopPropagation();upd(c.id,"Resolved");}} style={{
                            background:"#ECFDF5", border:"1px solid #6EE7B7", borderRadius:6,
                            padding:"4px 10px", color:"#10B981", cursor:"pointer", fontSize:"0.71rem", fontWeight:700 }}>✓ Resolve</button>}
                          {c.status==="Pending"&&<button onClick={e=>{e.stopPropagation();upd(c.id,"Assigned");}} style={{
                            background:"#EFF6FF", border:"1px solid #BFDBFE", borderRadius:6,
                            padding:"4px 10px", color:"#1A56DB", cursor:"pointer", fontSize:"0.71rem", fontWeight:700 }}>Assign</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length===0&&<tr><td colSpan={7} style={{ textAlign:"center", padding:48, color:"var(--muted)", fontSize:"0.86rem" }}>No complaints match current filters</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          {selected&&(
            <Card style={{ animation:"slideIn .25s ease", alignSelf:"start", border:"1.5px solid #DBEAFE" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
                <h3 style={{ color:"#1A56DB", fontSize:"0.92rem" }}>Complaint Detail</h3>
                <button onClick={()=>setSelected(null)} style={{ background:"var(--surface2)", border:"1.5px solid var(--border)",
                  borderRadius:7, width:27, height:27, cursor:"pointer", color:"var(--muted)", fontSize:"0.82rem" }}>✕</button>
              </div>
              <div style={{ textAlign:"center", padding:"14px 0 18px", borderBottom:"1.5px solid var(--border)", marginBottom:18 }}>
                <div style={{ fontSize:"2.8rem" }}>{selected.img}</div>
                <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color:"#1A56DB", marginTop:7, fontSize:"0.95rem" }}>{selected.id}</div>
                <div style={{ fontSize:"0.78rem", color:"var(--muted)", marginTop:2 }}>{selected.date}</div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
                {[["Village",selected.village],["Issue",selected.issue],["Score",selected.score],["Date",selected.date]].map(([l,v])=>(
                  <div key={l} style={{ background:"var(--surface2)", borderRadius:8, padding:"9px 12px", border:"1px solid var(--border)" }}>
                    <div style={{ fontSize:"0.66rem", color:"var(--muted)", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:3 }}>{l}</div>
                    <div style={{ fontWeight:700, fontSize:"0.86rem" }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", gap:7, marginBottom:14, flexWrap:"wrap" }}>
                <Badge label={selected.severity} color={SEV_COL[selected.severity]} bg={SEV_BG[selected.severity]}/>
                <Badge label={selected.status} color={STA_COL[selected.status]} bg={STA_BG[selected.status]}/>
              </div>
              {selected.desc&&<p style={{ color:"var(--muted)", fontSize:"0.81rem", lineHeight:1.6, marginBottom:16,
                background:"var(--surface2)", padding:"10px 12px", borderRadius:8, border:"1px solid var(--border)" }}>{selected.desc}</p>}
              <div>
                <div style={{ fontSize:"0.68rem", fontWeight:700, color:"var(--muted)", textTransform:"uppercase",
                  letterSpacing:"1px", marginBottom:8, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>Update Status</div>
                <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                  {["Assigned","In Progress","Resolved"].map(s=>(
                    <button key={s} onClick={()=>upd(selected.id,s)} style={{
                      background:selected.status===s?STA_BG[s]||"#EFF6FF":"var(--surface2)",
                      border:`1.5px solid ${selected.status===s?STA_COL[s]+"50":"var(--border)"}`,
                      color:selected.status===s?STA_COL[s]:"var(--muted)",
                      borderRadius:8, padding:"9px 14px", cursor:"pointer", textAlign:"left",
                      fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:600, fontSize:"0.81rem", transition:"all .15s" }}>
                      {selected.status===s?"✓ ":""}{s}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

// ── PAGE: ANALYTICS ───────────────────────────────────────────────────────────
const AnalyticsPage = ({ complaints }) => {
  const byType={}, bySev={}, stDist={};
  complaints.forEach(c=>{ byType[c.issue]=(byType[c.issue]||0)+1; bySev[c.severity]=(bySev[c.severity]||0)+1; stDist[c.status]=(stDist[c.status]||0)+1; });

  const BarChart = ({ data, colorMap, title }) => {
    const max=Math.max(...Object.values(data),1);
    return (
      <Card>
        <h3 style={{ marginBottom:18, fontSize:"0.92rem", color:"var(--navy)" }}>{title}</h3>
        {Object.entries(data).map(([k,v])=>{
          const col=colorMap[k]||"#1A56DB";
          return (
            <div key={k} style={{ marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:"0.8rem", color:"var(--text2)" }}>{k}</span>
                <span style={{ fontSize:"0.78rem", fontWeight:700, color:col,
                  background:col+"18", padding:"1px 8px", borderRadius:4 }}>{v}</span>
              </div>
              <div style={{ height:8, background:"var(--border)", borderRadius:4, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${(v/max)*100}%`, background:`linear-gradient(90deg,${col},${col}cc)`,
                  borderRadius:4, transition:"width 1.2s ease" }}/>
              </div>
            </div>
          );
        })}
      </Card>
    );
  };

  const Donut = ({ data }) => {
    const total=Object.values(data).reduce((a,b)=>a+b,0)||1;
    let off=0;
    const segs=Object.entries(data).map(([k,v])=>{ const p=v/total; const s={k,v,p,off}; off+=p; return s; });
    const r=60,cx=80,cy=80;
    return (
      <Card>
        <h3 style={{ marginBottom:18, fontSize:"0.92rem", color:"var(--navy)" }}>🎯 Status Distribution</h3>
        <div style={{ display:"flex", alignItems:"center", gap:20, flexWrap:"wrap" }}>
          <svg width="160" height="160" viewBox="0 0 160 160">
            {segs.map(({k,p,off})=>{
              const col=STA_COL[k]||"#94A3B8";
              const sa=off*2*Math.PI-Math.PI/2, ea=(off+p)*2*Math.PI-Math.PI/2;
              const x1=cx+r*Math.cos(sa),y1=cy+r*Math.sin(sa),x2=cx+r*Math.cos(ea),y2=cy+r*Math.sin(ea);
              return <path key={k} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${p>.5?1:0},1 ${x2},${y2} Z`} fill={col} opacity=".88"/>;
            })}
            <circle cx={cx} cy={cy} r={r*.58} fill="white"/>
            <text x={cx} y={cy} textAnchor="middle" dy="5" fontSize="14" fontWeight="800" fill="#0F2367" fontFamily="Plus Jakarta Sans">{total}</text>
          </svg>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {Object.entries(data).map(([k,v])=>(
              <div key={k} style={{ display:"flex", alignItems:"center", gap:7 }}>
                <div style={{ width:10,height:10,borderRadius:"50%",background:STA_COL[k]||"#94A3B8" }}/>
                <span style={{ fontSize:"0.8rem", color:"var(--text2)" }}>{k}: <b>{v}</b></span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  };

  const summary=[
    { label:"Resolution Rate", val:`${Math.round((complaints.filter(c=>c.status==="Resolved").length/complaints.length||0)*100)}%`, icon:"📊", color:"#10B981", bg:"#ECFDF5" },
    { label:"Avg Impact Score", val:Math.round(complaints.reduce((a,c)=>a+c.score,0)/complaints.length||0), icon:"⭐", color:"#F97316", bg:"#FFF7ED" },
    { label:"Critical Pending", val:complaints.filter(c=>c.severity==="Critical"&&c.status==="Pending").length, icon:"🚨", color:"#EF4444", bg:"#FEF2F2" },
    { label:"Villages Affected", val:[...new Set(complaints.map(c=>c.village))].length, icon:"🏘️", color:"#1A56DB", bg:"#EFF6FF" },
  ];

  return (
    <div style={{ paddingTop:64, minHeight:"100vh", background:"var(--bg)" }}>
      <div style={{ background:"linear-gradient(155deg,#EFF6FF,#F0F4FF)", borderBottom:"1.5px solid var(--border)", padding:"20px 32px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <h1 style={{ fontSize:"1.7rem", fontWeight:800, color:"var(--navy)", marginBottom:3 }}>📈 Analytics & <span style={{ color:"#1A56DB" }}>Insights</span></h1>
          <p style={{ color:"var(--muted)", fontSize:"0.85rem" }}>Data-driven overview of road damage across the region</p>
        </div>
      </div>
      <div style={{ maxWidth:1100, margin:"0 auto", padding:"20px 32px 60px", animation:"fadeUp .4s ease" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14, marginBottom:20 }}>
          {summary.map((s,i)=>(
            <Card key={i} style={{ textAlign:"center" }}>
              <div style={{ width:46,height:46,borderRadius:13,background:s.bg,display:"flex",alignItems:"center",
                justifyContent:"center",fontSize:"1.4rem",margin:"0 auto 10px" }}>{s.icon}</div>
              <div style={{ fontSize:"1.9rem", fontWeight:800, fontFamily:"'Plus Jakarta Sans',sans-serif", color:s.color, lineHeight:1 }}>{s.val}</div>
              <div style={{ color:"var(--muted)", fontSize:"0.78rem", marginTop:4 }}>{s.label}</div>
            </Card>
          ))}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
          <BarChart data={byType} title="🛣️ Complaints by Issue Type"
            colorMap={{ Pothole:"#EF4444", Waterlogging:"#1A56DB","Cracked Road":"#F59E0B","Road Blockage":"#F97316","Damaged Culvert":"#8B5CF6","Surface Erosion":"#10B981" }}/>
          <BarChart data={bySev} title="⚠️ Complaints by Severity" colorMap={SEV_COL}/>
          <Donut data={stDist}/>
          <Card>
            <h3 style={{ marginBottom:18, fontSize:"0.92rem", color:"var(--navy)" }}>🏆 Top Damaged Areas</h3>
            {[...new Set(complaints.map(c=>c.village))].map((v,i)=>{
              const cnt=complaints.filter(c=>c.village===v).length;
              const avg=Math.round(complaints.filter(c=>c.village===v).reduce((a,c)=>a+c.score,0)/cnt);
              return (
                <div key={v} style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
                  padding:"10px 0", borderBottom:"1px solid var(--border)" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:26,height:26,borderRadius:7,
                      background:i===0?"#FEF2F2":i===1?"#FFF7ED":"#EFF6FF",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:800,fontSize:"0.76rem",
                      color:i===0?"#EF4444":i===1?"#F97316":"#1A56DB" }}>#{i+1}</div>
                    <div>
                      <div style={{ fontSize:"0.84rem", fontWeight:600 }}>{v}</div>
                      <div style={{ fontSize:"0.7rem", color:"var(--muted)" }}>{cnt} complaint{cnt>1?"s":""}</div>
                    </div>
                  </div>
                  <Badge label={`Avg: ${avg}`}
                    color={avg>=70?"#EF4444":avg>=50?"#F97316":"#F59E0B"}
                    bg={avg>=70?"#FEF2F2":avg>=50?"#FFF7ED":"#FFFBEB"}/>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
};

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]           = useState("home");
  const [isAdmin, setIsAdmin]     = useState(false);
  const [complaints, setComplaints] = useState(MOCK_COMPLAINTS);
  const addComplaint = c => setComplaints(cs=>[c,...cs]);

  useEffect(()=>{
    const s=document.createElement("style");
    s.textContent=globalStyles;
    document.head.appendChild(s);
    return()=>document.head.removeChild(s);
  },[]);

  const renderPage = () => {
    switch(page){
      case "home":      return <HomePage setPage={setPage}/>;
      case "report":    return <ReportPage setPage={setPage} addComplaint={addComplaint}/>;
      case "track":     return <TrackPage complaints={complaints}/>;
      case "map":       return <MapPage complaints={complaints}/>;
      case "admin":     return isAdmin
        ? <AdminDashboard complaints={complaints} setComplaints={setComplaints} setPage={setPage}/>
        : <AdminLogin setIsAdmin={setIsAdmin} setPage={setPage}/>;
      case "analytics": return <AnalyticsPage complaints={complaints}/>;
      default:          return <HomePage setPage={setPage}/>;
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)" }}>
      <Navbar page={page} setPage={setPage} isAdmin={isAdmin} setIsAdmin={setIsAdmin}/>
      {renderPage()}
    </div>
  );
}