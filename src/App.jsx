import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";

// ═══════════════════════════════════════════════
// GLOBAL STATE
// ═══════════════════════════════════════════════

const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// ═══════════════════════════════════════════════
// SHARED CONSTANTS
// ═══════════════════════════════════════════════

const RARITY_CFG = {
  Common:    { label:"Обычная",     color:"#94a3b8", bg:"rgba(148,163,184,0.1)", border:"rgba(148,163,184,0.28)", stars:1 },
  Uncommon:  { label:"Необычная",   color:"#4ade80", bg:"rgba(74,222,128,0.1)",  border:"rgba(74,222,128,0.3)",   stars:2 },
  Rare:      { label:"Редкая",      color:"#60a5fa", bg:"rgba(96,165,250,0.1)",  border:"rgba(96,165,250,0.35)",  stars:3 },
  Epic:      { label:"Эпическая",   color:"#c084fc", bg:"rgba(192,132,252,0.1)", border:"rgba(192,132,252,0.38)", stars:4 },
  Legendary: { label:"Легендарная", color:"#FFE135", bg:"rgba(255,225,53,0.1)",  border:"rgba(255,225,53,0.45)",  stars:5 },
};

const NAV_ITEMS = [
  { icon:"🐒", label:"Тап",     id:"tap"     },
  { icon:"📋", label:"Задания", id:"tasks",  badge:true },
  { icon:"🏪", label:"Маркет",  id:"market"  },
  { icon:"👥", label:"Кланы",   id:"clans"   },
  { icon:"👤", label:"Профиль", id:"profile" },
];

const fmt  = (n) => n >= 1000000 ? `${(n/1e6).toFixed(1)}M` : n >= 1000 ? `${(n/1000).toFixed(0)}K` : String(n);
const fmtN = (n) => Number(n).toLocaleString("ru");

// ═══════════════════════════════════════════════
// SHARED COMPONENTS
// ═══════════════════════════════════════════════

// ── Monkey SVG (head, mood-aware) ──
const MonkeySVG = ({ mood = "idle", size = 180 }) => {
  const variants = {
    idle: {
      eyes: <><ellipse cx="62" cy="70" rx="10" ry="11" fill="white"/><ellipse cx="98" cy="70" rx="10" ry="11" fill="white"/><ellipse cx="64" cy="72" rx="6" ry="7" fill="#1a0a00"/><ellipse cx="100" cy="72" rx="6" ry="7" fill="#1a0a00"/><ellipse cx="65.5" cy="69.5" rx="2.5" ry="3" fill="white"/><ellipse cx="101.5" cy="69.5" rx="2.5" ry="3" fill="white"/></>,
      mouth:<path d="M66 108 Q80 118 94 108" stroke="#1a0a00" strokeWidth="3" strokeLinecap="round" fill="none"/>, extra:null },
    tapping:{
      eyes:<><ellipse cx="62" cy="68" rx="12" ry="13" fill="white"/><ellipse cx="98" cy="68" rx="12" ry="13" fill="white"/><ellipse cx="64" cy="70" rx="7" ry="8" fill="#1a0a00"/><ellipse cx="100" cy="70" rx="7" ry="8" fill="#1a0a00"/><ellipse cx="65.5" cy="67" rx="3" ry="3.5" fill="white"/><ellipse cx="101.5" cy="67" rx="3" ry="3.5" fill="white"/></>,
      mouth:<><path d="M60 108 Q80 126 100 108" stroke="#1a0a00" strokeWidth="3.5" strokeLinecap="round" fill="none"/><ellipse cx="80" cy="115" rx="14" ry="9" fill="#e05" opacity="0.25"/></>,
      extra:<><ellipse cx="52" cy="102" rx="11" ry="8" fill="#FF9999" opacity="0.55"/><ellipse cx="108" cy="102" rx="11" ry="8" fill="#FF9999" opacity="0.55"/></> },
    tired:{
      eyes:<><ellipse cx="62" cy="72" rx="10" ry="6" fill="white"/><ellipse cx="98" cy="72" rx="10" ry="6" fill="white"/><ellipse cx="64" cy="74" rx="6" ry="4" fill="#1a0a00"/><ellipse cx="100" cy="74" rx="6" ry="4" fill="#1a0a00"/><path d="M52 68 Q62 65 72 68" stroke="#1a0a00" strokeWidth="2.5" strokeLinecap="round"/><path d="M88 68 Q98 65 108 68" stroke="#1a0a00" strokeWidth="2.5" strokeLinecap="round"/></>,
      mouth:<path d="M68 112 Q80 108 92 112" stroke="#1a0a00" strokeWidth="2.5" strokeLinecap="round" fill="none"/>,
      extra:<><text x="108" y="52" fontSize="18" fill="#aaa" opacity="0.8">z</text><text x="118" y="38" fontSize="13" fill="#aaa" opacity="0.6">z</text></> },
    happy:{
      eyes:<><ellipse cx="62" cy="70" rx="10" ry="11" fill="white"/><ellipse cx="98" cy="70" rx="10" ry="11" fill="white"/><ellipse cx="64" cy="72" rx="6" ry="7" fill="#1a0a00"/><ellipse cx="100" cy="72" rx="6" ry="7" fill="#1a0a00"/><ellipse cx="65.5" cy="69.5" rx="2.5" ry="3" fill="white"/><ellipse cx="101.5" cy="69.5" rx="2.5" ry="3" fill="white"/></>,
      mouth:<path d="M62 108 Q80 122 98 108" stroke="#1a0a00" strokeWidth="3.5" strokeLinecap="round" fill="none"/>,
      extra:<><ellipse cx="51" cy="102" rx="10" ry="7" fill="#FF9999" opacity="0.5"/><ellipse cx="109" cy="102" rx="10" ry="7" fill="#FF9999" opacity="0.5"/><text x="18" y="44" fontSize="13">⭐</text><text x="118" y="40" fontSize="13">✨</text></> },
  };
  const v = variants[mood] || variants.idle;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none">
      <ellipse cx="80" cy="155" rx="40" ry="6" fill="rgba(0,0,0,0.3)"/>
      <ellipse cx="21" cy="86" rx="19" ry="17" fill="#8B4513"/><ellipse cx="21" cy="86" rx="12" ry="11" fill="#C68642"/>
      <ellipse cx="139" cy="86" rx="19" ry="17" fill="#8B4513"/><ellipse cx="139" cy="86" rx="12" ry="11" fill="#C68642"/>
      <ellipse cx="80" cy="82" rx="60" ry="62" fill="#C68642"/>
      <ellipse cx="80" cy="100" rx="38" ry="32" fill="#F5DEB3"/>
      {v.eyes}
      <ellipse cx="74" cy="92" rx="4.5" ry="3.5" fill="#8B4513"/><ellipse cx="86" cy="92" rx="4.5" ry="3.5" fill="#8B4513"/>
      {v.mouth}{v.extra}
      <path d="M60 22 Q80 10 100 22 Q90 30 80 26 Q70 30 60 22Z" fill="#8B4513"/>
    </svg>
  );
};

// ── Mini monkey (used in cards) ──
const MonkeyMini = ({ rarity = "Common", size = 56 }) => {
  const r = RARITY_CFG[rarity];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="32" rx="28" ry="28" fill={r.bg}/>
      <ellipse cx="9"  cy="34" rx="7" ry="6" fill="#8B4513"/><ellipse cx="9"  cy="34" rx="4" ry="3.5" fill="#C68642"/>
      <ellipse cx="55" cy="34" rx="7" ry="6" fill="#8B4513"/><ellipse cx="55" cy="34" rx="4" ry="3.5" fill="#C68642"/>
      <ellipse cx="32" cy="32" rx="22" ry="23" fill="#C68642"/>
      <ellipse cx="32" cy="39" rx="13.5" ry="11.5" fill="#F5DEB3"/>
      <ellipse cx="23" cy="28" rx="4" ry="4.5" fill="white"/><ellipse cx="41" cy="28" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="24" cy="29.5" rx="2.5" ry="3" fill="#1a0a00"/><ellipse cx="42" cy="29.5" rx="2.5" ry="3" fill="#1a0a00"/>
      <ellipse cx="24.8" cy="27.8" rx="1" ry="1.2" fill="white"/><ellipse cx="42.8" cy="27.8" rx="1" ry="1.2" fill="white"/>
      <path d="M26 43 Q32 48 38 43" stroke="#1a0a00" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M24 10 Q28 5 32 8 Q36 5 40 10 Q36 13 32 11 Q28 13 24 10Z" fill="#8B4513"/>
      <ellipse cx="32" cy="32" rx="28" ry="28" stroke={r.color} strokeWidth="1.5" fill="none" opacity="0.35"/>
    </svg>
  );
};

// ── Bottom Navigation ──
const BottomNav = () => {
  const { screen, setScreen, tasks } = useApp();
  const pendingTasks = tasks.daily.filter(t => !t.done).length;
  return (
    <div style={{
      background:"rgba(6,14,7,0.97)", backdropFilter:"blur(24px)",
      borderTop:"1px solid rgba(255,255,255,0.07)",
      display:"flex", padding:"8px 4px 18px", flexShrink:0,
    }}>
      {NAV_ITEMS.map(n => (
        <button key={n.id} onClick={() => setScreen(n.id)} style={{
          flex:1, background:"none", border:"none",
          display:"flex", flexDirection:"column", alignItems:"center", gap:3,
          cursor:"pointer", padding:"6px 0", position:"relative", transition:"transform 0.15s",
        }}>
          {n.badge && screen !== n.id && pendingTasks > 0 && (
            <div style={{
              position:"absolute", top:0, right:"50%", marginRight:-20,
              background:"#ef4444", borderRadius:"50%", width:17, height:17,
              fontSize:10, fontWeight:900, color:"white",
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>{pendingTasks}</div>
          )}
          <div style={{
            fontSize:23, lineHeight:1,
            filter: screen===n.id ? "drop-shadow(0 0 8px rgba(255,225,53,0.6))" : "none",
          }}>{n.icon}</div>
          <div style={{ fontSize:10, fontWeight:700, color: screen===n.id ? "#FFE135" : "rgba(255,255,255,0.3)" }}>
            {n.label}
          </div>
          {screen===n.id && (
            <div style={{
              position:"absolute", bottom:-4, left:"50%", transform:"translateX(-50%)",
              width:20, height:3, background:"#FFE135", borderRadius:"2px 2px 0 0",
              boxShadow:"0 0 8px rgba(255,225,53,0.7)",
            }}/>
          )}
        </button>
      ))}
    </div>
  );
};

// ── Page Shell ──
const Shell = ({ children, title, sub }) => {
  const { balance } = useApp();
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <div style={{ padding:"16px 18px 12px", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <div>
            <div style={{ color:"white", fontWeight:900, fontSize:22, letterSpacing:-0.5 }}>{title}</div>
            {sub && <div style={{ color:"rgba(255,255,255,0.35)", fontSize:12, marginTop:1 }}>{sub}</div>}
          </div>
          <div style={{
            background:"rgba(255,225,53,0.1)", border:"1px solid rgba(255,225,53,0.25)",
            borderRadius:14, padding:"8px 14px", textAlign:"center",
          }}>
            <div style={{ color:"rgba(255,255,255,0.38)", fontSize:10 }}>БАЛАНС</div>
            <div style={{
              fontWeight:900, fontSize:15,
              background:"linear-gradient(90deg,#FFE135,#FFA500,#FFE135)",
              backgroundSize:"200% auto",
              WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
              animation:"shimmer 3s linear infinite",
            }}>{fmtN(balance)} 🍌</div>
          </div>
        </div>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"0 18px 16px", scrollbarWidth:"none" }}>
        {children}
      </div>
    </div>
  );
};

// ── Toast ──
const Toast = ({ msg, color }) => (
  <div style={{
    position:"fixed", bottom:90, left:"50%", transform:"translateX(-50%)",
    background:"rgba(15,26,15,0.97)", backdropFilter:"blur(16px)",
    border:`1px solid ${color}44`, borderRadius:16, padding:"10px 20px",
    color, fontWeight:700, fontSize:13,
    animation:"toastIn 2.2s ease forwards",
    zIndex:900, whiteSpace:"nowrap",
    boxShadow:"0 8px 24px rgba(0,0,0,0.5)",
  }}>{msg}</div>
);

// ── Ambient Leaves ──
const Leaves = () => (
  <>
    {["🌿","🍃","🌴","🌿","🍃"].map((l,i) => (
      <div key={i} style={{
        position:"absolute", fontSize:26+i*5,
        left:`${[6,72,50,18,84][i]}%`, top:`${[8,4,60,70,45][i]}%`,
        pointerEvents:"none", zIndex:0,
        animation:`leafSway ${5+i*1.3}s ease-in-out infinite ${i*0.8}s alternate`,
        transform:`rotate(${i*35-40}deg)`,
      }}>{l}</div>
    ))}
  </>
);

// ═══════════════════════════════════════════════
// SCREEN 1 — TAP
// ═══════════════════════════════════════════════

const ScreenTap = () => {
  const { balance, setBalance, energy, setEnergy } = useApp();
  const MAX_ENERGY = 1000;
  const [tapPower]          = useState(1);
  const [turboActive, setTurboActive] = useState(false);
  const [turboLeft, setTurboLeft]     = useState(30);
  const [turbosLeft, setTurbosLeft]   = useState(3);
  const [restoreLeft, setRestoreLeft] = useState(1);
  const [mood, setMood]               = useState("idle");
  const [anim, setAnim]               = useState("");
  const [particles, setParticles]     = useState([]);
  const [scores, setScores]           = useState([]);
  const [showBoost, setShowBoost]     = useState(false);
  const [showOffline, setShowOffline] = useState(true);
  const [totalTaps, setTotalTaps]     = useState(0);
  const idRef = useRef(0); const animRef = useRef(null); const moodRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setEnergy(e => Math.min(MAX_ENERGY, e + 3)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (energy < 80) setMood("tired");
    else if (turboActive) setMood("happy");
    else setMood("idle");
  }, [energy, turboActive]);

  useEffect(() => {
    if (!turboActive) return;
    const t = setInterval(() => setTurboLeft(s => { if(s<=1){setTurboActive(false);clearInterval(t);return 30;}return s-1; }), 1000);
    return () => clearInterval(t);
  }, [turboActive]);

  const triggerAnim = (a) => { setAnim(a); clearTimeout(animRef.current); animRef.current = setTimeout(() => setAnim(""), 520); };

  const handleTap = (e) => {
    if (energy <= 0) { triggerAnim("shake"); return; }
    const earned = turboActive ? tapPower*5 : tapPower;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width/2, cy = rect.top + rect.height/3;
    const pid = ++idRef.current, sid = ++idRef.current;
    setParticles(p => [...p, { id:pid, x:cx+(Math.random()-.5)*90, y:cy+(Math.random()-.5)*70 }]);
    setScores(s => [...s, { id:sid, x:cx+(Math.random()-.5)*70, y:cy-30, value:earned, turbo:turboActive }]);
    setBalance(b => b+earned); setEnergy(e => Math.max(0,e-1)); setTotalTaps(t => t+1);
    setMood("tapping"); triggerAnim("bounce");
    clearTimeout(moodRef.current);
    moodRef.current = setTimeout(() => setMood(energy<80?"tired":turboActive?"happy":"idle"), 650);
  };

  const ePct = (energy/MAX_ENERGY)*100;
  const eCol = ePct>50?"#4ade80":ePct>20?"#fbbf24":"#f87171";

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", position:"relative" }}>
      {/* Header */}
      <div style={{ padding:"14px 18px 8px", display:"flex", alignItems:"center", justifyContent:"space-between", zIndex:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, background:"rgba(255,255,255,0.06)", borderRadius:18, padding:"9px 14px", border:"1px solid rgba(255,255,255,0.09)" }}>
          <div style={{ background:"linear-gradient(135deg,#4ade80,#16a34a)", borderRadius:11, width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:900, color:"white" }}>5</div>
          <div><div style={{ color:"white", fontWeight:800, fontSize:13 }}>Бонго</div><div style={{ color:"#4ade80", fontSize:11 }}>Rare · Ур. 5</div></div>
        </div>
        <div style={{ textAlign:"center" }}>
          <div style={{ color:"rgba(255,255,255,0.38)", fontSize:10, textTransform:"uppercase", letterSpacing:1 }}>Баланс</div>
          <div style={{ fontWeight:900, fontSize:22, background:"linear-gradient(90deg,#FFE135,#FFA500,#FFE135)", backgroundSize:"200% auto", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", animation:"shimmer 3s linear infinite" }}>
            {balance.toLocaleString()} 🍌
          </div>
        </div>
        <button onClick={() => setShowBoost(true)} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:18, padding:"9px 14px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
          <span style={{ fontSize:20 }}>⚡</span><span style={{ fontSize:10, color:"#FFE135", fontWeight:700 }}>Буст</span>
        </button>
      </div>

      {/* PPH + Streak */}
      <div style={{ padding:"0 18px 6px", display:"flex", gap:8, zIndex:10 }}>
        {[{ icon:"⚡", label:"Доход/час", value:"+240/ч", color:"#4ade80", border:"rgba(74,222,128,0.2)" },
          { icon:"🔥", label:"Стрик",    value:"7 дней", color:"#fb923c", border:"rgba(251,146,60,0.2)" }
        ].map(s => (
          <div key={s.label} style={{ flex:1, background:"rgba(255,255,255,0.045)", borderRadius:14, padding:"8px 13px", display:"flex", alignItems:"center", gap:8, border:`1px solid ${s.border}` }}>
            <span style={{ fontSize:17 }}>{s.icon}</span>
            <div><div style={{ color:"rgba(255,255,255,0.4)", fontSize:10 }}>{s.label}</div><div style={{ color:s.color, fontWeight:800, fontSize:14 }}>{s.value}</div></div>
          </div>
        ))}
        {turboActive && (
          <div style={{ background:"rgba(255,215,0,0.12)", borderRadius:14, padding:"8px 14px", display:"flex", alignItems:"center", gap:7, border:"1px solid rgba(255,215,0,0.35)" }}>
            <span>🚀</span><div style={{ color:"#FFD700", fontWeight:900, fontSize:15 }}>{turboLeft}с</div>
          </div>
        )}
      </div>

      {/* Monkey */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", zIndex:10 }}>
        <div style={{ position:"absolute", width:220, height:40, borderRadius:"50%", bottom:80,
          background:turboActive?"radial-gradient(ellipse,rgba(255,215,0,0.22) 0%,transparent 75%)":"radial-gradient(ellipse,rgba(74,222,128,0.14) 0%,transparent 75%)",
          filter:"blur(6px)", pointerEvents:"none" }}/>
        <div
          onClick={handleTap}
          className={anim==="bounce"?"monkey-bounce":anim==="shake"?"monkey-shake":"monkey-idle"}
          style={{ cursor:"pointer", WebkitTapHighlightColor:"transparent",
            filter:turboActive?"drop-shadow(0 0 28px rgba(255,215,0,0.65))":"drop-shadow(0 6px 20px rgba(0,0,0,0.55))" }}>
          <MonkeySVG mood={mood} size={200}/>
        </div>
        <div style={{ color:energy<=0?"#f87171":"rgba(255,255,255,0.28)", fontSize:12, fontWeight:600, marginTop:4 }}>
          {energy<=0?"😮‍💨 Нет энергии!":"Тапай по обезьянке!"}
        </div>
        <div style={{ marginTop:8, background:turboActive?"rgba(255,215,0,0.15)":"rgba(255,255,255,0.05)", border:`1px solid ${turboActive?"rgba(255,215,0,0.45)":"rgba(255,255,255,0.08)"}`, borderRadius:12, padding:"5px 16px", color:turboActive?"#FFD700":"rgba(255,255,255,0.45)", fontSize:13, fontWeight:700 }}>
          {turboActive?`🚀 ТУРБО ×5 · +${tapPower*5} за тап`:`+${tapPower} 🍌 за тап`}
        </div>
      </div>

      {/* Energy */}
      <div style={{ padding:"6px 18px 14px", zIndex:10 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}>
          <span style={{ color:"rgba(255,255,255,0.45)", fontSize:12, fontWeight:600 }}>⚡ Энергия</span>
          <span style={{ color:eCol, fontSize:13, fontWeight:800 }}>{energy} / {MAX_ENERGY}</span>
        </div>
        <div style={{ height:13, background:"rgba(255,255,255,0.07)", borderRadius:10, overflow:"hidden", border:"1px solid rgba(255,255,255,0.05)", position:"relative" }}>
          <div style={{ height:"100%", width:`${ePct}%`, background:ePct>50?"linear-gradient(90deg,#15803d,#4ade80)":ePct>20?"linear-gradient(90deg,#b45309,#fbbf24)":"linear-gradient(90deg,#b91c1c,#f87171)", borderRadius:10, transition:"width 0.4s ease, background 0.6s", boxShadow:`0 0 10px ${eCol}55` }}/>
          <div style={{ position:"absolute", top:0, left:0, right:0, height:"45%", background:"rgba(255,255,255,0.12)", borderRadius:"10px 10px 0 0", pointerEvents:"none" }}/>
        </div>
        <div style={{ color:"rgba(255,255,255,0.22)", fontSize:11, marginTop:5 }}>+3 ⚡/сек · Тапов: {totalTaps.toLocaleString()}</div>
      </div>

      {/* Particles */}
      {particles.map(p => {
        const angle = Math.random()*200-100, dist = 55+Math.random()*55;
        return <div key={p.id} style={{ position:"fixed", left:p.x, top:p.y, fontSize:24, pointerEvents:"none", zIndex:100, animation:"particleFly 0.95s cubic-bezier(.2,.8,.4,1) forwards", "--dx":`${Math.cos(angle*Math.PI/180)*dist}px`, "--dy":`${-Math.abs(Math.sin(angle*Math.PI/180))*dist-40}px` }} onAnimationEnd={() => setParticles(ps=>ps.filter(x=>x.id!==p.id))}>🍌</div>;
      })}
      {scores.map(s => (
        <div key={s.id} style={{ position:"fixed", left:s.x-24, top:s.y-14, fontWeight:900, fontSize:s.turbo?32:26, color:s.turbo?"#FFD700":"#FFE135", textShadow:"0 2px 8px rgba(0,0,0,0.5)", pointerEvents:"none", zIndex:101, animation:"scoreFloat 0.8s ease-out forwards" }} onAnimationEnd={() => setScores(ss=>ss.filter(x=>x.id!==s.id))}>+{s.value}{s.turbo?"🚀":""}</div>
      ))}

      {/* Boost Modal */}
      {showBoost && (
        <div style={{ position:"fixed", inset:0, zIndex:400, background:"rgba(0,0,0,0.8)", backdropFilter:"blur(12px)", display:"flex", alignItems:"flex-end" }} onClick={() => setShowBoost(false)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#17281a,#0b1410)", borderRadius:"32px 32px 0 0", padding:"10px 20px 44px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:44, height:5, background:"rgba(255,255,255,0.18)", borderRadius:3, margin:"14px auto 22px" }}/>
            <div style={{ color:"white", fontSize:20, fontWeight:900, marginBottom:6 }}>⚡ Бусты</div>
            <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12, marginBottom:20 }}>Ускорь свой фарм</div>
            {[
              { icon:"🚀", title:"Турбо-тап", desc:"×5 очков на 30 сек", sub:`${turbosLeft}/3 сегодня`, avail:turbosLeft>0, free:true, fn:()=>{if(turbosLeft>0){setTurbosLeft(t=>t-1);setTurboActive(true);setShowBoost(false);}} },
              { icon:"⚡", title:"Восстановить энергию", desc:"До максимума мгновенно", sub:`${restoreLeft}/1 сегодня`, avail:restoreLeft>0, free:true, fn:()=>{if(restoreLeft>0){setRestoreLeft(0);setEnergy(MAX_ENERGY);setShowBoost(false);}} },
              { icon:"🤖", title:"Тап-бот", desc:"Автотап пока открыто", sub:"500 🍌", avail:true, free:false, fn:()=>{} },
            ].map((b,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:14, background:"rgba(255,255,255,0.06)", borderRadius:20, padding:"15px 16px", marginBottom:10, border:"1px solid rgba(255,255,255,0.1)", opacity:b.avail?1:0.45 }}>
                <div style={{ width:50, height:50, borderRadius:15, background:b.free?"rgba(74,222,128,0.15)":"rgba(255,225,53,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26 }}>{b.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ color:"white", fontWeight:700, fontSize:15 }}>{b.title}</div>
                  <div style={{ color:"rgba(255,255,255,0.45)", fontSize:12 }}>{b.desc}</div>
                  <div style={{ color:b.free?"#4ade80":"#FFE135", fontSize:12, fontWeight:700 }}>{b.sub}</div>
                </div>
                <button onClick={b.fn} style={{ background:b.avail?(b.free?"linear-gradient(135deg,#4ade80,#16a34a)":"linear-gradient(135deg,#FFE135,#f59e0b)"):"rgba(255,255,255,0.08)", border:"none", borderRadius:14, padding:"9px 18px", color:b.avail?(b.free?"white":"#1a0a00"):"rgba(255,255,255,0.3)", fontWeight:800, fontSize:13, cursor:b.avail?"pointer":"default" }}>{b.free?"Взять":"Купить"}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Offline */}
      {showOffline && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.85)", backdropFilter:"blur(14px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div style={{ background:"linear-gradient(160deg,#1a3020,#0d1a10)", border:"1px solid rgba(255,225,53,0.25)", borderRadius:32, padding:"44px 32px 36px", textAlign:"center", maxWidth:340, width:"100%", boxShadow:"0 0 80px rgba(74,222,128,0.12)" }}>
            <div style={{ fontSize:72, marginBottom:8 }}>🐒</div>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:14, marginBottom:8 }}>Пока тебя не было...</div>
            <div style={{ color:"#FFE135", fontSize:48, fontWeight:900, textShadow:"0 0 30px rgba(255,225,53,0.5)" }}>+1,840</div>
            <div style={{ color:"rgba(255,255,255,0.4)", fontSize:15, marginBottom:32 }}>🍌 Банановых очков</div>
            <button onClick={() => { setBalance(b=>b+1840); setShowOffline(false); }} style={{ background:"linear-gradient(135deg,#FFE135,#f59e0b)", border:"none", borderRadius:18, padding:"15px 0", color:"#1a0800", fontWeight:900, fontSize:16, cursor:"pointer", width:"100%", boxShadow:"0 8px 24px rgba(255,193,7,0.4)" }}>Забрать!</button>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 2 — TASKS
// ═══════════════════════════════════════════════

const ScreenTasks = () => {
  const { balance, setBalance, tasks, setTasks } = useApp();
  const [activeTab, setActiveTab] = useState(0);
  const [toast, setToast]         = useState(null);
  const [modal, setModal]         = useState(null);
  const [cipherInput, setCipherInput] = useState("");
  const [cipherShake, setCipherShake] = useState(false);
  const [comboSelected, setComboSelected] = useState([]);
  const [comboResult, setComboResult]     = useState(null);
  const [timeLeft, setTimeLeft]           = useState("");

  const CIPHER_WORD = "BANANA";
  const COMBO_CORRECT = ["c1","c5","c8"];
  const COMBO_CARDS = [
    {id:"c1",icon:"🍌",name:"Банановая диета"},{id:"c2",icon:"🏋️",name:"Зарядка"},
    {id:"c3",icon:"🗺️",name:"Карта джунглей"},{id:"c4",icon:"🎩",name:"Шляпа пирата"},
    {id:"c5",icon:"🔬",name:"Ген молнии"},{id:"c6",icon:"🤖",name:"Тап-бот"},
    {id:"c7",icon:"🌴",name:"Тропический лес"},{id:"c8",icon:"🥤",name:"Банановый смузи"},
  ];

  useEffect(() => {
    const calc = () => {
      const now = new Date(); const m = new Date(); m.setUTCHours(24,0,0,0);
      const d = m - now; const h = Math.floor(d/3600000); const mn = Math.floor((d%3600000)/60000); const s = Math.floor((d%60000)/1000);
      setTimeLeft(`${String(h).padStart(2,"0")}:${String(mn).padStart(2,"0")}:${String(s).padStart(2,"0")}`);
    };
    calc(); const t = setInterval(calc,1000); return () => clearInterval(t);
  }, []);

  const showToast = (msg, reward=0) => { setToast({msg,reward}); setTimeout(()=>setToast(null),2000); };

  const markDone = (tabKey, id, reward) => {
    setTasks(prev => ({ ...prev, [tabKey]: prev[tabKey].map(t => t.id===id?{...t,done:true}:t) }));
    setBalance(b => b+reward);
    showToast("✅ Выполнено!", reward);
  };

  const TABS = ["🌅 Ежедневные","📅 Еженедельные","🏆 Разовые","🤝 Партнёры"];

  const TaskCard = ({ task, tabKey }) => {
    const pct = task.progress ? Math.min(100, task.progress.current/task.progress.target*100) : 0;
    return (
      <div style={{ background:task.done?"rgba(255,255,255,0.03)":"rgba(255,255,255,0.06)", border:`1px solid ${task.done?"rgba(255,255,255,0.05)":"rgba(255,255,255,0.09)"}`, borderRadius:18, padding:"14px 15px", display:"flex", alignItems:"center", gap:12, opacity:task.done?0.55:1, marginBottom:10 }}>
        <div style={{ width:46, height:46, borderRadius:14, flexShrink:0, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{task.icon}</div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ color:task.done?"rgba(255,255,255,0.5)":"white", fontWeight:700, fontSize:13, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{task.title}</div>
          <div style={{ color:"rgba(255,255,255,0.35)", fontSize:11 }}>{task.desc}</div>
          {task.progress && !task.done && (
            <div style={{ marginTop:6 }}>
              <div style={{ height:4, background:"rgba(255,255,255,0.08)", borderRadius:3, overflow:"hidden" }}><div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#4ade80,#16a34a)", borderRadius:3 }}/></div>
              <div style={{ color:"rgba(255,255,255,0.3)", fontSize:10, marginTop:2 }}>{task.progress.current}/{task.progress.target}</div>
            </div>
          )}
        </div>
        <div style={{ textAlign:"right", flexShrink:0 }}>
          <div style={{ color:"#FFE135", fontWeight:800, fontSize:13 }}>+{task.reward.toLocaleString()} 🍌</div>
          {task.done
            ? <div style={{ background:"rgba(74,222,128,0.12)", border:"1px solid rgba(74,222,128,0.25)", borderRadius:10, padding:"5px 10px", color:"#4ade80", fontSize:11, fontWeight:700, marginTop:5 }}>✅ Готово</div>
            : <button onClick={() => {
                if (task.type==="cipher") { setModal("cipher"); return; }
                if (task.type==="combo")  { setModal("combo");  return; }
                markDone(tabKey, task.id, task.reward);
              }} style={{ background:"linear-gradient(135deg,#FFE135,#f59e0b)", border:"none", borderRadius:10, padding:"6px 12px", color:"#1a0800", fontWeight:800, fontSize:11, cursor:"pointer", marginTop:5 }}>
                {task.type==="cipher"?"Открыть":task.type==="combo"?"Играть":"Выполнить"}
              </button>
          }
        </div>
      </div>
    );
  };

  const tabKeys = ["daily","weekly","onetime","partners"];

  return (
    <Shell title="📋 Задания" sub="Выполняй и зарабатывай">
      {/* Reset timer */}
      {activeTab===0 && (
        <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:12, padding:"8px 14px", display:"flex", justifyContent:"space-between", marginBottom:12 }}>
          <span style={{ color:"rgba(255,255,255,0.4)", fontSize:12 }}>🕐 Сброс через</span>
          <span style={{ color:"#fb923c", fontWeight:800, fontSize:14 }}>{timeLeft}</span>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none", marginBottom:14 }}>
        {TABS.map((t,i) => (
          <button key={i} onClick={()=>setActiveTab(i)} style={{ flexShrink:0, border:"none", borderRadius:18, padding:"8px 13px", background:activeTab===i?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.06)", color:activeTab===i?"#1a0800":"rgba(255,255,255,0.5)", fontWeight:activeTab===i?800:600, fontSize:12, cursor:"pointer", border:activeTab===i?"none":"1px solid rgba(255,255,255,0.08)" }}>{t}</button>
        ))}
      </div>

      {activeTab < 3 && tasks[tabKeys[activeTab]]?.map(task => (
        <TaskCard key={task.id} task={task} tabKey={tabKeys[activeTab]}/>
      ))}

      {activeTab===3 && [
        { id:"p1", icon:"🔷", name:"TON Foundation", title:"Создать TON-кошелёк", reward:8000, color:"#0088cc" },
        { id:"p2", icon:"🟣", name:"Getgems NFT",     title:"Посетить маркетплейс", reward:5000, color:"#8B5CF6" },
        { id:"p3", icon:"🟠", name:"OKX Wallet",      title:"Скачать OKX Wallet",  reward:6000, color:"#F59E0B" },
      ].map(p => (
        <div key={p.id} style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${p.color}33`, borderRadius:18, padding:"14px 15px", display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
          <div style={{ width:46, height:46, borderRadius:14, flexShrink:0, background:`${p.color}22`, border:`1px solid ${p.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>{p.icon}</div>
          <div style={{ flex:1 }}>
            <div style={{ color:"rgba(255,255,255,0.45)", fontSize:10, fontWeight:600 }}>{p.name}</div>
            <div style={{ color:"white", fontWeight:700, fontSize:13 }}>{p.title}</div>
            <div style={{ color:"#FFE135", fontWeight:800, fontSize:12, marginTop:2 }}>+{p.reward.toLocaleString()} 🍌</div>
          </div>
          <button style={{ background:`linear-gradient(135deg,${p.color},${p.color}99)`, border:"none", borderRadius:12, padding:"8px 14px", color:"white", fontWeight:800, fontSize:12, cursor:"pointer" }}>Выполнить</button>
        </div>
      ))}

      {/* Cipher modal */}
      {modal==="cipher" && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setModal(null)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 16px 32px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 20px" }}/>
            <div style={{ textAlign:"center", marginBottom:16 }}>
              <div style={{ fontSize:18, fontWeight:900, color:"white" }}>🔤 Ежедневный шифр</div>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12, marginTop:4 }}>Угадай слово по подсказке</div>
            </div>
            <div style={{ display:"flex", justifyContent:"center", gap:8, marginBottom:16 }}>
              {["🍌","🐒","🌴","🍌","🌿","🍌"].map((e,i) => (
                <div key={i} style={{ width:36, height:36, borderRadius:10, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{e}</div>
              ))}
            </div>
            <div style={{ display:"flex", justifyContent:"center", gap:7, marginBottom:16, animation:cipherShake?"cipherShake 0.5s ease-out":"none" }}>
              {Array.from({length:6}).map((_,i) => (
                <div key={i} style={{ width:38, height:46, borderRadius:10, background:cipherInput[i]?"rgba(255,225,53,0.12)":"rgba(255,255,255,0.05)", border:`2px solid ${cipherInput[i]?"#FFE135":"rgba(255,255,255,0.1)"}`, display:"flex", alignItems:"center", justifyContent:"center", color:"#FFE135", fontWeight:900, fontSize:18 }}>{cipherInput[i]||""}</div>
              ))}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {[["Q","W","E","R","T","Y","U","I","O","P"],["A","S","D","F","G","H","J","K","L"],["Z","X","C","V","B","N","M","⌫"]].map((row,ri) => (
                <div key={ri} style={{ display:"flex", justifyContent:"center", gap:5 }}>
                  {row.map(k => (
                    <button key={k} onClick={() => {
                      if(k==="⌫"){setCipherInput(i=>i.slice(0,-1));return;}
                      if(cipherInput.length>=8)return;
                      const next=cipherInput+k;
                      setCipherInput(next);
                      if(next.length>=CIPHER_WORD.length){
                        if(next.toUpperCase()===CIPHER_WORD){markDone("daily","daily_cipher",5000);setModal(null);showToast("🎉 Шифр разгадан!",5000);}
                        else{setCipherShake(true);setTimeout(()=>{setCipherShake(false);setCipherInput("");},600);}
                      }
                    }} style={{ flex:k==="⌫"?1.4:1, minWidth:0, height:38, borderRadius:9, background:k==="⌫"?"rgba(255,100,100,0.15)":"rgba(255,255,255,0.08)", border:`1px solid ${k==="⌫"?"rgba(255,100,100,0.25)":"rgba(255,255,255,0.1)"}`, color:k==="⌫"?"#f87171":"white", fontWeight:700, fontSize:13, cursor:"pointer" }}>{k}</button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Combo modal */}
      {modal==="combo" && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setModal(null)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 18px 36px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 20px" }}/>
            <div style={{ textAlign:"center", marginBottom:16 }}>
              <div style={{ fontSize:18, fontWeight:900, color:"white" }}>🎰 Комбо дня</div>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12 }}>Выбери 3 правильные карты</div>
            </div>
            <div style={{ display:"flex", gap:10, justifyContent:"center", marginBottom:16 }}>
              {[0,1,2].map(i => {
                const card = COMBO_CARDS.find(c=>c.id===comboSelected[i]);
                return <div key={i} style={{ width:76, height:76, borderRadius:16, background:card?"rgba(255,225,53,0.1)":"rgba(255,255,255,0.04)", border:`2px dashed ${card?"#FFE135":"rgba(255,255,255,0.15)"}`, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:4 }}>
                  {card?<><div style={{ fontSize:26 }}>{card.icon}</div><div style={{ color:"#FFE135", fontSize:8, fontWeight:700, textAlign:"center" }}>{card.name}</div></>:<div style={{ color:"rgba(255,255,255,0.2)", fontSize:22 }}>?</div>}
                </div>;
              })}
            </div>
            {comboResult==="win" && <div style={{ textAlign:"center", marginBottom:14 }}><div style={{ fontSize:28 }}>🎉</div><div style={{ color:"#4ade80", fontWeight:900, fontSize:18 }}>+10,000 🍌</div></div>}
            {comboResult==="lose" && <div style={{ textAlign:"center", color:"#f87171", marginBottom:14 }}>Неверно! Попробуй завтра 😅</div>}
            {!comboResult && (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
                {COMBO_CARDS.map(card => {
                  const sel = comboSelected.includes(card.id);
                  return <div key={card.id} onClick={() => {
                    if(comboResult)return;
                    setComboSelected(prev => {
                      if(prev.includes(card.id))return prev.filter(x=>x!==card.id);
                      if(prev.length>=3)return prev;
                      const next=[...prev,card.id];
                      if(next.length===3){
                        const win=COMBO_CORRECT.every(c=>next.includes(c));
                        setTimeout(()=>{setComboResult(win?"win":"lose");if(win){markDone("daily","daily_combo",10000);setTimeout(()=>setModal(null),1200);}},300);
                      }
                      return next;
                    });
                  }} style={{ borderRadius:14, padding:"10px 6px", background:sel?"rgba(255,225,53,0.15)":"rgba(255,255,255,0.05)", border:`1.5px solid ${sel?"#FFE135":"rgba(255,255,255,0.08)"}`, display:"flex", flexDirection:"column", alignItems:"center", gap:5, cursor:"pointer" }}>
                    <div style={{ fontSize:24 }}>{card.icon}</div>
                    <div style={{ color:sel?"#FFE135":"rgba(255,255,255,0.6)", fontSize:9, fontWeight:700, textAlign:"center" }}>{card.name}</div>
                  </div>;
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {toast && <Toast msg={`${toast.msg}${toast.reward>0?` +${toast.reward.toLocaleString()} 🍌`:""}`} color="#4ade80"/>}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 3 — MARKET
// ═══════════════════════════════════════════════

const MARKET_MONKEYS = [
  { id:1, name:"Бонго",   rarity:"Legendary", level:18, pph:1240, genes:["🔥","⚡","☀️"], price:85000, ton:null,  seller:"@cryptoape",  mine:false },
  { id:2, name:"Зуко",    rarity:"Epic",       level:12, pph:520,  genes:["💧","🌑"],       price:32000, ton:null,  seller:"@jungleceo",  mine:false },
  { id:3, name:"Пипи",    rarity:"Rare",       level:8,  pph:240,  genes:["🌿","💧"],       price:15000, ton:null,  seller:"@bananaking", mine:false },
  { id:4, name:"Горилла", rarity:"Epic",       level:15, pph:680,  genes:["🔥","🌑","⚡"],  price:null,  ton:1.2,   seller:"@darkape",    mine:false },
  { id:5, name:"Чича",    rarity:"Uncommon",   level:4,  pph:80,   genes:["🌿"],            price:4500,  ton:null,  seller:"@newbie123",  mine:false },
  { id:6, name:"Рокки",   rarity:"Rare",       level:10, pph:310,  genes:["⚡","🔥"],       price:18000, ton:null,  seller:"@monkeyme",   mine:true  },
  { id:7, name:"Луна",    rarity:"Common",     level:2,  pph:30,   genes:["🌑"],            price:1200,  ton:null,  seller:"@moonchild",  mine:false },
  { id:8, name:"Кинг",    rarity:"Legendary",  level:25, pph:2100, genes:["☀️","🔥","💧"],  price:null,  ton:5.5,   seller:"@kingofapes", mine:false },
];

const MY_INVENTORY = [
  { id:11, name:"Бонго",  rarity:"Rare",     level:5,  pph:240, genes:["🔥","💧"] },
  { id:12, name:"Зара",   rarity:"Epic",     level:11, pph:490, genes:["☀️","⚡"] },
  { id:13, name:"Тики",   rarity:"Common",   level:3,  pph:45,  genes:["🌿"] },
  { id:14, name:"Монти",  rarity:"Uncommon", level:6,  pph:110, genes:["💧","🌑"] },
];

const ScreenMarket = () => {
  const { balance, setBalance } = useApp();
  const [mainTab, setMainTab] = useState(0);
  const [filter, setFilter]   = useState("Все");
  const [sort, setSort]       = useState("Новые");
  const [detail, setDetail]   = useState(null);
  const [listModal, setListModal] = useState(false);
  const [toast, setToast]     = useState(null);

  const showToast = (msg, color="#4ade80") => { setToast({msg,color}); setTimeout(()=>setToast(null),2000); };

  const filtered = MARKET_MONKEYS
    .filter(m => filter==="Все"?true:filter==="Моё"?m.mine:m.rarity===filter)
    .sort((a,b) => sort==="Дешевле"?(a.price||99999)-(b.price||99999):sort==="Дороже"?(b.price||0)-(a.price||0):sort==="Лучший PPH"?b.pph-a.pph:b.id-a.id);

  const MonkeyCard = ({ m }) => {
    const r = RARITY_CFG[m.rarity];
    return (
      <div onClick={() => setDetail(m)} style={{ background:r.bg, border:`1.5px solid ${r.border}`, borderRadius:20, padding:"14px 12px", cursor:"pointer", position:"relative", overflow:"hidden", boxShadow:m.rarity==="Legendary"?`0 0 24px ${r.color}33`:"none" }}>
        {m.mine && <div style={{ position:"absolute", top:8, right:8, background:"rgba(74,222,128,0.2)", border:"1px solid rgba(74,222,128,0.4)", borderRadius:8, padding:"2px 7px", color:"#4ade80", fontSize:9, fontWeight:800 }}>МОЁ</div>}
        <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}><MonkeyMini rarity={m.rarity} size={72}/></div>
        <div style={{ textAlign:"center", color:r.color, fontSize:10, marginBottom:4 }}>{"⭐".repeat(r.stars)}</div>
        <div style={{ color:"white", fontWeight:800, fontSize:12, textAlign:"center", marginBottom:2 }}>Ур.{m.level} «{m.name}»</div>
        <div style={{ color:"#4ade80", fontSize:11, fontWeight:700, textAlign:"center", marginBottom:6 }}>⚡ +{m.pph}/ч</div>
        <div style={{ display:"flex", justifyContent:"center", gap:4, marginBottom:8 }}>
          {m.genes.map(g => <div key={g} style={{ width:22, height:22, borderRadius:6, background:"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11 }}>{g}</div>)}
        </div>
        <div style={{ textAlign:"center", color:"#FFE135", fontWeight:900, fontSize:13, marginBottom:8 }}>
          {m.price ? `${m.price.toLocaleString()} 🍌` : `${m.ton} TON`}
        </div>
        {!m.mine
          ? <button onClick={e=>{e.stopPropagation();if(m.price&&balance>=m.price){setBalance(b=>b-m.price);showToast(`${m.name} куплен! 🎉`);}else if(m.ton){showToast("Оплата через TON...","#60a5fa");}else{showToast("Недостаточно 🍌","#f87171");}}} style={{ width:"100%", background:`linear-gradient(135deg,${r.color},${r.color}99)`, border:"none", borderRadius:12, padding:"8px 0", color:m.rarity==="Legendary"?"#1a0800":"white", fontWeight:800, fontSize:12, cursor:"pointer" }}>Купить</button>
          : <button style={{ width:"100%", background:"rgba(248,113,113,0.1)", border:"1px solid rgba(248,113,113,0.3)", borderRadius:12, padding:"8px 0", color:"#f87171", fontWeight:800, fontSize:12, cursor:"pointer" }}>Снять</button>
        }
      </div>
    );
  };

  return (
    <Shell title="🏪 Маркетплейс" sub={`${MARKET_MONKEYS.length} обезьян в продаже`}>
      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        {["🏪 Рынок","🎒 Инвентарь"].map((t,i) => (
          <button key={i} onClick={()=>setMainTab(i)} style={{ flex:1, border:"none", borderRadius:14, padding:"10px 0", background:mainTab===i?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.06)", color:mainTab===i?"#1a0800":"rgba(255,255,255,0.5)", fontWeight:mainTab===i?800:600, fontSize:13, cursor:"pointer", border:mainTab===i?"none":"1px solid rgba(255,255,255,0.08)" }}>{t}</button>
        ))}
      </div>

      {mainTab===0 && (
        <>
          <div style={{ display:"flex", gap:7, overflowX:"auto", scrollbarWidth:"none", marginBottom:10 }}>
            {["Все","Common","Uncommon","Rare","Epic","Legendary","Моё"].map(f => (
              <button key={f} onClick={()=>setFilter(f)} style={{ flexShrink:0, border:"none", borderRadius:20, padding:"6px 12px", background:filter===f?"rgba(255,255,255,0.14)":"rgba(255,255,255,0.05)", color:filter===f?"white":"rgba(255,255,255,0.4)", fontWeight:filter===f?700:500, fontSize:11, cursor:"pointer", border:filter===f?"1px solid rgba(255,255,255,0.2)":"1px solid rgba(255,255,255,0.07)" }}>{f}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8, marginBottom:14 }}>
            <select value={sort} onChange={e=>setSort(e.target.value)} style={{ flex:1, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"8px 12px", color:"rgba(255,255,255,0.7)", fontSize:12, outline:"none", cursor:"pointer" }}>
              {["Новые","Дешевле","Дороже","Лучший PPH"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={()=>setListModal(true)} style={{ background:"linear-gradient(135deg,#4ade80,#16a34a)", border:"none", borderRadius:12, padding:"8px 16px", color:"white", fontWeight:800, fontSize:12, cursor:"pointer", whiteSpace:"nowrap", boxShadow:"0 4px 12px rgba(74,222,128,0.3)" }}>+ Продать</button>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {filtered.map(m => <MonkeyCard key={m.id} m={m}/>)}
          </div>
        </>
      )}

      {mainTab===1 && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {MY_INVENTORY.map(m => {
            const r = RARITY_CFG[m.rarity];
            return (
              <div key={m.id} style={{ background:r.bg, border:`1.5px solid ${r.border}`, borderRadius:20, padding:"14px 12px" }}>
                <div style={{ display:"flex", justifyContent:"center", marginBottom:8 }}><MonkeyMini rarity={m.rarity} size={68}/></div>
                <div style={{ color:"white", fontWeight:800, fontSize:12, textAlign:"center" }}>Ур.{m.level} «{m.name}»</div>
                <div style={{ color:r.color, fontSize:11, textAlign:"center", marginBottom:4 }}>{r.label}</div>
                <div style={{ color:"#4ade80", fontSize:11, fontWeight:700, textAlign:"center", marginBottom:8 }}>+{m.pph}/ч</div>
                <div style={{ display:"flex", gap:5 }}>
                  <button onClick={()=>showToast("Переход к прокачке...")} style={{ flex:1, background:"rgba(74,222,128,0.12)", border:"1px solid rgba(74,222,128,0.3)", borderRadius:10, padding:"6px 0", color:"#4ade80", fontWeight:700, fontSize:10, cursor:"pointer" }}>⚡ Прокачать</button>
                  <button onClick={()=>setListModal(true)} style={{ flex:1, background:"rgba(255,225,53,0.12)", border:"1px solid rgba(255,225,53,0.3)", borderRadius:10, padding:"6px 0", color:"#FFE135", fontWeight:700, fontSize:10, cursor:"pointer" }}>🏪 Продать</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {detail && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(16px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setDetail(null)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#141e14,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 20px 40px", border:`1px solid ${RARITY_CFG[detail.rarity].border}`, maxHeight:"85dvh", overflowY:"auto", scrollbarWidth:"none" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 16px" }}/>
            <div style={{ textAlign:"center", marginBottom:16, background:`radial-gradient(ellipse at 50% 20%,${RARITY_CFG[detail.rarity].glow||RARITY_CFG[detail.rarity].bg} 0%,transparent 65%)` }}>
              <MonkeyMini rarity={detail.rarity} size={100}/>
              <div style={{ color:RARITY_CFG[detail.rarity].color, fontWeight:800, fontSize:14, marginTop:8 }}>{"⭐".repeat(RARITY_CFG[detail.rarity].stars)} {RARITY_CFG[detail.rarity].label}</div>
              <div style={{ color:"white", fontSize:20, fontWeight:900 }}>«{detail.name}»</div>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12 }}>Ур.{detail.level} · {detail.seller}</div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
              {[
                { label:"⚡ Доход/час", value:`+${detail.pph}/ч`, color:"#4ade80" },
                { label:"🏷 Редкость",  value:RARITY_CFG[detail.rarity].label, color:RARITY_CFG[detail.rarity].color },
              ].map(s => (
                <div key={s.label} style={{ background:"rgba(255,255,255,0.05)", borderRadius:14, padding:"12px" }}>
                  <div style={{ color:"rgba(255,255,255,0.38)", fontSize:11 }}>{s.label}</div>
                  <div style={{ color:s.color, fontWeight:800, fontSize:14, marginTop:3 }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom:14 }}>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12, marginBottom:6 }}>🧬 Гены</div>
              <div style={{ display:"flex", gap:8 }}>
                {detail.genes.map(g => <div key={g} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, padding:"6px 10px", display:"flex", alignItems:"center", gap:5 }}><span style={{ fontSize:16 }}>{g}</span></div>)}
              </div>
            </div>
            <button onClick={() => {
              if(detail.ton){showToast("Оплата через TON...","#60a5fa");setDetail(null);}
              else if(balance>=detail.price){setBalance(b=>b-detail.price);showToast(`${detail.name} куплен! 🎉`);setDetail(null);}
              else showToast("Недостаточно 🍌","#f87171");
            }} style={{ width:"100%", background:"linear-gradient(135deg,#FFE135,#f59e0b)", border:"none", borderRadius:18, padding:"15px 0", color:"#1a0800", fontWeight:900, fontSize:16, cursor:"pointer", boxShadow:"0 6px 20px rgba(255,193,7,0.4)" }}>
              {detail.price?`Купить за ${detail.price.toLocaleString()} 🍌`:`Купить за ${detail.ton} TON`}
            </button>
          </div>
        </div>
      )}

      {/* List modal */}
      {listModal && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setListModal(false)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 18px 40px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 20px" }}/>
            <div style={{ color:"white", fontWeight:900, fontSize:18, marginBottom:16 }}>Выставить обезьяну</div>
            {MY_INVENTORY.map(m => {
              const r = RARITY_CFG[m.rarity];
              return <div key={m.id} onClick={()=>{showToast(`${m.name} выставлен на продажу!`);setListModal(false);}} style={{ display:"flex", alignItems:"center", gap:12, background:"rgba(255,255,255,0.05)", border:`1px solid ${r.border}`, borderRadius:16, padding:"12px 14px", marginBottom:10, cursor:"pointer" }}>
                <MonkeyMini rarity={m.rarity} size={44}/>
                <div><div style={{ color:"white", fontWeight:700, fontSize:13 }}>{m.name} · Ур.{m.level}</div><div style={{ color:r.color, fontSize:11 }}>{r.label}</div></div>
                <div style={{ marginLeft:"auto", color:"rgba(255,255,255,0.3)", fontSize:20 }}>›</div>
              </div>;
            })}
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} color={toast.color}/>}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 4 — UPGRADE
// ═══════════════════════════════════════════════

const UPGRADES = {
  food: [
    { id:"f1", icon:"🍌", name:"Бананы Чикита",    desc:"Базовое питание",    effect:"+10 PPH",  bonus:10,  type:"pph", maxLvl:5, costBase:500  },
    { id:"f2", icon:"🌿", name:"Бананы Органик",    desc:"Фермерские бананы",  effect:"+25 PPH",  bonus:25,  type:"pph", maxLvl:5, costBase:1500, req:"f1" },
    { id:"f3", icon:"🥤", name:"Банановый смузи",   desc:"Питательный коктейль",effect:"+60 PPH", bonus:60,  type:"pph", maxLvl:5, costBase:4000, req:"f2" },
    { id:"f4", icon:"💪", name:"Банановый протеин", desc:"Спортивное питание", effect:"+150 PPH", bonus:150, type:"pph", maxLvl:3, costBase:12000,req:"f3" },
  ],
  fitness: [
    { id:"g1", icon:"🌅", name:"Утренняя зарядка",  desc:"Лёгкая разминка",    effect:"+1 тап",   bonus:1,  type:"tap", maxLvl:5, costBase:300  },
    { id:"g2", icon:"🏃", name:"Бег по джунглям",   desc:"Кардио",             effect:"+2 тапа",  bonus:2,  type:"tap", maxLvl:5, costBase:1000, req:"g1" },
    { id:"g3", icon:"🧗", name:"Скалолазание",       desc:"Сила и ловкость",    effect:"+5 тапов", bonus:5,  type:"tap", maxLvl:3, costBase:3500, req:"g2" },
  ],
  intel: [
    { id:"i1", icon:"🗺️", name:"Карта джунглей",    desc:"+5% офлайн-фарм",    effect:"+5% офлайн",bonus:5, type:"special", maxLvl:5, costBase:2000 },
    { id:"i2", icon:"🦜", name:"Язык птиц",          desc:"Редкие находки",     effect:"×2 шанс",  bonus:2, type:"special", maxLvl:3, costBase:5000, req:"i1" },
  ],
  looks: [
    { id:"l1", icon:"🎩", name:"Шляпа пирата",       desc:"Редкий скин",        effect:"Скин Rare", bonus:0, type:"skin", maxLvl:1, costBase:15000 },
    { id:"l2", icon:"🕶️", name:"Очки CEO",            desc:"Эпический скин",     effect:"Скин Epic", bonus:0, type:"skin", maxLvl:1, costBase:25000 },
    { id:"l3", icon:"✨", name:"Золотая шерсть",      desc:"Legendary облик",    effect:"Скин Legend",bonus:0,type:"skin", maxLvl:1, costBase:50000 },
  ],
  genes: [
    { id:"n1", icon:"🔥", name:"Ген Огня",            desc:"+15% PPH в ивентах", effect:"+15% PPH*",bonus:0, type:"gene", maxLvl:3, costBase:20000 },
    { id:"n2", icon:"💧", name:"Ген Воды",             desc:"Быстрее рег. энергии",effect:"+20% ⚡", bonus:0, type:"gene", maxLvl:3, costBase:20000 },
  ],
};

const COMBO_DAILY = ["f2","g3","i1"];

const ScreenUpgrade = () => {
  const { balance, setBalance } = useApp();
  const [activeTab, setActiveTab] = useState("food");
  const [bought, setBought]       = useState({});
  const [monkeyLevel, setMonkeyLevel] = useState(5);
  const [pph, setPph]             = useState(240);
  const [tapPower, setTapPower]   = useState(4);
  const [comboProgress, setComboProgress] = useState([]);
  const [showLvlUp, setShowLvlUp] = useState(false);
  const [toast, setToast]         = useState(null);

  const showToast = (msg,color="#4ade80") => { setToast({msg,color}); setTimeout(()=>setToast(null),2000); };
  const lvlCost = Math.round(1000 * Math.pow(1.8, monkeyLevel-1));

  const handleBuy = (upg) => {
    const lvl = bought[upg.id]||0;
    const cost = Math.round(upg.costBase * Math.pow(1.6, lvl));
    if (balance < cost) { showToast("Недостаточно 🍌","#f87171"); return; }
    setBalance(b=>b-cost);
    setBought(prev=>({...prev,[upg.id]:(prev[upg.id]||0)+1}));
    if (upg.type==="pph") { setPph(p=>p+upg.bonus); showToast(`+${upg.bonus} PPH! ⚡`); }
    else if (upg.type==="tap") { setTapPower(t=>t+upg.bonus); showToast(`+${upg.bonus} тап! 🖱`); }
    else showToast(`${upg.name} прокачан! ✅`);
    if (COMBO_DAILY.includes(upg.id)) {
      setComboProgress(prev => { const next=[...new Set([...prev,upg.id])]; if(next.length===3){setBalance(b=>b+10000);showToast("+10,000 🍌 Комбо дня!","#FFE135");} return next; });
    }
  };

  const tabs = [{ id:"food",icon:"🍌",label:"Питание"},{id:"fitness",icon:"🏋️",label:"Физуха"},{id:"intel",icon:"🧠",label:"Интеллект"},{id:"looks",icon:"🎭",label:"Внешность"},{id:"genes",icon:"🔬",label:"Гены"}];
  const current = UPGRADES[activeTab]||[];

  return (
    <Shell title="⚡ Прокачка" sub="Развивай обезьян">
      {/* Monkey card */}
      <div style={{ background:"linear-gradient(135deg,rgba(255,225,53,0.08),rgba(74,222,128,0.06))", border:"1px solid rgba(255,225,53,0.2)", borderRadius:22, padding:"16px", marginBottom:14, display:"flex", gap:14, alignItems:"center" }}>
        <MonkeySVG mood="happy" size={72}/>
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
            <span style={{ color:"white", fontWeight:900, fontSize:16 }}>Бонго</span>
            <span style={{ background:"rgba(96,165,250,0.15)", border:"1px solid rgba(96,165,250,0.35)", borderRadius:8, padding:"2px 9px", color:"#60a5fa", fontSize:11, fontWeight:700 }}>Rare</span>
          </div>
          <div style={{ display:"flex", gap:8, marginBottom:8 }}>
            <span style={{ background:"linear-gradient(135deg,#4ade80,#16a34a)", borderRadius:9, padding:"2px 11px", color:"white", fontWeight:900, fontSize:13 }}>Ур. {monkeyLevel}</span>
          </div>
          <div style={{ display:"flex", gap:14 }}>
            <div><div style={{ color:"rgba(255,255,255,0.38)", fontSize:10 }}>PPH</div><div style={{ color:"#4ade80", fontWeight:800, fontSize:14 }}>+{pph} 🍌</div></div>
            <div><div style={{ color:"rgba(255,255,255,0.38)", fontSize:10 }}>Тап</div><div style={{ color:"#fb923c", fontWeight:800, fontSize:14 }}>+{tapPower}</div></div>
          </div>
        </div>
        <button onClick={() => { if(balance>=lvlCost){setBalance(b=>b-lvlCost);setPph(p=>Math.round(p*1.2));setMonkeyLevel(l=>l+1);setShowLvlUp(true);}else showToast("Нехватает 🍌","#f87171"); }} style={{ background:balance>=lvlCost?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.07)", border:"none", borderRadius:14, padding:"10px 0", width:70, color:balance>=lvlCost?"#1a0800":"rgba(255,255,255,0.3)", fontWeight:900, fontSize:11, cursor:balance>=lvlCost?"pointer":"default", display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
          <span style={{ fontSize:18 }}>⬆️</span><span>Ур. вверх</span><span style={{ fontSize:9, opacity:0.75 }}>{fmt(lvlCost)} 🍌</span>
        </button>
      </div>

      {/* Combo banner */}
      <div style={{ background:"linear-gradient(135deg,rgba(251,146,60,0.12),rgba(245,158,11,0.08))", border:"1px solid rgba(251,146,60,0.35)", borderRadius:18, padding:"12px 15px", marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
          <span style={{ color:"white", fontWeight:800, fontSize:13 }}>{comboProgress.length>=3?"✅ Комбо выполнено!":"🎯 Комбо дня"}</span>
          <span style={{ color:comboProgress.length>=3?"#4ade80":"#fb923c", fontWeight:900, fontSize:13 }}>{comboProgress.length>=3?"+10,000 🍌 получено":"+10,000 🍌"}</span>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {COMBO_DAILY.map((id,ci) => {
            const upg = Object.values(UPGRADES).flat().find(u=>u.id===id);
            const done = comboProgress.includes(id);
            return <div key={id} style={{ flex:1, background:done?"rgba(74,222,128,0.15)":"rgba(255,255,255,0.05)", border:`1px solid ${done?"rgba(74,222,128,0.4)":"rgba(255,255,255,0.1)"}`, borderRadius:12, padding:"8px 6px", textAlign:"center" }}>
              <div style={{ fontSize:18 }}>{done?"✅":upg?.icon||"?"}</div>
              <div style={{ color:done?"#4ade80":"rgba(255,255,255,0.5)", fontSize:9, fontWeight:700, marginTop:3 }}>{done?"Готово":upg?.name||"?"}</div>
            </div>;
          })}
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none", marginBottom:14 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{ flexShrink:0, border:"none", borderRadius:16, padding:"7px 13px", background:activeTab===t.id?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.06)", color:activeTab===t.id?"#1a0800":"rgba(255,255,255,0.5)", fontWeight:activeTab===t.id?800:600, fontSize:12, cursor:"pointer", border:activeTab===t.id?"none":"1px solid rgba(255,255,255,0.08)", display:"flex", alignItems:"center", gap:5 }}><span>{t.icon}</span><span>{t.label}</span></button>
        ))}
      </div>

      {/* Upgrade cards */}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {current.map(upg => {
          const lvl = bought[upg.id]||0;
          const maxed = lvl>=upg.maxLvl;
          const locked = upg.req && !(bought[upg.req]>=1);
          const cost = Math.round(upg.costBase*Math.pow(1.6,lvl));
          const canAfford = balance>=cost;
          const isCombo = COMBO_DAILY.includes(upg.id) && !comboProgress.includes(upg.id);
          return (
            <div key={upg.id} style={{ background:isCombo?"rgba(251,146,60,0.08)":maxed?"rgba(74,222,128,0.06)":"rgba(255,255,255,0.05)", border:`1.5px solid ${isCombo?"rgba(251,146,60,0.5)":maxed?"rgba(74,222,128,0.3)":"rgba(255,255,255,0.1)"}`, borderRadius:20, padding:"14px 15px", opacity:locked?0.45:1, display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:50, height:50, borderRadius:15, flexShrink:0, background:maxed?"rgba(74,222,128,0.15)":isCombo?"rgba(251,146,60,0.15)":"rgba(255,255,255,0.07)", border:`1px solid ${maxed?"rgba(74,222,128,0.3)":isCombo?"rgba(251,146,60,0.3)":"rgba(255,255,255,0.08)"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>
                {locked?"🔒":upg.icon}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:2 }}>
                  <span style={{ color:"white", fontWeight:800, fontSize:13 }}>{upg.name}</span>
                  <span style={{ color:maxed?"#4ade80":"rgba(255,255,255,0.35)", fontSize:11, fontWeight:700 }}>{maxed?"МАКС":`Ур.${lvl}/${upg.maxLvl}`}</span>
                </div>
                <div style={{ color:"rgba(255,255,255,0.4)", fontSize:11, marginBottom:5 }}>{upg.desc}</div>
                <div style={{ display:"inline-block", background:"rgba(255,255,255,0.06)", borderRadius:8, padding:"2px 9px", color:upg.type==="tap"?"#fb923c":upg.type==="pph"?"#4ade80":"#c084fc", fontSize:11, fontWeight:700 }}>{upg.effect}</div>
                {!maxed && !locked && <div style={{ color:canAfford?"#FFE135":"#f87171", fontWeight:800, fontSize:12, marginTop:6 }}>{cost.toLocaleString()} 🍌</div>}
                {locked && <div style={{ color:"rgba(255,255,255,0.3)", fontSize:11 }}>🔒 Нужен предыдущий</div>}
                {maxed && <div style={{ color:"#4ade80", fontSize:12, fontWeight:700 }}>✅ Максимальный уровень</div>}
              </div>
              {!maxed && !locked && (
                <button onClick={()=>handleBuy(upg)} style={{ background:canAfford?(isCombo?"linear-gradient(135deg,#fb923c,#ea580c)":"linear-gradient(135deg,#FFE135,#f59e0b)"):"rgba(255,255,255,0.08)", border:"none", borderRadius:12, padding:"8px 14px", color:canAfford?(isCombo?"white":"#1a0800"):"rgba(255,255,255,0.25)", fontWeight:800, fontSize:12, cursor:canAfford?"pointer":"default", flexShrink:0 }}>▲ Купить</button>
              )}
            </div>
          );
        })}
      </div>

      {/* Level up popup */}
      {showLvlUp && (
        <div style={{ position:"fixed", inset:0, zIndex:600, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(16px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div style={{ background:"linear-gradient(160deg,#1a2e1a,#0d1a10)", border:"1px solid rgba(255,225,53,0.4)", borderRadius:32, padding:"44px 28px 36px", textAlign:"center", maxWidth:320, width:"100%", boxShadow:"0 0 80px rgba(255,225,53,0.2)" }}>
            <MonkeySVG mood="happy" size={90}/>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:13, marginTop:12 }}>Уровень повышен!</div>
            <div style={{ color:"#FFE135", fontWeight:900, fontSize:22, marginTop:8 }}>Уровень {monkeyLevel}!</div>
            <div style={{ color:"#4ade80", fontWeight:900, fontSize:18, marginTop:6 }}>⚡ +{pph}/ч</div>
            <button onClick={()=>setShowLvlUp(false)} style={{ marginTop:24, width:"100%", background:"linear-gradient(135deg,#FFE135,#f59e0b)", border:"none", borderRadius:18, padding:"14px 0", color:"#1a0800", fontWeight:900, fontSize:16, cursor:"pointer" }}>Отлично! 🚀</button>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} color={toast.color}/>}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 5 — BREEDING (compact)
// ═══════════════════════════════════════════════

const MY_BREED_MONKEYS = [
  { id:1, name:"Бонго", rarity:"Rare",     level:5,  pph:240, genes:["🔥","💧"] },
  { id:2, name:"Зара",  rarity:"Epic",     level:11, pph:490, genes:["☀️","⚡"] },
  { id:3, name:"Тики",  rarity:"Common",   level:3,  pph:45,  genes:["🌿"] },
  { id:4, name:"Монти", rarity:"Uncommon", level:6,  pph:110, genes:["💧","🌑"] },
];

const BREED_COST_MAP = {
  "Common+Common":3000,"Common+Uncommon":5000,"Uncommon+Uncommon":7000,
  "Rare+Rare":10000,"Epic+Epic":30000,"Legendary+Legendary":100000,
};
const BREED_RESULTS = {
  "Common+Common":["Common","Uncommon"],"Common+Uncommon":["Uncommon","Rare"],
  "Uncommon+Uncommon":["Rare","Epic"],"Rare+Rare":["Epic","Legendary"],
  "Epic+Epic":["Epic","Legendary"],"Legendary+Legendary":["Legendary"],
};

const ScreenBreeding = () => {
  const { balance, setBalance } = useApp();
  const [mainTab, setMainTab]   = useState(0);
  const [parent, setParent]     = useState([null,null]);
  const [pickSlot, setPickSlot] = useState(null);
  const [eggs, setEggs]         = useState([{ id:1, totalSec:14400, elapsed:9200, parents:["Бонго","Зара"], predictedRarity:"Epic", ready:false }]);
  const [hatchEgg, setHatchEgg] = useState(null);
  const [hatchPhase, setHatchPhase] = useState("shake");
  const [toast, setToast]       = useState(null);

  const showToast = (msg,color="#4ade80") => { setToast({msg,color}); setTimeout(()=>setToast(null),2000); };

  const getKey = (r1,r2) => {
    const ord = ["Common","Uncommon","Rare","Epic","Legendary"];
    const a = ord.indexOf(r1), b = ord.indexOf(r2);
    return a<=b?`${r1}+${r2}`:`${r2}+${r1}`;
  };

  const p1=parent[0], p2=parent[1];
  const breedKey = p1&&p2 ? getKey(p1.rarity,p2.rarity) : null;
  const breedCost = breedKey ? (BREED_COST_MAP[breedKey]||5000) : 0;
  const breedResults = breedKey ? (BREED_RESULTS[breedKey]||["Rare"]) : [];
  const canBreed = p1&&p2&&balance>=breedCost;

  const handleBreed = () => {
    if(!canBreed)return;
    setBalance(b=>b-breedCost);
    const resultRarity = breedResults[Math.floor(Math.random()*breedResults.length)];
    const newEgg = { id:Date.now(), totalSec:7200, elapsed:0, parents:[p1.name,p2.name], predictedRarity:resultRarity, ready:false };
    setEggs(prev=>[...prev,newEgg]);
    setParent([null,null]);
    setMainTab(1);
    showToast("🥚 Яйцо в инкубаторе!");
  };

  const openHatch = (egg) => {
    setHatchEgg(egg);
    setHatchPhase("shake");
    setTimeout(()=>setHatchPhase("crack"),1200);
    setTimeout(()=>setHatchPhase("reveal"),2400);
  };

  const closeHatch = () => {
    setEggs(prev=>prev.filter(e=>e.id!==hatchEgg.id));
    setHatchEgg(null);
    showToast("🎉 Новая обезьяна в инвентаре!");
  };

  const tabs = ["🧬 Скрещивание","🥚 Инкубатор","📜 История"];
  const fmtTime = (sec) => sec<3600?`${Math.floor(sec/60)}м`:`${Math.floor(sec/3600)}ч`;

  return (
    <Shell title="🧬 Лаборатория" sub="Скрещивай обезьян">
      <div style={{ display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none", marginBottom:14 }}>
        {tabs.map((t,i) => (
          <button key={i} onClick={()=>setMainTab(i)} style={{ flexShrink:0, border:"none", borderRadius:16, padding:"8px 13px", background:mainTab===i?"linear-gradient(135deg,#c084fc,#7c3aed)":"rgba(255,255,255,0.06)", color:mainTab===i?"white":"rgba(255,255,255,0.5)", fontWeight:mainTab===i?800:600, fontSize:12, cursor:"pointer", border:mainTab===i?"none":"1px solid rgba(255,255,255,0.08)" }}>{t}</button>
        ))}
      </div>

      {/* TAB 0: BREED */}
      {mainTab===0 && (
        <>
          <div style={{ display:"flex", gap:14, marginBottom:16, position:"relative" }}>
            {[0,1].map(slot => {
              const p = parent[slot];
              const r = p ? RARITY_CFG[p.rarity] : null;
              return <div key={slot} onClick={()=>setPickSlot(slot)} style={{ flex:1, borderRadius:22, padding:"16px 12px", background:p?r.bg:"rgba(255,255,255,0.04)", border:`2px dashed ${p?r.border:"rgba(255,255,255,0.15)"}`, cursor:"pointer", textAlign:"center", minHeight:150, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, boxShadow:p?`0 0 14px ${r.color}22`:"none" }}>
                {p ? <>
                  <MonkeyMini rarity={p.rarity} size={60}/>
                  <div style={{ color:"white", fontWeight:800, fontSize:12 }}>{p.name}</div>
                  <div style={{ color:r.color, fontSize:11, fontWeight:600 }}>{r.label} · Ур.{p.level}</div>
                  <div style={{ display:"flex", gap:4 }}>{p.genes.map(g=><div key={g} style={{ width:20, height:20, borderRadius:6, background:"rgba(255,255,255,0.07)", fontSize:11, display:"flex", alignItems:"center", justifyContent:"center" }}>{g}</div>)}</div>
                </> : <>
                  <div style={{ fontSize:32, opacity:0.3 }}>🐒</div>
                  <div style={{ color:"rgba(255,255,255,0.35)", fontSize:13 }}>+ Родитель {slot+1}</div>
                </>}
              </div>;
            })}
            <div style={{ position:"absolute", left:"50%", top:"50%", transform:"translate(-50%,-50%)", width:36, height:36, borderRadius:"50%", background:p1&&p2?"rgba(192,132,252,0.2)":"rgba(255,255,255,0.05)", border:`1px solid ${p1&&p2?"rgba(192,132,252,0.4)":"rgba(255,255,255,0.1)"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, zIndex:2, animation:p1&&p2?"heartbeat 1.2s ease-in-out infinite":"none" }}>
              {p1&&p2?"❤️":"✕"}
            </div>
          </div>

          {p1&&p2&&breedKey && (
            <div style={{ background:"rgba(192,132,252,0.07)", border:"1px solid rgba(192,132,252,0.25)", borderRadius:18, padding:"14px", marginBottom:14 }}>
              <div style={{ color:"white", fontWeight:800, fontSize:14, marginBottom:10 }}>🔮 Предсказание потомка</div>
              <div style={{ marginBottom:8 }}>
                {breedResults.map(r => {
                  const rc=RARITY_CFG[r];
                  return <div key={r} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:5 }}>
                    <span style={{ color:rc.color, fontSize:12, fontWeight:700, width:90 }}>{rc.label}</span>
                    <div style={{ flex:1, height:5, background:"rgba(255,255,255,0.07)", borderRadius:3, overflow:"hidden" }}><div style={{ height:"100%", width:`${100/breedResults.length}%`, background:rc.color, borderRadius:3 }}/></div>
                  </div>;
                })}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div style={{ background:"rgba(0,0,0,0.2)", borderRadius:12, padding:"10px 12px" }}><div style={{ color:"rgba(255,255,255,0.38)", fontSize:10 }}>Стоимость</div><div style={{ color:balance>=breedCost?"#FFE135":"#f87171", fontWeight:800, fontSize:14 }}>{breedCost.toLocaleString()} 🍌</div></div>
                <div style={{ background:"rgba(0,0,0,0.2)", borderRadius:12, padding:"10px 12px" }}><div style={{ color:"rgba(255,255,255,0.38)", fontSize:10 }}>Инкубация</div><div style={{ color:"#60a5fa", fontWeight:800, fontSize:14 }}>2ч</div></div>
              </div>
            </div>
          )}

          <button onClick={handleBreed} style={{ width:"100%", background:!p1||!p2?"rgba(255,255,255,0.06)":!canBreed?"rgba(248,113,113,0.1)":"linear-gradient(135deg,#c084fc,#7c3aed)", border:!canBreed&&p1&&p2?"1px solid rgba(248,113,113,0.3)":"none", borderRadius:20, padding:"15px 0", color:!p1||!p2?"rgba(255,255,255,0.3)":!canBreed?"#f87171":"white", fontWeight:900, fontSize:16, cursor:canBreed?"pointer":"default", boxShadow:canBreed?"0 8px 24px rgba(124,58,237,0.45)":"none", marginBottom:8 }}>
            {!p1||!p2?"Выбери обоих родителей":!canBreed?`Нехватает ${(breedCost-balance).toLocaleString()} 🍌`:"🧬 Начать скрещивание"}
          </button>
          {(p1||p2)&&<button onClick={()=>setParent([null,null])} style={{ width:"100%", background:"none", border:"none", color:"rgba(255,255,255,0.3)", fontSize:13, cursor:"pointer" }}>↺ Сбросить</button>}
        </>
      )}

      {/* TAB 1: INCUBATOR */}
      {mainTab===1 && (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {eggs.length===0&&<div style={{ textAlign:"center", padding:"48px 0", color:"rgba(255,255,255,0.3)" }}><div style={{ fontSize:48 }}>🥚</div><div style={{ marginTop:10 }}>Инкубатор пуст</div></div>}
          {eggs.map(egg => {
            const r=RARITY_CFG[egg.predictedRarity];
            const pct=Math.min(100,(egg.elapsed/egg.totalSec)*100);
            const rem=Math.max(0,egg.totalSec-egg.elapsed);
            return <div key={egg.id} style={{ background:egg.ready?r.bg:"rgba(255,255,255,0.05)", border:`1.5px solid ${egg.ready?r.border:"rgba(255,255,255,0.09)"}`, borderRadius:22, padding:"16px", display:"flex", alignItems:"center", gap:14, boxShadow:egg.ready?`0 0 20px ${r.color}22`:"none" }}>
              <div style={{ width:58, height:58, borderRadius:18, background:egg.ready?r.bg:"rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, border:`1px solid ${egg.ready?r.border:"rgba(255,255,255,0.1)"}` }}>🥚</div>
              <div style={{ flex:1 }}>
                <div style={{ color:"white", fontWeight:800, fontSize:13, marginBottom:3 }}>{egg.parents[0]} × {egg.parents[1]}</div>
                <div style={{ color:r.color, fontSize:11, fontWeight:700, marginBottom:egg.ready?0:8 }}>Ожидается: {r.label}{egg.ready?" ✨":""}</div>
                {!egg.ready&&<>
                  <div style={{ height:5, background:"rgba(255,255,255,0.07)", borderRadius:3, overflow:"hidden", marginBottom:4 }}><div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg,${r.color}88,${r.color})`, borderRadius:3 }}/></div>
                  <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ color:"rgba(255,255,255,0.35)", fontSize:10 }}>{Math.round(pct)}%</span><span style={{ color:"rgba(255,255,255,0.5)", fontSize:10 }}>⏱ {fmtTime(rem)}</span></div>
                </>}
              </div>
              {egg.ready
                ?<button onClick={()=>openHatch(egg)} style={{ background:`linear-gradient(135deg,${r.color},${r.color}99)`, border:"none", borderRadius:14, padding:"10px 14px", color:egg.predictedRarity==="Legendary"?"#1a0800":"white", fontWeight:900, fontSize:13, cursor:"pointer", flexShrink:0 }}>🥚 Открыть!</button>
                :<button style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"7px 12px", color:"rgba(255,255,255,0.5)", fontSize:11, cursor:"pointer", flexShrink:0 }}>⚡ Ускорить</button>
              }
            </div>;
          })}
        </div>
      )}

      {/* TAB 2: HISTORY */}
      {mainTab===2 && (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {[{ id:1, date:"2 дня назад", p1:"Бонго", p2:"Зара",  result:"Флэш", rarity:"Epic",     pph:510 },
            { id:2, date:"5 дней назад",p1:"Тики",  p2:"Монти", result:"Нуки", rarity:"Uncommon", pph:95  }
          ].map(h => {
            const r=RARITY_CFG[h.rarity];
            return <div key={h.id} style={{ background:"rgba(255,255,255,0.05)", border:`1px solid ${r.border}`, borderRadius:18, padding:"14px 15px", display:"flex", alignItems:"center", gap:12 }}>
              <MonkeyMini rarity={h.rarity} size={48}/>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}><span style={{ color:"white", fontWeight:800 }}>«{h.result}»</span><span style={{ background:r.bg, border:`1px solid ${r.border}`, borderRadius:7, padding:"1px 7px", color:r.color, fontSize:10, fontWeight:700 }}>{r.label}</span></div>
                <div style={{ color:"rgba(255,255,255,0.4)", fontSize:11 }}>{h.p1} × {h.p2}</div>
                <div style={{ color:"#4ade80", fontSize:11, fontWeight:700 }}>⚡ +{h.pph}/ч</div>
              </div>
              <div style={{ color:"rgba(255,255,255,0.3)", fontSize:11 }}>{h.date}</div>
            </div>;
          })}
        </div>
      )}

      {/* Pick parent modal */}
      {pickSlot!==null && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setPickSlot(null)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 18px 36px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 18px" }}/>
            <div style={{ color:"white", fontWeight:900, fontSize:18, marginBottom:14 }}>Выбери родителя {pickSlot+1}</div>
            {MY_BREED_MONKEYS.filter(m=>m.id!==parent[pickSlot===0?1:0]?.id).map(m => {
              const r=RARITY_CFG[m.rarity];
              return <div key={m.id} onClick={()=>{setParent(prev=>{const n=[...prev];n[pickSlot]=m;return n;});setPickSlot(null);}} style={{ display:"flex", alignItems:"center", gap:12, background:"rgba(255,255,255,0.05)", border:`1px solid ${r.border}`, borderRadius:16, padding:"12px 14px", marginBottom:10, cursor:"pointer" }}>
                <MonkeyMini rarity={m.rarity} size={44}/>
                <div><div style={{ color:"white", fontWeight:700, fontSize:13 }}>{m.name} · Ур.{m.level}</div><div style={{ color:r.color, fontSize:11 }}>{r.label} · Гены: {m.genes.join(" ")}</div></div>
                <div style={{ marginLeft:"auto", color:"rgba(255,255,255,0.3)", fontSize:20 }}>›</div>
              </div>;
            })}
          </div>
        </div>
      )}

      {/* Hatch animation */}
      {hatchEgg && (
        <div style={{ position:"fixed", inset:0, zIndex:700, background:"rgba(0,0,0,0.92)", backdropFilter:"blur(18px)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
          <div style={{ position:"absolute", width:260, height:260, borderRadius:"50%", background:`radial-gradient(circle,${RARITY_CFG[hatchEgg.predictedRarity].bg} 0%,transparent 70%)`, pointerEvents:"none" }}/>
          {hatchPhase==="shake"&&<div style={{ fontSize:96, animation:"eggShake 1.2s ease-in-out infinite" }}>🥚</div>}
          {hatchPhase==="crack"&&<div style={{ fontSize:96, animation:"eggCrack 1.2s ease-out forwards" }}>🥚</div>}
          {hatchPhase==="reveal"&&(
            <>
              <div style={{ animation:"monkeyReveal 0.8s cubic-bezier(.36,.07,.19,.97) forwards" }}><MonkeyMini rarity={hatchEgg.predictedRarity} size={110}/></div>
              <div style={{ marginTop:20, textAlign:"center" }}>
                <div style={{ color:RARITY_CFG[hatchEgg.predictedRarity].color, fontWeight:900, fontSize:26 }}>Новая обезьяна!</div>
                <div style={{ color:RARITY_CFG[hatchEgg.predictedRarity].color, fontSize:15, fontWeight:700 }}>{"⭐".repeat(RARITY_CFG[hatchEgg.predictedRarity].stars)} {RARITY_CFG[hatchEgg.predictedRarity].label}</div>
              </div>
              <button onClick={closeHatch} style={{ marginTop:28, background:`linear-gradient(135deg,${RARITY_CFG[hatchEgg.predictedRarity].color},${RARITY_CFG[hatchEgg.predictedRarity].color}99)`, border:"none", borderRadius:18, padding:"14px 48px", color:hatchEgg.predictedRarity==="Legendary"?"#1a0800":"white", fontWeight:900, fontSize:16, cursor:"pointer" }}>Забрать!</button>
            </>
          )}
          {hatchPhase!=="reveal"&&<div style={{ color:"rgba(255,255,255,0.4)", fontSize:14, marginTop:24 }}>{hatchPhase==="shake"?"Яйцо двигается...":"Трескается скорлупа..."}</div>}
        </div>
      )}

      {toast && <Toast msg={toast.msg} color={toast.color}/>}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 6 — REFERRALS (compact)
// ═══════════════════════════════════════════════

const REF_LIST = [
  { id:1, name:"Алексей К.", avatar:"🐒", level:8,  pph:340, earned:4820, active:true,  premium:true  },
  { id:2, name:"Марина Л.",  avatar:"🦊", level:5,  pph:120, earned:1240, active:true,  premium:false },
  { id:3, name:"Игорь С.",   avatar:"🐻", level:12, pph:580, earned:9200, active:false, premium:false },
  { id:4, name:"Катя М.",    avatar:"🦁", level:3,  pph:45,  earned:320,  active:true,  premium:true  },
  { id:5, name:"Влад Т.",    avatar:"🦅", level:15, pph:920, earned:18400,active:true,  premium:true  },
];

const ScreenReferral = () => {
  const [mainTab, setMainTab] = useState(0);
  const [copied, setCopied]   = useState(false);
  const [showShare, setShowShare] = useState(false);
  const refLink = "t.me/MonkeyMunchBot?start=abc123";
  const totalEarned = REF_LIST.reduce((s,r)=>s+r.earned,0);

  const MILESTONES = [
    { refs:1,  reward:"Бронзовая обезьяна 🥉", icon:"🏅", bonus:"+5,000 🍌",    done:true  },
    { refs:5,  reward:"Серебряная обезьяна 🥈", icon:"🎖", bonus:"+15,000 🍌",   done:true  },
    { refs:10, reward:"Золотая обезьяна 🥇",    icon:"🏆", bonus:"+30,000 🍌",   done:false, progress:5 },
    { refs:25, reward:"Золотой скин + ген",      icon:"✨", bonus:"+100,000 🍌",  done:false, progress:5 },
    { refs:100,reward:"Легенд. скин + ×1.5 буст",icon:"💎",bonus:"+1,000,000 🍌",done:false, progress:5 },
  ];

  const TOP = [
    { rank:1, name:"@cryptoape", refs:234, earned:1200000, medal:"🥇" },
    { rank:2, name:"@jungleceo", refs:189, earned:890000,  medal:"🥈" },
    { rank:3, name:"@bananaking",refs:156, earned:720000,  medal:"🥉" },
    { rank:47,name:"@you",       refs:5,   earned:44000,   medal:"",  isMe:true },
  ];

  return (
    <Shell title="👥 Рефералы" sub="Приглашай — зарабатывай вечно">
      {/* Link card */}
      <div style={{ background:"linear-gradient(135deg,rgba(74,222,128,0.1),rgba(16,163,74,0.06))", border:"1px solid rgba(74,222,128,0.25)", borderRadius:22, padding:"16px", marginBottom:14 }}>
        <div style={{ color:"rgba(255,255,255,0.5)", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:8 }}>Твоя ссылка</div>
        <div style={{ background:"rgba(0,0,0,0.3)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"10px 14px", marginBottom:12, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ color:"#60a5fa", fontSize:12, fontWeight:600 }}>{refLink}</span>
          <button onClick={()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}} style={{ background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:9, padding:"5px 12px", color:copied?"#4ade80":"white", fontSize:11, fontWeight:700, cursor:"pointer" }}>{copied?"✅":"📋"}</button>
        </div>
        <div style={{ display:"flex", gap:8, marginBottom:14 }}>
          {[{lvl:"Ур.1",pct:"10%",col:"#FFE135"},{lvl:"Ур.2",pct:"3%",col:"#4ade80"},{lvl:"Ур.3",pct:"1%",col:"#60a5fa"}].map(t=>(
            <div key={t.lvl} style={{ flex:1, background:"rgba(0,0,0,0.2)", borderRadius:12, padding:"8px 6px", textAlign:"center" }}>
              <div style={{ color:t.col, fontWeight:900, fontSize:16 }}>{t.pct}</div>
              <div style={{ color:"rgba(255,255,255,0.4)", fontSize:9, marginTop:2 }}>{t.lvl}</div>
            </div>
          ))}
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}} style={{ flex:1, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:14, padding:"12px 0", color:"white", fontWeight:700, fontSize:13, cursor:"pointer" }}>📋 Копировать</button>
          <button onClick={()=>setShowShare(true)} style={{ flex:1.5, background:"linear-gradient(135deg,#4ade80,#16a34a)", border:"none", borderRadius:14, padding:"12px 0", color:"white", fontWeight:800, fontSize:13, cursor:"pointer", boxShadow:"0 4px 14px rgba(74,222,128,0.35)" }}>📤 Поделиться</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:14 }}>
        {[{icon:"👥",label:"Друзей",value:REF_LIST.length,col:"#60a5fa"},{icon:"🟢",label:"Активных",value:REF_LIST.filter(r=>r.active).length,col:"#4ade80"},{icon:"💰",label:"Заработано",value:`${fmt(totalEarned)}🍌`,col:"#FFE135",small:true}].map(s=>(
          <div key={s.label} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:"12px 10px", textAlign:"center" }}>
            <div style={{ fontSize:18, marginBottom:4 }}>{s.icon}</div>
            <div style={{ color:s.col, fontWeight:900, fontSize:s.small?12:20 }}>{s.value}</div>
            <div style={{ color:"rgba(255,255,255,0.35)", fontSize:10, marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:6, marginBottom:14 }}>
        {["👥 Рефералы","🏆 Лидеры","🎯 Прогресс"].map((t,i)=>(
          <button key={i} onClick={()=>setMainTab(i)} style={{ flex:1, border:"none", borderRadius:14, padding:"8px 0", background:mainTab===i?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.06)", color:mainTab===i?"#1a0800":"rgba(255,255,255,0.5)", fontWeight:mainTab===i?800:600, fontSize:11, cursor:"pointer", border:mainTab===i?"none":"1px solid rgba(255,255,255,0.08)" }}>{t}</button>
        ))}
      </div>

      {mainTab===0 && REF_LIST.map(r=>(
        <div key={r.id} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, padding:"13px 14px", display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
          <div style={{ width:42, height:42, borderRadius:13, background:"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, position:"relative" }}>
            {r.avatar}
            <div style={{ position:"absolute", bottom:2, right:2, width:10, height:10, borderRadius:"50%", background:r.active?"#4ade80":"#374151", border:"2px solid #0c1a0d" }}/>
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ color:"white", fontWeight:700, fontSize:13 }}>{r.name}</span>
              {r.premium&&<span style={{ background:"rgba(255,225,53,0.15)", border:"1px solid rgba(255,225,53,0.3)", borderRadius:6, padding:"1px 6px", color:"#FFE135", fontSize:9, fontWeight:800 }}>⭐ PRE</span>}
            </div>
            <div style={{ color:"rgba(255,255,255,0.4)", fontSize:11 }}>Ур.{r.level} · ⚡ +{r.pph}/ч</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ color:"#FFE135", fontWeight:800, fontSize:13 }}>+{r.earned.toLocaleString()}</div>
            <div style={{ color:"rgba(255,255,255,0.3)", fontSize:10 }}>🍌 тебе</div>
          </div>
        </div>
      ))}

      {mainTab===1 && (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {TOP.map(u=>(
            <div key={u.rank} style={{ background:u.isMe?"rgba(255,225,53,0.07)":"rgba(255,255,255,0.04)", border:`1.5px solid ${u.isMe?"rgba(255,225,53,0.3)":"rgba(255,255,255,0.07)"}`, borderRadius:18, padding:"13px 15px", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:34, height:34, borderRadius:10, background:"rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:u.medal?18:12, fontWeight:900, color:u.medal?"white":"rgba(255,255,255,0.4)" }}>{u.medal||`#${u.rank}`}</div>
              <MonkeyMini rarity="Common" size={36}/>
              <div style={{ flex:1 }}>
                <div style={{ color:u.isMe?"#FFE135":"white", fontWeight:800, fontSize:14 }}>{u.name}</div>
                <div style={{ color:"rgba(255,255,255,0.4)", fontSize:11 }}>👥 {u.refs} рефералов</div>
              </div>
              <div style={{ color:"#FFE135", fontWeight:800, fontSize:13 }}>{fmt(u.earned)} 🍌</div>
            </div>
          ))}
        </div>
      )}

      {mainTab===2 && MILESTONES.map((m,i)=>(
        <div key={i} style={{ background:m.done?"rgba(74,222,128,0.07)":"rgba(255,255,255,0.04)", border:`1.5px solid ${m.done?"rgba(74,222,128,0.3)":"rgba(255,255,255,0.08)"}`, borderRadius:20, padding:"14px 15px", display:"flex", alignItems:"center", gap:12, marginBottom:10, opacity:m.done?0.8:1 }}>
          <div style={{ width:48, height:48, borderRadius:14, background:m.done?"rgba(74,222,128,0.15)":"rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{m.icon}</div>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
              <span style={{ color:"white", fontWeight:800, fontSize:13 }}>{m.refs} рефералов</span>
              <span style={{ color:"#FFE135", fontWeight:800, fontSize:12 }}>{m.bonus}</span>
            </div>
            <div style={{ color:"rgba(255,255,255,0.45)", fontSize:11, marginBottom:m.done?0:7 }}>{m.reward}</div>
            {!m.done&&<><div style={{ height:4, background:"rgba(255,255,255,0.07)", borderRadius:2, overflow:"hidden", marginBottom:3 }}><div style={{ height:"100%", width:`${Math.min(100,(m.progress||0)/m.refs*100)}%`, background:"linear-gradient(90deg,#fb923c,#f59e0b)", borderRadius:2 }}/></div><div style={{ color:"rgba(255,255,255,0.3)", fontSize:10 }}>{m.progress||0}/{m.refs}</div></>}
          </div>
          {m.done&&<div style={{ color:"#4ade80", fontSize:18 }}>✅</div>}
        </div>
      ))}

      {/* Share modal */}
      {showShare && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setShowShare(false)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 18px 40px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 20px" }}/>
            <div style={{ color:"white", fontWeight:900, fontSize:18, marginBottom:14 }}>📤 Поделиться</div>
            <div style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:"14px 15px", marginBottom:14, color:"rgba(255,255,255,0.7)", fontSize:13, lineHeight:1.6 }}>
              🐒 Я фармлю $MONK в MonkeyMunch! Присоединяйся и получи стартовую обезьяну бесплатно 🍌
              <div style={{ color:"#60a5fa", marginTop:6, fontSize:12 }}>https://{refLink}</div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={()=>{setCopied(true);setShowShare(false);}} style={{ flex:1, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:16, padding:"13px 0", color:"white", fontWeight:700, fontSize:14, cursor:"pointer" }}>📋 Копировать</button>
              <button onClick={()=>setShowShare(false)} style={{ flex:1.5, background:"linear-gradient(135deg,#2AABEE,#1E8EC0)", border:"none", borderRadius:16, padding:"13px 0", color:"white", fontWeight:800, fontSize:14, cursor:"pointer" }}>✈️ Telegram</button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 7 — CLANS (compact)
// ═══════════════════════════════════════════════

const ScreenClans = () => {
  const { balance, setBalance } = useApp();
  const [inClan, setInClan]   = useState(true);
  const [mainTab, setMainTab] = useState(0);
  const [treasury, setTreasury] = useState(2450000);
  const [showContrib, setShowContrib] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [messages, setMessages] = useState([
    { id:1, author:"@monkeyboss", avatar:"🦍", role:"leader",  text:"Всем привет! Топим в ивенте 💪", time:"10:42" },
    { id:2, author:"@cryptoape",  avatar:"🐒", role:"officer", text:"Уже 634к тапов! 🔥",              time:"10:45" },
    { id:3, author:"@you",        avatar:"🐵", role:"member",  text:"Привет клан! 👋",                 time:"11:15", isMe:true },
  ]);
  const [toast, setToast] = useState(null);
  const chatEndRef = useRef(null);

  const showToast = (msg,color="#4ade80") => { setToast({msg,color}); setTimeout(()=>setToast(null),2000); };

  const CLAN_TABS = inClan ? ["🏠 Клан","👥 Участники","🎯 Ивенты","💬 Чат","🏆 Рейтинг"] : ["🔍 Найти","🏆 Топ кланов"];
  const EVENTS = [
    { icon:"🖱", title:"Потапать 1 000 000 раз",   reward:"+100K 🍌 в казну", progress:634000, target:1000000 },
    { icon:"🧬", title:"Скрестить 20 обезьян",      reward:"+10K 🍌 каждому",  progress:13,     target:20 },
    { icon:"🏪", title:"Продать 10 обезьян",         reward:"×1.2 PPH на 24ч", progress:7,      target:10 },
  ];

  return (
    <Shell title="👥 Кланы" sub={inClan?"🦍 Banana Republic":"Найди свою команду"}>
      <div style={{ display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none", marginBottom:14 }}>
        {CLAN_TABS.map((t,i)=>(
          <button key={i} onClick={()=>setMainTab(i)} style={{ flexShrink:0, border:"none", borderRadius:16, padding:"8px 12px", background:mainTab===i?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.06)", color:mainTab===i?"#1a0800":"rgba(255,255,255,0.5)", fontWeight:mainTab===i?800:600, fontSize:12, cursor:"pointer", border:mainTab===i?"none":"1px solid rgba(255,255,255,0.08)" }}>{t}</button>
        ))}
      </div>

      {!inClan && mainTab===0 && (
        <>
          {[{id:10,name:"Jungle Kings",emoji:"🌴",members:23,level:5,pph:125000,type:"open"},{id:11,name:"Ape Farmers",emoji:"🐒",members:41,level:3,pph:87000,type:"open"},{id:12,name:"Crypto Monkeys",emoji:"🔮",members:18,level:8,pph:210000,type:"request"}].map(clan=>(
            <div key={clan.id} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:20, padding:"14px 15px", display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <div style={{ width:52, height:52, borderRadius:16, background:"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>{clan.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ color:"white", fontWeight:800, fontSize:14 }}>{clan.name}</div>
                <div style={{ color:"rgba(255,255,255,0.4)", fontSize:11 }}>👥 {clan.members}/50 · ⚡ {fmt(clan.pph)}/ч · Ур.{clan.level}</div>
              </div>
              <button onClick={()=>{setInClan(true);setMainTab(0);showToast(`Вступил в ${clan.name}! 🎉`);}} style={{ background:clan.type==="open"?"linear-gradient(135deg,#4ade80,#16a34a)":"rgba(192,132,252,0.15)", border:clan.type==="open"?"none":"1px solid rgba(192,132,252,0.35)", borderRadius:13, padding:"8px 14px", color:clan.type==="open"?"white":"#c084fc", fontWeight:800, fontSize:12, cursor:"pointer" }}>{clan.type==="open"?"Вступить":"Заявка"}</button>
            </div>
          ))}
          <button onClick={()=>showToast("Создание клана — 10,000 🍌","#FFE135")} style={{ width:"100%", background:"rgba(255,225,53,0.12)", border:"1px solid rgba(255,225,53,0.3)", borderRadius:18, padding:"14px 0", color:"#FFE135", fontWeight:800, fontSize:14, cursor:"pointer" }}>🦍 Создать свой клан · 10,000 🍌</button>
        </>
      )}

      {!inClan && mainTab===1 && (
        [{rank:1,name:"Kong Empire",emoji:"🦍",pph:1200000,treasury:45000000,medal:"🥇"},{rank:2,name:"Jungle Mafia",emoji:"🌴",pph:980000,treasury:38000000,medal:"🥈"},{rank:3,name:"Banana Cartel",emoji:"🍌",pph:870000,treasury:32000000,medal:"🥉"}].map(clan=>(
          <div key={clan.rank} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:18, padding:"13px 14px", display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
            <div style={{ fontSize:20 }}>{clan.medal}</div>
            <div style={{ fontSize:24 }}>{clan.emoji}</div>
            <div style={{ flex:1 }}><div style={{ color:"white", fontWeight:800, fontSize:14 }}>{clan.name}</div><div style={{ color:"rgba(255,255,255,0.4)", fontSize:11 }}>⚡ {fmt(clan.pph)}/ч</div></div>
            <div style={{ color:"#FFE135", fontWeight:800, fontSize:13 }}>{fmt(clan.treasury)} 🍌</div>
          </div>
        ))
      )}

      {inClan && mainTab===0 && (
        <>
          <div style={{ background:"linear-gradient(135deg,rgba(255,225,53,0.08),rgba(74,222,128,0.05))", border:"1px solid rgba(255,225,53,0.2)", borderRadius:22, padding:"18px", marginBottom:14 }}>
            <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:14 }}>
              <div style={{ fontSize:48 }}>🦍</div>
              <div>
                <div style={{ color:"white", fontWeight:900, fontSize:18 }}>Banana Republic</div>
                <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12 }}>👑 @monkeyboss · 38/50 участников</div>
                <div style={{ color:"#c084fc", fontSize:12, fontWeight:700, marginTop:4 }}>Ур.7 · +15% PPH всем</div>
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
              {[{icon:"⚡",label:"Общий PPH",value:"+342K/ч",col:"#4ade80"},{icon:"🏆",label:"Место",value:"#47 ▲3",col:"#FFE135"},{icon:"📅",label:"За неделю",value:"890K 🍌",col:"#fb923c"},{icon:"👥",label:"Онлайн",value:"8 чел.",col:"#60a5fa"}].map(s=>(
                <div key={s.label} style={{ background:"rgba(0,0,0,0.2)", borderRadius:14, padding:"10px 12px" }}><div style={{ color:"rgba(255,255,255,0.38)", fontSize:10 }}>{s.icon} {s.label}</div><div style={{ color:s.col, fontWeight:800, fontSize:16, marginTop:3 }}>{s.value}</div></div>
              ))}
            </div>
            <div style={{ background:"rgba(255,225,53,0.08)", border:"1px solid rgba(255,225,53,0.2)", borderRadius:16, padding:"12px 14px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div><div style={{ color:"rgba(255,255,255,0.45)", fontSize:11 }}>🏦 Клановая казна</div><div style={{ color:"#FFE135", fontWeight:900, fontSize:20 }}>{treasury.toLocaleString()} 🍌</div></div>
              <button onClick={()=>setShowContrib(true)} style={{ background:"linear-gradient(135deg,#FFE135,#f59e0b)", border:"none", borderRadius:14, padding:"10px 18px", color:"#1a0800", fontWeight:900, fontSize:13, cursor:"pointer" }}>+ Внести</button>
            </div>
          </div>
          <button onClick={()=>{setInClan(false);setMainTab(0);}} style={{ width:"100%", background:"rgba(248,113,113,0.08)", border:"1px solid rgba(248,113,113,0.2)", borderRadius:16, padding:"12px 0", color:"#f87171", fontWeight:700, fontSize:13, cursor:"pointer" }}>🚪 Покинуть клан</button>
        </>
      )}

      {inClan && mainTab===1 && (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {[{id:1,name:"@monkeyboss",avatar:"🦍",role:"Лидер",roleCol:"#FFE135",level:22,pph:2100,contrib:450000,online:true},{id:4,name:"@you",avatar:"🐵",role:"Участник",roleCol:"rgba(255,255,255,0.4)",level:5,pph:240,contrib:12000,online:true,isMe:true},{id:5,name:"@jungleceo",avatar:"🌴",role:"Участник",roleCol:"rgba(255,255,255,0.4)",level:12,pph:580,contrib:95000,online:true}].map((m,i)=>(
            <div key={m.id} style={{ background:m.isMe?"rgba(255,225,53,0.06)":"rgba(255,255,255,0.04)", border:`1px solid ${m.isMe?"rgba(255,225,53,0.25)":"rgba(255,255,255,0.07)"}`, borderRadius:18, padding:"12px 14px", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ color:"rgba(255,255,255,0.25)", fontSize:12, fontWeight:700, width:22 }}>#{i+1}</div>
              <div style={{ width:40, height:40, borderRadius:12, background:"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, position:"relative" }}>
                {m.avatar}<div style={{ position:"absolute", bottom:1, right:1, width:9, height:9, borderRadius:"50%", background:m.online?"#4ade80":"#374151", border:"2px solid #0c1a0d" }}/>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ color:m.isMe?"#FFE135":"white", fontWeight:700, fontSize:13 }}>{m.name} <span style={{ fontSize:9, color:m.roleCol }}>{m.role}</span></div>
                <div style={{ color:"rgba(255,255,255,0.38)", fontSize:11 }}>Ур.{m.level} · +{m.pph}/ч</div>
              </div>
              <div style={{ textAlign:"right" }}><div style={{ color:"#FFE135", fontWeight:800, fontSize:12 }}>{fmt(m.contrib)} 🍌</div><div style={{ color:"rgba(255,255,255,0.3)", fontSize:10 }}>вклад</div></div>
            </div>
          ))}
        </div>
      )}

      {inClan && mainTab===2 && (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {EVENTS.map(ev=>{
            const pct=Math.min(100,(ev.progress/ev.target)*100);
            const done=pct>=100;
            return <div key={ev.icon} style={{ background:done?"rgba(74,222,128,0.07)":"rgba(255,255,255,0.05)", border:`1.5px solid ${done?"rgba(74,222,128,0.3)":"rgba(255,255,255,0.09)"}`, borderRadius:22, padding:"16px" }}>
              <div style={{ display:"flex", gap:12, marginBottom:12 }}>
                <div style={{ width:48, height:48, borderRadius:14, background:done?"rgba(74,222,128,0.15)":"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{done?"✅":ev.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ color:"white", fontWeight:800, fontSize:13, marginBottom:3 }}>{ev.title}</div>
                  <div style={{ background:done?"rgba(74,222,128,0.1)":"rgba(255,225,53,0.08)", border:`1px solid ${done?"rgba(74,222,128,0.25)":"rgba(255,225,53,0.2)"}`, borderRadius:9, padding:"3px 10px", display:"inline-block", color:done?"#4ade80":"#FFE135", fontSize:11, fontWeight:700 }}>🎁 {ev.reward}</div>
                </div>
              </div>
              <div style={{ height:7, background:"rgba(255,255,255,0.08)", borderRadius:4, overflow:"hidden", marginBottom:5 }}><div style={{ height:"100%", width:`${pct}%`, background:done?"linear-gradient(90deg,#4ade80,#16a34a)":"linear-gradient(90deg,#fb923c,#f59e0b)", borderRadius:4 }}/></div>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <span style={{ color:"rgba(255,255,255,0.35)", fontSize:11 }}>{typeof ev.progress==="number"&&ev.progress>=1000?`${fmt(ev.progress)}/${fmt(ev.target)}`:`${ev.progress}/${ev.target}`}</span>
                <span style={{ color:done?"#4ade80":"rgba(255,255,255,0.4)", fontSize:11, fontWeight:700 }}>{done?"Выполнено!":Math.round(pct)+"%"}</span>
              </div>
            </div>;
          })}
        </div>
      )}

      {inClan && mainTab===3 && (
        <div style={{ display:"flex", flexDirection:"column" }}>
          <div style={{ flex:1, display:"flex", flexDirection:"column", gap:0, marginBottom:8 }}>
            {messages.map(msg=>(
              <div key={msg.id} style={{ display:"flex", gap:10, marginBottom:10, flexDirection:msg.isMe?"row-reverse":"row" }}>
                {!msg.isMe&&<div style={{ width:32, height:32, borderRadius:10, background:"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, alignSelf:"flex-end" }}>{msg.avatar}</div>}
                <div style={{ maxWidth:"72%" }}>
                  {!msg.isMe&&<div style={{ color:"rgba(255,255,255,0.45)", fontSize:10, marginBottom:3 }}>{msg.author}</div>}
                  <div style={{ background:msg.isMe?"rgba(255,225,53,0.12)":"rgba(255,255,255,0.06)", border:`1px solid ${msg.isMe?"rgba(255,225,53,0.25)":"rgba(255,255,255,0.08)"}`, borderRadius:msg.isMe?"18px 18px 4px 18px":"18px 18px 18px 4px", padding:"10px 13px" }}>
                    <div style={{ color:msg.isMe?"#FFE135":"white", fontSize:13 }}>{msg.text}</div>
                  </div>
                  <div style={{ color:"rgba(255,255,255,0.25)", fontSize:10, marginTop:2, textAlign:msg.isMe?"right":"left" }}>{msg.time}</div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef}/>
          </div>
          {/* Reactions */}
          <div style={{ display:"flex", gap:6, marginBottom:8 }}>
            {["🍌","🐒","❤️","🔥","💪","🚀"].map(r=>(
              <button key={r} onClick={()=>{const m={id:Date.now(),author:"@you",avatar:"🐵",role:"member",text:r,time:new Date().toLocaleTimeString("ru",{hour:"2-digit",minute:"2-digit"}),isMe:true};setMessages(ms=>[...ms,m]);setTimeout(()=>chatEndRef.current?.scrollIntoView({behavior:"smooth"}),50);}} style={{ width:36, height:36, borderRadius:10, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.09)", fontSize:18, cursor:"pointer" }}>{r}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <input value={chatMsg} onChange={e=>setChatMsg(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&chatMsg.trim()){const m={id:Date.now(),author:"@you",avatar:"🐵",role:"member",text:chatMsg.trim(),time:new Date().toLocaleTimeString("ru",{hour:"2-digit",minute:"2-digit"}),isMe:true};setMessages(ms=>[...ms,m]);setChatMsg("");setTimeout(()=>chatEndRef.current?.scrollIntoView({behavior:"smooth"}),50);}}} placeholder="Сообщение..." style={{ flex:1, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:14, padding:"11px 14px", color:"white", fontSize:13, outline:"none" }}/>
            <button onClick={()=>{if(!chatMsg.trim())return;const m={id:Date.now(),author:"@you",avatar:"🐵",role:"member",text:chatMsg.trim(),time:new Date().toLocaleTimeString("ru",{hour:"2-digit",minute:"2-digit"}),isMe:true};setMessages(ms=>[...ms,m]);setChatMsg("");setTimeout(()=>chatEndRef.current?.scrollIntoView({behavior:"smooth"}),50);}} style={{ width:44, height:44, borderRadius:13, background:chatMsg.trim()?"linear-gradient(135deg,#4ade80,#16a34a)":"rgba(255,255,255,0.07)", border:"none", cursor:"pointer", fontSize:20, display:"flex", alignItems:"center", justifyContent:"center" }}>➤</button>
          </div>
        </div>
      )}

      {inClan && mainTab===4 && (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {[{rank:1,name:"Kong Empire",emoji:"🦍",pph:1200000,treasury:45000000,medal:"🥇"},{rank:2,name:"Jungle Mafia",emoji:"🌴",pph:980000,treasury:38000000,medal:"🥈"},{rank:47,name:"Banana Republic",emoji:"🦍",pph:342000,treasury:2450000,medal:"",isMe:true}].map(clan=>(
            <div key={clan.rank} style={{ background:clan.isMe?"rgba(255,225,53,0.07)":"rgba(255,255,255,0.04)", border:`1.5px solid ${clan.isMe?"rgba(255,225,53,0.3)":"rgba(255,255,255,0.07)"}`, borderRadius:18, padding:"13px 14px", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:32, height:32, borderRadius:9, background:"rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:clan.medal?18:11, fontWeight:900, color:clan.medal?"white":"rgba(255,255,255,0.4)" }}>{clan.medal||`#${clan.rank}`}</div>
              <div style={{ fontSize:22 }}>{clan.emoji}</div>
              <div style={{ flex:1 }}><div style={{ color:clan.isMe?"#FFE135":"white", fontWeight:800, fontSize:13 }}>{clan.name}{clan.isMe&&<span style={{ color:"rgba(255,225,53,0.5)", fontSize:10, marginLeft:6 }}>← ты</span>}</div><div style={{ color:"rgba(255,255,255,0.38)", fontSize:11 }}>⚡ {fmt(clan.pph)}/ч</div></div>
              <div style={{ color:"#FFE135", fontWeight:800, fontSize:13 }}>{fmt(clan.treasury)} 🍌</div>
            </div>
          ))}
          <div style={{ textAlign:"center", color:"rgba(255,255,255,0.2)", fontSize:12, padding:"4px 0" }}>• • •</div>
        </div>
      )}

      {/* Contribute modal */}
      {showContrib && (
        <div style={{ position:"fixed", inset:0, zIndex:500, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setShowContrib(false)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 18px 40px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 20px" }}/>
            <div style={{ color:"white", fontWeight:900, fontSize:18, marginBottom:14 }}>🏦 Внести в казну</div>
            <div style={{ display:"flex", gap:8, marginBottom:14 }}>
              {[1000,5000,10000,50000].map(p=>(
                <button key={p} onClick={()=>{if(balance>=p){setBalance(b=>b-p);setTreasury(t=>t+p);setShowContrib(false);showToast(`+${p.toLocaleString()} 🍌 внесено!`);}else showToast("Недостаточно 🍌","#f87171");}} style={{ flex:1, border:"none", borderRadius:12, padding:"12px 0", background:"rgba(255,225,53,0.12)", border:"1px solid rgba(255,225,53,0.3)", color:"#FFE135", fontWeight:700, fontSize:12, cursor:"pointer" }}>{fmt(p)}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} color={toast.color}/>}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// SCREEN 8 — PROFILE
// ═══════════════════════════════════════════════

const ACHIEVEMENTS = [
  { icon:"🍌", label:"Первый банан",      done:true  },
  { icon:"🖱", label:"1 000 тапов",        done:true  },
  { icon:"👥", label:"Первый реферал",     done:true  },
  { icon:"🧬", label:"Первое скрещивание", done:true  },
  { icon:"🏪", label:"Первая продажа",     done:false },
  { icon:"🏆", label:"Топ-100",            done:false },
  { icon:"🔥", label:"Стрик 7 дней",       done:true  },
  { icon:"🦍", label:"Legendary обезьяна", done:false },
  { icon:"💎", label:"Конвертация $MONK",  done:false },
];

const RANKS = [
  { label:"Новичок",              icon:"🌱", minPph:0     },
  { label:"Бананоед",             icon:"🍌", minPph:100   },
  { label:"Лазальщик",            icon:"🌿", minPph:500   },
  { label:"Старейшина джунглей",  icon:"🌴", minPph:2000  },
  { label:"Банановый Барон",      icon:"👑", minPph:10000 },
  { label:"Великий Банановый Лорд",icon:"🦍",minPph:50000 },
];

const ScreenProfile = () => {
  const { balance, setBalance } = useApp();
  const [mainTab, setMainTab]     = useState(0);
  const [monkBalance, setMonkBalance] = useState(22.5);
  const [walletOk, setWalletOk]   = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const [showConvert, setShowConvert] = useState(false);
  const [convertAmt, setConvertAmt]  = useState("");
  const [toast, setToast]           = useState(null);

  const totalPph = 885;
  const showToast = (msg,color="#4ade80") => { setToast({msg,color}); setTimeout(()=>setToast(null),2200); };

  const currentRank = [...RANKS].reverse().find(r=>totalPph>=r.minPph)||RANKS[0];
  const nextRank    = RANKS[RANKS.findIndex(r=>r.label===currentRank.label)+1];
  const rankPct     = nextRank ? Math.min(100,((totalPph-currentRank.minPph)/(nextRank.minPph-currentRank.minPph))*100) : 100;

  const MONK_RATE = 10000;
  const monkOut = convertAmt ? (Number(convertAmt)/MONK_RATE).toFixed(2) : "0.00";
  const canConvert = Number(convertAmt)>=50000 && Number(convertAmt)<=balance;

  return (
    <Shell title="👤 Профиль" sub="Прогресс и $MONK токены">
      <div style={{ display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none", marginBottom:14 }}>
        {["👤 Профиль","📊 Статистика","💎 $MONK","🏅 Ачивки"].map((t,i)=>(
          <button key={i} onClick={()=>setMainTab(i)} style={{ flexShrink:0, border:"none", borderRadius:16, padding:"8px 12px", background:mainTab===i?"linear-gradient(135deg,#FFE135,#f59e0b)":"rgba(255,255,255,0.06)", color:mainTab===i?"#1a0800":"rgba(255,255,255,0.5)", fontWeight:mainTab===i?800:600, fontSize:12, cursor:"pointer", border:mainTab===i?"none":"1px solid rgba(255,255,255,0.08)" }}>{t}</button>
        ))}
      </div>

      {mainTab===0 && (
        <>
          <div style={{ background:"linear-gradient(135deg,rgba(255,225,53,0.08),rgba(74,222,128,0.05))", border:"1px solid rgba(255,225,53,0.2)", borderRadius:24, padding:"20px", marginBottom:14 }}>
            <div style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:14 }}>
              <MonkeyMini rarity="Rare" size={72}/>
              <div style={{ flex:1 }}>
                <div style={{ color:"white", fontWeight:900, fontSize:17 }}>@username</div>
                <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(255,225,53,0.12)", border:"1px solid rgba(255,225,53,0.3)", borderRadius:10, padding:"4px 12px", marginTop:6, marginBottom:8 }}>
                  <span style={{ fontSize:16 }}>{currentRank.icon}</span>
                  <span style={{ color:"#FFE135", fontWeight:800, fontSize:13 }}>{currentRank.label}</span>
                </div>
                <div style={{ display:"flex", gap:10 }}>
                  <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12 }}>🔥 Стрик: <span style={{ color:"#fb923c", fontWeight:700 }}>12 дней</span></div>
                  <div style={{ color:"rgba(255,255,255,0.4)", fontSize:12 }}>📅 В игре: <span style={{ color:"white", fontWeight:700 }}>47 дней</span></div>
                </div>
              </div>
            </div>
            {nextRank&&<>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ color:"rgba(255,255,255,0.4)", fontSize:11 }}>До {nextRank.icon} {nextRank.label}</span>
                <span style={{ color:"rgba(255,255,255,0.35)", fontSize:11 }}>{totalPph}/{nextRank.minPph} PPH</span>
              </div>
              <div style={{ height:6, background:"rgba(255,255,255,0.08)", borderRadius:4, overflow:"hidden", marginBottom:14 }}><div style={{ height:"100%", width:`${rankPct}%`, background:"linear-gradient(90deg,#FFE135,#f59e0b)", borderRadius:4 }}/></div>
            </>}
            <div style={{ background:walletOk?"rgba(74,222,128,0.08)":"rgba(255,255,255,0.04)", border:`1px solid ${walletOk?"rgba(74,222,128,0.25)":"rgba(255,255,255,0.08)"}`, borderRadius:14, padding:"10px 14px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:20 }}>💎</span>
                <div><div style={{ color:walletOk?"#4ade80":"rgba(255,255,255,0.5)", fontSize:13, fontWeight:700 }}>{walletOk?"UQA...b3cX":"TON кошелёк"}</div><div style={{ color:"rgba(255,255,255,0.3)", fontSize:10 }}>{walletOk?"Подключён ✅":"Нужен для вывода $MONK"}</div></div>
              </div>
              {!walletOk&&<button onClick={()=>setShowWallet(true)} style={{ background:"linear-gradient(135deg,#4ade80,#16a34a)", border:"none", borderRadius:11, padding:"7px 14px", color:"white", fontWeight:800, fontSize:12, cursor:"pointer" }}>Подключить</button>}
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            {[{icon:"⚡",label:"PPH",value:`+${totalPph}/ч`,col:"#4ade80"},{icon:"🍌",label:"Всего заработано",value:"1.24M 🍌",col:"#FFE135"},{icon:"🖱",label:"Тапов",value:"48,320",col:"#fb923c"},{icon:"👥",label:"Рефералов",value:"12",col:"#60a5fa"}].map(s=>(
              <div key={s.label} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:18, padding:"14px 13px" }}>
                <div style={{ color:"rgba(255,255,255,0.38)", fontSize:11, marginBottom:4 }}>{s.icon} {s.label}</div>
                <div style={{ color:s.col, fontWeight:900, fontSize:18 }}>{s.value}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {mainTab===1 && (
        <>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
            {[{icon:"⚡",label:"PPH",value:`+${totalPph}/ч`,col:"#4ade80"},{icon:"🍌",label:"Всего",value:"1.24M 🍌",col:"#FFE135"},{icon:"🖱",label:"Тапов",value:"48,320",col:"#fb923c"},{icon:"💎",label:"$MONK",value:`${monkBalance}`,col:"#4ade80"},{icon:"👥",label:"Рефералов",value:"12",col:"#60a5fa"},{icon:"🔥",label:"Макс стрик",value:"12 дней",col:"#fb923c"},{icon:"📅",label:"В игре",value:"47 дней",col:"white"},{icon:"🐒",label:"Обезьян",value:"4",col:"#c084fc"}].map(s=>(
              <div key={s.label} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:16, padding:"12px 13px" }}>
                <div style={{ color:"rgba(255,255,255,0.35)", fontSize:10, marginBottom:4 }}>{s.icon} {s.label}</div>
                <div style={{ color:s.col, fontWeight:800, fontSize:16 }}>{s.value}</div>
              </div>
            ))}
          </div>
          <div style={{ background:"rgba(74,222,128,0.06)", border:"1px solid rgba(74,222,128,0.15)", borderRadius:18, padding:"14px" }}>
            <div style={{ color:"white", fontWeight:800, fontSize:14, marginBottom:12 }}>⚡ Источники PPH</div>
            {[{label:"Тапалка",pph:240,col:"#4ade80"},{label:"Апгрейды питания",pph:285,col:"#fb923c"},{label:"Клановый бонус",pph:133,col:"#c084fc"},{label:"Реф. бонус",pph:227,col:"#60a5fa"}].map(s=>(
              <div key={s.label} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}><span style={{ color:"rgba(255,255,255,0.55)", fontSize:12 }}>{s.label}</span><span style={{ color:s.col, fontWeight:700, fontSize:12 }}>+{s.pph}/ч</span></div>
                <div style={{ height:4, background:"rgba(255,255,255,0.07)", borderRadius:2, overflow:"hidden" }}><div style={{ height:"100%", width:`${(s.pph/totalPph)*100}%`, background:s.col, borderRadius:2 }}/></div>
              </div>
            ))}
          </div>
        </>
      )}

      {mainTab===2 && (
        <>
          <div style={{ background:"linear-gradient(135deg,rgba(74,222,128,0.1),rgba(16,163,74,0.06))", border:"1px solid rgba(74,222,128,0.3)", borderRadius:24, padding:"24px 20px", marginBottom:14, textAlign:"center" }}>
            <div style={{ fontSize:48, marginBottom:8 }}>💎</div>
            <div style={{ color:"rgba(255,255,255,0.45)", fontSize:13 }}>Баланс $MONK</div>
            <div style={{ color:"#4ade80", fontWeight:900, fontSize:42, letterSpacing:-1, textShadow:"0 0 30px rgba(74,222,128,0.5)" }}>{monkBalance}</div>
            <div style={{ color:"rgba(255,255,255,0.3)", fontSize:12, marginTop:4 }}>≈ {(monkBalance*0.12).toFixed(2)} USDT</div>
          </div>
          <div style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:22, padding:"18px", marginBottom:14 }}>
            <div style={{ color:"white", fontWeight:800, fontSize:15, marginBottom:12 }}>🔄 Конвертация</div>
            <div style={{ display:"flex", gap:7, marginBottom:12 }}>
              {[50000,100000,250000].map(p=>(
                <button key={p} onClick={()=>setConvertAmt(String(p))} style={{ flex:1, border:"none", borderRadius:11, padding:"7px 0", background:+convertAmt===p?"rgba(74,222,128,0.15)":"rgba(255,255,255,0.06)", color:+convertAmt===p?"#4ade80":"rgba(255,255,255,0.5)", fontWeight:700, fontSize:11, cursor:"pointer", border:`1px solid ${+convertAmt===p?"rgba(74,222,128,0.4)":"rgba(255,255,255,0.08)"}` }}>{fmt(p)}</button>
              ))}
            </div>
            <input type="number" value={convertAmt} onChange={e=>setConvertAmt(e.target.value)} placeholder="Сумма в 🍌 (мин. 50,000)" style={{ width:"100%", boxSizing:"border-box", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:14, padding:"13px 16px", color:"white", fontSize:15, outline:"none", marginBottom:10 }}/>
            <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:14, padding:"12px 14px", display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
              <div><div style={{ color:"rgba(255,255,255,0.38)", fontSize:11 }}>Отдашь</div><div style={{ color:canConvert?"white":"rgba(255,255,255,0.3)", fontWeight:800, fontSize:16 }}>{convertAmt?Number(convertAmt).toLocaleString():"—"} 🍌</div></div>
              <div style={{ color:"rgba(255,255,255,0.3)", fontSize:20 }}>→</div>
              <div style={{ textAlign:"right" }}><div style={{ color:"rgba(255,255,255,0.38)", fontSize:11 }}>Получишь</div><div style={{ color:"#4ade80", fontWeight:900, fontSize:18 }}>{monkOut} $MONK</div></div>
            </div>
            <button onClick={()=>{if(!canConvert){showToast(Number(convertAmt)<50000?"Мин. 50,000 🍌":"Недостаточно 🍌","#f87171");return;}setBalance(b=>b-Number(convertAmt));setMonkBalance(m=>+(m+Number(monkOut)).toFixed(2));setConvertAmt("");showToast(`+${monkOut} $MONK конвертировано!`);}} style={{ width:"100%", background:canConvert?"linear-gradient(135deg,#4ade80,#16a34a)":"rgba(255,255,255,0.07)", border:"none", borderRadius:18, padding:"15px 0", color:canConvert?"white":"rgba(255,255,255,0.3)", fontWeight:900, fontSize:16, cursor:canConvert?"pointer":"default", boxShadow:canConvert?"0 6px 20px rgba(74,222,128,0.35)":"none" }}>💎 Конвертировать в $MONK</button>
          </div>
          {[{date:"18 июн",bananas:100000,monk:10.0,status:"выведено"},{date:"10 июн",bananas:50000,monk:5.0,status:"ожидание"}].map((h,i)=>(
            <div key={i} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:16, padding:"12px 14px", display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
              <div><div style={{ color:"white", fontSize:13, fontWeight:700 }}>{h.monk} $MONK</div><div style={{ color:"rgba(255,255,255,0.35)", fontSize:11 }}>{h.date} · {h.bananas.toLocaleString()} 🍌</div></div>
              <div style={{ background:h.status==="выведено"?"rgba(74,222,128,0.12)":"rgba(251,146,60,0.12)", border:`1px solid ${h.status==="выведено"?"rgba(74,222,128,0.3)":"rgba(251,146,60,0.3)"}`, borderRadius:9, padding:"3px 10px", color:h.status==="выведено"?"#4ade80":"#fb923c", fontSize:11, fontWeight:700 }}>{h.status}</div>
            </div>
          ))}
        </>
      )}

      {mainTab===3 && (
        <>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <div style={{ color:"rgba(255,255,255,0.5)", fontSize:13 }}>Выполнено: <span style={{ color:"#4ade80", fontWeight:800 }}>{ACHIEVEMENTS.filter(a=>a.done).length}/{ACHIEVEMENTS.length}</span></div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
            {ACHIEVEMENTS.map((a,i)=>(
              <div key={i} style={{ background:a.done?"rgba(74,222,128,0.08)":"rgba(255,255,255,0.04)", border:`1.5px solid ${a.done?"rgba(74,222,128,0.3)":"rgba(255,255,255,0.07)"}`, borderRadius:18, padding:"14px 10px", textAlign:"center", opacity:a.done?1:0.45, position:"relative" }}>
                {a.done&&<div style={{ position:"absolute", top:6, right:6, color:"#4ade80", fontSize:11 }}>✅</div>}
                <div style={{ fontSize:28, marginBottom:7, filter:a.done?"none":"grayscale(100%)" }}>{a.icon}</div>
                <div style={{ color:a.done?"white":"rgba(255,255,255,0.4)", fontSize:10, fontWeight:700, lineHeight:1.3 }}>{a.label}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Wallet modal */}
      {showWallet && (
        <div style={{ position:"fixed", inset:0, zIndex:600, background:"rgba(0,0,0,0.88)", backdropFilter:"blur(14px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setShowWallet(false)}>
          <div style={{ width:"100%", maxWidth:430, margin:"0 auto", background:"linear-gradient(170deg,#142018,#0b1410)", borderRadius:"32px 32px 0 0", padding:"12px 20px 44px", border:"1px solid rgba(255,255,255,0.1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:40, height:5, background:"rgba(255,255,255,0.15)", borderRadius:3, margin:"0 auto 22px" }}/>
            <div style={{ textAlign:"center", marginBottom:20 }}><div style={{ fontSize:52, marginBottom:8 }}>💎</div><div style={{ color:"white", fontWeight:900, fontSize:20 }}>Подключи TON кошелёк</div></div>
            {[{name:"TON Wallet",icon:"💙",color:"#0088cc"},{name:"Tonkeeper",icon:"💎",color:"#45AEF5"},{name:"MyTonWallet",icon:"🔷",color:"#3B82F6"}].map(w=>(
              <div key={w.name} onClick={()=>{setWalletOk(true);setShowWallet(false);showToast("TON кошелёк подключён! 💎");}} style={{ display:"flex", alignItems:"center", gap:14, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:18, padding:"14px 15px", marginBottom:10, cursor:"pointer" }}>
                <div style={{ width:46, height:46, borderRadius:14, background:`${w.color}22`, border:`1px solid ${w.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>{w.icon}</div>
                <div style={{ color:"white", fontWeight:700, fontSize:15 }}>{w.name}</div>
                <div style={{ marginLeft:"auto", color:"rgba(255,255,255,0.3)", fontSize:20 }}>›</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} color={toast.color}/>}
    </Shell>
  );
};

// ═══════════════════════════════════════════════
// GLOBAL CSS
// ═══════════════════════════════════════════════

const GLOBAL_CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; padding: 0; background: #060e07; }
  @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes particleFly { 0%{transform:translate(0,0) scale(1) rotate(0deg);opacity:1} 100%{transform:translate(var(--dx),var(--dy)) scale(0.25) rotate(200deg);opacity:0} }
  @keyframes scoreFloat { 0%{transform:translateY(0) scale(1.1);opacity:1} 100%{transform:translateY(-90px) scale(0.7);opacity:0} }
  @keyframes monkeyBounce { 0%,100%{transform:translateY(0) scale(1)} 30%{transform:translateY(-20px) scale(1.07,.94)} 60%{transform:translateY(-5px) scale(.97,1.04)} }
  @keyframes monkeyShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-10px) rotate(-3deg)} 40%{transform:translateX(10px) rotate(3deg)} 60%{transform:translateX(-7px)} 80%{transform:translateX(7px)} }
  @keyframes monkeyIdle { 0%,100%{transform:rotate(-1deg) translateY(0)} 50%{transform:rotate(1deg) translateY(-5px)} }
  @keyframes bgPulse { 0%,100%{opacity:.4} 50%{opacity:.7} }
  @keyframes leafSway { 0%,100%{transform:rotate(-4deg);opacity:.07} 50%{transform:rotate(4deg) translateY(-10px);opacity:.04} }
  @keyframes toastIn { 0%{transform:translateX(-50%) translateY(16px);opacity:0} 12%{transform:translateX(-50%) translateY(0);opacity:1} 80%{transform:translateX(-50%) translateY(0);opacity:1} 100%{transform:translateX(-50%) translateY(-8px);opacity:0} }
  @keyframes heartbeat { 0%,100%{transform:scale(1)} 25%{transform:scale(1.25)} 75%{transform:scale(1.15)} }
  @keyframes eggShake { 0%,100%{transform:rotate(0) scale(1)} 15%{transform:rotate(-8deg) scale(1.06)} 30%{transform:rotate(8deg) scale(1.06)} 45%{transform:rotate(-6deg)} 60%{transform:rotate(6deg)} }
  @keyframes eggCrack { 0%{transform:scale(1);opacity:1} 40%{transform:scale(1.3);opacity:.8} 100%{transform:scale(2.5);opacity:0} }
  @keyframes monkeyReveal { 0%{transform:scale(0) rotate(-20deg);opacity:0} 60%{transform:scale(1.15) rotate(5deg);opacity:1} 100%{transform:scale(1) rotate(0);opacity:1} }
  @keyframes cipherShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} }
  .monkey-idle { animation: monkeyIdle 3.5s ease-in-out infinite; }
  .monkey-bounce { animation: monkeyBounce 0.52s cubic-bezier(.36,.07,.19,.97); }
  .monkey-shake  { animation: monkeyShake 0.5s ease-out; }
  ::-webkit-scrollbar { display: none; }
`;

// ═══════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════

const INITIAL_TASKS = {
  daily: [
    { id:"daily_cipher", icon:"🔤", title:"Ежедневный шифр",  desc:"Разгадай сегодняшнее слово", reward:5000,  type:"cipher", done:false },
    { id:"daily_combo",  icon:"🎰", title:"Комбо дня",         desc:"Угадай 3 правильные карты",  reward:10000, type:"combo",  done:false },
    { id:"taps_100",     icon:"🐒", title:"Потапать 100 раз",  desc:"Тапай по обезьянке",         reward:500,   type:"progress", progress:{current:47,target:100}, done:false },
    { id:"streak",       icon:"📲", title:"Ежедневный вход",   desc:"Заходи каждый день",         reward:1400,  type:"done",   done:true },
    { id:"earn_1000",    icon:"🍌", title:"Собрать 1 000 🍌",  desc:"Зарабатывай тапами",         reward:1000,  type:"progress", progress:{current:612,target:1000}, done:false },
    { id:"invite",       icon:"👥", title:"Пригласить друга",  desc:"Поделись ссылкой",           reward:2000,  type:"action", done:false },
  ],
  weekly: [
    { id:"w1", icon:"⚡", title:"Прокачать обезьяну 3 раза", desc:"Купи апгрейды",   reward:15000, type:"progress", progress:{current:1,target:3}, done:false },
    { id:"w2", icon:"🧬", title:"Совершить скрещивание",      desc:"Используй лабораторию", reward:10000, type:"action", done:false },
    { id:"w3", icon:"🏪", title:"Продать обезьяну",           desc:"На маркетплейсе", reward:8000,  type:"action", done:false },
  ],
  onetime: [
    { id:"o1", icon:"📣", title:"Подписаться на канал",  desc:"Telegram-канал MonkeyMunch", reward:5000,  type:"link",   done:false },
    { id:"o2", icon:"🐦", title:"Подписаться на Twitter", desc:"@MonkeyMunchGame",           reward:3000,  type:"link",   done:true  },
    { id:"o3", icon:"💎", title:"Подключить TON-кошелёк", desc:"Для вывода $MONK",           reward:10000, type:"action", done:false },
    { id:"o4", icon:"👥", title:"Пригласить 5 друзей",   desc:"Реферальная программа",      reward:25000, type:"progress", progress:{current:2,target:5}, done:false },
    { id:"o5", icon:"🏆", title:"Достичь 10 уровня",     desc:"Прокачивай обезьяну",        reward:50000, type:"progress", progress:{current:5,target:10}, done:false },
  ],
};

export default function MonkeyMunchApp() {
  const [screen, setScreen]     = useState("tap");
  const [balance, setBalance]   = useState(28500);
  const [energy, setEnergy]     = useState(750);
  const [tasks, setTasks]       = useState(INITIAL_TASKS);

  const ctx = { screen, setScreen, balance, setBalance, energy, setEnergy, tasks, setTasks };

  const SCREENS = { tap: ScreenTap, tasks: ScreenTasks, market: ScreenMarket, clans: ScreenClans, profile: ScreenProfile };
  // upgrade & breeding accessible via market/profile nav for now; map them too
  const ActiveScreen = SCREENS[screen] || ScreenTap;

  return (
    <AppCtx.Provider value={ctx}>
      <style>{GLOBAL_CSS}</style>
      <div style={{
        maxWidth:430, margin:"0 auto",
        height:"100dvh", display:"flex", flexDirection:"column",
        background:"linear-gradient(175deg,#08140a 0%,#0c1a0d 55%,#060e07 100%)",
        fontFamily:"'Segoe UI', system-ui, sans-serif",
        position:"relative", overflow:"hidden",
        userSelect:"none",
      }}>
        <Leaves/>
        <div style={{ flex:1, overflowY:"auto", scrollbarWidth:"none", display:"flex", flexDirection:"column", position:"relative", zIndex:1 }}>
          <ActiveScreen/>
        </div>
        <BottomNav/>
      </div>
    </AppCtx.Provider>
  );
}
