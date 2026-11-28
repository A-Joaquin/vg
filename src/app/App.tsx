import { useState } from "react";
import {
  LayoutDashboard, Package2, Calendar, Shield, MessageSquare,
  BarChart2, Users, Bell, Search, ChevronRight, ChevronLeft,
  QrCode, Camera, Wrench, Clock, MapPin, Wifi, WifiOff,
  X, Menu, AlertCircle, FileText, Building2, RefreshCw,
  Filter, Check, ChevronDown, Plus, CheckCircle2, LogOut,
  Settings, User, ArrowLeft, Hash, Upload, Phone, Activity,
  MoreHorizontal, Star, Zap, Eye, Download, Stethoscope
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

// ─── Fechas: todo se calcula desde hoy, así el prototipo nunca se ve desactualizado ───

const HOY = new Date(); HOY.setHours(0, 0, 0, 0);
const ANIO = HOY.getFullYear();
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MESES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIAS_C = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DIAS_L = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
function dias(n: number) { const d = new Date(HOY); d.setDate(d.getDate() + n); return d; }
const dd = (n: number) => String(n).padStart(2, "0");
const fNum = (d: Date) => `${dd(d.getDate())}/${dd(d.getMonth() + 1)}/${d.getFullYear()}`;
const fCorta = (d: Date) => `${d.getDate()} ${MESES_C[d.getMonth()]} ${d.getFullYear()}`;
const fLarga = (d: Date) => `${cap(DIAS_L[d.getDay()])}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
// Semana laboral visible: la actual, o la siguiente si hoy es fin de semana
const LUNES = dias(HOY.getDay() === 0 ? 1 : HOY.getDay() === 6 ? 2 : 1 - HOY.getDay());
const SEMANA = [0, 1, 2, 3, 4].map(i => { const d = new Date(LUNES); d.setDate(d.getDate() + i); return d; });
const RANGO_SEMANA = SEMANA[0].getMonth() === SEMANA[4].getMonth()
  ? `del ${SEMANA[0].getDate()} al ${SEMANA[4].getDate()} de ${MESES[SEMANA[4].getMonth()]}, ${SEMANA[4].getFullYear()}`
  : `del ${SEMANA[0].getDate()} de ${MESES[SEMANA[0].getMonth()]} al ${SEMANA[4].getDate()} de ${MESES[SEMANA[4].getMonth()]}, ${SEMANA[4].getFullYear()}`;
const etiquetaDia = (d: Date) => `${DIAS_C[d.getDay()]} ${d.getDate()}`;

// Equipo de ejemplo principal (Ecógrafo DC-70): garantía de un año que vence en 18 días
const VENCE_DC70 = 18;
const INSTALACION_DC70 = dias(VENCE_DC70 - 365);
const CAMBIO_SONDA = dias(-105);
const ULTIMA_REVISION = dias(-17);

// ─── Datos de ejemplo (clientes ficticios) ────────────────────────────────────

const MONTHLY_DATA = [12, 15, 14, 18, 20, 17, 19, 22].map((p, i) => {
  const d = new Date(HOY.getFullYear(), HOY.getMonth() - 7 + i, 1);
  return { mes: cap(MESES_C[d.getMonth()]), preventivos: p, correctivos: [6, 9, 7, 10, 12, 9, 10, 13][i] };
});

const WEEK_EVENTS = [
  { dia: etiquetaDia(SEMANA[0]), items: [
    { hora: "09:00", nombre: "Mindray DC-70", cliente: "H. Central", color: "#1F3864", tipo: "Prev" },
    { hora: "14:00", nombre: "Codonics SL10", cliente: "H. Central", color: "#0E7C7B", tipo: "Corr" },
  ]},
  { dia: etiquetaDia(SEMANA[1]), items: [
    { hora: "10:30", nombre: "DrGem G-50", cliente: "C. del Valle", color: "#1F3864", tipo: "Prev" },
  ]},
  { dia: etiquetaDia(SEMANA[2]), items: [
    { hora: "08:00", nombre: "Mindray Z60", cliente: "H. Materno", color: "#F59E0B", tipo: "Cal" },
    { hora: "11:00", nombre: "Digiray Mammo", cliente: "Clínica Norte", color: "#1F3864", tipo: "Prev" },
    { hora: "15:30", nombre: "Mindray MX-700", cliente: "H. General", color: "#0E7C7B", tipo: "Corr" },
  ]},
  { dia: etiquetaDia(SEMANA[3]), items: [
    { hora: "09:30", nombre: "DrGem C100", cliente: "C. Sur", color: "#1F3864", tipo: "Prev" },
  ]},
  { dia: etiquetaDia(SEMANA[4]), items: [
    { hora: "10:00", nombre: "Mindray DC-70", cliente: "H. Regional", color: "#F59E0B", tipo: "Cal" },
    { hora: "13:00", nombre: "Simad BIS", cliente: "C. M. Andino", color: "#1F3864", tipo: "Prev" },
  ]},
];

const VENCIMIENTOS = [
  { equipo: "Ecógrafo Mindray DC-70", cliente: "Hospital Central", fecha: fNum(dias(VENCE_DC70)), estado: "amarillo", sucursal: "Cbba" },
  { equipo: "Rayos X DrGem G-50", cliente: "Clínica del Valle", fecha: fNum(dias(-5)), estado: "rojo", sucursal: "SC" },
  { equipo: "Monitor Mindray MX-700", cliente: "Hospital Materno", fecha: fNum(dias(33)), estado: "verde", sucursal: "LP" },
  { equipo: "Mamógrafo Digiray Mammo", cliente: "Clínica Norte", fecha: fNum(dias(-12)), estado: "rojo", sucursal: "Cbba" },
  { equipo: "Impresor Codonics SL10", cliente: "Hospital Central", fecha: fNum(dias(48)), estado: "verde", sucursal: "Cbba" },
];

const GARANTIAS = [
  { equipo: "Ecógrafo Mindray DC-70", serie: "MND-2023-001", cliente: "Hospital Central", sucursal: "Cochabamba", cobertura: "Garantía fabricante", vencimiento: fNum(dias(VENCE_DC70)), estado: "amarillo" },
  { equipo: "Rayos X DrGem G-50", serie: "DRG-2024-007", cliente: "Clínica del Valle", sucursal: "Santa Cruz", cobertura: "Contrato anual", vencimiento: fNum(dias(-5)), estado: "rojo" },
  { equipo: "Monitor Mindray MX-700", serie: "MNX-2024-012", cliente: "Hospital Materno", sucursal: "La Paz", cobertura: "Garantía extendida", vencimiento: fNum(dias(95)), estado: "verde" },
  { equipo: "Mamógrafo Digiray Mammo", serie: "DIG-2023-003", cliente: "Clínica Norte", sucursal: "Cochabamba", cobertura: "Contrato bianual", vencimiento: fNum(dias(-12)), estado: "rojo" },
  { equipo: "Impresor Codonics SL10", serie: "COD-2025-002", cliente: "Hospital Central", sucursal: "Cochabamba", cobertura: "Garantía fabricante", vencimiento: fNum(dias(48)), estado: "verde" },
  { equipo: "Ultrasonido Mindray Z60", serie: "MND-2024-015", cliente: "Hospital Regional", sucursal: "Oruro", cobertura: "Contrato anual", vencimiento: fNum(dias(140)), estado: "verde" },
  { equipo: "Arco C DrGem C100", serie: "DRG-2024-021", cliente: "Clínica Sur", sucursal: "La Paz", cobertura: "Garantía fabricante", vencimiento: fNum(dias(25)), estado: "amarillo" },
];

const KANBAN: Record<string, any[]> = {
  nuevo: [
    { id: "TK-0892", equipo: "Ecógrafo Mindray DC-70", serie: "MND-2023-001", cliente: "Hospital Central", prioridad: "alta", tecnico: null, tiempo: "2h", descripcion: "Sonda lineal no detectada al iniciar el sistema", sucursal: "Cochabamba" },
    { id: "TK-0893", equipo: "Monitor Mindray MX-700", serie: "MNX-2024-012", cliente: "Hospital Materno", prioridad: "media", tecnico: null, tiempo: "1h", descripcion: "Alarma de batería interna se activa constantemente", sucursal: "La Paz" },
  ],
  asignado: [
    { id: "TK-0889", equipo: "Rayos X DrGem G-50", serie: "DRG-2024-007", cliente: "Clínica del Valle", prioridad: "alta", tecnico: "Carlos Mamani", tiempo: "5h", descripcion: "Falla en generador de alto voltaje — equipo fuera de servicio", sucursal: "Santa Cruz" },
    { id: "TK-0890", equipo: "Mamógrafo Digiray", serie: "DIG-2023-003", cliente: "Clínica Norte", prioridad: "media", tecnico: "María Quispe", tiempo: "3h", descripcion: "Calibración de dosis de radiación necesaria", sucursal: "Cochabamba" },
  ],
  en_proceso: [
    { id: "TK-0885", equipo: "Ultrasonido Mindray Z60", serie: "MND-2024-015", cliente: "Hospital Central", prioridad: "baja", tecnico: "Roberto Chávez", tiempo: "8h", descripcion: "Actualización de firmware a versión 3.2.1", sucursal: "Cochabamba" },
  ],
  completado: [
    { id: "TK-0881", equipo: "Impresor Codonics SL10", serie: "COD-2025-002", cliente: "Hospital Central", prioridad: "media", tecnico: "Ana Flores", tiempo: "24h", descripcion: "Reemplazo de cabezal de impresión — daño mecánico", sucursal: "Cochabamba" },
    { id: "TK-0879", equipo: "Monitor Mindray MX-700", serie: "MNX-2024-012", cliente: "Clínica Norte", prioridad: "baja", tecnico: "Carlos Mamani", tiempo: "32h", descripcion: "Mantenimiento preventivo semestral completado", sucursal: "Cochabamba" },
  ],
};

const TECH_SERVICES = [
  { id: "SV-0445", equipo: "Ecógrafo Mindray DC-70", serie: "MND-2023-001", cliente: "Hospital Central", direccion: "Av. Principal #701, Cochabamba", hora: "09:00", tipo: "Preventivo", estado: "completado" },
  { id: "SV-0446", equipo: "Rayos X DrGem G-50", serie: "DRG-2024-007", cliente: "Clínica Norte", direccion: "Calle Sucre #234, Cochabamba", hora: "11:30", tipo: "Correctivo", estado: "en_camino" },
  { id: "SV-0447", equipo: "Monitor Mindray MX-700", serie: "MNX-2024-012", cliente: "Hospital General", direccion: "Av. Los Pinos s/n, Cochabamba", hora: "14:00", tipo: "Calibración", estado: "pendiente" },
];

type CalEv = { color: string; label: string };
const PREV = "#1F3864", CORR = "#0E7C7B", CALIB = "#F59E0B", VENC = "#EF4444";
// Eventos ubicados en días relativos a hoy; el calendario muestra los del mes actual
const EVENTOS_REL: [number, CalEv[]][] = [
  [-20, [{ color: PREV, label: "Prev · H. Central" }]],
  [-16, [{ color: CORR, label: "Corr · C. del Valle" }, { color: PREV, label: "Prev · Clínica Norte" }]],
  [-12, [{ color: VENC, label: "VENC · Clínica Norte" }]],
  [-9,  [{ color: CALIB, label: "Cal · H. Materno" }]],
  [-5,  [{ color: VENC, label: "VENC · C. del Valle" }, { color: CORR, label: "Corr · C. Sur" }]],
  [-2,  [{ color: PREV, label: "Prev · H. General" }]],
  [0,   [{ color: PREV, label: "Prev · H. Central" }, { color: CORR, label: "Corr · Clínica Norte" }]],
  [2,   [{ color: CALIB, label: "Cal · H. Regional" }]],
  [5,   [{ color: PREV, label: "Prev · C. del Valle" }]],
  [8,   [{ color: CORR, label: "Corr · H. Materno" }]],
  [12,  [{ color: PREV, label: "Prev · Clínica Norte" }]],
  [VENCE_DC70, [{ color: VENC, label: "VENC · H. Central" }]],
  [22,  [{ color: PREV, label: "Prev · C. Sur" }]],
];
const CAL_EVENTS: Record<number, CalEv[]> = {};
for (const [off, evs] of EVENTOS_REL) {
  const d = dias(off);
  if (d.getMonth() === HOY.getMonth() && d.getFullYear() === ANIO) CAL_EVENTS[d.getDate()] = [...(CAL_EVENTS[d.getDate()] ?? []), ...evs];
}
const ALERTAS_PROXIMAS = [
  { off: 0, equipo: "Mindray DC-70 · Preventivo", cliente: "H. Central", color: PREV, urgencia: "Hoy" },
  { off: 2, equipo: "Calibración Mindray DC-70", cliente: "H. Regional", color: CALIB, urgencia: "Próximo" },
  { off: 5, equipo: "DrGem G-50 · Preventivo", cliente: "C. del Valle", color: PREV, urgencia: "Programado" },
  { off: 12, equipo: "Digiray Mammo · Preventivo", cliente: "Clínica Norte", color: PREV, urgencia: "Programado" },
  { off: VENCE_DC70, equipo: "Garantía Ecógrafo DC-70", cliente: "H. Central", color: VENC, urgencia: "Vencimiento" },
].map(a => ({ ...a, fecha: dias(a.off) }));

const HISTORIAL_INTERVENCIONES = [
  { fecha: fCorta(ULTIMA_REVISION), tecnico: "Roberto Chávez", tipo: "Preventivo semestral", notas: "Limpieza de transductor, verificación de calibración. Sin anomalías.", estado: "completado" },
  { fecha: fCorta(CAMBIO_SONDA), tecnico: "Carlos Mamani", tipo: "Correctivo — reemplazo de sonda lineal", notas: "Sonda L38 presentaba imagen defectuosa. Reemplazada bajo garantía.", estado: "completado" },
  { fecha: fCorta(dias(-190)), tecnico: "Ana Flores", tipo: "Mantenimiento preventivo", notas: "Verificación eléctrica, actualización firmware v2.4.0, limpieza completa.", estado: "completado" },
  { fecha: fCorta(INSTALACION_DC70), tecnico: "Carlos Mamani", tipo: "Instalación y puesta en marcha", notas: "Instalación inicial. Capacitación al personal de imagen del hospital.", estado: "completado" },
];

// Fallas registradas durante la garantía, contadas por pieza a partir de los reportes de servicio
const FALLAS_PIEZA = [
  { pieza: "Sonda lineal L38", fallas: 2 },
  { pieza: "Fuente de poder", fallas: 1 },
  { pieza: "Panel de control", fallas: 0 },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

function semaphore(estado: string) {
  if (estado === "verde")    return { bg: "bg-emerald-100", text: "text-emerald-700", dot: "#10B981", label: "Vigente" };
  if (estado === "amarillo") return { bg: "bg-amber-100",   text: "text-amber-700",   dot: "#F59E0B", label: "Por vencer" };
  return                            { bg: "bg-red-100",     text: "text-red-700",     dot: "#EF4444", label: "Vencido" };
}

function prio(p: string) {
  if (p === "alta")  return { bg: "bg-red-100",   text: "text-red-700",   bar: "#EF4444", label: "Alta" };
  if (p === "media") return { bg: "bg-amber-100", text: "text-amber-700", bar: "#F59E0B", label: "Media" };
  return                    { bg: "bg-slate-100", text: "text-slate-500", bar: "#94A3B8", label: "Baja" };
}

function serviceEstado(e: string) {
  if (e === "completado") return { bg: "bg-emerald-100", text: "text-emerald-700", label: "Completado" };
  if (e === "en_camino")  return { bg: "bg-blue-100",   text: "text-blue-700",   label: "En camino" };
  return                         { bg: "bg-slate-100",  text: "text-slate-600",  label: "Pendiente" };
}

// Foto del equipo de ejemplo (ecógrafo)
function EquipoIlustracion({ className = "" }: { className?: string }) {
  // Foto: Pexels (licencia libre), guardada en public/fotos para funcionar sin internet
  return <img src="/fotos/ecografo.jpg" alt="Ecógrafo" className={`object-cover ${className}`} />;
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Chip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>{children}</span>;
}

function SemBadge({ estado }: { estado: string }) {
  const s = semaphore(estado);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

function PrioBadge({ prioridad }: { prioridad: string }) {
  const p = prio(prioridad);
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.bg} ${p.text}`}>{p.label}</span>;
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-card rounded-xl border border-border shadow-sm ${className}`}>{children}</div>;
}

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const initials = name.split(" ").map(w => w[0]).slice(0, 2).join("");
  const sz = size === "sm" ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";
  return (
    <div className={`${sz} rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold flex-shrink-0`}>
      {initials}
    </div>
  );
}

function KpiCard({ title, value, delta, icon, accentClass }: {
  title: string; value: string; delta: string; icon: React.ReactNode; accentClass: string;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wide break-words">{title}</p>
          <p className="text-3xl font-bold text-foreground mt-1.5 leading-none">{value}</p>
          <p className="text-xs text-muted-foreground mt-2">{delta}</p>
        </div>
        <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${accentClass}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

// ─── Admin Sidebar ─────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: "dashboard",   label: "Dashboard",    icon: LayoutDashboard },
  { id: "equipos",     label: "Equipos",      icon: Package2 },
  { id: "preventivos", label: "Preventivos",  icon: Calendar },
  { id: "garantias",   label: "Garantías",    icon: Shield },
  { id: "tickets",     label: "Mesa de Ayuda",icon: MessageSquare },
  { id: "reportes",    label: "Reportes",     icon: BarChart2 },
  { id: "usuarios",    label: "Usuarios",     icon: Users },
];

function AdminSidebar({ screen, setScreen, onChangeModule }: {
  screen: string;
  setScreen: (s: string) => void;
  onChangeModule: (m: string) => void;
}) {
  return (
    <aside className="w-60 flex-shrink-0 flex flex-col h-full" style={{ background: "#1F3864" }}>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#0E7C7B" }}>
            <Stethoscope size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">Clínico</p>
            <p className="text-white/50 text-[10px] mt-0.5">Empresa · Bolivia</p>
          </div>
        </div>
      </div>

      {/* Module selector */}
      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-white/40 text-[10px] uppercase tracking-widest mb-2">Módulo</p>
        <button
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-white text-xs"
          style={{ background: "rgba(255,255,255,0.12)" }}
          onClick={() => onChangeModule("selector")}
        >
          <span className="font-medium">Administrativo</span>
          <ChevronDown size={12} className="opacity-60" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const active = screen === item.id || (screen === "kardex" && item.id === "equipos");
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                active
                  ? "text-white border-l-2 pl-[10px]"
                  : "text-white/60 hover:text-white hover:bg-white/8"
              }`}
              style={active ? { background: "rgba(14,124,123,0.25)", borderColor: "#0E7C7B" } : {}}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/10 space-y-0.5">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white/50 hover:text-white text-sm transition-colors">
          <Settings size={15} />
          Configuración
        </button>
        <button
          onClick={() => onChangeModule("selector")}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white/50 hover:text-white text-sm transition-colors"
        >
          <LogOut size={15} />
          Salir
        </button>
      </div>
    </aside>
  );
}

// ─── Admin Header ──────────────────────────────────────────────────────────────

function AdminHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  return (
    <header className="h-14 bg-card border-b border-border flex items-center px-3 sm:px-6 gap-2 sm:gap-4 flex-shrink-0">
      {onMenuClick && (
        <button onClick={onMenuClick} className="lg:hidden w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-lg hover:bg-muted transition-colors" aria-label="Abrir menú">
          <Menu size={18} className="text-foreground" />
        </button>
      )}
      <div className="flex-1 flex items-center gap-3 max-w-md min-w-0">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full bg-muted rounded-lg pl-8 pr-4 py-2 text-sm outline-none border border-transparent focus:border-accent/40 focus:bg-card transition-all"
            placeholder="Buscar equipo, cliente, ticket..."
          />
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 ml-auto flex-shrink-0">
        <div className="hidden sm:flex items-center text-[11px] text-muted-foreground bg-muted px-2.5 py-1 rounded-full">Datos de ejemplo</div>
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          En línea
        </div>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
          <Bell size={17} className="text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
        </button>
        <div className="flex items-center gap-2.5 pl-3 border-l border-border">
          <Avatar name="Lucia Vargas" size="sm" />
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-foreground">Lucía Vargas</p>
            <p className="text-[10px] text-muted-foreground">Administradora</p>
          </div>
          <ChevronDown size={12} className="text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}

// ─── Screen 1: Dashboard ──────────────────────────────────────────────────────

function DashboardScreen({ onNavigate }: { onNavigate: (s: string) => void }) {
  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Semana {RANGO_SEMANA} · Cochabamba</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Filter size={13} /> Sucursal: Todas
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Download size={13} /> Exportar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Equipos Activos" value="247" delta="+12 instalados este mes" icon={<Package2 size={20} />} accentClass="bg-primary" />
        <KpiCard title="Mant. Vencidos" value="8" delta="Atención inmediata" icon={<AlertCircle size={20} />} accentClass="bg-red-500" />
        <KpiCard title="Tickets Abiertos" value="23" delta="5 de alta prioridad" icon={<MessageSquare size={20} />} accentClass="bg-accent" />
        <KpiCard title="Contratos/Vencer" value="12" delta="Próximos 30 días" icon={<Clock size={20} />} accentClass="bg-amber-500" />
      </div>

      {/* Calendar + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 [&>*]:min-w-0">
        <Card className="lg:col-span-3">
          <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-semibold text-sm text-foreground">Calendario Semanal · Mantenimientos Preventivos</h2>
            <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm inline-block bg-primary" /> Preventivo</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm inline-block bg-accent" /> Correctivo</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm inline-block bg-amber-500" /> Calibración</span>
            </div>
          </div>
          <div className="p-4 overflow-x-auto">
            <div className="grid grid-cols-5 gap-2 min-w-[480px]">
              {WEEK_EVENTS.map(day => (
                <div key={day.dia}>
                  <p className="text-[11px] font-semibold text-muted-foreground mb-2 text-center">{day.dia}</p>
                  <div className="space-y-1.5">
                    {day.items.map((ev, i) => (
                      <div
                        key={i}
                        className="rounded-lg p-2 text-white text-[10px] cursor-pointer hover:brightness-110 transition-all shadow-sm"
                        style={{ background: ev.color }}
                      >
                        <p className="font-semibold">{ev.hora}</p>
                        <p className="opacity-90 truncate mt-0.5">{ev.nombre}</p>
                        <p className="opacity-65 truncate">{ev.cliente}</p>
                      </div>
                    ))}
                    {day.items.length === 0 && (
                      <div className="rounded-lg p-2 border border-dashed border-border text-[10px] text-muted-foreground text-center py-4">—</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-sm text-foreground">Servicios por Mes</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">Últimos 8 meses · preventivos y correctivos</p>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={195}>
              <BarChart data={MONTHLY_DATA} margin={{ top: 4, right: 0, left: -22, bottom: 0 }} barSize={10}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF5" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 10, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #E8EDF5", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                  labelStyle={{ fontWeight: 600, color: "#1A2437" }}
                />
                <Bar dataKey="preventivos" name="Preventivos" fill="#1F3864" radius={[3, 3, 0, 0]} />
                <Bar dataKey="correctivos" name="Correctivos" fill="#0E7C7B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-5 mt-1">
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />Preventivos
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-sm bg-accent inline-block" />Correctivos
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Vencimientos Table */}
      <Card>
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-sm text-foreground">Próximos Vencimientos</h2>
          <button onClick={() => onNavigate("garantias")} className="text-xs text-accent hover:underline flex items-center gap-1 font-medium">
            Ver todos <ChevronRight size={12} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Equipo", "Cliente", "Sucursal", "Fecha de vencimiento", "Estado"].map(h => (
                  <th key={h} className="text-left p-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {VENCIMIENTOS.map((v, i) => (
                <tr
                  key={i}
                  className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors cursor-pointer group"
                  onClick={() => onNavigate("kardex")}
                >
                  <td className="p-3 text-sm font-medium text-foreground group-hover:text-accent transition-colors">{v.equipo}</td>
                  <td className="p-3 text-sm text-muted-foreground">{v.cliente}</td>
                  <td className="p-3"><Chip className="bg-secondary text-secondary-foreground">{v.sucursal}</Chip></td>
                  <td className="p-3 text-sm text-muted-foreground font-mono">{v.fecha}</td>
                  <td className="p-3"><SemBadge estado={v.estado} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Screen 2: Kardex Clínico ─────────────────────────────────────────────────

function KardexScreen({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState("historial");
  const TABS = ["historial", "garantia", "repuestos", "documentos"];
  const TAB_LABELS: Record<string, string> = {
    historial: "Historial de intervenciones",
    garantia: "Garantía y contrato",
    repuestos: "Repuestos utilizados",
    documentos: "Documentos adjuntos",
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <button onClick={onBack} className="hover:text-foreground transition-colors flex items-center gap-1">
          <ChevronLeft size={14} /> Equipos
        </button>
        <span>/</span>
        <span className="text-foreground font-medium">Ecógrafo Mindray DC-70</span>
      </div>

      {/* Equipment header card */}
      <Card className="overflow-hidden">
        <div className="p-5 flex gap-5 flex-wrap">
          {/* Device image */}
          <div className="w-40 h-40 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0 overflow-hidden border border-border">
            <EquipoIlustracion className="w-full h-full" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <Chip className="bg-secondary text-primary text-[11px] mb-2">Mindray</Chip>
                <h1 className="text-xl font-bold text-foreground">Ecógrafo DC-70</h1>
                <p className="text-sm text-muted-foreground mt-0.5">Ultrasonido diagnóstico premium</p>
              </div>
              <SemBadge estado="amarillo" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
              {[
                { label: "Número de serie", value: "MND-2023-001" },
                { label: "Modelo", value: "DC-70 Pro" },
                { label: "Año de fabricación", value: "2023" },
                { label: "Cliente asignado", value: "Hospital Central" },
                { label: "Ubicación", value: "Unidad de Imagen — Piso 2" },
                { label: "Fecha instalación", value: fNum(INSTALACION_DC70) },
              ].map(f => (
                <div key={f.label}>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{f.label}</p>
                  <p className="text-sm font-medium text-foreground mt-0.5">{f.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div className="w-24 h-24 border-2 border-border rounded-xl p-2 bg-white">
              <div className="w-full h-full" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 21 21'%3E%3Crect width='21' height='21' fill='white'/%3E%3Crect x='0' y='0' width='7' height='7' fill='%231F3864'/%3E%3Crect x='1' y='1' width='5' height='5' fill='white'/%3E%3Crect x='2' y='2' width='3' height='3' fill='%231F3864'/%3E%3Crect x='14' y='0' width='7' height='7' fill='%231F3864'/%3E%3Crect x='15' y='1' width='5' height='5' fill='white'/%3E%3Crect x='16' y='2' width='3' height='3' fill='%231F3864'/%3E%3Crect x='0' y='14' width='7' height='7' fill='%231F3864'/%3E%3Crect x='1' y='15' width='5' height='5' fill='white'/%3E%3Crect x='2' y='16' width='3' height='3' fill='%231F3864'/%3E%3Crect x='9' y='0' width='1' height='2' fill='%231F3864'/%3E%3Crect x='11' y='0' width='2' height='1' fill='%231F3864'/%3E%3Crect x='9' y='3' width='3' height='1' fill='%231F3864'/%3E%3Crect x='8' y='5' width='2' height='2' fill='%231F3864'/%3E%3Crect x='11' y='4' width='2' height='3' fill='%231F3864'/%3E%3Crect x='9' y='8' width='2' height='2' fill='%231F3864'/%3E%3Crect x='12' y='8' width='1' height='3' fill='%231F3864'/%3E%3Crect x='8' y='10' width='2' height='1' fill='%231F3864'/%3E%3Crect x='8' y='14' width='3' height='2' fill='%231F3864'/%3E%3Crect x='13' y='13' width='2' height='2' fill='%231F3864'/%3E%3Crect x='11' y='16' width='3' height='1' fill='%231F3864'/%3E%3Crect x='15' y='14' width='2' height='3' fill='%231F3864'/%3E%3Crect x='18' y='13' width='3' height='2' fill='%231F3864'/%3E%3Crect x='18' y='17' width='3' height='3' fill='%231F3864'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "contain",
              }} />
            </div>
            <p className="text-[10px] text-muted-foreground text-center">Escanear para<br />ver historial</p>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 sm:px-4 py-2.5 text-sm font-medium whitespace-nowrap flex-shrink-0 transition-all border-b-2 -mb-px ${
              tab === t
                ? "text-accent border-accent"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "historial" && (
        <div className="space-y-0">
          {HISTORIAL_INTERVENCIONES.map((item, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 size={14} className="text-white" />
                </div>
                {i < HISTORIAL_INTERVENCIONES.length - 1 && <div className="w-px flex-1 bg-border my-1" />}
              </div>
              <Card className="mb-3 flex-1 p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className="text-xs text-muted-foreground font-mono">{item.fecha}</p>
                    <p className="font-semibold text-sm text-foreground mt-0.5">{item.tipo}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Avatar name={item.tecnico} />
                      <span className="text-xs text-muted-foreground">{item.tecnico}</span>
                    </div>
                  </div>
                  <Chip className="bg-emerald-100 text-emerald-700">Completado</Chip>
                </div>
                <p className="text-sm text-muted-foreground mt-3 bg-muted rounded-lg p-3">{item.notas}</p>
                {i === 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <EquipoIlustracion className="w-full h-full" />
                    </div>
                    <p className="text-xs text-muted-foreground">1 fotografía adjunta</p>
                  </div>
                )}
              </Card>
            </div>
          ))}
        </div>
      )}

      {tab === "garantia" && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Garantía de fabricante</h3>
            <SemBadge estado="amarillo" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            {[
              { label: "Tipo de cobertura", value: "Garantía de fabricante" },
              { label: "Fecha de inicio", value: fNum(INSTALACION_DC70) },
              { label: "Fecha de vencimiento", value: fNum(dias(VENCE_DC70)) },
              { label: "Cobertura", value: "Piezas y mano de obra" },
              { label: "Proveedor", value: "Mindray Medical Int." },
              { label: "N° de contrato", value: "MND-GAR-2025-0088" },
            ].map(f => (
              <div key={f.label}>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{f.label}</p>
                <p className="text-sm font-medium text-foreground mt-1">{f.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-700 flex items-start gap-2">
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
            La garantía vence en {VENCE_DC70} días. Conviene coordinar con el fabricante la renovación o extensión del contrato.
          </div>
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
              <h4 className="font-semibold text-sm text-foreground">Fallas en garantía por pieza</h4>
              <span className="text-xs text-muted-foreground">Se cuentan solas con cada reporte de servicio</span>
            </div>
            <div className="space-y-2.5">
              {FALLAS_PIEZA.map(f => (
                <div key={f.pieza} className="flex items-center gap-3">
                  <span className="w-40 text-sm text-foreground">{f.pieza}</span>
                  <div className="flex gap-1 flex-1 max-w-[160px]">
                    {[0, 1, 2].map(i => (
                      <span key={i} className={`h-2 flex-1 rounded-full ${i < f.fallas ? (f.fallas >= 2 ? "bg-amber-500" : "bg-primary") : "bg-muted"}`} />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-muted-foreground w-16 text-right">{f.fallas} {f.fallas === 1 ? "falla" : "fallas"}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 p-3 rounded-lg bg-secondary text-sm text-primary flex items-start gap-2">
              <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
              La sonda lineal L38 falló 2 veces durante la garantía. Conviene gestionar el caso con el fabricante antes del vencimiento.
            </div>
          </div>
        </Card>
      )}

      {tab === "repuestos" && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {["Repuesto", "Código", "Cantidad", "Fecha", "Costo (USD)"].map(h => (
                    <th key={h} className="text-left p-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { repuesto: "Sonda lineal L38", codigo: "MND-PRB-L38", cantidad: 1, fecha: fCorta(CAMBIO_SONDA), costo: "2,400.00" },
                  { repuesto: "Cable de alimentación", codigo: "ACC-PWR-220", cantidad: 1, fecha: fCorta(ULTIMA_REVISION), costo: "45.00" },
                  { repuesto: "Gel conductor 5L", codigo: "ACC-GEL-5L", cantidad: 2, fecha: fCorta(ULTIMA_REVISION), costo: "28.00" },
                ].map((r, i) => (
                  <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 text-sm font-medium text-foreground">{r.repuesto}</td>
                    <td className="p-3 text-xs font-mono text-muted-foreground">{r.codigo}</td>
                    <td className="p-3 text-sm text-muted-foreground">{r.cantidad}</td>
                    <td className="p-3 text-sm text-muted-foreground">{r.fecha}</td>
                    <td className="p-3 text-sm font-medium text-foreground">${r.costo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "documentos" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { nombre: "Manual de usuario DC-70", tipo: "PDF", tamaño: "12.4 MB" },
            { nombre: "Certificado de calibración", tipo: "PDF", tamaño: "1.2 MB" },
            { nombre: "Contrato de garantía", tipo: "PDF", tamaño: "0.8 MB" },
            { nombre: "Acta de instalación", tipo: "PDF", tamaño: "0.3 MB" },
          ].map((d, i) => (
            <Card key={i} className="p-4 flex items-center gap-3 cursor-pointer hover:border-accent/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                <FileText size={18} className="text-red-600" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{d.nombre}</p>
                <p className="text-[11px] text-muted-foreground">{d.tipo} · {d.tamaño}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Screen 2a: Lista de equipos ─────────────────────────────────────────────

const EQUIPOS = [
  { id: "MND-2023-001", foto: "/fotos/ecografo.jpg", nombre: "Ecógrafo DC-70 Pro", marca: "Mindray", tipo: "Ultrasonido", cliente: "Hospital Central", ubicacion: "Imagen · Piso 2", estado: "operativo", prox: 0, garantia: "amarillo", ficha: true },
  { id: "DRG-2024-007", foto: "/fotos/rayosx.jpg", nombre: "Rayos X G-50", marca: "DrGem", tipo: "Radiología", cliente: "Clínica del Valle", ubicacion: "Rayos X · PB", estado: "fuera", prox: 5, garantia: "rojo", ficha: false },
  { id: "MNX-2024-012", foto: "/fotos/monitor.jpg", nombre: "Monitor MX-700", marca: "Mindray", tipo: "Monitoreo", cliente: "Hospital Materno", ubicacion: "UTI · Cama 4", estado: "mantenimiento", prox: 8, garantia: "verde", ficha: false },
  { id: "DIG-2023-003", foto: "/fotos/mamografo.jpg", nombre: "Mamógrafo Mammo", marca: "Digiray", tipo: "Radiología", cliente: "Clínica Norte", ubicacion: "Mamografía", estado: "operativo", prox: 12, garantia: "rojo", ficha: false },
  { id: "COD-2025-002", foto: "/fotos/impresora.jpg", nombre: "Impresora SL10", marca: "Codonics", tipo: "Imagen", cliente: "Hospital Central", ubicacion: "Imagen · Piso 2", estado: "operativo", prox: 20, garantia: "verde", ficha: false },
  { id: "MND-2024-015", foto: "/fotos/ultrasonido.jpg", nombre: "Ultrasonido Z60", marca: "Mindray", tipo: "Ultrasonido", cliente: "Hospital Regional", ubicacion: "Consultorio 3", estado: "operativo", prox: 2, garantia: "verde", ficha: false },
  { id: "DRG-2024-021", foto: "/fotos/arcoc.jpg", nombre: "Arco C C100", marca: "DrGem", tipo: "Radiología", cliente: "Clínica Sur", ubicacion: "Quirófano 1", estado: "operativo", prox: 26, garantia: "amarillo", ficha: false },
  { id: "SMD-2024-004", foto: "/fotos/bis.jpg", nombre: "Monitor BIS", marca: "Simad", tipo: "Monitoreo", cliente: "C. M. Andino", ubicacion: "Quirófano 2", estado: "operativo", prox: 15, garantia: "verde", ficha: false },
];
const ESTADO_EQ: Record<string, { label: string; cls: string }> = {
  operativo: { label: "Operativo", cls: "bg-emerald-100 text-emerald-700" },
  mantenimiento: { label: "En mantenimiento", cls: "bg-amber-100 text-amber-700" },
  fuera: { label: "Fuera de servicio", cls: "bg-red-100 text-red-700" },
};
function IconoTipo({ tipo }: { tipo: string }) {
  const I = tipo === "Monitoreo" ? Activity : tipo === "Radiología" ? Zap : tipo === "Imagen" ? FileText : Stethoscope;
  return <div className="w-full h-full flex items-center justify-center bg-secondary"><I size={26} className="text-primary/60" /></div>;
}

function EquiposListScreen({ onOpen }: { onOpen: () => void }) {
  const [vista, setVista] = useState<"tarjetas" | "lista">("tarjetas");
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("todos");
  const [aviso, setAviso] = useState(false);
  const lista = EQUIPOS.filter(e =>
    (estado === "todos" || e.estado === estado) &&
    `${e.nombre} ${e.marca} ${e.cliente} ${e.id}`.toLowerCase().includes(q.toLowerCase()));
  const abrir = (e: typeof EQUIPOS[number]) => { if (e.ficha) onOpen(); else { setAviso(true); setTimeout(() => setAviso(false), 2500); } };
  const prox = (n: number) => n === 0 ? "hoy" : `en ${n} días · ${fCorta(dias(n))}`;
  const kpis = [
    { label: "Equipos registrados", n: 247, cls: "text-foreground" },
    { label: "Operativos", n: 237, cls: "text-emerald-600" },
    { label: "En mantenimiento", n: 7, cls: "text-amber-600" },
    { label: "Fuera de servicio", n: 3, cls: "text-red-600" },
  ];
  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Equipos</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Equipos instalados en clientes</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#1F3864" }}>
          <Plus size={14} /> Registrar equipo
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map(k => (
          <Card key={k.label} className="p-4">
            <p className={`text-2xl font-bold ${k.cls}`}>{k.n}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{k.label}</p>
          </Card>
        ))}
      </div>

      <Card className="p-3 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por equipo, marca, cliente o serie..."
            className="w-full bg-muted rounded-lg pl-8 pr-3 py-2 text-sm outline-none border border-transparent focus:border-accent/40" />
        </div>
        <select value={estado} onChange={e => setEstado(e.target.value)} className="text-xs border border-border rounded-lg px-3 py-2 bg-card text-foreground outline-none">
          <option value="todos">Todos los estados</option>
          <option value="operativo">Operativos</option>
          <option value="mantenimiento">En mantenimiento</option>
          <option value="fuera">Fuera de servicio</option>
        </select>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {(["tarjetas", "lista"] as const).map(v => (
            <button key={v} onClick={() => setVista(v)} className={`px-3 py-2 text-xs font-medium flex items-center gap-1.5 ${vista === v ? "bg-primary text-white" : "bg-card text-muted-foreground hover:bg-muted"}`}>
              {v === "tarjetas" ? <LayoutDashboard size={13} /> : <Menu size={13} />}{v === "tarjetas" ? "Tarjetas" : "Lista"}
            </button>
          ))}
        </div>
      </Card>

      {aviso && (
        <div className="p-3 rounded-lg bg-secondary text-sm text-primary flex items-center gap-2">
          <AlertCircle size={15} /> En esta demostración solo el Ecógrafo DC-70 tiene su ficha completa.
        </div>
      )}

      {vista === "tarjetas" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {lista.map(e => (
            <button key={e.id} onClick={() => abrir(e)}
              className={`text-left bg-card rounded-xl border overflow-hidden transition-all ${e.ficha ? "border-accent/60 shadow-md hover:shadow-lg hover:-translate-y-0.5" : "border-border hover:shadow-md"}`}>
              <div className="h-36 relative">
                <img src={e.foto} alt={e.nombre} loading="lazy" className="w-full h-full object-cover" />
                <span className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${ESTADO_EQ[e.estado].cls}`}>{ESTADO_EQ[e.estado].label}</span>
                <span className="absolute top-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/90 text-primary">{e.marca}</span>
              </div>
              <div className="p-3.5">
                <p className="font-semibold text-sm text-foreground leading-tight">{e.nombre}</p>
                <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{e.id}</p>
                <div className="mt-2.5 space-y-1 text-xs text-muted-foreground">
                  <p className="flex items-center gap-1.5"><Building2 size={12} />{e.cliente}</p>
                  <p className="flex items-center gap-1.5"><MapPin size={12} />{e.ubicacion}</p>
                  <p className="flex items-center gap-1.5"><Calendar size={12} />Preventivo {prox(e.prox)}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                  <SemBadge estado={e.garantia} />
                  {e.ficha && <span className="text-xs font-semibold text-accent flex items-center gap-1">Ver ficha <ChevronRight size={13} /></span>}
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-2.5 font-semibold">Equipo</th><th className="px-4 py-2.5 font-semibold">Cliente</th>
                  <th className="px-4 py-2.5 font-semibold">Estado</th><th className="px-4 py-2.5 font-semibold">Próximo preventivo</th>
                  <th className="px-4 py-2.5 font-semibold">Garantía</th><th />
                </tr>
              </thead>
              <tbody>
                {lista.map(e => (
                  <tr key={e.id} onClick={() => abrir(e)} className={`border-t border-border cursor-pointer ${e.ficha ? "bg-accent/5 hover:bg-accent/10" : "hover:bg-muted/40"}`}>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"><img src={e.foto} alt={e.nombre} loading="lazy" className="w-full h-full object-cover" /></div>
                        <div><p className="font-medium text-foreground">{e.marca} {e.nombre}</p><p className="text-[11px] font-mono text-muted-foreground">{e.id}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{e.cliente}<p className="text-[11px]">{e.ubicacion}</p></td>
                    <td className="px-4 py-2.5"><Chip className={ESTADO_EQ[e.estado].cls}>{ESTADO_EQ[e.estado].label}</Chip></td>
                    <td className="px-4 py-2.5 text-muted-foreground">{prox(e.prox)}</td>
                    <td className="px-4 py-2.5"><SemBadge estado={e.garantia} /></td>
                    <td className="px-4 py-2.5 text-right">{e.ficha && <ChevronRight size={15} className="text-accent inline" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {lista.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">Ningún equipo coincide con la búsqueda.</p>}
    </div>
  );
}

// ─── Screen 3: Preventivos Calendar ──────────────────────────────────────────

const TIPO_EV: Record<string, string> = { [PREV]: "Preventivo", [CORR]: "Correctivo", [CALIB]: "Calibración", [VENC]: "Vencimiento" };

function eventosDelMes(anio: number, mes: number) {
  const r: Record<number, CalEv[]> = {};
  for (const [off, evs] of EVENTOS_REL) {
    const d = dias(off);
    if (d.getMonth() === mes && d.getFullYear() === anio) r[d.getDate()] = [...(r[d.getDate()] ?? []), ...evs];
  }
  return r;
}

function PreventivosScreen() {
  const [vista, setVista] = useState(() => new Date(ANIO, HOY.getMonth(), 1));
  const [sel, setSel] = useState<number | null>(HOY.getDate());
  const anio = vista.getFullYear(), mes = vista.getMonth();
  const eventos = eventosDelMes(anio, mes);
  const esMesActual = anio === ANIO && mes === HOY.getMonth();
  const inicio = new Date(anio, mes, 1).getDay();
  const totalDias = new Date(anio, mes + 1, 0).getDate();
  const celdas: (number | null)[] = [...Array(inicio).fill(null), ...Array.from({ length: totalDias }, (_, i) => i + 1)];
  while (celdas.length % 7) celdas.push(null);
  const mover = (n: number) => { setVista(new Date(anio, mes + n, 1)); setSel(null); };
  const irHoy = () => { setVista(new Date(ANIO, HOY.getMonth(), 1)); setSel(HOY.getDate()); };
  const delMes = Object.values(eventos).flat();
  const resumen = [PREV, CORR, CALIB, VENC].map(c => ({ color: c, label: TIPO_EV[c], n: delMes.filter(e => e.color === c).length }));
  const delDia = sel ? eventos[sel] ?? [] : [];

  return (
    <div className="p-4 sm:p-6 flex flex-col lg:flex-row gap-4 max-w-[1400px] mx-auto">
      <Card className="flex-1 flex flex-col min-w-0">
        <div className="p-4 border-b border-border flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <button onClick={() => mover(-1)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors" aria-label="Mes anterior">
              <ChevronLeft size={16} className="text-muted-foreground" />
            </button>
            <h2 className="font-bold text-base text-foreground w-36 text-center">{cap(MESES[mes])} {anio}</h2>
            <button onClick={() => mover(1)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors" aria-label="Mes siguiente">
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
            {!esMesActual && (
              <button onClick={irHoy} className="ml-1 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors">Hoy</button>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select className="text-xs border border-border rounded-lg px-3 py-1.5 bg-card text-foreground outline-none">
              <option>Todas las sucursales</option>
              <option>Cochabamba</option>
              <option>La Paz</option>
              <option>Santa Cruz</option>
            </select>
            <select className="text-xs border border-border rounded-lg px-3 py-1.5 bg-card text-foreground outline-none">
              <option>Todos los técnicos</option>
              <option>Carlos Mamani</option>
              <option>Roberto Chávez</option>
              <option>Ana Flores</option>
            </select>
          </div>
        </div>

        {/* Resumen del mes */}
        <div className="px-4 pt-3 flex flex-wrap gap-2">
          {resumen.map(r => (
            <span key={r.label} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: `${r.color}14`, color: r.color }}>
              <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
              {r.n} {r.label.toLowerCase()}{r.n === 1 ? "" : "s"}
            </span>
          ))}
        </div>

        <div className="p-2 sm:p-4">
          <div className="grid grid-cols-7 mb-1">
            {DIAS_C.map(d => (
              <div key={d} className="text-center text-[11px] font-semibold text-muted-foreground uppercase tracking-wide py-2">
                <span className="sm:hidden">{d.charAt(0)}</span><span className="hidden sm:inline">{d}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {celdas.map((dia, idx) => {
              if (!dia) return <div key={`v-${idx}`} className="min-h-[52px] sm:min-h-[96px]" />;
              const evs = eventos[dia] ?? [];
              const esHoy = esMesActual && dia === HOY.getDate();
              const finDeSemana = idx % 7 === 0 || idx % 7 === 6;
              return (
                <button
                  key={dia}
                  onClick={() => setSel(dia)}
                  className={`min-h-[52px] sm:min-h-[96px] p-1 sm:p-1.5 rounded-lg border text-left transition-all flex flex-col ${
                    sel === dia ? "border-accent bg-accent/5" : finDeSemana ? "border-transparent bg-muted/40 hover:border-border" : "border-transparent hover:border-border hover:bg-muted/40"
                  }`}
                >
                  <span className={`text-xs font-semibold inline-flex w-6 h-6 items-center justify-center rounded-full ${
                    esHoy ? "bg-primary text-white" : sel === dia ? "text-accent" : "text-foreground"
                  }`}>{dia}</span>
                  {/* Teléfono: puntos */}
                  <div className="flex gap-0.5 mt-1 sm:hidden">
                    {evs.map((ev, i) => <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: ev.color }} />)}
                  </div>
                  {/* Tableta y computadora: etiquetas */}
                  <div className="hidden sm:flex flex-col gap-0.5 mt-1 w-full">
                    {evs.slice(0, 2).map((ev, i) => (
                      <span key={i} className="text-[10px] leading-tight truncate rounded px-1.5 py-0.5 border-l-2" style={{ background: `${ev.color}14`, borderColor: ev.color, color: ev.color }}>
                        {ev.label.split(" · ")[1] ?? ev.label}
                      </span>
                    ))}
                    {evs.length > 2 && <span className="text-[10px] text-muted-foreground px-1">+{evs.length - 2} más</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="w-full lg:w-72 flex flex-col gap-3">
        <Card className="p-4">
          <h3 className="font-semibold text-sm text-foreground">
            {sel ? `${sel} de ${MESES[mes]}` : "Elija un día"}
            {esMesActual && sel === HOY.getDate() && <span className="ml-2 text-[10px] font-semibold text-primary bg-secondary px-2 py-0.5 rounded-full align-middle">Hoy</span>}
          </h3>
          {sel && delDia.length === 0 && <p className="text-xs text-muted-foreground mt-2">Sin servicios programados.</p>}
          <div className="space-y-2 mt-3">
            {delDia.map((ev, i) => (
              <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-lg border-l-4 bg-muted/40" style={{ borderColor: ev.color }}>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: ev.color }}>{TIPO_EV[ev.color]}</p>
                  <p className="text-xs text-foreground mt-0.5">{ev.label.split(" · ")[1] ?? ev.label}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-semibold text-sm text-foreground mb-3">Próximos 30 días</h3>
          <div className="space-y-2.5">
            {ALERTAS_PROXIMAS.map((a, i) => (
              <div key={i} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted/40 transition-colors">
                <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: a.color }} />
                <div>
                  <p className="text-xs font-medium text-foreground leading-tight">{a.equipo}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{a.cliente}</p>
                  <Chip className={`mt-1 text-[9px] ${a.urgencia.includes("Venc") ? "bg-red-100 text-red-700" : "bg-secondary text-primary"}`}>
                    {a.urgencia} · {a.fecha.getDate()} {MESES_C[a.fecha.getMonth()]}
                  </Chip>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Screen 4: Tickets Kanban ─────────────────────────────────────────────────

const COLUMNS = [
  { id: "nuevo",      label: "Nuevo",      dot: "#94A3B8" },
  { id: "asignado",   label: "Asignado",   dot: "#3B82F6" },
  { id: "en_proceso", label: "En proceso", dot: "#F59E0B" },
  { id: "completado", label: "Completado", dot: "#10B981" },
];

function TicketsScreen() {
  const [selected, setSelected] = useState<any>(KANBAN.asignado[0]);

  const MESSAGES = [
    { autor: "Lucía Vargas", texto: "Ticket asignado a Carlos Mamani. Prioridad alta.", hora: "13:24", tipo: "sistema" },
    { autor: "Carlos Mamani", texto: "Confirmo recepción. Partiré al sitio mañana a las 08:00. El generador requiere revisión física.", hora: "14:05", tipo: "tecnico" },
    { autor: "Lucía Vargas", texto: "OK. Llevar herramientas de calibración HV. Repuesto en stock: GEN-DRGEM-HV-07.", hora: "14:12", tipo: "admin" },
  ];

  return (
    <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-56px)] lg:overflow-hidden">
      {/* Kanban board */}
      <div className="flex-1 p-4 sm:p-5 overflow-x-auto min-w-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-bold text-foreground">Mesa de Ayuda — Tickets</h1>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 transition-all">
            <Plus size={14} /> Nuevo ticket
          </button>
        </div>
        <div className="flex gap-3 min-w-[740px] lg:h-[calc(100%-48px)]">
          {COLUMNS.map(col => {
            const tickets = KANBAN[col.id] ?? [];
            return (
              <div key={col.id} className="flex-1 flex flex-col min-w-[200px]">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full" style={{ background: col.dot }} />
                  <span className="text-sm font-semibold text-foreground">{col.label}</span>
                  <span className="ml-auto text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{tickets.length}</span>
                </div>
                <div className="space-y-2.5 overflow-y-auto flex-1">
                  {tickets.map(t => (
                    <div
                      key={t.id}
                      onClick={() => setSelected(t)}
                      className={`bg-card rounded-xl border p-3.5 cursor-pointer transition-all shadow-sm hover:shadow-md ${
                        selected?.id === t.id ? "border-accent shadow-md" : "border-border hover:border-accent/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[11px] font-mono text-muted-foreground">#{t.id}</span>
                        <PrioBadge prioridad={t.prioridad} />
                      </div>
                      <p className="text-sm font-semibold text-foreground leading-tight">{t.equipo}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{t.cliente}</p>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{t.descripcion}</p>
                      <div className="flex items-center justify-between mt-3">
                        {t.tecnico ? (
                          <div className="flex items-center gap-1.5">
                            <Avatar name={t.tecnico} />
                            <span className="text-[10px] text-muted-foreground">{t.tecnico.split(" ")[0]}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground italic">Sin asignar</span>
                        )}
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock size={10} />{t.tiempo}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-border bg-card flex flex-col overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-border flex items-start justify-between">
            <div>
              <span className="text-[11px] font-mono text-muted-foreground">#{selected.id}</span>
              <h3 className="font-bold text-sm text-foreground mt-0.5">{selected.equipo}</h3>
              <p className="text-xs text-muted-foreground">{selected.cliente} · {selected.sucursal}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          </div>

          <div className="p-4 border-b border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Prioridad</span>
              <PrioBadge prioridad={selected.prioridad} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Técnico</span>
              <span className="text-xs font-medium text-foreground">{selected.tecnico ?? "Sin asignar"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Tiempo</span>
              <span className="text-xs font-medium text-foreground">{selected.tiempo} transcurrido</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">N° serie</span>
              <span className="text-xs font-mono text-muted-foreground">{selected.serie}</span>
            </div>
          </div>

          <div className="p-4 border-b border-border">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Descripción</p>
            <p className="text-sm text-foreground">{selected.descripcion}</p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Historial</p>
            {MESSAGES.map((m, i) => (
              <div key={i} className={`rounded-xl p-3 text-xs ${m.tipo === "sistema" ? "bg-muted text-muted-foreground italic" : "bg-secondary"}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-foreground">{m.autor}</span>
                  <span className="text-muted-foreground">{m.hora}</span>
                </div>
                <p>{m.texto}</p>
              </div>
            ))}
          </div>

          {/* Reply */}
          <div className="p-3 border-t border-border">
            <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
              <input className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" placeholder="Escribir mensaje..." />
              <button className="text-accent hover:text-accent/80 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Screen 5: Garantías Semáforo ─────────────────────────────────────────────

function GarantiasScreen() {
  const [filterCliente, setFilterCliente] = useState("Todos");
  const [filterSucursal, setFilterSucursal] = useState("Todas");
  const [filterEstado, setFilterEstado] = useState("Todos");

  const filtered = GARANTIAS.filter(g => {
    const okC = filterCliente === "Todos" || g.cliente.includes(filterCliente);
    const okS = filterSucursal === "Todas" || g.sucursal === filterSucursal;
    const okE = filterEstado === "Todos" || g.estado === filterEstado;
    return okC && okS && okE;
  });

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Semáforo de Garantías y Contratos</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} registros · actualizado hoy</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:bg-muted transition-colors">
            <Download size={13} /> Exportar
          </button>
        </div>
      </div>

      {/* Summary badges */}
      <div className="flex gap-3 flex-wrap">
        {[
          { label: "Vigentes", count: GARANTIAS.filter(g => g.estado === "verde").length, color: "bg-emerald-100 text-emerald-700" },
          { label: "Por vencer", count: GARANTIAS.filter(g => g.estado === "amarillo").length, color: "bg-amber-100 text-amber-700" },
          { label: "Vencidos", count: GARANTIAS.filter(g => g.estado === "rojo").length, color: "bg-red-100 text-red-700" },
        ].map(s => (
          <div key={s.label} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${s.color}`}>
            <span className="text-xl font-bold">{s.count}</span> {s.label}
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card className="p-3 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Filter size={13} /> Filtros:
        </div>
        {[
          { label: "Sucursal", value: filterSucursal, onChange: setFilterSucursal, options: ["Todas", "Cochabamba", "La Paz", "Santa Cruz", "Oruro"] },
          { label: "Estado", value: filterEstado, onChange: setFilterEstado, options: ["Todos", "verde", "amarillo", "rojo"] },
        ].map(f => (
          <select
            key={f.label}
            value={f.value}
            onChange={e => f.onChange(e.target.value)}
            className="text-xs border border-border rounded-lg px-3 py-2 bg-card text-foreground outline-none focus:border-accent/40 transition-colors"
          >
            {f.options.map(o => <option key={o} value={o}>{f.label === "Estado" && o !== "Todos" ? semaphore(o).label : o}</option>)}
          </select>
        ))}
        {(filterSucursal !== "Todas" || filterEstado !== "Todos") && (
          <button
            onClick={() => { setFilterSucursal("Todas"); setFilterEstado("Todos"); }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={12} /> Limpiar
          </button>
        )}
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {["Equipo", "N° Serie", "Cliente", "Sucursal", "Tipo de cobertura", "Vencimiento", "Estado"].map(h => (
                <th key={h} className="text-left p-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((g, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                <td className="p-3 text-sm font-medium text-foreground">{g.equipo}</td>
                <td className="p-3 text-xs font-mono text-muted-foreground">{g.serie}</td>
                <td className="p-3 text-sm text-muted-foreground">{g.cliente}</td>
                <td className="p-3"><Chip className="bg-secondary text-primary">{g.sucursal}</Chip></td>
                <td className="p-3 text-sm text-muted-foreground">{g.cobertura}</td>
                <td className="p-3 text-sm font-mono text-muted-foreground">{g.vencimiento}</td>
                <td className="p-3"><SemBadge estado={g.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-muted-foreground">No se encontraron registros con los filtros aplicados.</div>
        )}
      </Card>
    </div>
  );
}

// ─── Screen 6: Reportes ───────────────────────────────────────────────────────

function ReportesScreen() {
  const kpis = [
    { titulo: "Preventivos cumplidos a tiempo", valor: "92 %", nota: "46 de 50 programados", color: "#0E7C7B" },
    { titulo: "Tiempo promedio de respuesta", valor: "6 h 40 min", nota: "desde el reporte hasta la llegada", color: "#1F3864" },
    { titulo: "Órdenes de servicio cerradas", valor: "41", nota: "con informe entregado al cliente", color: "#1F3864" },
    { titulo: "Equipos operativos", valor: "96 %", nota: "237 de 247 equipos", color: "#0E7C7B" },
  ];
  const fallas = [
    { equipo: "Rayos X DrGem G-50", cliente: "C. del Valle", pieza: "Generador de alto voltaje", fallas: 4 },
    { equipo: "Ecógrafo Mindray DC-70", cliente: "H. Central", pieza: "Sonda lineal L38", fallas: 3 },
    { equipo: "Monitor Mindray MX-700", cliente: "H. Materno", pieza: "Batería interna", fallas: 2 },
    { equipo: "Mamógrafo Digiray Mammo", cliente: "Clínica Norte", pieza: "Calibración de dosis", fallas: 2 },
  ];
  const tecnicos = [
    { nombre: "Carlos Mamani", servicios: 14 }, { nombre: "Roberto Chávez", servicios: 11 },
    { nombre: "Ana Flores", servicios: 9 }, { nombre: "María Quispe", servicios: 7 },
  ];
  const max = Math.max(...tecnicos.map(t => t.servicios));
  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Reportes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{cap(MESES[HOY.getMonth()])} {ANIO} · todas las sucursales</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:bg-muted transition-colors"><Download size={13} /> PDF</button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:bg-muted transition-colors"><Download size={13} /> Excel</button>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.titulo} className="p-4">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{k.titulo}</p>
            <p className="text-2xl font-bold mt-2" style={{ color: k.color }}>{k.valor}</p>
            <p className="text-xs text-muted-foreground mt-1">{k.nota}</p>
          </Card>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold text-sm text-foreground">Equipos con más fallas · últimos 6 meses</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-2 font-semibold">Equipo</th>
                  <th className="px-4 py-2 font-semibold">Cliente</th>
                  <th className="px-4 py-2 font-semibold">Pieza más afectada</th>
                  <th className="px-4 py-2 font-semibold text-right">Fallas</th>
                </tr>
              </thead>
              <tbody>
                {fallas.map(f => (
                  <tr key={f.equipo} className="border-t border-border">
                    <td className="px-4 py-2.5 font-medium text-foreground">{f.equipo}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{f.cliente}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{f.pieza}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground">{f.fallas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold text-sm text-foreground mb-3">Servicios por técnico</h3>
          <div className="space-y-3">
            {tecnicos.map(t => (
              <div key={t.nombre}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-foreground">{t.nombre}</span>
                  <span className="font-mono text-muted-foreground">{t.servicios}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(t.servicios / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Screen 7: Usuarios ───────────────────────────────────────────────────────

function UsuariosScreen() {
  const usuarios = [
    { nombre: "Lucía Vargas", rol: "Administradora", sucursal: "Cochabamba", acceso: "Hoy", activo: true },
    { nombre: "Jorge Rojas", rol: "Jefe de servicio técnico", sucursal: "Cochabamba", acceso: "Hoy", activo: true },
    { nombre: "Carlos Mamani", rol: "Técnico", sucursal: "Cochabamba", acceso: "Hoy", activo: true },
    { nombre: "Roberto Chávez", rol: "Técnico", sucursal: "Cochabamba", acceso: "Ayer", activo: true },
    { nombre: "Ana Flores", rol: "Técnica", sucursal: "La Paz", acceso: "Hoy", activo: true },
    { nombre: "María Quispe", rol: "Técnica", sucursal: "Santa Cruz", acceso: fCorta(dias(-3)), activo: true },
    { nombre: "Daniel Torrez", rol: "Facturación", sucursal: "Cochabamba", acceso: fCorta(dias(-12)), activo: false },
  ];
  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Usuarios</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Cada persona ve solo lo que corresponde a su rol</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: "#1F3864" }}>
          <Plus size={14} /> Nuevo usuario
        </button>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2.5 font-semibold">Nombre</th>
                <th className="px-4 py-2.5 font-semibold">Rol</th>
                <th className="px-4 py-2.5 font-semibold">Sucursal</th>
                <th className="px-4 py-2.5 font-semibold">Último acceso</th>
                <th className="px-4 py-2.5 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.nombre} className="border-t border-border">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5"><Avatar name={u.nombre} /><span className="font-medium text-foreground">{u.nombre}</span></div>
                  </td>
                  <td className="px-4 py-2.5"><Chip className="bg-secondary text-primary">{u.rol}</Chip></td>
                  <td className="px-4 py-2.5 text-muted-foreground">{u.sucursal}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{u.acceso}</td>
                  <td className="px-4 py-2.5">
                    <Chip className={u.activo ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}>{u.activo ? "Activo" : "Inactivo"}</Chip>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs text-muted-foreground">El personal de los hospitales usa el Portal QR sin necesidad de una cuenta.</p>
    </div>
  );
}

// ─── Admin Layout ──────────────────────────────────────────────────────────────

function AdminApp({ onChangeModule }: { onChangeModule: (m: string) => void }) {
  const [screen, setScreen] = useState("dashboard");
  const [menu, setMenu] = useState(false);
  const ir = (s: string) => { setScreen(s); setMenu(false); };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {menu && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMenu(false)} />}
      <div className={`fixed inset-y-0 left-0 z-40 transition-transform duration-200 lg:static lg:translate-x-0 ${menu ? "translate-x-0" : "-translate-x-full"}`}>
        <AdminSidebar screen={screen} setScreen={ir} onChangeModule={onChangeModule} />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <AdminHeader onMenuClick={() => setMenu(true)} />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {screen === "dashboard"   && <DashboardScreen onNavigate={setScreen} />}
          {screen === "kardex"      && <KardexScreen onBack={() => setScreen("equipos")} />}
          {screen === "equipos"     && <EquiposListScreen onOpen={() => setScreen("kardex")} />}
          {screen === "preventivos" && <PreventivosScreen />}
          {screen === "tickets"     && <TicketsScreen />}
          {screen === "garantias"   && <GarantiasScreen />}
          {screen === "reportes"    && <ReportesScreen />}
          {screen === "usuarios"    && <UsuariosScreen />}
        </main>
      </div>
    </div>
  );
}

// ─── Mobile Wrapper ────────────────────────────────────────────────────────────

function MobileFrame({ children, title, onBack, isOnline, showOnlineStatus = true }: {
  children: React.ReactNode;
  title: string;
  onBack: () => void;
  isOnline: boolean;
  showOnlineStatus?: boolean;
}) {
  return (
    <div className="min-h-screen bg-muted flex justify-center sm:py-6 sm:px-4">
      <div className="w-full sm:max-w-sm bg-card sm:rounded-3xl sm:shadow-2xl overflow-hidden flex flex-col min-h-screen sm:min-h-[700px]">
        {/* Status bar */}
        <div className="hidden sm:flex items-center justify-between px-5 pt-4 pb-1" style={{ background: "#1F3864" }}>
          <span className="text-white/70 text-xs font-medium">08:42</span>
          <div className="flex items-center gap-1.5">
            {showOnlineStatus && (
              isOnline
                ? <span className="flex items-center gap-1 text-[10px] text-emerald-300"><Wifi size={10} /> En línea</span>
                : <span className="flex items-center gap-1 text-[10px] text-amber-300"><WifiOff size={10} /> Sin conexión</span>
            )}
          </div>
        </div>
        {/* Header */}
        <div className="px-4 pb-4 pt-4 sm:pt-1 flex items-center gap-3" style={{ background: "#1F3864" }}>
          <button onClick={onBack} className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div className="flex-1">
            <p className="text-white font-bold text-base leading-tight">{title}</p>
            <p className="text-white/50 text-[10px]">Clínico · Empresa</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
            <Stethoscope size={14} className="text-white" />
          </div>
        </div>
        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

// ─── Screen 6: Técnico — Lista de servicios ───────────────────────────────────

function TecnicoServiciosScreen({ onNavigate, isOnline, setIsOnline }: {
  onNavigate: (s: string) => void;
  isOnline: boolean;
  setIsOnline: (v: boolean) => void;
}) {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-foreground">Mis servicios de hoy</p>
          <p className="text-xs text-muted-foreground">{fLarga(HOY)}</p>
        </div>
        <button
          onClick={() => setIsOnline(!isOnline)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            isOnline ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
          }`}
        >
          {isOnline ? <Wifi size={11} /> : <WifiOff size={11} />}
          {isOnline ? "En línea" : "Offline"}
        </button>
      </div>

      <div className="flex gap-2">
        {[
          { label: "3 servicios", color: "bg-secondary text-primary" },
          { label: "1 completado", color: "bg-emerald-100 text-emerald-700" },
        ].map(b => (
          <Chip key={b.label} className={b.color}>{b.label}</Chip>
        ))}
      </div>

      {TECH_SERVICES.map((s, i) => {
        const est = serviceEstado(s.estado);
        return (
          <button
            key={s.id}
            onClick={() => onNavigate(s.estado === "completado" ? "historial" : "reporte")}
            className="w-full bg-card border border-border rounded-2xl p-4 text-left shadow-sm hover:shadow-md hover:border-accent/40 transition-all active:scale-[0.98]"
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs font-mono text-muted-foreground">#{s.id}</span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${est.bg} ${est.text}`}>
                {s.estado === "completado" && <Check size={9} />}
                {est.label}
              </span>
            </div>
            <p className="font-bold text-sm text-foreground">{s.equipo}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.serie}</p>
            <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Building2 size={11} />{s.cliente}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                s.tipo === "Preventivo" ? "bg-primary/10 text-primary" : s.tipo === "Correctivo" ? "bg-accent/10 text-accent" : "bg-amber-100 text-amber-700"
              }`}>{s.tipo}</span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Clock size={11} />{s.hora}</span>
              <span className="flex items-center gap-1 truncate"><MapPin size={11} />{s.direccion}</span>
            </div>
            {s.estado !== "completado" && (
              <div className="mt-3 flex gap-2">
                <button className="flex-1 py-2.5 rounded-xl text-xs font-semibold" style={{ background: "#1F3864", color: "white" }}>
                  Iniciar servicio
                </button>
                <button className="w-10 h-10 rounded-xl border border-border flex items-center justify-center">
                  <Phone size={14} className="text-muted-foreground" />
                </button>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Screen 7: Técnico — Formulario de reporte ────────────────────────────────

function TecnicoReporteScreen({ onNavigate, isOnline }: { onNavigate: (s: string) => void; isOnline: boolean }) {
  const [step, setStep] = useState(1);
  const [diagnosticos, setDiagnosticos] = useState<string[]>([]);
  const [repuestos, setRepuestos] = useState<string[]>([]);
  const [pdfListo, setPdfListo] = useState(false);
  const DIAGS = ["Falla mecánica", "Falla eléctrica", "Software/Firmware", "Calibración", "Mantenimiento preventivo", "Reemplazo de pieza", "Revisión general"];
  const REPS = ["Sonda lineal L38", "Cable de poder 220V", "Módulo de batería", "Filtro de aire", "Kit de mantenimiento", "Fusible 5A"];

  return (
    <div className="flex flex-col h-full">
      {/* Steps indicator */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                s < step ? "bg-accent text-white" : s === step ? "bg-primary text-white" : "bg-muted text-muted-foreground"
              }`}>
                {s < step ? <Check size={12} /> : s}
              </div>
              {s < 3 && <div className={`flex-1 h-0.5 w-8 transition-all ${s < step ? "bg-accent" : "bg-muted"}`} />}
            </div>
          ))}
          <span className="ml-2 text-xs text-muted-foreground">
            {step === 1 ? "Diagnóstico" : step === 2 ? "Repuestos" : step === 3 ? "Evidencia y firma" : "Informe"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">Rayos X DrGem G-50 · Clínica Norte</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-foreground">Seleccionar diagnóstico</p>
            <div className="flex flex-wrap gap-2">
              {DIAGS.map(d => (
                <button
                  key={d}
                  onClick={() => setDiagnosticos(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                    diagnosticos.includes(d)
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-card text-muted-foreground hover:border-accent/40"
                  }`}
                >
                  {diagnosticos.includes(d) && <span className="mr-1">✓</span>}
                  {d}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Observaciones adicionales</p>
              <textarea
                className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm outline-none resize-none border border-transparent focus:border-accent/40 transition-colors"
                rows={3}
                placeholder="Describir la falla observada..."
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-foreground">Repuestos utilizados</p>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input className="w-full bg-muted rounded-xl pl-8 pr-4 py-2.5 text-sm outline-none border border-transparent focus:border-accent/40" placeholder="Buscar repuesto en catálogo..." />
            </div>
            <div className="space-y-1.5">
              {REPS.map(r => (
                <button
                  key={r}
                  onClick={() => setRepuestos(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r])}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm transition-all ${
                    repuestos.includes(r)
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-card text-foreground hover:border-accent/40"
                  }`}
                >
                  <span>{r}</span>
                  {repuestos.includes(r) && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <button className="w-full h-28 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 hover:border-accent/60 hover:bg-accent/5 transition-all active:scale-[0.98]">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Camera size={20} className="text-white" />
              </div>
              <span className="text-sm font-semibold text-foreground">Fotografiar evidencia</span>
              <span className="text-xs text-muted-foreground">Toque para abrir cámara</span>
            </button>

            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">Firma del cliente</p>
              <div className="w-full h-28 rounded-2xl border-2 border-dashed border-border bg-muted flex items-center justify-center">
                <div className="text-center">
                  <FileText size={20} className="text-muted-foreground mx-auto mb-1" />
                  <span className="text-xs text-muted-foreground">Área de firma táctil</span>
                </div>
              </div>
            </div>

            {!isOnline && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <WifiOff size={14} className="text-amber-600 flex-shrink-0" />
                <p className="text-xs text-amber-700">Guardado localmente — pendiente de sincronizar</p>
              </div>
            )}
          </div>
        )}
        {step === 4 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              <CheckCircle2 size={14} className="flex-shrink-0" />
              {isOnline ? "Servicio cerrado. El informe ya está en el historial del equipo." : "Servicio cerrado sin conexión: el informe se enviará al volver la señal."}
            </div>
            <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
              <div className="px-4 py-3 flex items-center justify-between" style={{ background: "#1F3864" }}>
                <div>
                  <p className="text-[10px] tracking-widest text-white/70 uppercase">Informe de servicio técnico</p>
                  <p className="text-sm font-bold text-white">N° SV-0446</p>
                </div>
                <p className="text-[10px] text-white/80 text-right leading-tight">{fNum(HOY)}<br />Correctivo</p>
              </div>
              <div className="p-4 space-y-3 text-[11px]">
                <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                  {[
                    ["Equipo", "Rayos X DrGem G-50"], ["Serie", "DRG-2024-007"],
                    ["Cliente", "Clínica Norte"], ["Técnico", "Carlos Mamani"],
                    ["Llegada", "11:42"], ["Cierre", "13:05"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <p className="text-muted-foreground">{k}</p>
                      <p className="font-semibold text-foreground">{v}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-muted-foreground">Diagnóstico</p>
                  <p className="font-semibold text-foreground">{diagnosticos.length ? diagnosticos.join(", ") : "Revisión general"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Repuestos utilizados</p>
                  <p className="font-semibold text-foreground">{repuestos.length ? repuestos.join(", ") : "Ninguno"}</p>
                </div>
                <div className="flex items-end justify-between pt-2 border-t border-border">
                  <div className="flex items-center gap-1.5 text-muted-foreground"><Camera size={12} /> 1 fotografía adjunta</div>
                  <div className="text-center">
                    <svg width="90" height="26" viewBox="0 0 90 26" className="text-foreground" aria-hidden="true">
                      <path d="M2 18 C 10 4, 16 24, 24 12 S 36 4, 42 16 S 56 22, 62 8 S 78 18, 88 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    <p className="text-[9px] text-muted-foreground border-t border-border pt-0.5">Firma del cliente</p>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setPdfListo(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <Download size={14} /> {pdfListo ? "SV-0446.pdf listo para enviar al cliente" : "Descargar informe en PDF"}
            </button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-border space-y-2">
        {step < 3 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.98]"
            style={{ background: "#1F3864" }}
          >
            Continuar
          </button>
        ) : step === 3 ? (
          <button
            onClick={() => setStep(4)}
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.98]"
            style={{ background: "#0E7C7B" }}
          >
            <span className="flex items-center justify-center gap-2">
              <CheckCircle2 size={16} /> Finalizar servicio
            </span>
          </button>
        ) : (
          <button
            onClick={() => onNavigate("historial")}
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.98]"
            style={{ background: "#1F3864" }}
          >
            Ver historial del equipo
          </button>
        )}
        {step > 1 && step < 4 && (
          <button onClick={() => setStep(s => s - 1)} className="w-full py-2 text-xs text-muted-foreground">
            Volver al paso anterior
          </button>
        )}
        {step === 4 && (
          <button onClick={() => onNavigate("servicios")} className="w-full py-2 text-xs text-muted-foreground">
            Volver a mis servicios
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Screen 8: Técnico — Historial del equipo ─────────────────────────────────

function TecnicoHistorialScreen({ onBack }: { onBack: () => void }) {
  const intervenciones = HISTORIAL_INTERVENCIONES.slice(0, 3);
  return (
    <div className="p-4 space-y-4">
      {/* Equipment summary */}
      <Card className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted flex-shrink-0">
            <EquipoIlustracion className="w-full h-full" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Ecógrafo Mindray DC-70</p>
            <p className="text-xs text-muted-foreground">Serie: MND-2023-001</p>
            <Chip className="bg-secondary text-primary mt-1 text-[10px]">Hospital Central · Piso 2</Chip>
          </div>
        </div>
        <div className="flex gap-2">
          <SemBadge estado="amarillo" />
          <Chip className="bg-secondary text-primary text-xs">Mindray DC-70 Pro · 2023</Chip>
        </div>
      </Card>

      {/* Notes */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle size={14} className="text-amber-500" />
          <p className="text-xs font-semibold text-foreground">Notas técnicas relevantes</p>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {`El transductor L38 fue reemplazado en ${MESES[CAMBIO_SONDA.getMonth()]} de ${CAMBIO_SONDA.getFullYear()}. Verificar compatibilidad con sonda C51W. El software requiere actualización a v2.5.x antes del próximo preventivo.`}
        </p>
      </Card>

      {/* Last 3 interventions */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Últimas intervenciones</p>
        <div className="space-y-2.5">
          {intervenciones.map((item, i) => (
            <Card key={i} className="p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs font-mono text-muted-foreground">{item.fecha}</p>
                  <p className="text-sm font-semibold text-foreground mt-0.5 leading-tight">{item.tipo}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <Avatar name={item.tecnico} />
                    <span className="text-xs text-muted-foreground">{item.tecnico}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{item.notas}</p>
                </div>
                <Chip className="bg-emerald-100 text-emerald-700 flex-shrink-0 text-[10px]">✓</Chip>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Tech Module Router ───────────────────────────────────────────────────────

function TecnicoApp({ onChangeModule }: { onChangeModule: (m: string) => void }) {
  const [screen, setScreen] = useState("servicios");
  const [isOnline, setIsOnline] = useState(true);

  const titles: Record<string, string> = {
    servicios: "Mis Servicios",
    reporte: "Reporte de Servicio",
    historial: "Historial del Equipo",
  };

  return (
    <MobileFrame
      title={titles[screen] ?? "Clínico"}
      onBack={screen === "servicios" ? () => onChangeModule("selector") : () => setScreen("servicios")}
      isOnline={isOnline}
    >
      {screen === "servicios" && <TecnicoServiciosScreen onNavigate={setScreen} isOnline={isOnline} setIsOnline={setIsOnline} />}
      {screen === "reporte"   && <TecnicoReporteScreen onNavigate={setScreen} isOnline={isOnline} />}
      {screen === "historial" && <TecnicoHistorialScreen onBack={() => setScreen("servicios")} />}
    </MobileFrame>
  );
}

// ─── Screen 9: Portal QR del Cliente ─────────────────────────────────────────

function ClienteQRApp({ onChangeModule }: { onChangeModule: (m: string) => void }) {
  const [step, setStep] = useState<"scan" | "form" | "confirm">("scan");
  const [descripcion, setDescripcion] = useState("");

  return (
    <MobileFrame title="Portal de Atención" onBack={() => onChangeModule("selector")} isOnline={true} showOnlineStatus={false}>
      <div className="p-4 space-y-4">
        {step === "scan" && (
          <>
            <div className="text-center pt-2 pb-4">
              <p className="text-xs text-muted-foreground uppercase tracking-widest">Equipo identificado por QR</p>
            </div>
            <Card className="p-5">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                  <EquipoIlustracion className="w-full h-full" />
                </div>
                <div>
                  <Chip className="bg-secondary text-primary text-[10px] mb-1">Mindray</Chip>
                  <p className="font-bold text-sm text-foreground">Ecógrafo DC-70 Pro</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Serie: MND-2023-001</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  { icon: <Building2 size={12} />, label: "Hospital Central" },
                  { icon: <MapPin size={12} />, label: "Unidad de Imagen — Piso 2" },
                  { icon: <Activity size={12} />, label: `Última revisión: ${fCorta(ULTIMA_REVISION)}` },
                ].map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-muted-foreground">
                    {f.icon}
                    <span className="text-xs">{f.label}</span>
                  </div>
                ))}
              </div>
            </Card>

            <div className="text-center py-2">
              <p className="text-xs text-muted-foreground">¿El equipo presenta algún problema?</p>
            </div>

            <button
              onClick={() => setStep("form")}
              className="w-full py-4 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.98]"
              style={{ background: "#0E7C7B" }}
            >
              <span className="flex items-center justify-center gap-2">
                <AlertCircle size={16} /> Reportar una falla
              </span>
            </button>

            <button className="w-full py-3 rounded-2xl text-sm font-medium border border-border text-muted-foreground hover:bg-muted transition-colors">
              Ver historial del equipo
            </button>
          </>
        )}

        {step === "form" && (
          <>
            <div>
              <p className="text-sm font-bold text-foreground">Describir el problema</p>
              <p className="text-xs text-muted-foreground mt-0.5">Ecógrafo Mindray DC-70 · Hospital Central</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1.5">Descripción del problema *</p>
              <textarea
                value={descripcion}
                onChange={e => setDescripcion(e.target.value)}
                className="w-full bg-muted rounded-xl px-3 py-3 text-sm outline-none resize-none border border-transparent focus:border-accent/40 transition-colors"
                rows={4}
                placeholder="Ej: El equipo no enciende, hace un ruido extraño, la pantalla está en negro..."
              />
            </div>

            <button className="w-full h-20 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1.5 text-muted-foreground hover:border-accent/60 hover:text-accent hover:bg-accent/5 transition-all active:scale-[0.98]">
              <Camera size={20} />
              <span className="text-xs font-medium">Foto opcional</span>
            </button>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => setStep("confirm")}
                disabled={!descripcion}
                className="w-full py-4 rounded-2xl text-sm font-bold text-white transition-all active:scale-[0.98] disabled:opacity-40"
                style={{ background: "#1F3864" }}
              >
                Enviar reporte
              </button>
              <button onClick={() => setStep("scan")} className="w-full py-2 text-xs text-muted-foreground">
                Cancelar
              </button>
            </div>
          </>
        )}

        {step === "confirm" && (
          <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "#0E7C7B" }}>
              <CheckCircle2 size={36} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-lg text-foreground">¡Reporte enviado!</p>
              <p className="text-sm text-muted-foreground mt-1">Su solicitud fue registrada exitosamente</p>
            </div>
            <Card className="w-full p-4 text-center">
              <p className="text-xs text-muted-foreground">Número de ticket</p>
              <p className="text-2xl font-bold text-accent mt-1 font-mono">TK-0894</p>
            </Card>
            <div className="w-full bg-muted rounded-2xl p-4 text-sm text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">La empresa</span> fue notificada y asignará un técnico especializado. Recibirá seguimiento de su solicitud.
            </div>
            <p className="text-xs text-muted-foreground">Tiempo estimado de respuesta: <span className="font-semibold text-foreground">2–4 horas hábiles</span></p>
            <button
              onClick={() => setStep("scan")}
              className="w-full py-3.5 rounded-2xl text-sm font-semibold border border-border text-muted-foreground hover:bg-muted transition-colors"
            >
              Volver al inicio
            </button>
          </div>
        )}
      </div>
    </MobileFrame>
  );
}

// ─── Module Selector ──────────────────────────────────────────────────────────

function ModuleSelector({ onSelect }: { onSelect: (m: string) => void }) {
  const modules = [
    {
      id: "admin",
      icon: <BarChart2 size={28} />,
      title: "Administrativo",
      desc: "Dashboard, equipos, reportes, tickets y garantías. Vista completa de la operación.",
      tags: ["Dashboard", "Equipos", "Garantías", "Tickets", "Reportes"],
      cta: "Acceder",
    },
    {
      id: "tecnico",
      icon: <Wrench size={28} />,
      title: "Técnico",
      desc: "Lista de servicios del día, formulario de reporte e historial de equipos en campo.",
      tags: ["Servicios", "Reporte", "Historial", "Offline"],
      cta: "Modo técnico",
    },
    {
      id: "cliente",
      icon: <QrCode size={28} />,
      title: "Portal QR",
      desc: "Escanea el código QR de un equipo para reportar una falla. Sin registro requerido.",
      tags: ["Sin login", "Sin descarga", "Rápido"],
      cta: "Escanear QR",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-12" style={{ background: "#F7F8FA" }}>
      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: "#1F3864" }}>
            <Stethoscope size={22} className="text-white" />
          </div>
          <div className="text-left">
            <p className="text-xl font-bold" style={{ color: "#1F3864" }}>Sistema Clínico</p>
            <p className="text-xs text-muted-foreground">Empresa · Bolivia</p>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-foreground">Seleccionar módulo</h1>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-md">
          Sistema de gestión de mantenimiento técnico y trazabilidad clínica para equipamiento médico boliviano.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-4 text-xs text-muted-foreground">
          {["Cochabamba", "La Paz", "Santa Cruz", "Oruro", "Potosí", "Tarija", "Sucre"].map(c => (
            <span key={c} className="flex items-center gap-1"><MapPin size={10} />{c}</span>
          ))}
        </div>
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-3xl">
        {modules.map((m, i) => (
          <button
            key={m.id}
            onClick={() => onSelect(m.id)}
            className="group bg-card border border-border rounded-2xl p-6 text-left shadow-sm hover:shadow-xl hover:border-accent/50 transition-all duration-200 hover:-translate-y-1"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 text-white transition-all group-hover:scale-105 ${
              i === 0 ? "bg-primary" : i === 1 ? "bg-accent" : "bg-amber-500"
            }`}>
              {m.icon}
            </div>
            <p className="font-bold text-base text-foreground">{m.title}</p>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{m.desc}</p>
            <div className="flex flex-wrap gap-1.5 mt-3 mb-4">
              {m.tags.map(t => (
                <span key={t} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary text-primary">{t}</span>
              ))}
            </div>
            <div className={`flex items-center gap-1.5 text-sm font-semibold transition-all group-hover:gap-2.5 ${
              i === 0 ? "text-primary" : i === 1 ? "text-accent" : "text-amber-600"
            }`}>
              {m.cta} <ChevronRight size={14} />
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-10 text-center">
        <p className="text-xs text-muted-foreground">Prototipo de demostración · clientes y equipos de ejemplo</p>
        <p className="text-xs text-muted-foreground mt-1">© {ANIO} · Bolivia</p>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [module, setModule] = useState<"selector" | "admin" | "tecnico" | "cliente">("selector");

  return (
    <>
      {module === "selector" && <ModuleSelector onSelect={m => setModule(m as "admin" | "tecnico" | "cliente")} />}
      {module === "admin"    && <AdminApp onChangeModule={m => setModule(m as typeof module)} />}
      {module === "tecnico"  && <TecnicoApp onChangeModule={m => setModule(m as typeof module)} />}
      {module === "cliente"  && <ClienteQRApp onChangeModule={m => setModule(m as typeof module)} />}
    </>
  );
}
