import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import * as XLSX from "xlsx";
import {
  Home, Users, Package, Wrench, ReceiptText, Banknote,
  Phone, MessageCircle, Plus, Trash2, Pencil, X, Check,
  ChevronLeft, ChevronRight, Car, Gift, TrendingUp, UserPlus,
  Search, Droplets, Filter, Sparkles, Save, Menu, Printer,
  FileSpreadsheet, Crown, Rows3, LayoutGrid, Columns3,
  Download, Upload, FileText, Coffee, Wallet, Minus, Briefcase,
} from "lucide-react";
import { useDb } from "./cloud";

/* ============================ Tema ============================ */
const YELLOW = "#FACC15";
const BLACK = "#0A0A0A";
const stripe = { backgroundImage: `repeating-linear-gradient(45deg, ${BLACK} 0 14px, ${YELLOW} 14px 28px)` };
const DEPARTAMENTOS = [
  { c: "LP", n: "La Paz" }, { c: "CB", n: "Cochabamba" }, { c: "SC", n: "Santa Cruz" },
  { c: "OR", n: "Oruro" }, { c: "PT", n: "Potosí" }, { c: "CH", n: "Chuquisaca" },
  { c: "TJ", n: "Tarija" }, { c: "BN", n: "Beni" }, { c: "PD", n: "Pando" },
];
const CATS_PROD = ["Aceites", "Filtro de aceite", "Filtro de motor", "Filtro de cabina"];
const PERSONAL_CATS = ["Personal del lubricentro", "Personal administrativo", "Personal general"];

/* ============================ Semilla ============================ */
const uid = () => Math.random().toString(36).slice(2, 9);
const SEED = {
  settings: { negocio: "Lubricentro TARDÍO", comision: 30 },
  categoriasProd: [...CATS_PROD],
  clientes: [
    { id: uid(), nombre: "Carlos Mamani", prefijo: "LP", placa: "3421-ABK", telefono: "70012345", lavados: 3, aceites: 1, estado: null, creado: Date.now() - 86400000 * 20 },
    { id: uid(), nombre: "María Quispe", prefijo: "SC", placa: "1188-XTZ", telefono: "71198822", lavados: 13, aceites: 4, estado: null, creado: Date.now() - 86400000 * 60 },
    { id: uid(), nombre: "Jorge Flores", prefijo: "CB", placa: "4502-CDA", telefono: "68845510", lavados: 5, aceites: 0, estado: null, creado: Date.now() - 86400000 * 2 },
    { id: uid(), nombre: "Lucía Vargas", prefijo: "LP", placa: "9931-PLM", telefono: "72204411", lavados: 0, aceites: 0, estado: null, creado: Date.now() - 86400000 * 1 },
  ],
  productos: [
    { id: uid(), nombre: "Aceite mineral 20W-50 (L)", cat: "Aceites", precio: 45 },
    { id: uid(), nombre: "Aceite sintético 5W-30 (L)", cat: "Aceites", precio: 85 },
    { id: uid(), nombre: "Aceite semisintético 10W-40 (L)", cat: "Aceites", precio: 65 },
    { id: uid(), nombre: "Filtro de aceite estándar", cat: "Filtro de aceite", precio: 35 },
    { id: uid(), nombre: "Filtro de motor (aire)", cat: "Filtro de motor", precio: 40 },
    { id: uid(), nombre: "Filtro de cabina", cat: "Filtro de cabina", precio: 50 },
  ],
  servicios: [
    { id: uid(), nombre: "Lavado Auto", cat: "lavado", precio: 50 },
    { id: uid(), nombre: "Lavado Vagoneta pequeña", cat: "lavado", precio: 60 },
    { id: uid(), nombre: "Lavado Vagoneta mediana", cat: "lavado", precio: 70 },
    { id: uid(), nombre: "Lavado Vagoneta grande", cat: "lavado", precio: 80 },
    { id: uid(), nombre: "Lavado Vagoneta XXL", cat: "lavado", precio: 90 },
    { id: uid(), nombre: "Lavado Camioneta 1/2 cabina", cat: "lavado", precio: 70 },
    { id: uid(), nombre: "Lavado Camioneta normal", cat: "lavado", precio: 80 },
    { id: uid(), nombre: "Lavado Camioneta XL", cat: "lavado", precio: 90 },
    { id: uid(), nombre: "Lavado Moto", cat: "lavado", precio: 30 },
    { id: uid(), nombre: "Lavado Camión", cat: "lavado", precio: 150 },
    { id: uid(), nombre: "Cambio de aceite (mano de obra)", cat: "aceite", precio: 40 },
  ],
  trabajadores: [
    { id: uid(), nombre: "Pedro Choque", adelantos: [], cafeteria: [] },
    { id: uid(), nombre: "Luis Apaza", adelantos: [{ id: uid(), monto: 50, nota: "Adelanto lunes", fecha: Date.now() - 86400000 }], cafeteria: [{ id: uid(), monto: 15, nota: "Refrescos", fecha: Date.now() }] },
  ],
  personal: [
    { id: uid(), nombre: "Ana Rojas", categoria: "Personal administrativo", sueldoBase: 3500 },
    { id: uid(), nombre: "Marco Pérez", categoria: "Personal del lubricentro", sueldoBase: 2800 },
    { id: uid(), nombre: "Sofía Lima", categoria: "Personal general", sueldoBase: 2362 },
  ],
  tickets: [],
};
(() => {
  const c = SEED.clientes, t = SEED.trabajadores, now = Date.now();
  SEED.tickets = [
    { id: uid(), fecha: now - 3600000 * 2, clienteId: c[0].id, clienteNombre: c[0].nombre, trabajadorId: t[0].id, trabajadorNombre: t[0].nombre, items: [{ id: uid(), tipo: "servicio", cat: "lavado", nombre: "Lavado Auto", subtitulo: "", cantidad: 1, precio: 50 }], total: 50 },
    { id: uid(), fecha: now - 3600000 * 5, clienteId: c[1].id, clienteNombre: c[1].nombre, trabajadorId: t[1].id, trabajadorNombre: t[1].nombre, items: [{ id: uid(), tipo: "servicio", cat: "aceite", nombre: "Cambio de aceite (mano de obra)", subtitulo: "Incluye revisión", cantidad: 1, precio: 40 }, { id: uid(), tipo: "producto", cat: "Aceites", nombre: "Aceite sintético 5W-30 (L)", subtitulo: "", cantidad: 4, precio: 85 }], total: 380 },
    { id: uid(), fecha: now - 86400000 * 1, clienteId: c[2].id, clienteNombre: c[2].nombre, trabajadorId: t[0].id, trabajadorNombre: t[0].nombre, items: [{ id: uid(), tipo: "servicio", cat: "lavado", nombre: "Lavado Camioneta XL", subtitulo: "", cantidad: 1, precio: 90 }], total: 90 },
  ];
})();

/* ============================ Utilidades ============================ */
const bs = (n) => "Bs " + Number(n || 0).toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const placaFull = (c) => `${c.prefijo ? c.prefijo + " " : ""}${c.placa || ""}`.trim();
const waLink = (tel, msg) => { const d = String(tel || "").replace(/\D/g, ""); const f = d.startsWith("591") ? d : "591" + d; return `https://wa.me/${f}${msg ? "?text=" + encodeURIComponent(msg) : ""}`; };
function dayRange(d = new Date()) { const a = new Date(d); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(23, 59, 59, 999); return [a.getTime(), b.getTime()]; }
function weekRange(d = new Date()) { const day = d.getDay(); const diff = day === 0 ? -6 : 1 - day; const mon = new Date(d); mon.setDate(d.getDate() + diff); mon.setHours(0, 0, 0, 0); const sat = new Date(mon); sat.setDate(mon.getDate() + 5); sat.setHours(23, 59, 59, 999); return [mon.getTime(), sat.getTime()]; }
function monthRange(d = new Date()) { return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime()]; }

const ESTADOS = ["Nuevo", "Recurrente", "VIP"];
const TIER_LABEL = { Nuevo: "Nuevo cliente", Recurrente: "Cliente recurrente", VIP: "Cliente VIP" };
const TIER_COLOR = { Nuevo: "bg-blue-100 text-blue-700", Recurrente: "bg-yellow-200 text-yellow-900", VIP: "bg-zinc-900 text-yellow-400" };
function autoTier(c) { const l = c.lavados || 0, a = c.aceites || 0; if (l >= 12) return "VIP"; if (l >= 4 || a >= 1) return "Recurrente"; return "Nuevo"; }
const efTier = (c) => c.estado || autoTier(c);

/* ============================ Excel helpers ============================ */
function exportXlsx(filename, sheet, rows, widths) {
  const ws = XLSX.utils.json_to_sheet(rows); if (widths) ws["!cols"] = widths.map((w) => ({ wch: w }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheet);
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const url = URL.createObjectURL(new Blob([out], { type: "application/octet-stream" }));
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}
function parseXlsxFile(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = (e) => { try { const wb = XLSX.read(e.target.result, { type: "array" }); res(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" })); } catch (err) { rej(err); } }; r.onerror = rej; r.readAsArrayBuffer(file); });
}

/* Barra de import / export por pestaña */
function DataToolbar({ base, rows, widths, template, onImport, onPdf }) {
  const fileRef = useRef(null);
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => exportXlsx(`${base}-tardio.xlsx`, base, rows, widths)} className={tbBtn}><FileSpreadsheet size={15} className="text-green-600" /> Exportar</button>
      <button onClick={() => fileRef.current?.click()} className={tbBtn}><Upload size={15} /> Importar</button>
      <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const r = await parseXlsxFile(f); onImport(r); } catch { alert("No se pudo leer el archivo."); } e.target.value = ""; }} />
      <button onClick={() => exportXlsx(`${base}-plantilla.xlsx`, base, template, widths)} className={tbBtn}><Download size={15} /> Plantilla</button>
      {onPdf && <button onClick={onPdf} className={tbBtn}><FileText size={15} className="text-red-600" /> PDF</button>}
    </div>
  );
}
const tbBtn = "inline-flex items-center gap-1 border border-zinc-300 bg-white font-bold px-2.5 py-1.5 rounded-lg text-xs hover:bg-zinc-50";

/* ============================ Confeti ============================ */
function Confetti({ burst }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!burst) return; const canvas = ref.current; if (!canvas) return; const ctx = canvas.getContext("2d");
    const W = (canvas.width = window.innerWidth), H = (canvas.height = window.innerHeight);
    const colors = ["#FACC15", "#0A0A0A", "#FFFFFF", "#22C55E", "#3B82F6", "#EF4444", "#F97316", "#EC4899"];
    const parts = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - 0.5) * 160, y: H / 3, vx: (Math.random() - 0.5) * 14, vy: Math.random() * -13 - 4, g: 0.32 + Math.random() * 0.2, s: 6 + Math.random() * 9, color: colors[(Math.random() * colors.length) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35 }));
    let raf; const start = performance.now();
    const tick = (t) => { const e = t - start; ctx.clearRect(0, 0, W, H); parts.forEach((p) => { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, 1 - e / 1700); ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore(); }); if (e < 1800) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [burst]);
  return <canvas ref={ref} className="fixed inset-0 z-[60] pointer-events-none" />;
}

/* ============================ App ============================ */
function normalize(l) {
  l = l || {};
  return {
    ...SEED, ...l, settings: { ...SEED.settings, ...(l.settings || {}) },
    categoriasProd: l.categoriasProd || [...CATS_PROD], personal: l.personal || SEED.personal,
    trabajadores: (l.trabajadores || SEED.trabajadores).map((w) => ({ adelantos: [], cafeteria: [], ...w })),
  };
}

export default function App() {
  const { db, update } = useDb(SEED, normalize);
  const [tab, setTab] = useState("inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [burst, setBurst] = useState(0);
  const [printDoc, setPrintDoc] = useState(null);
  const celebrate = () => setBurst((b) => b + 1);
  const print = (doc) => setPrintDoc({ ...doc, _k: uid() });

  if (!db) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-yellow-400 font-black tracking-widest">CARGANDO TARDÍO…</div>;

  const NAV = [
    { id: "inicio", label: "Inicio", icon: Home }, { id: "clientes", label: "Clientes", icon: Users },
    { id: "tickets", label: "Tickets", icon: ReceiptText }, { id: "productos", label: "Productos", icon: Package },
    { id: "servicios", label: "Servicios", icon: Wrench }, { id: "trabajadores", label: "Trabajadores", icon: Banknote },
  ];

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900" style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <style>{`
        @media print { body * { visibility: hidden !important; } #print-doc, #print-doc * { visibility: visible !important; }
          #print-doc { position: absolute !important; left:0 !important; top:0 !important; width:100% !important; }
          @page { size: letter; margin: 1.4cm; } }
        #print-doc { position: fixed; left: -10000px; top: 0; width: 720px; }
      `}</style>
      <Confetti burst={burst} />
      <PrintDocView doc={printDoc} negocio={db.settings.negocio} />

      <div className="flex min-h-screen">
        <main className="flex-1 min-w-0 pb-24 md:pb-0">
          <div style={stripe} className="h-2 w-full" />
          <Topbar onMenu={() => setMenuOpen(true)} />
          <div className="max-w-5xl mx-auto px-4 py-6">
            {tab === "inicio" && <Inicio db={db} go={setTab} />}
            {tab === "clientes" && <Clientes db={db} update={update} celebrate={celebrate} print={print} />}
            {tab === "tickets" && <Tickets db={db} update={update} celebrate={celebrate} print={print} />}
            {tab === "productos" && <Productos db={db} update={update} print={print} />}
            {tab === "servicios" && <Servicios db={db} update={update} print={print} />}
            {tab === "trabajadores" && <Trabajadores db={db} update={update} print={print} />}
          </div>
        </main>
        <aside className="hidden md:flex w-60 shrink-0 bg-zinc-950 flex-col sticky top-0 h-screen">
          <Brand />
          <nav className="flex-1 px-3 space-y-1 mt-2">{NAV.map((n) => <NavBtn key={n.id} {...n} active={tab === n.id} onClick={() => setTab(n.id)} />)}</nav>
          <div className="p-3 text-[11px] text-zinc-500 border-t border-zinc-800">Comisión lavadores: <b className="text-yellow-400">{db.settings.comision}%</b></div>
        </aside>
      </div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-zinc-950 border-t border-zinc-800 grid grid-cols-6 z-30">
        {NAV.map((n) => { const Ic = n.icon; const a = tab === n.id; return <button key={n.id} onClick={() => setTab(n.id)} className={`py-2 flex flex-col items-center gap-0.5 text-[10px] ${a ? "text-yellow-400" : "text-zinc-400"}`}><Ic size={20} strokeWidth={a ? 2.5 : 2} />{n.label}</button>; })}
      </nav>

      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setMenuOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="absolute right-0 top-0 h-full w-64 bg-zinc-950 p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end"><button onClick={() => setMenuOpen(false)} className="text-zinc-400"><X /></button></div>
            <Brand /><p className="text-zinc-400 text-xs mt-4 px-1">Comisión lavadores: <b className="text-yellow-400">{db.settings.comision}%</b>. Datos guardados en tu cuenta/dispositivo.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ Shell ============================ */
function Brand() { return <div className="p-4 border-b border-zinc-800"><div className="inline-flex items-center gap-2"><div className="h-9 w-9 rounded-md flex items-center justify-center" style={{ background: YELLOW }}><Droplets size={20} className="text-zinc-950" strokeWidth={2.5} /></div><div className="leading-none"><div className="text-yellow-400 font-black tracking-tight text-lg uppercase">Tardío</div><div className="text-[10px] text-zinc-400 uppercase tracking-widest">Lubricentro · Car Wash</div></div></div></div>; }
function NavBtn({ icon: Ic, label, active, onClick }) { return <button onClick={onClick} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition ${active ? "bg-yellow-400 text-zinc-950" : "text-zinc-300 hover:bg-zinc-800"}`}><Ic size={18} strokeWidth={active ? 2.5 : 2} /> {label}</button>; }
function Topbar({ onMenu }) { return <header className="bg-zinc-950 md:hidden"><div className="px-4 py-3 flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-8 w-8 rounded-md flex items-center justify-center" style={{ background: YELLOW }}><Droplets size={18} className="text-zinc-950" strokeWidth={2.5} /></div><span className="text-yellow-400 font-black tracking-tight uppercase">Tardío</span></div><button onClick={onMenu} className="text-zinc-300"><Menu /></button></div></header>; }

/* ============================ INICIO ============================ */
function Inicio({ db, go }) {
  const [periodo, setPeriodo] = useState("semana");
  const [a, b] = periodo === "hoy" ? dayRange() : periodo === "mes" ? monthRange() : weekRange();
  const ticketsP = db.tickets.filter((t) => t.fecha >= a && t.fecha <= b);
  const facturado = ticketsP.reduce((s, t) => s + t.total, 0);
  const numServicios = ticketsP.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.cantidad, 0), 0);
  const nuevos = db.clientes.filter((c) => c.creado >= a && c.creado <= b).length;
  const aPagar = ticketsP.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.precio * i.cantidad, 0), 0) * (db.settings.comision / 100);
  const dias = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const [da, dbb] = dayRange(d); const n = db.tickets.filter((t) => t.fecha >= da && t.fecha <= dbb).reduce((s, t) => s + t.items.filter((it) => it.tipo === "servicio" && it.cat === "lavado").reduce((x, it) => x + it.cantidad, 0), 0); dias.push({ dia: d.toLocaleDateString("es-BO", { weekday: "short" }), lavadas: n }); }
  const cards = [
    { label: "Nuevos clientes", val: nuevos, icon: UserPlus, sub: periodo }, { label: "Servicios realizados", val: numServicios, icon: Sparkles, sub: "lavados + cambios" },
    { label: "Total facturado", val: bs(facturado), icon: TrendingUp, sub: "ingresos brutos" }, { label: "A pagar a lavadores", val: bs(aPagar), icon: Banknote, sub: `${db.settings.comision}% s/ servicios` },
  ];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-black tracking-tight uppercase">Panel general</h1><p className="text-sm text-zinc-500">Lubricentro Tardío · resumen del negocio</p></div>
        <div className="inline-flex rounded-lg bg-white border border-zinc-200 p-1">{["hoy", "semana", "mes"].map((p) => <button key={p} onClick={() => setPeriodo(p)} className={`px-3 py-1.5 text-sm font-semibold rounded-md capitalize ${periodo === p ? "bg-zinc-950 text-yellow-400" : "text-zinc-600"}`}>{p}</button>)}</div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{cards.map((c) => { const Ic = c.icon; return <div key={c.label} className="bg-white rounded-xl border border-zinc-200 p-4 relative overflow-hidden"><div className="absolute right-0 top-0 h-full w-1.5" style={{ background: YELLOW }} /><Ic size={18} className="text-zinc-400" /><div className="text-2xl font-black mt-2 tabular-nums">{c.val}</div><div className="text-xs font-semibold text-zinc-700 mt-1">{c.label}</div><div className="text-[11px] text-zinc-400 capitalize">{c.sub}</div></div>; })}</div>
      <Panel title="Cantidad de veces lavadas · últimos 7 días">
        <div className="h-56 -ml-2"><ResponsiveContainer width="100%" height="100%"><BarChart data={dias} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" stroke="#f1f1f4" vertical={false} /><XAxis dataKey="dia" tick={{ fontSize: 12, fill: "#71717a" }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#71717a" }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: "#facc1533" }} contentStyle={{ borderRadius: 10, border: "1px solid #e4e4e7", fontSize: 12 }} formatter={(v) => [`${v} lavadas`, ""]} /><Bar dataKey="lavadas" radius={[6, 6, 0, 0]}>{dias.map((_, i) => <Cell key={i} fill={YELLOW} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Panel>
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Últimos tickets" action={<button onClick={() => go("tickets")} className="text-xs font-bold text-zinc-500 hover:text-zinc-900">Ver todo →</button>}>{db.tickets.slice().sort((x, y) => y.fecha - x.fecha).slice(0, 5).map((t) => <div key={t.id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0"><div className="min-w-0"><div className="font-semibold text-sm truncate">{t.clienteNombre}</div><div className="text-[11px] text-zinc-400">{new Date(t.fecha).toLocaleDateString("es-BO")} · {t.trabajadorNombre}</div></div><div className="font-bold tabular-nums text-sm">{bs(t.total)}</div></div>)}{db.tickets.length === 0 && <Empty>Aún no hay tickets.</Empty>}</Panel>
        <Panel title={`Lavadores · ${periodo}`} action={<button onClick={() => go("trabajadores")} className="text-xs font-bold text-zinc-500 hover:text-zinc-900">Ver todo →</button>}>{db.trabajadores.map((w) => { const tk = ticketsP.filter((t) => t.trabajadorId === w.id); const serv = tk.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.cantidad, 0), 0); const com = tk.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.precio * i.cantidad, 0), 0) * db.settings.comision / 100; return <div key={w.id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0"><div className="font-semibold text-sm">{w.nombre}</div><div className="text-right"><div className="font-bold tabular-nums text-sm">{bs(com)}</div><div className="text-[11px] text-zinc-400">{serv} servicios</div></div></div>; })}</Panel>
      </div>
    </div>
  );
}

/* ============================ CLIENTES ============================ */
function Clientes({ db, update, celebrate, print }) {
  const [vista, setVista] = useState("lista");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const refs = useRef({});

  const lista = db.clientes.filter((c) => (c.nombre + " " + placaFull(c)).toLowerCase().includes(q.toLowerCase()));

  useEffect(() => { if (vista === "lista" && focusId && refs.current[focusId]) { refs.current[focusId].scrollIntoView({ behavior: "smooth", block: "center" }); const t = setTimeout(() => setFocusId(null), 1800); return () => clearTimeout(t); } }, [vista, focusId]);

  const saveCliente = (c) => update((d) => { if (c.id) d.clientes = d.clientes.map((x) => (x.id === c.id ? { ...x, ...c } : x)); else d.clientes.push({ ...c, id: uid(), lavados: 0, aceites: 0, estado: null, creado: Date.now() }); return d; });
  const delCliente = (id) => update((d) => { d.clientes = d.clientes.filter((x) => x.id !== id); return d; });
  const bump = (id, campo, delta) => update((d) => { d.clientes = d.clientes.map((c) => c.id === id ? { ...c, [campo]: Math.max(0, (c[campo] || 0) + delta) } : c); return d; });
  const addLavado = (c) => { const nv = (c.lavados || 0) + 1; bump(c.id, "lavados", 1); if (nv % 4 === 0) celebrate(); };
  const move = (id, dir) => update((d) => { d.clientes = d.clientes.map((c) => { if (c.id !== id) return c; const i = ESTADOS.indexOf(efTier(c)); const ni = Math.min(2, Math.max(0, i + dir)); return { ...c, estado: ESTADOS[ni] }; }); return d; });

  const openLista = (id) => { setFocusId(id); setVista("lista"); };

  const exportRows = lista.map((c) => ({ Nombre: c.nombre, Prefijo: c.prefijo || "", Placa: c.placa || "", Telefono: c.telefono || "", Lavados: c.lavados || 0, Aceites: c.aceites || 0, Etapa: efTier(c) }));
  const onImport = (rws) => update((d) => { rws.forEach((r) => { const nombre = r.Nombre ?? r.nombre; if (!String(nombre || "").trim()) return; d.clientes.push({ id: uid(), nombre: String(nombre), prefijo: String(r.Prefijo || r.prefijo || "LP"), placa: String(r.Placa || r.placa || ""), telefono: String(r.Telefono || r.telefono || ""), lavados: Number(r.Lavados || 0) || 0, aceites: Number(r.Aceites || 0) || 0, estado: null, creado: Date.now() }); }); return d; });
  const pdf = () => print({ kind: "tabla", title: "Clientes", columns: ["Cliente", "Placa", "Teléfono", "Lavados", "Aceites", "Etapa"], rows: lista.map((c) => [c.nombre, placaFull(c), c.telefono || "—", String(c.lavados || 0), String(c.aceites || 0), efTier(c)]) });

  const VISTAS = [{ id: "reducida", icon: Rows3 }, { id: "lista", icon: LayoutGrid }, { id: "pipeline", icon: Columns3 }];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black tracking-tight uppercase">Clientes</h1>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-white border border-zinc-200 p-1">{VISTAS.map((v) => { const Ic = v.icon; return <button key={v.id} onClick={() => setVista(v.id)} className={`px-3 py-1.5 text-sm font-semibold rounded-md capitalize inline-flex items-center gap-1 ${vista === v.id ? "bg-zinc-950 text-yellow-400" : "text-zinc-600"}`}><Ic size={15} /> {v.id}</button>; })}</div>
          <button onClick={() => setEdit({})} className="inline-flex items-center gap-1 bg-yellow-400 text-zinc-950 font-bold px-3 py-2 rounded-lg text-sm"><Plus size={16} /> Nuevo</button>
        </div>
      </div>
      <DataToolbar base="clientes" rows={exportRows} widths={[22, 8, 14, 14, 9, 9, 14]} template={[{ Nombre: "Juan Pérez", Prefijo: "LP", Placa: "1234-ABC", Telefono: "70000000", Lavados: 0, Aceites: 0, Etapa: "" }]} onImport={onImport} onPdf={pdf} />
      <div className="relative"><Search size={16} className="absolute left-3 top-2.5 text-zinc-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o placa…" className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm" /></div>

      {vista === "lista" && (
        <div className="grid sm:grid-cols-2 gap-3">
          {lista.map((c) => <div key={c.id} ref={(el) => (refs.current[c.id] = el)} className={focusId === c.id ? "ring-2 ring-yellow-400 rounded-xl" : ""}><ClienteCard c={c} onAddLavado={() => addLavado(c)} onAddAceite={() => bump(c.id, "aceites", 1)} onSubAceite={() => bump(c.id, "aceites", -1)} onSubLavado={() => bump(c.id, "lavados", -1)} onEdit={() => setEdit(c)} onDel={() => delCliente(c.id)} /></div>)}
          {lista.length === 0 && <Empty>Sin clientes que coincidan.</Empty>}
        </div>
      )}

      {vista === "reducida" && (
        <div className="bg-white rounded-xl border border-zinc-200 divide-y divide-zinc-100">
          {lista.map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-yellow-50 cursor-pointer" onClick={() => openLista(c.id)}>
              <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="font-bold text-sm truncate">{c.nombre}</span><span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${TIER_COLOR[efTier(c)]}`}>{efTier(c)}</span></div><span className="text-[11px] font-mono text-zinc-400">{placaFull(c)}</span></div>
              <div className="text-center"><div className="font-black tabular-nums text-sm">{c.lavados || 0}</div><div className="text-[9px] text-zinc-400">lavados</div></div>
              <div className="text-center"><div className="font-black tabular-nums text-sm">{c.aceites || 0}</div><div className="text-[9px] text-zinc-400">aceite</div></div>
              <a onClick={(e) => e.stopPropagation()} href={waLink(c.telefono, `Hola ${c.nombre}, le saluda Lubricentro Tardío 🚗`)} target="_blank" rel="noreferrer" className="text-green-600"><MessageCircle size={18} /></a>
              <ChevronRight size={16} className="text-zinc-300" />
            </div>))}
          {lista.length === 0 && <Empty>Sin clientes que coincidan.</Empty>}
          <div className="px-3 py-2 text-[11px] text-zinc-400">Toca un cliente para abrir su ficha completa.</div>
        </div>
      )}

      {vista === "pipeline" && (
        <div className="flex gap-3 overflow-x-auto pb-3 -mx-1 px-1">
          {ESTADOS.map((est, ci) => { const items = lista.filter((c) => efTier(c) === est); return (
            <div key={est} className="bg-white rounded-xl border border-zinc-200 p-2 w-64 shrink-0">
              <div className={`text-xs font-bold px-2 py-1.5 rounded-md mb-2 flex items-center justify-between ${TIER_COLOR[est]}`}><span className="flex items-center gap-1">{est === "VIP" && <Crown size={13} />}{TIER_LABEL[est]}</span><span>{items.length}</span></div>
              <div className="text-[10px] text-zinc-400 px-1 mb-2">{est === "Nuevo" ? "Menos de 4 lavados y sin cambio de aceite." : est === "Recurrente" ? "4 lavados o 1 cambio → lavado de cortesía." : "12 lavados o más."}</div>
              <div className="space-y-2">
                {items.map((c) => (
                  <div key={c.id} className="border border-zinc-200 rounded-lg p-2">
                    <div className="font-semibold text-sm truncate">{c.nombre}</div>
                    <div className="text-[11px] text-zinc-400 font-mono">{placaFull(c)}</div>
                    <div className="text-[11px] tabular-nums text-zinc-500 mt-1">{c.lavados || 0} lav · {c.aceites || 0} ace</div>
                    <div className="flex items-center justify-between mt-2">
                      <button disabled={ci === 0} onClick={() => move(c.id, -1)} className="p-1 rounded border border-zinc-200 text-zinc-500 disabled:opacity-20"><ChevronLeft size={14} /></button>
                      <a href={waLink(c.telefono, `Hola ${c.nombre} 🚗`)} target="_blank" rel="noreferrer" className="text-green-600"><MessageCircle size={16} /></a>
                      <button disabled={ci === 2} onClick={() => move(c.id, 1)} className="p-1 rounded border border-zinc-200 text-zinc-500 disabled:opacity-20"><ChevronRight size={14} /></button>
                    </div>
                  </div>))}
                {items.length === 0 && <div className="text-[11px] text-zinc-300 px-1 py-2">Sin clientes aquí.</div>}
              </div>
            </div>); })}
        </div>
      )}

      {edit && <ClienteModal cliente={edit} onClose={() => setEdit(null)} onSave={(c) => { saveCliente(c); setEdit(null); }} />}
    </div>
  );
}

function PunchCard({ count, label, icon: Ic, onAdd, onSub, freeLabel }) {
  const prog = count % 4, disp = Math.floor(count / 4);
  return (
    <div className="bg-zinc-50 rounded-lg p-3 border border-zinc-200">
      <div className="flex items-center justify-between mb-2"><div className="flex items-center gap-1.5 text-xs font-bold text-zinc-700"><Ic size={14} /> {label}</div><span className="text-[11px] text-zinc-400 tabular-nums">{count} total</span></div>
      <div className="flex gap-1.5">{[0, 1, 2, 3].map((i) => <div key={i} className={`flex-1 h-7 rounded flex items-center justify-center ${i < prog ? "" : "bg-zinc-200"}`} style={i < prog ? { background: YELLOW } : {}}>{i < prog ? <Check size={14} className="text-zinc-950" strokeWidth={3} /> : <span className="text-[10px] text-zinc-400">{i + 1}</span>}</div>)}</div>
      {disp > 0 && <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-green-700"><Gift size={13} /> {disp} {freeLabel} de cortesía</div>}
      <div className="flex gap-1 mt-2"><button onClick={onAdd} className="flex-1 text-xs font-bold bg-zinc-900 text-white rounded py-1">+1</button><button onClick={onSub} className="px-2 text-xs font-bold border border-zinc-300 rounded py-1">−1</button></div>
    </div>
  );
}
function ClienteCard({ c, onAddLavado, onAddAceite, onSubAceite, onSubLavado, onEdit, onDel }) {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
      <div className="flex border-b border-zinc-100 bg-zinc-50">
        <div className="flex-1 text-center py-2"><div className="text-2xl font-black tabular-nums leading-none">{c.lavados || 0}</div><div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Lavados totales</div></div>
        <div className="flex-1 text-center py-2 border-l border-zinc-100"><div className="text-2xl font-black tabular-nums leading-none">{c.aceites || 0}</div><div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Cambios aceite</div></div>
      </div>
      <div className="p-3 flex items-start justify-between">
        <div className="min-w-0"><div className="flex items-center gap-2"><span className="font-bold truncate">{c.nombre}</span><span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${TIER_COLOR[efTier(c)]}`}>{efTier(c)}</span></div><div className="text-xs text-zinc-500 mt-0.5"><span className="inline-block font-mono bg-zinc-100 border border-zinc-200 rounded px-1.5 py-0.5">{placaFull(c)}</span></div><div className="text-xs text-zinc-500 mt-1 flex items-center gap-1"><Phone size={12} /> {c.telefono || "—"}</div></div>
        <div className="flex gap-1"><button onClick={onEdit} className="p-1.5 text-zinc-400 hover:text-zinc-900"><Pencil size={15} /></button><button onClick={onDel} className="p-1.5 text-zinc-400 hover:text-red-600"><Trash2 size={15} /></button></div>
      </div>
      <a href={waLink(c.telefono, `Hola ${c.nombre}, le saluda Lubricentro Tardío 🚗`)} target="_blank" rel="noreferrer" className="mx-3 mb-3 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-lg py-2"><MessageCircle size={16} /> WhatsApp</a>
      <div className="grid grid-cols-2 gap-2 p-3 pt-0"><PunchCard count={c.lavados || 0} label="Lavados" icon={Car} freeLabel="lavada" onAdd={onAddLavado} onSub={onSubLavado} /><PunchCard count={c.aceites || 0} label="Cambios aceite" icon={Droplets} freeLabel="cambio" onAdd={onAddAceite} onSub={onSubAceite} /></div>
    </div>
  );
}
function ClienteModal({ cliente, onClose, onSave }) {
  const [f, setF] = useState({ nombre: "", prefijo: "LP", placa: "", telefono: "", ...cliente });
  return (
    <Modal title={cliente.id ? "Editar cliente" : "Nuevo cliente"} onClose={onClose}>
      <Field label="Nombre"><input className={inp} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
      <div className="grid grid-cols-3 gap-2"><Field label="Prefijo"><select className={inp} value={f.prefijo} onChange={(e) => setF({ ...f, prefijo: e.target.value })}>{DEPARTAMENTOS.map((d) => <option key={d.c} value={d.c}>{d.c} · {d.n}</option>)}</select></Field><div className="col-span-2"><Field label="Placa"><input className={inp + " font-mono uppercase"} placeholder="1234-ABC" value={f.placa} onChange={(e) => setF({ ...f, placa: e.target.value.toUpperCase() })} /></Field></div></div>
      <Field label="Teléfono / WhatsApp"><input className={inp} placeholder="70012345" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></Field>
      {f.telefono && <a href={waLink(f.telefono, `Hola ${f.nombre || ""}, le saluda Lubricentro Tardío 🚗`)} target="_blank" rel="noreferrer" className="mb-3 flex items-center justify-center gap-2 bg-green-500 text-white font-bold text-sm rounded-lg py-2"><MessageCircle size={16} /> Probar enlace de WhatsApp</a>}
      <p className="text-[11px] text-zinc-400 mb-2">La etapa se asigna automáticamente, pero puedes moverla manualmente en la vista Pipeline.</p>
      <SaveBar onClose={onClose} onSave={() => f.nombre.trim() && onSave(f)} />
    </Modal>
  );
}

/* ============================ PRODUCTOS ============================ */
function Productos({ db, update, print }) {
  const [edit, setEdit] = useState(null);
  const cats = useMemo(() => Array.from(new Set([...(db.categoriasProd || CATS_PROD), ...db.productos.map((p) => p.cat)])), [db]);
  const save = (p, nuevaCat) => update((d) => { if (nuevaCat) { d.categoriasProd = Array.from(new Set([...(d.categoriasProd || CATS_PROD), nuevaCat])); p = { ...p, cat: nuevaCat }; } if (p.id) d.productos = d.productos.map((x) => x.id === p.id ? p : x); else d.productos.push({ ...p, id: uid() }); return d; });
  const del = (id) => update((d) => { d.productos = d.productos.filter((x) => x.id !== id); return d; });
  const exportRows = db.productos.map((p) => ({ Producto: p.nombre, Categoria: p.cat, Precio: p.precio }));
  const onImport = (rws) => update((d) => { rws.forEach((r) => { const nombre = r.Producto ?? r.producto ?? r.Nombre; if (!String(nombre || "").trim()) return; const cat = String(r.Categoria || r.categoria || "Aceites"); d.categoriasProd = Array.from(new Set([...(d.categoriasProd || CATS_PROD), cat])); d.productos.push({ id: uid(), nombre: String(nombre), cat, precio: Number(r.Precio || r.precio || 0) || 0 }); }); return d; });
  const pdf = () => print({ kind: "tabla", title: "Productos", columns: ["Producto", "Categoría", "Precio"], rows: db.productos.map((p) => [p.nombre, p.cat, bs(p.precio)]) });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-black tracking-tight uppercase">Productos</h1><button onClick={() => setEdit({})} className="inline-flex items-center gap-1 bg-yellow-400 text-zinc-950 font-bold px-3 py-2 rounded-lg text-sm"><Plus size={16} /> Nuevo</button></div>
      <DataToolbar base="productos" rows={exportRows} widths={[34, 20, 12]} template={[{ Producto: "Aceite ejemplo (L)", Categoria: "Aceites", Precio: 50 }]} onImport={onImport} onPdf={pdf} />
      {cats.map((cat) => { const items = db.productos.filter((p) => p.cat === cat); if (items.length === 0 && !(db.categoriasProd || CATS_PROD).includes(cat)) return null; return (
        <div key={cat}><div className="flex items-center gap-2 text-sm font-bold text-zinc-600 mb-2"><Filter size={15} /> {cat}</div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">{items.map((p) => <div key={p.id} className="bg-white rounded-lg border border-zinc-200 p-3 flex items-center justify-between"><div className="min-w-0"><div className="font-semibold text-sm truncate">{p.nombre}</div><div className="font-black text-lg tabular-nums" style={{ color: "#a16207" }}>{bs(p.precio)}</div></div><div className="flex gap-1"><button onClick={() => setEdit(p)} className="p-1.5 text-zinc-400 hover:text-zinc-900"><Pencil size={15} /></button><button onClick={() => del(p.id)} className="p-1.5 text-zinc-400 hover:text-red-600"><Trash2 size={15} /></button></div></div>)}{items.length === 0 && <div className="text-xs text-zinc-400 py-2">Sin productos en esta categoría.</div>}</div></div>); })}
      {edit && <ProductoModal p={edit} cats={cats} onClose={() => setEdit(null)} onSave={(p, nc) => { save(p, nc); setEdit(null); }} />}
    </div>
  );
}
function ProductoModal({ p, cats, onClose, onSave }) {
  const [f, setF] = useState({ nombre: "", cat: cats[0] || "Aceites", precio: 0, ...p });
  const [nuevaCat, setNuevaCat] = useState(""); const esNueva = f.cat === "__new__";
  return (
    <Modal title={p.id ? "Editar producto" : "Nuevo producto"} onClose={onClose}>
      <Field label="Nombre"><input className={inp} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
      <Field label="Categoría"><select className={inp} value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}>{cats.map((c) => <option key={c} value={c}>{c}</option>)}<option value="__new__">➕ Nueva categoría…</option></select></Field>
      {esNueva && <Field label="Nombre de la nueva categoría"><input className={inp} placeholder="Ej: Aditivos, Llantas…" value={nuevaCat} onChange={(e) => setNuevaCat(e.target.value)} /></Field>}
      <Field label="Precio (Bs)"><input type="number" className={inp} value={f.precio} onChange={(e) => setF({ ...f, precio: Number(e.target.value) })} /></Field>
      <SaveBar onClose={onClose} onSave={() => { if (!f.nombre.trim()) return; if (esNueva) { if (!nuevaCat.trim()) return; onSave({ ...f, cat: nuevaCat.trim() }, nuevaCat.trim()); } else onSave(f); }} />
    </Modal>
  );
}

/* ============================ SERVICIOS ============================ */
function Servicios({ db, update, print }) {
  const [edit, setEdit] = useState(null);
  const save = (s) => update((d) => { if (s.id) d.servicios = d.servicios.map((x) => x.id === s.id ? s : x); else d.servicios.push({ ...s, id: uid() }); return d; });
  const del = (id) => update((d) => { d.servicios = d.servicios.filter((x) => x.id !== id); return d; });
  const grupos = [{ key: "lavado", label: "Servicio de Lavado", icon: Car }, { key: "aceite", label: "Cambio de Aceite", icon: Droplets }];
  const exportRows = db.servicios.map((s) => ({ Servicio: s.nombre, Tipo: s.cat, Precio: s.precio }));
  const onImport = (rws) => update((d) => { rws.forEach((r) => { const nombre = r.Servicio ?? r.servicio ?? r.Nombre; if (!String(nombre || "").trim()) return; const tipo = String(r.Tipo || r.tipo || "lavado").toLowerCase().includes("acei") ? "aceite" : "lavado"; d.servicios.push({ id: uid(), nombre: String(nombre), cat: tipo, precio: Number(r.Precio || r.precio || 0) || 0 }); }); return d; });
  const pdf = () => print({ kind: "tabla", title: "Servicios", columns: ["Servicio", "Tipo", "Precio"], rows: db.servicios.map((s) => [s.nombre, s.cat === "aceite" ? "Cambio de aceite" : "Lavado", bs(s.precio)]) });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-black tracking-tight uppercase">Servicios</h1><button onClick={() => setEdit({})} className="inline-flex items-center gap-1 bg-yellow-400 text-zinc-950 font-bold px-3 py-2 rounded-lg text-sm"><Plus size={16} /> Nuevo</button></div>
      <DataToolbar base="servicios" rows={exportRows} widths={[30, 12, 12]} template={[{ Servicio: "Lavado ejemplo", Tipo: "lavado", Precio: 50 }]} onImport={onImport} onPdf={pdf} />
      {grupos.map((g) => { const items = db.servicios.filter((s) => s.cat === g.key); const Ic = g.icon; return (
        <div key={g.key}><div className="flex items-center gap-2 text-sm font-bold text-zinc-600 mb-2"><Ic size={15} /> {g.label}</div><div className="bg-white rounded-xl border border-zinc-200 divide-y divide-zinc-100">{items.map((s) => <div key={s.id} className="flex items-center justify-between px-3 py-2.5"><span className="font-semibold text-sm">{s.nombre}</span><div className="flex items-center gap-2"><span className="font-black tabular-nums">{bs(s.precio)}</span><button onClick={() => setEdit(s)} className="p-1.5 text-zinc-400 hover:text-zinc-900"><Pencil size={15} /></button><button onClick={() => del(s.id)} className="p-1.5 text-zinc-400 hover:text-red-600"><Trash2 size={15} /></button></div></div>)}{items.length === 0 && <div className="text-xs text-zinc-400 px-3 py-3">Sin servicios.</div>}</div></div>); })}
      {edit && <ServicioModal s={edit} onClose={() => setEdit(null)} onSave={(s) => { save(s); setEdit(null); }} />}
    </div>
  );
}
function ServicioModal({ s, onClose, onSave }) {
  const [f, setF] = useState({ nombre: "", cat: "lavado", precio: 0, ...s });
  return (
    <Modal title={s.id ? "Editar servicio" : "Nuevo servicio"} onClose={onClose}>
      <Field label="Nombre"><input className={inp} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
      <Field label="Tipo"><select className={inp} value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}><option value="lavado">Lavado</option><option value="aceite">Cambio de aceite</option></select></Field>
      <Field label="Precio (Bs)"><input type="number" className={inp} value={f.precio} onChange={(e) => setF({ ...f, precio: Number(e.target.value) })} /></Field>
      <SaveBar onClose={onClose} onSave={() => f.nombre.trim() && onSave(f)} />
    </Modal>
  );
}

/* ============================ TICKETS ============================ */
function Tickets({ db, update, celebrate, print }) {
  const [build, setBuild] = useState(false);
  const guardar = (ticket) => {
    const cli = db.clientes.find((c) => c.id === ticket.clienteId);
    const lav = ticket.items.filter((i) => i.tipo === "servicio" && i.cat === "lavado").reduce((s, i) => s + i.cantidad, 0);
    if (cli && lav > 0 && Math.floor(((cli.lavados || 0) + lav) / 4) > Math.floor((cli.lavados || 0) / 4)) celebrate();
    update((d) => { d.tickets.push({ ...ticket, id: uid(), fecha: Date.now() }); if (ticket.clienteId) { const ace = ticket.items.filter((i) => i.tipo === "servicio" && i.cat === "aceite").reduce((s, i) => s + i.cantidad, 0); d.clientes = d.clientes.map((c) => c.id === ticket.clienteId ? { ...c, lavados: (c.lavados || 0) + lav, aceites: (c.aceites || 0) + ace } : c); } return d; });
  };
  const addCliente = (data) => { const id = uid(); update((d) => { d.clientes.push({ ...data, id, lavados: 0, aceites: 0, estado: null, creado: Date.now() }); return d; }); return id; };
  const del = (id) => update((d) => { d.tickets = d.tickets.filter((t) => t.id !== id); return d; });
  const cartaPDF = (t) => print({ kind: "ticket", ...t });
  const exportRows = db.tickets.map((t) => ({ Fecha: new Date(t.fecha).toLocaleString("es-BO"), Cliente: t.clienteNombre, Lavador: t.trabajadorNombre, Detalle: t.items.map((i) => `${i.cantidad}x ${i.nombre}`).join("; "), Total: t.total }));
  const pdf = () => print({ kind: "tabla", title: "Tickets", columns: ["Fecha", "Cliente", "Lavador", "Total"], rows: db.tickets.slice().sort((a, b) => b.fecha - a.fecha).map((t) => [new Date(t.fecha).toLocaleDateString("es-BO"), t.clienteNombre, t.trabajadorNombre || "—", bs(t.total)]) });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-black tracking-tight uppercase">Tickets</h1><button onClick={() => setBuild(true)} className="inline-flex items-center gap-1 bg-yellow-400 text-zinc-950 font-bold px-3 py-2 rounded-lg text-sm"><Plus size={16} /> Nuevo ticket</button></div>
      <div className="flex flex-wrap gap-2"><button onClick={() => exportXlsx("tickets-tardio.xlsx", "tickets", exportRows, [20, 22, 16, 40, 12])} className={tbBtn}><FileSpreadsheet size={15} className="text-green-600" /> Exportar Excel</button><button onClick={pdf} className={tbBtn}><FileText size={15} className="text-red-600" /> Listado PDF</button></div>
      <div className="space-y-2">
        {db.tickets.slice().sort((a, b) => b.fecha - a.fecha).map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-zinc-200 p-3">
            <div className="flex items-start justify-between"><div><div className="font-bold">{t.clienteNombre}</div><div className="text-[11px] text-zinc-400">{new Date(t.fecha).toLocaleString("es-BO")} · Lavador: {t.trabajadorNombre || "—"}</div></div><div className="text-right"><div className="font-black text-lg tabular-nums">{bs(t.total)}</div></div></div>
            <div className="mt-2 flex flex-wrap gap-1">{t.items.map((i) => <span key={i.id} className="text-[11px] bg-zinc-100 border border-zinc-200 rounded px-1.5 py-0.5">{i.cantidad}× {i.nombre}</span>)}</div>
            <div className="mt-3 flex gap-2"><button onClick={() => cartaPDF(t)} className="inline-flex items-center gap-1 border border-zinc-300 rounded-lg px-3 py-1.5 text-xs font-bold"><FileText size={14} className="text-red-600" /> Exportar a PDF</button><button onClick={() => del(t.id)} className="text-xs text-zinc-400 hover:text-red-600 ml-auto">Eliminar</button></div>
          </div>))}
        {db.tickets.length === 0 && <Empty>No hay tickets todavía.</Empty>}
      </div>
      {build && <TicketBuilder db={db} onClose={() => setBuild(false)} onSave={(t) => { guardar(t); setBuild(false); }} onPDF={cartaPDF} addCliente={addCliente} />}
    </div>
  );
}
function TicketBuilder({ db, onClose, onSave, onPDF, addCliente }) {
  const [clienteId, setClienteId] = useState("");
  const [cq, setCq] = useState(""); const [open, setOpen] = useState(false);
  const [trabajadorId, setTrabajadorId] = useState(db.trabajadores[0]?.id || "");
  const [items, setItems] = useState([]); const [picker, setPicker] = useState("servicios");
  const [nuevoCli, setNuevoCli] = useState(false);
  const cliente = db.clientes.find((c) => c.id === clienteId);
  const trabajador = db.trabajadores.find((w) => w.id === trabajadorId);
  const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const matches = db.clientes.filter((c) => (c.nombre + " " + placaFull(c)).toLowerCase().includes(cq.toLowerCase())).slice(0, 6);
  const addItem = (it, tipo) => setItems((p) => [...p, { id: uid(), tipo, cat: it.cat, nombre: it.nombre, subtitulo: "", cantidad: 1, precio: it.precio }]);
  const setLine = (id, campo, val) => setItems((p) => p.map((i) => i.id === id ? { ...i, [campo]: val } : i));
  const delLine = (id) => setItems((p) => p.filter((i) => i.id !== id));
  const ticketObj = { clienteId, clienteNombre: cliente?.nombre || "Cliente sin registrar", trabajadorId, trabajadorNombre: trabajador?.nombre || "", items, total };
  return (
    <Modal title="Nuevo ticket" onClose={onClose} wide>
      <div className="flex items-end gap-2">
        <div className="flex-1"><Field label="Cliente">
          {cliente ? (
            <div className="flex items-center justify-between border border-zinc-300 rounded-lg px-3 py-2"><span className="text-sm font-semibold">{cliente.nombre} <span className="font-mono text-zinc-400">· {placaFull(cliente)}</span></span><button onClick={() => { setClienteId(""); setCq(""); }} className="text-zinc-400 hover:text-red-600"><X size={16} /></button></div>
          ) : (
            <div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-zinc-400" /><input className={inp + " pl-9"} placeholder="Buscar cliente por nombre o placa…" value={cq} onChange={(e) => { setCq(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} />
              {open && cq && <div className="absolute z-10 left-0 right-0 mt-1 bg-white border border-zinc-200 rounded-lg shadow-lg max-h-48 overflow-auto">{matches.map((c) => <button key={c.id} onClick={() => { setClienteId(c.id); setOpen(false); }} className="w-full text-left px-3 py-2 hover:bg-yellow-50 text-sm"><span className="font-semibold">{c.nombre}</span> <span className="font-mono text-zinc-400 text-xs">{placaFull(c)}</span></button>)}{matches.length === 0 && <div className="px-3 py-2 text-xs text-zinc-400">Sin coincidencias. Usa “+ Nuevo” para registrarlo.</div>}</div>}
            </div>)}
        </Field></div>
        <button onClick={() => setNuevoCli(true)} className="mb-3 inline-flex items-center gap-1 bg-zinc-950 text-yellow-400 font-bold px-3 py-2 rounded-lg text-sm whitespace-nowrap"><UserPlus size={16} /> Nuevo</button>
      </div>
      <Field label="Lavador asignado"><select className={inp} value={trabajadorId} onChange={(e) => setTrabajadorId(e.target.value)}>{db.trabajadores.map((w) => <option key={w.id} value={w.id}>{w.nombre}</option>)}</select></Field>
      <div className="mt-1"><div className="inline-flex rounded-lg bg-zinc-100 p-1 mb-2">{["servicios", "productos"].map((p) => <button key={p} onClick={() => setPicker(p)} className={`px-3 py-1 text-sm font-semibold rounded-md capitalize ${picker === p ? "bg-zinc-950 text-yellow-400" : "text-zinc-600"}`}>{p}</button>)}</div>
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-auto">{(picker === "servicios" ? db.servicios : db.productos).map((it) => <button key={it.id} onClick={() => addItem(it, picker === "servicios" ? "servicio" : "producto")} className="text-xs border border-zinc-300 rounded-full px-2.5 py-1 hover:border-yellow-400 hover:bg-yellow-50">+ {it.nombre} · {bs(it.precio)}</button>)}</div>
      </div>
      <div className="mt-3 border border-zinc-200 rounded-lg overflow-hidden">
        <div className="bg-zinc-50 text-[11px] font-bold text-zinc-500 px-3 py-1.5">Detalle</div>
        {items.length === 0 && <div className="text-xs text-zinc-400 px-3 py-4 text-center">Agrega servicios o productos arriba.</div>}
        {items.map((i) => (
          <div key={i.id} className="px-3 py-2 border-t border-zinc-100">
            <div className="flex items-center gap-2"><span className="text-sm font-medium flex-1 truncate">{i.nombre}</span><input type="number" min="1" value={i.cantidad} onChange={(e) => setLine(i.id, "cantidad", Math.max(1, Number(e.target.value)))} className="w-14 border border-zinc-200 rounded px-1 py-1 text-sm text-center" /><input type="number" value={i.precio} onChange={(e) => setLine(i.id, "precio", Number(e.target.value))} className="w-20 border border-zinc-200 rounded px-1 py-1 text-sm text-right" /><button onClick={() => delLine(i.id)} className="text-zinc-400 hover:text-red-600"><X size={15} /></button></div>
            <input value={i.subtitulo} onChange={(e) => setLine(i.id, "subtitulo", e.target.value)} placeholder="Subtítulo del detalle (opcional)…" className="mt-1 w-full text-xs border border-dashed border-zinc-200 rounded px-2 py-1 text-zinc-600" />
          </div>))}
        <div className="flex items-center justify-between px-3 py-2 bg-zinc-950 text-white"><span className="font-bold">TOTAL</span><span className="font-black text-lg tabular-nums text-yellow-400">{bs(total)}</span></div>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        <button disabled={items.length === 0} onClick={() => onPDF({ ...ticketObj, fecha: Date.now() })} className="inline-flex items-center gap-1 border border-zinc-300 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-40"><FileText size={16} className="text-red-600" /> PDF</button>
        {cliente && <a href={waLink(cliente.telefono, `Hola ${cliente.nombre}, su total en Lubricentro Tardío es ${bs(total)}. ¡Gracias!`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 bg-green-500 text-white font-bold rounded-lg px-3 py-2 text-sm"><MessageCircle size={16} /> Enviar</a>}
        <button onClick={onClose} className="flex-1 border border-zinc-300 rounded-lg py-2 font-bold text-sm">Cancelar</button>
        <button disabled={items.length === 0} onClick={() => onSave(ticketObj)} className="flex-1 bg-yellow-400 text-zinc-950 rounded-lg py-2 font-bold text-sm inline-flex items-center justify-center gap-1 disabled:opacity-40"><Save size={16} /> Guardar</button>
      </div>
      {nuevoCli && <ClienteModal cliente={{}} onClose={() => setNuevoCli(false)} onSave={(c) => { const id = addCliente(c); setClienteId(id); setNuevoCli(false); }} />}
    </Modal>
  );
}

/* ============================ PDF / Carta imprimible ============================ */
function PrintDocView({ doc, negocio }) {
  useEffect(() => { if (doc) { const t = setTimeout(() => window.print(), 80); return () => clearTimeout(t); } }, [doc?._k]);
  return (
    <div id="print-doc">
      {doc && doc.kind === "ticket" && (
        <div style={{ fontFamily: "system-ui, sans-serif", color: "#0A0A0A", padding: "8px 4px" }}>
          <div style={{ height: 10, ...stripe, borderRadius: 4 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 16, borderBottom: "3px solid #0A0A0A", paddingBottom: 10 }}><div><div style={{ fontSize: 26, fontWeight: 900, letterSpacing: -0.5, textTransform: "uppercase" }}>{negocio}</div><div style={{ fontSize: 12, color: "#555" }}>Lubricentro · Car Wash</div></div><div style={{ textAlign: "right", fontSize: 12 }}><div style={{ fontWeight: 800 }}>COMPROBANTE</div><div>{new Date(doc.fecha).toLocaleString("es-BO")}</div></div></div>
          <div style={{ display: "flex", justifyContent: "space-between", margin: "16px 0", fontSize: 13 }}><div><b>Cliente:</b> {doc.clienteNombre}</div><div><b>Atendido por:</b> {doc.trabajadorNombre || "—"}</div></div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}><thead><tr style={{ background: "#0A0A0A", color: "#FACC15" }}><th style={{ textAlign: "left", padding: "8px 10px" }}>Detalle</th><th style={{ textAlign: "center", padding: "8px 10px", width: 60 }}>Cant.</th><th style={{ textAlign: "right", padding: "8px 10px", width: 100 }}>P. Unit.</th><th style={{ textAlign: "right", padding: "8px 10px", width: 110 }}>Importe</th></tr></thead><tbody>{doc.items.map((i) => <tr key={i.id} style={{ borderBottom: "1px solid #e5e5e5" }}><td style={{ padding: "8px 10px" }}><div style={{ fontWeight: 600 }}>{i.nombre}</div>{i.subtitulo && <div style={{ fontSize: 11, color: "#666" }}>{i.subtitulo}</div>}</td><td style={{ textAlign: "center", padding: "8px 10px" }}>{i.cantidad}</td><td style={{ textAlign: "right", padding: "8px 10px" }}>{bs(i.precio)}</td><td style={{ textAlign: "right", padding: "8px 10px", fontWeight: 700 }}>{bs(i.precio * i.cantidad)}</td></tr>)}</tbody></table>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}><div style={{ background: "#FACC15", padding: "10px 18px", borderRadius: 8, fontWeight: 900, fontSize: 18 }}>TOTAL: {bs(doc.total)}</div></div>
          <div style={{ marginTop: 40, fontSize: 11, color: "#777", textAlign: "center" }}>Gracias por su preferencia · {negocio}</div>
        </div>
      )}
      {doc && doc.kind === "tabla" && (
        <div style={{ fontFamily: "system-ui, sans-serif", color: "#0A0A0A", padding: "8px 4px" }}>
          <div style={{ height: 10, ...stripe, borderRadius: 4 }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 16, borderBottom: "3px solid #0A0A0A", paddingBottom: 10 }}><div style={{ fontSize: 24, fontWeight: 900, textTransform: "uppercase" }}>{negocio}</div><div style={{ textAlign: "right" }}><div style={{ fontWeight: 800, fontSize: 14 }}>{doc.title}</div><div style={{ fontSize: 11, color: "#555" }}>{new Date().toLocaleString("es-BO")}</div></div></div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, marginTop: 14 }}><thead><tr style={{ background: "#0A0A0A", color: "#FACC15" }}>{doc.columns.map((c, i) => <th key={i} style={{ textAlign: i === 0 ? "left" : "right", padding: "7px 9px" }}>{c}</th>)}</tr></thead><tbody>{doc.rows.map((r, ri) => <tr key={ri} style={{ borderBottom: "1px solid #e9e9e9" }}>{r.map((cell, ci) => <td key={ci} style={{ textAlign: ci === 0 ? "left" : "right", padding: "7px 9px", fontWeight: ci === 0 ? 600 : 400 }}>{cell}</td>)}</tr>)}</tbody></table>
          <div style={{ marginTop: 30, fontSize: 11, color: "#777" }}>{doc.rows.length} registro(s) · {negocio}</div>
        </div>
      )}
    </div>
  );
}

/* ============================ TRABAJADORES ============================ */
function Trabajadores({ db, update, print }) {
  const [sub, setSub] = useState("lavadores");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black tracking-tight uppercase">Trabajadores</h1>
        <div className="inline-flex rounded-lg bg-white border border-zinc-200 p-1">{[{ id: "lavadores", l: "Lavadores", i: Droplets }, { id: "personal", l: "Personal", i: Briefcase }].map((s) => { const Ic = s.i; return <button key={s.id} onClick={() => setSub(s.id)} className={`px-3 py-1.5 text-sm font-semibold rounded-md inline-flex items-center gap-1 ${sub === s.id ? "bg-zinc-950 text-yellow-400" : "text-zinc-600"}`}><Ic size={15} /> {s.l}</button>; })}</div>
      </div>
      {sub === "lavadores" ? <Lavadores db={db} update={update} print={print} /> : <Personal db={db} update={update} print={print} />}
    </div>
  );
}

function Lavadores({ db, update, print }) {
  const [edit, setEdit] = useState(null);
  const [mov, setMov] = useState(null); // {wid, tipo}
  const [expand, setExpand] = useState(null);
  const [com, setCom] = useState(db.settings.comision);
  const [hoyA, hoyB] = dayRange(); const [semA, semB] = weekRange();
  const save = (w) => update((d) => { if (w.id) d.trabajadores = d.trabajadores.map((x) => x.id === w.id ? { ...x, ...w } : x); else d.trabajadores.push({ ...w, id: uid(), adelantos: [], cafeteria: [] }); return d; });
  const del = (id) => update((d) => { d.trabajadores = d.trabajadores.filter((x) => x.id !== id); return d; });
  const setComision = (v) => update((d) => { d.settings.comision = v; return d; });
  const addMov = (wid, tipo, monto, nota) => update((d) => { d.trabajadores = d.trabajadores.map((w) => w.id === wid ? { ...w, [tipo]: [...(w[tipo] || []), { id: uid(), monto: Number(monto) || 0, nota: nota || "", fecha: Date.now() }] } : w); return d; });
  const delMov = (wid, tipo, mid) => update((d) => { d.trabajadores = d.trabajadores.map((w) => w.id === wid ? { ...w, [tipo]: (w[tipo] || []).filter((m) => m.id !== mid) } : w); return d; });

  const stats = (w) => {
    const tk = db.tickets.filter((t) => t.trabajadorId === w.id && t.fecha >= semA && t.fecha <= semB);
    const servicios = tk.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.cantidad, 0), 0);
    const base = tk.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.precio * i.cantidad, 0), 0);
    const comision = base * db.settings.comision / 100;
    const adel = (w.adelantos || []).filter((m) => m.fecha >= semA && m.fecha <= semB).reduce((s, m) => s + m.monto, 0);
    const cafe = (w.cafeteria || []).filter((m) => m.fecha >= semA && m.fecha <= semB).reduce((s, m) => s + m.monto, 0);
    const hoyTk = db.tickets.filter((t) => t.trabajadorId === w.id && t.fecha >= hoyA && t.fecha <= hoyB);
    const hoyServ = hoyTk.reduce((s, t) => s + t.items.filter((i) => i.tipo === "servicio").reduce((x, i) => x + i.cantidad, 0), 0);
    return { servicios, base, comision, adel, cafe, neto: comision - adel - cafe, hoyServ };
  };
  const pdf = () => print({ kind: "tabla", title: "Lavadores · semana", columns: ["Lavador", "Servicios", "Comisión", "Adelantos", "Cafetería", "Neto"], rows: db.trabajadores.map((w) => { const s = stats(w); return [w.nombre, String(s.servicios), bs(s.comision), bs(s.adel), bs(s.cafe), bs(s.neto)]; }) });
  const onImport = (rws) => update((d) => { rws.forEach((r) => { const n = r.Nombre ?? r.nombre; if (!String(n || "").trim()) return; d.trabajadores.push({ id: uid(), nombre: String(n), adelantos: [], cafeteria: [] }); }); return d; });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DataToolbar base="lavadores" rows={db.trabajadores.map((w) => { const s = stats(w); return { Nombre: w.nombre, Servicios_sem: s.servicios, Comision: s.comision, Adelantos: s.adel, Cafeteria: s.cafe, Neto: s.neto }; })} widths={[20, 12, 12, 12, 12, 12]} template={[{ Nombre: "Nuevo lavador" }]} onImport={onImport} onPdf={pdf} />
        <button onClick={() => setEdit({})} className="inline-flex items-center gap-1 bg-yellow-400 text-zinc-950 font-bold px-3 py-2 rounded-lg text-sm"><Plus size={16} /> Nuevo lavador</button>
      </div>
      <div className="bg-zinc-950 text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div><div className="text-xs text-zinc-400 uppercase tracking-widest">Comisión a lavadores</div><div className="text-sm text-zinc-300">Porcentaje sobre los servicios realizados</div></div>
        <div className="flex items-center gap-2"><input type="number" value={com} onChange={(e) => setCom(Number(e.target.value))} onBlur={() => setComision(com)} className="w-20 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-yellow-400 font-black text-xl text-center" /><span className="text-yellow-400 font-black text-xl">%</span></div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {db.trabajadores.map((w) => { const s = stats(w); const exp = expand === w.id; return (
          <div key={w.id} className="bg-white rounded-xl border border-zinc-200 p-4">
            <div className="flex items-start justify-between"><div className="flex items-center gap-2"><div className="h-10 w-10 rounded-full bg-zinc-950 text-yellow-400 flex items-center justify-center font-black">{w.nombre.charAt(0)}</div><div className="font-bold">{w.nombre}</div></div><div className="flex gap-1"><button onClick={() => setEdit(w)} className="p-1.5 text-zinc-400 hover:text-zinc-900"><Pencil size={15} /></button><button onClick={() => del(w.id)} className="p-1.5 text-zinc-400 hover:text-red-600"><Trash2 size={15} /></button></div></div>
            <div className="grid grid-cols-3 gap-2 mt-3"><Box label="Hoy serv." val={s.hoyServ} /><Box label="Semana serv." val={s.servicios} /><Box label="Comisión sem." val={bs(s.comision)} /></div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <Box label="Adelantos" val={bs(s.adel)} neg={s.adel > 0} /><Box label="Cafetería" val={bs(s.cafe)} neg={s.cafe > 0} /><Box label="Neto a pagar" val={bs(s.neto)} hi />
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <button onClick={() => setMov({ wid: w.id, tipo: "adelantos" })} className={tbBtn}><Wallet size={14} /> Adelanto</button>
              <button onClick={() => setMov({ wid: w.id, tipo: "cafeteria" })} className={tbBtn}><Coffee size={14} /> Cafetería</button>
              <button onClick={() => setExpand(exp ? null : w.id)} className="text-xs font-bold text-zinc-500 ml-auto">{exp ? "Ocultar" : "Ver movimientos"}</button>
            </div>
            {exp && (
              <div className="mt-2 border-t border-zinc-100 pt-2 space-y-1">
                {[...(w.adelantos || []).map((m) => ({ ...m, t: "adelantos" })), ...(w.cafeteria || []).map((m) => ({ ...m, t: "cafeteria" }))].sort((a, b) => b.fecha - a.fecha).map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs"><span className="flex items-center gap-1 text-zinc-600">{m.t === "adelantos" ? <Wallet size={12} /> : <Coffee size={12} />}{m.nota || (m.t === "adelantos" ? "Adelanto" : "Cafetería")} · {new Date(m.fecha).toLocaleDateString("es-BO")}</span><span className="flex items-center gap-2"><b className="text-red-600">−{bs(m.monto)}</b><button onClick={() => delMov(w.id, m.t, m.id)} className="text-zinc-300 hover:text-red-600"><X size={13} /></button></span></div>))}
                {(w.adelantos || []).length + (w.cafeteria || []).length === 0 && <div className="text-[11px] text-zinc-400">Sin movimientos esta semana.</div>}
              </div>)}
          </div>); })}
      </div>
      {edit && <TrabajadorModal w={edit} onClose={() => setEdit(null)} onSave={(w) => { save(w); setEdit(null); }} />}
      {mov && <MovModal info={mov} onClose={() => setMov(null)} onSave={(monto, nota) => { addMov(mov.wid, mov.tipo, monto, nota); setMov(null); }} />}
    </div>
  );
}
function MovModal({ info, onClose, onSave }) {
  const [monto, setMonto] = useState(""); const [nota, setNota] = useState("");
  const esAdel = info.tipo === "adelantos";
  return (
    <Modal title={esAdel ? "Registrar adelanto" : "Consumo en cafetería"} onClose={onClose}>
      <Field label="Monto (Bs)"><input type="number" autoFocus className={inp} value={monto} onChange={(e) => setMonto(e.target.value)} /></Field>
      <Field label="Nota (opcional)"><input className={inp} placeholder={esAdel ? "Ej: adelanto quincena" : "Ej: almuerzo, refrescos"} value={nota} onChange={(e) => setNota(e.target.value)} /></Field>
      <p className="text-[11px] text-zinc-400 mb-2">Se descuenta del neto a pagar de la semana.</p>
      <SaveBar onClose={onClose} onSave={() => Number(monto) > 0 && onSave(monto, nota)} />
    </Modal>
  );
}
function TrabajadorModal({ w, onClose, onSave }) { const [f, setF] = useState({ nombre: "", ...w }); return <Modal title={w.id ? "Editar lavador" : "Nuevo lavador"} onClose={onClose}><Field label="Nombre"><input className={inp} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field><SaveBar onClose={onClose} onSave={() => f.nombre.trim() && onSave(f)} /></Modal>; }

function Personal({ db, update, print }) {
  const [edit, setEdit] = useState(null);
  const save = (p) => update((d) => { if (p.id) d.personal = d.personal.map((x) => x.id === p.id ? p : x); else d.personal.push({ ...p, id: uid() }); return d; });
  const del = (id) => update((d) => { d.personal = d.personal.filter((x) => x.id !== id); return d; });
  const total = db.personal.reduce((s, p) => s + (Number(p.sueldoBase) || 0), 0);
  const onImport = (rws) => update((d) => { rws.forEach((r) => { const n = r.Nombre ?? r.nombre; if (!String(n || "").trim()) return; let cat = String(r.Categoria || r.categoria || "Personal general"); if (!PERSONAL_CATS.includes(cat)) cat = "Personal general"; d.personal.push({ id: uid(), nombre: String(n), categoria: cat, sueldoBase: Number(r.SueldoBase || r.Sueldo || r.sueldoBase || 0) || 0 }); }); return d; });
  const pdf = () => print({ kind: "tabla", title: "Personal · planilla", columns: ["Nombre", "Categoría", "Sueldo base"], rows: db.personal.map((p) => [p.nombre, p.categoria, bs(p.sueldoBase)]) });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <DataToolbar base="personal" rows={db.personal.map((p) => ({ Nombre: p.nombre, Categoria: p.categoria, SueldoBase: p.sueldoBase }))} widths={[22, 26, 14]} template={[{ Nombre: "Nombre ejemplo", Categoria: "Personal general", SueldoBase: 2362 }]} onImport={onImport} onPdf={pdf} />
        <button onClick={() => setEdit({})} className="inline-flex items-center gap-1 bg-yellow-400 text-zinc-950 font-bold px-3 py-2 rounded-lg text-sm"><Plus size={16} /> Nuevo</button>
      </div>
      <div className="bg-zinc-950 text-white rounded-xl p-4 flex items-center justify-between"><div className="text-xs text-zinc-400 uppercase tracking-widest">Planilla total · sueldos base</div><div className="text-yellow-400 font-black text-xl tabular-nums">{bs(total)}</div></div>
      {PERSONAL_CATS.map((cat) => { const items = db.personal.filter((p) => p.categoria === cat); return (
        <div key={cat}>
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-600 mb-2"><Briefcase size={15} /> {cat} <span className="text-zinc-400 font-normal">· {items.length}</span></div>
          <div className="bg-white rounded-xl border border-zinc-200 divide-y divide-zinc-100">
            {items.map((p) => <div key={p.id} className="flex items-center justify-between px-3 py-2.5"><div><div className="font-semibold text-sm">{p.nombre}</div><div className="text-[11px] text-zinc-400">Sueldo base</div></div><div className="flex items-center gap-2"><span className="font-black tabular-nums">{bs(p.sueldoBase)}</span><button onClick={() => setEdit(p)} className="p-1.5 text-zinc-400 hover:text-zinc-900"><Pencil size={15} /></button><button onClick={() => del(p.id)} className="p-1.5 text-zinc-400 hover:text-red-600"><Trash2 size={15} /></button></div></div>)}
            {items.length === 0 && <div className="text-xs text-zinc-400 px-3 py-3">Sin personal en esta categoría.</div>}
          </div>
        </div>); })}
      {edit && <PersonalModal p={edit} onClose={() => setEdit(null)} onSave={(p) => { save(p); setEdit(null); }} />}
    </div>
  );
}
function PersonalModal({ p, onClose, onSave }) {
  const [f, setF] = useState({ nombre: "", categoria: "Personal general", sueldoBase: 0, ...p });
  return (
    <Modal title={p.id ? "Editar personal" : "Nuevo personal"} onClose={onClose}>
      <Field label="Nombre"><input className={inp} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
      <Field label="Categoría"><select className={inp} value={f.categoria} onChange={(e) => setF({ ...f, categoria: e.target.value })}>{PERSONAL_CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Sueldo base (Bs)"><input type="number" className={inp} value={f.sueldoBase} onChange={(e) => setF({ ...f, sueldoBase: Number(e.target.value) })} /></Field>
      <SaveBar onClose={onClose} onSave={() => f.nombre.trim() && onSave(f)} />
    </Modal>
  );
}

/* ============================ Primitivas UI ============================ */
const inp = "w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400";
function Field({ label, children }) { return <label className="block mb-3"><span className="text-xs font-bold text-zinc-500 block mb-1">{label}</span>{children}</label>; }
function SaveBar({ onClose, onSave }) { return <div className="flex gap-2 mt-2"><button onClick={onClose} className="flex-1 border border-zinc-300 rounded-lg py-2 font-bold text-sm">Cancelar</button><button onClick={onSave} className="flex-1 bg-yellow-400 text-zinc-950 rounded-lg py-2 font-bold text-sm inline-flex items-center justify-center gap-1"><Check size={16} /> Guardar</button></div>; }
function Modal({ title, children, onClose, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative bg-white w-full ${wide ? "sm:max-w-xl" : "sm:max-w-md"} rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-auto`}>
        <div style={stripe} className="h-1.5 w-full" />
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100"><h3 className="font-black uppercase tracking-tight">{title}</h3><button onClick={onClose} className="text-zinc-400 hover:text-zinc-900"><X /></button></div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
function Box({ label, val, hi, neg }) { return <div className={`rounded-lg p-2 ${hi ? "bg-yellow-400 text-zinc-950" : neg ? "bg-red-50 border border-red-200" : "bg-zinc-50 border border-zinc-200"}`}><div className="text-[10px] font-bold opacity-70">{label}</div><div className={`font-black tabular-nums text-base ${neg && !hi ? "text-red-600" : ""}`}>{val}</div></div>; }
function Panel({ title, children, action }) { return <div className="bg-white rounded-xl border border-zinc-200 p-4"><div className="flex items-center justify-between mb-2"><h3 className="font-bold text-sm uppercase tracking-wide text-zinc-700">{title}</h3>{action}</div>{children}</div>; }
function Empty({ children }) { return <div className="text-sm text-zinc-400 bg-white border border-dashed border-zinc-300 rounded-xl p-6 text-center">{children}</div>; }
