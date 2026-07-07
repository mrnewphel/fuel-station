import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  Fuel,
  Droplet,
  Coffee,
  Package,
  CreditCard,
  Wallet,
  ChevronDown,
  ChevronUp,
  Printer,
  Share2,
  Mail,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  FileText,
  X,
  Save,
  History,
  Check,
  Loader2,
  Eye,
} from "lucide-react";

// ---------- Constants ----------

const PRODUCTS = [
  { id: "huile_ord", name: "Huile Ordinaire 1L", price: 400 },
  { id: "huile_turbo", name: "Huile Turbo 1L", price: 500 },
  { id: "total_15w40", name: "Total 15W40 5L", price: 3800 },
  { id: "total_10w40", name: "Total 10W40 5L", price: 5300 },
  { id: "naftal_10w40", name: "Naftal 10W40 1L", price: 1200 },
  { id: "graisse_asie", name: "Graisse Asie 500g", price: 600 },
  { id: "glacisol_naftal_2l", name: "Glacisol Naftal 2L", price: 400 },
  { id: "glacisol_radex_5l", name: "Glacisol Radex 5L", price: 600 },
  { id: "glacisol_normal_5l", name: "Glacisol Normal 5L", price: 300 },
  { id: "glacisol_normal_2l", name: "Glacisol Normal 2L", price: 150 },
  { id: "laveglace_normal_5l", name: "Lave-Glace Normal 5L", price: 350 },
  { id: "laveglace_normal_2l", name: "Lave-Glace Normal 2L", price: 150 },
  { id: "eau_distillee_5l", name: "Eau Distillée 5L", price: 200 },
];

const DRAFT_KEY = "draft-v1";
const REPORTS_INDEX_KEY = "reports-index-v1";

const num = (v) => {
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
};

const fmt = (n) =>
  (n || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2, minimumFractionDigits: 0 });

const makeEmptyBras = () => ({ debut: "", fin: "" });
const makeEmptyPompe = () => ({ gauche: makeEmptyBras(), droit: makeEmptyBras() });
const makeEmptyLigne = (id, type) => ({
  id,
  type,
  pompes: [makeEmptyPompe(), makeEmptyPompe()],
});

const defaultLignes = () => [
  makeEmptyLigne(1, "Mazout"),
  makeEmptyLigne(2, "Mazout"),
  makeEmptyLigne(3, "Mazout"),
  makeEmptyLigne(4, "Essence"),
];

let uidCounter = 1;
const nextId = () => uidCounter++;

// ---------- Small UI atoms ----------

function NumInput({ value, onChange, placeholder = "0", className = "", ...props }) {
  return (
    <input
      dir="ltr"
      type="number"
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={
        "w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-right font-mono tabular-nums text-[15px] text-slate-900 outline-none transition focus:border-[#0B4F6C] focus:ring-2 focus:ring-[#0B4F6C]/20 " +
        className
      }
      {...props}
    />
  );
}

function TextInput({ value, onChange, placeholder = "", className = "" }) {
  return (
    <input
      dir="ltr"
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={
        "w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-[15px] text-slate-900 outline-none transition focus:border-[#0B4F6C] focus:ring-2 focus:ring-[#0B4F6C]/20 " +
        className
      }
    />
  );
}

function Section({ title, subtitle, icon: Icon, accent = "#0B4F6C", open, onToggle, total, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden print:break-inside-avoid">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right sm:px-5 print:hidden"
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: accent + "1a", color: accent }}
          >
            <Icon size={18} strokeWidth={2.25} />
          </span>
          <div className="text-right">
            <div className="text-[15px] font-semibold text-slate-900">{title}</div>
            {subtitle ? <div className="text-xs text-slate-500">{subtitle}</div> : null}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {total !== undefined ? (
            <span dir="ltr" className="font-mono text-sm font-semibold text-slate-700">
              {fmt(total)} DA
            </span>
          ) : null}
          {open ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
        </div>
      </button>
      {open ? <div className="border-t border-slate-100 px-4 pb-5 pt-4 sm:px-5">{children}</div> : null}
    </div>
  );
}

// ---------- Bras / Pompe / Ligne editors ----------

function BrasEditor({ label, bras, onChange, litres, valeur }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="mb-2 text-xs font-semibold text-slate-500">{label}</div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Index Début</label>
          <NumInput value={bras.debut} onChange={(v) => onChange({ ...bras, debut: v })} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-slate-500">Index Fin</label>
          <NumInput value={bras.fin} onChange={(v) => onChange({ ...bras, fin: v })} />
        </div>
      </div>
      <div dir="ltr" className="mt-2 flex justify-between text-xs text-slate-500">
        <span>{fmt(litres)} L</span>
        <span className="font-medium text-slate-700">{fmt(valeur)} DA</span>
      </div>
    </div>
  );
}

function PompeEditor({ label, pompe, onChange, price }) {
  const litresG = Math.max(0, num(pompe.gauche.fin) - num(pompe.gauche.debut));
  const litresD = Math.max(0, num(pompe.droit.fin) - num(pompe.droit.debut));
  return (
    <div className="space-y-2">
      <div className="text-center text-sm font-semibold text-slate-700">{label}</div>
      <BrasEditor
        label="Bras Gauche"
        bras={pompe.gauche}
        onChange={(v) => onChange({ ...pompe, gauche: v })}
        litres={litresG}
        valeur={litresG * price}
      />
      <BrasEditor
        label="Bras Droit"
        bras={pompe.droit}
        onChange={(v) => onChange({ ...pompe, droit: v })}
        litres={litresD}
        valeur={litresD * price}
      />
    </div>
  );
}

function LigneEditor({ ligne, price, onChange, onTypeChange, total }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3.5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800">Ligne {ligne.id}</span>
          <select
            dir="ltr"
            value={ligne.type}
            onChange={(e) => onTypeChange(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-[#0B4F6C]"
          >
            <option value="Mazout">Mazout</option>
            <option value="Essence">Essence</option>
          </select>
        </div>
        <span dir="ltr" className="font-mono text-sm font-semibold text-[#0B4F6C]">
          {fmt(total)} DA
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <PompeEditor
          label="Pompe 1"
          pompe={ligne.pompes[0]}
          price={price}
          onChange={(v) => onChange({ ...ligne, pompes: [v, ligne.pompes[1]] })}
        />
        <PompeEditor
          label="Pompe 2"
          pompe={ligne.pompes[1]}
          price={price}
          onChange={(v) => onChange({ ...ligne, pompes: [ligne.pompes[0], v] })}
        />
      </div>
    </div>
  );
}

function Row({ label, value, bold, negative }) {
  return (
    <div className="flex items-center justify-between">
      <span className={bold ? "font-semibold text-slate-800" : "text-slate-500"}>{label}</span>
      <span className={"font-mono " + (bold ? "font-bold text-slate-900" : "text-slate-700")}>
        {negative && value > 0 ? "− " : ""}
        {fmt(value)} DA
      </span>
    </div>
  );
}

// ---------- Main App ----------

export default function FuelStationApp() {
  const [lignes, setLignes] = useState(defaultLignes());
  const [prices, setPrices] = useState({ Mazout: "", Essence: "" });
  const [credits, setCredits] = useState([]);
  const [repas, setRepas] = useState([]);
  const [produitsQty, setProduitsQty] = useState({});
  const [tpe, setTpe] = useState("");
  const [especes, setEspeces] = useState("");

  const [open, setOpen] = useState({
    carburant: true,
    credit: false,
    repas: false,
    produits: false,
    tpe: false,
    especes: false,
    rapport: false,
    historique: false,
  });
  const toggle = (k) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const [reportTime, setReportTime] = useState(null);
  const [resetConfirm, setResetConfirm] = useState(false);
  const rapportRef = useRef(null);

  // ---- Storage state ----
  const [storageReady, setStorageReady] = useState(false); // draft loaded from storage
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const [reportsIndex, setReportsIndex] = useState([]); // [{id, date, diff, carburant}]
  const [viewedReport, setViewedReport] = useState(null); // full snapshot being viewed
  const skipNextAutosave = useRef(true);
  const saveTimer = useRef(null);

  // ---- Load draft + history on mount ----
  useEffect(() => {
    (async () => {
      try {
        const data = localStorage.getItem(DRAFT_KEY);

if (data) {
  const d = JSON.parse(data);
          if (d.lignes) setLignes(d.lignes);
          if (d.prices) setPrices(d.prices);
          if (d.credits) setCredits(d.credits);
          if (d.repas) setRepas(d.repas);
          if (d.produitsQty) setProduitsQty(d.produitsQty);
          if (d.tpe !== undefined) setTpe(d.tpe);
          if (d.especes !== undefined) setEspeces(d.especes);
        }
      } catch (e) {
        // no draft saved yet, ignore
      }
      try {
        const data = localStorage.getItem(REPORTS_INDEX_KEY);

if (data) {
  setReportsIndex(JSON.parse(data));
}
      } catch (e) {
        // no reports yet, ignore
      }
      setStorageReady(true);
    })();
  }, []);

  // ---- Autosave draft (debounced) ----
  const draftPayload = useMemo(
    () => ({ lignes, prices, credits, repas, produitsQty, tpe, especes }),
    [lignes, prices, credits, repas, produitsQty, tpe, especes]
  );

  useEffect(() => {
    if (!storageReady) return;
    if (skipNextAutosave.current) {
      skipNextAutosave.current = false;
      return;
    }
setSaveStatus("saving");    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
     try {
  localStorage.setItem(
  DRAFT_KEY,
  JSON.stringify(draftPayload)
);

setSaveStatus("saved");

} catch (e) {
  console.error(e);
  setSaveStatus("error");
}
    }, 700);
    return () => clearTimeout(saveTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftPayload, storageReady]);

  // ---- Calculations ----

  const ligneTotal = (ligne) => {
  const price = num(prices[ligne.type]);
  let litres = 0;

  ligne.pompes.forEach((p) => {
    litres += Math.max(0, num(p.gauche.fin) - num(p.gauche.debut));
    litres += Math.max(0, num(p.droit.fin) - num(p.droit.debut));
  });

  return {
    litres,
    valeur: litres * price,
  };
};

  const totals = useMemo(() => {
    let mazout = 0;
    let essence = 0;
    const perLigne = {};
    lignes.forEach((l) => {
      const t = ligneTotal(l);
      perLigne[l.id] = t.valeur;
      if (l.type === "Mazout") mazout += t.valeur;
      else essence += t.valeur;
    });
    const carburant = mazout + essence;
    const credit = credits.reduce((s, c) => s + num(c.montant), 0);
    const repasTotal = repas.reduce((s, r) => s + num(r.montant), 0);
    const produits = PRODUCTS.reduce((s, p) => s + num(produitsQty[p.id]) * p.price, 0);
    const tpeVal = num(tpe);
    const espVal = num(especes);
    const soldeTheorique = carburant - credit - repasTotal + produits - tpeVal;
    const diff = espVal - soldeTheorique;
    return {
      mazout,
      essence,
      carburant,
      perLigne,
      credit,
      repasTotal,
      produits,
      tpeVal,
      espVal,
      soldeTheorique,
      diff,
    };
  }, [lignes, prices, credits, repas, produitsQty, tpe, especes]);

  // ---- Handlers ----

  const updateLigne = (id, newLigne) =>
    setLignes((prev) => prev.map((l) => (l.id === id ? newLigne : l)));
  const updateLigneType = (id, type) =>
    setLignes((prev) => prev.map((l) => (l.id === id ? { ...l, type } : l)));

  const addCredit = () =>
    setCredits((prev) => [
      ...prev,
      { id: nextId(), societe: "", chauffeur: "", typeCarburant: "Mazout", montant: "" },
    ]);
  const updateCredit = (id, patch) =>
    setCredits((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const removeCredit = (id) => setCredits((prev) => prev.filter((c) => c.id !== id));

  const addRepas = () => setRepas((prev) => [...prev, { id: nextId(), montant: "" }]);
  const updateRepas = (id, montant) =>
    setRepas((prev) => prev.map((r) => (r.id === id ? { ...r, montant } : r)));
  const removeRepas = (id) => setRepas((prev) => prev.filter((r) => r.id !== id));

  const setQty = (id, v) => setProduitsQty((prev) => ({ ...prev, [id]: v }));

  const generateReport = () => {
    setReportTime(new Date());
    setOpen((o) => ({ ...o, rapport: true }));
    setTimeout(() => rapportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  // ---- Save report permanently to history ----
  const [savingReport, setSavingReport] = useState(false);
  const saveReportToHistory = async () => {
    setSavingReport(true);
    const d = reportTime || new Date();
    const id = `report-${Date.now()}`;
    const snapshot = {
      id,
      date: d.toISOString(),
      totals,
      lignes,
      prices,
      credits,
      repas,
      produitsQty,
      tpe,
      especes,
    };
    try {
      localStorage.setItem(
  id,
  JSON.stringify(snapshot)
);
      const newIndexEntry = {
        id,
        date: d.toISOString(),
        carburant: totals.carburant,
        diff: totals.diff,
      };
      const newIndex = [newIndexEntry, ...reportsIndex].slice(0, 200);
localStorage.setItem(
  REPORTS_INDEX_KEY,
  JSON.stringify(newIndex)
);      setReportsIndex(newIndex);
    } catch (e) {
      // keep silent failure minimal, status shown via savingReport toggle
    }
    setSavingReport(false);
  };

  const openSavedReport = async (id) => {
    try {
     const data = localStorage.getItem(id);

if (data) {
  setViewedReport(JSON.parse(data));
}
    } catch (e) {
      // ignore
    }
  };

  const deleteSavedReport = async (id) => {
    try {
localStorage.removeItem(id);    } catch (e) {
      // ignore
    }
    const newIndex = reportsIndex.filter((r) => r.id !== id);
    setReportsIndex(newIndex);
    try {
localStorage.setItem(
  REPORTS_INDEX_KEY,
  JSON.stringify(newIndex)
);    } catch (e) {
      // ignore
    }
    if (viewedReport && viewedReport.id === id) setViewedReport(null);
  };

  const doReset = async () => {
    skipNextAutosave.current = true;
    setLignes(defaultLignes());
    setPrices({ Mazout: "", Essence: "" });
    setCredits([]);
    setRepas([]);
    setProduitsQty({});
    setTpe("");
    setEspeces("");
    setReportTime(null);
    setResetConfirm(false);
    setOpen({
      carburant: true,
      credit: false,
      repas: false,
      produits: false,
      tpe: false,
      especes: false,
      rapport: false,
      historique: false,
    });
    try {
localStorage.removeItem(DRAFT_KEY);    } catch (e) {
      // nothing to delete
    }
  };

  const reportText = () => {
    const d = reportTime || new Date();
    const lines = [
      `تقرير محطة الوقود — ${d.toLocaleDateString("fr-FR")} ${d.toLocaleTimeString("fr-FR")}`,
      `Total Mazout: ${fmt(totals.mazout)} DA`,
      `Total Essence: ${fmt(totals.essence)} DA`,
      `Total Carburant: ${fmt(totals.carburant)} DA`,
      `Total Produits: ${fmt(totals.produits)} DA`,
      `Total Crédit: ${fmt(totals.credit)} DA`,
      `Total TPE: ${fmt(totals.tpeVal)} DA`,
      `Total Repas: ${fmt(totals.repasTotal)} DA`,
      `Solde Théorique: ${fmt(totals.soldeTheorique)} DA`,
      `Espèces Réelles: ${fmt(totals.espVal)} DA`,
      `${totals.diff >= 0 ? "Excédent" : "Manque"}: ${fmt(Math.abs(totals.diff))} DA`,
    ];
    return lines.join("\n");
  };

  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(reportText())}`;
    window.open(url, "_blank");
  };
  const shareEmail = () => {
    const url = `mailto:?subject=${encodeURIComponent("تقرير محطة الوقود")}&body=${encodeURIComponent(
      reportText()
    )}`;
    window.location.href = url;
  };
  const printReport = () => window.print();

  const isExcedent = totals.diff >= 0;

  return (
    <div dir="rtl" className="min-h-screen bg-white text-slate-900" style={{ fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          .print\\:break-inside-avoid { break-inside: avoid; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3.5 sm:px-6 print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B4F6C] text-white">
              <Fuel size={20} strokeWidth={2.25} />
            </span>
            <div>
              <h1 className="text-[17px] font-bold leading-tight text-slate-900">تسيير مبيعات محطة الوقود</h1>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                {saveStatus === "saving" && (
                  <>
                    <Loader2 size={12} className="animate-spin" /> جارٍ الحفظ...
                  </>
                )}
                {saveStatus === "saved" && (
                  <>
                    <Check size={12} className="text-green-600" /> تم الحفظ تلقائيًا
                  </>
                )}
                {saveStatus === "idle" && "حساب اليوم — إدخال ومراجعة سريعة"}
                {saveStatus === "error" && <span className="text-red-500">تعذّر الحفظ</span>}
              </div>
            </div>
          </div>
          <button
            onClick={() => setResetConfirm(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          >
            <RotateCcw size={14} />
            تفريغ
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-3 px-4 py-5 sm:px-6">
        {/* Prix */}
        <div className="grid grid-cols-2 gap-3 print:hidden">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Droplet size={13} /> Prix Mazout / Litre
            </label>
            <NumInput value={prices.Mazout} onChange={(v) => setPrices((p) => ({ ...p, Mazout: v }))} />
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Droplet size={13} /> Prix Essence / Litre
            </label>
            <NumInput value={prices.Essence} onChange={(v) => setPrices((p) => ({ ...p, Essence: v }))} />
          </div>
        </div>

        {/* Carburant */}
        <Section
          title="مبيعات الوقود — Lignes"
          subtitle="4 Lignes × 2 Pompes × 2 Bras"
          icon={Fuel}
          accent="#0B4F6C"
          open={open.carburant}
          onToggle={() => toggle("carburant")}
          total={totals.carburant}
        >
          <div className="space-y-3">
            {lignes.map((l) => (
              <LigneEditor
                key={l.id}
                ligne={l}
                price={num(prices[l.type])}
                onChange={(v) => updateLigne(l.id, v)}
                onTypeChange={(t) => updateLigneType(l.id, t)}
                total={totals.perLigne[l.id] || 0}
              />
            ))}
          </div>
          <div dir="ltr" className="mt-3 flex flex-wrap justify-end gap-x-6 gap-y-1 border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">
              Total Mazout: <b className="font-mono text-slate-800">{fmt(totals.mazout)} DA</b>
            </span>
            <span className="text-slate-500">
              Total Essence: <b className="font-mono text-slate-800">{fmt(totals.essence)} DA</b>
            </span>
          </div>
        </Section>

        {/* Crédit */}
        <Section
          title="عمليات الشركات (Crédit)"
          icon={CreditCard}
          accent="#7C3AED"
          open={open.credit}
          onToggle={() => toggle("credit")}
          total={totals.credit}
        >
          <div className="space-y-2.5">
            {credits.map((c) => (
              <div key={c.id} className="rounded-lg bg-slate-50 p-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Nom Société</label>
                    <TextInput value={c.societe} onChange={(v) => updateCredit(c.id, { societe: v })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Nom Chauffeur</label>
                    <TextInput value={c.chauffeur} onChange={(v) => updateCredit(c.id, { chauffeur: v })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Type Carburant</label>
                    <select
                      dir="ltr"
                      value={c.typeCarburant}
                      onChange={(e) => updateCredit(c.id, { typeCarburant: e.target.value })}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#0B4F6C]"
                    >
                      <option value="Mazout">Mazout</option>
                      <option value="Essence">Essence</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Montant (DA)</label>
                    <NumInput value={c.montant} onChange={(v) => updateCredit(c.id, { montant: v })} />
                  </div>
                </div>
                <button
                  onClick={() => removeCredit(c.id)}
                  className="mt-2 flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 print:hidden"
                >
                  <Trash2 size={13} /> حذف
                </button>
              </div>
            ))}
            <button
              onClick={addCredit}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm font-semibold text-[#0B4F6C] transition hover:bg-slate-50 print:hidden"
            >
              <Plus size={15} /> إضافة عملية
            </button>
          </div>
        </Section>

        {/* Repas */}
        <Section
          title="مصاريف العمال (Repas)"
          icon={Coffee}
          accent="#B45309"
          open={open.repas}
          onToggle={() => toggle("repas")}
          total={totals.repasTotal}
        >
          <div className="space-y-2">
            {repas.map((r) => (
              <div key={r.id} className="flex items-center gap-2">
                <div className="flex-1">
                  <NumInput value={r.montant} onChange={(v) => updateRepas(r.id, v)} placeholder="Montant DA" />
                </div>
                <button
                  onClick={() => removeRepas(r.id)}
                  className="shrink-0 rounded-md p-2 text-red-500 hover:bg-red-50 print:hidden"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <button
              onClick={addRepas}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm font-semibold text-[#0B4F6C] transition hover:bg-slate-50 print:hidden"
            >
              <Plus size={15} /> إضافة مصروف
            </button>
          </div>
        </Section>

        {/* Produits */}
        <Section
          title="مبيعات الزيوت والمنتجات"
          icon={Package}
          accent="#0F766E"
          open={open.produits}
          onToggle={() => toggle("produits")}
          total={totals.produits}
        >
          <div className="space-y-2">
            {PRODUCTS.map((p) => {
              const qty = num(produitsQty[p.id]);
              return (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-slate-800">{p.name}</div>
                    <div dir="ltr" className="text-[11px] text-slate-500">
                      {fmt(p.price)} DA/unité · {fmt(qty * p.price)} DA
                    </div>
                  </div>
                  <div className="w-20 shrink-0">
                    <NumInput value={produitsQty[p.id] || ""} onChange={(v) => setQty(p.id, v)} placeholder="0" />
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        {/* TPE */}
        <Section title="الدفع بالبطاقة (TPE)" icon={CreditCard} accent="#334155" open={open.tpe} onToggle={() => toggle("tpe")} total={totals.tpeVal}>
          <label className="mb-1.5 block text-xs font-semibold text-slate-500">Total TPE</label>
          <NumInput value={tpe} onChange={setTpe} />
          <p className="mt-2 text-xs text-slate-400">يُخصم تلقائيًا من الرصيد النقدي لأنه غير موجود داخل الصندوق.</p>
        </Section>

        {/* Espèces */}
        <Section title="النقدية (Espèces)" icon={Wallet} accent="#166534" open={open.especes} onToggle={() => toggle("especes")}>
          <label className="mb-1.5 block text-xs font-semibold text-slate-500">Espèces Réelles داخل الصندوق</label>
          <NumInput value={especes} onChange={setEspeces} />
        </Section>

        {/* Generate report button */}
        <button
          onClick={generateReport}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B4F6C] py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-[#0a4359] print:hidden"
        >
          <FileText size={18} />
          إنشاء التقرير النهائي
        </button>

        {/* Rapport */}
        <div ref={rapportRef}>
          <Section
            title="التقرير النهائي"
            icon={FileText}
            accent="#0B4F6C"
            open={open.rapport}
            onToggle={() => toggle("rapport")}
          >
            <div dir="ltr" className="space-y-1.5 text-sm text-slate-700">
              <Row label="Total Mazout" value={totals.mazout} />
              <Row label="Total Essence" value={totals.essence} />
              <Row label="Total Carburant" value={totals.carburant} bold />
              <Row label="Total Produits" value={totals.produits} />
              <Row label="Total Crédit" value={totals.credit} negative />
              <Row label="Total TPE" value={totals.tpeVal} negative />
              <Row label="Total Repas" value={totals.repasTotal} negative />
              <div className="my-2 border-t border-dashed border-slate-200" />
              <Row label="Solde Théorique" value={totals.soldeTheorique} bold />
              <Row label="Espèces Réelles" value={totals.espVal} bold />
              <div className="mt-1.5 text-xs text-slate-400">
                {(reportTime || new Date()).toLocaleDateString("fr-FR")} —{" "}
                {(reportTime || new Date()).toLocaleTimeString("fr-FR")}
              </div>
            </div>

            {/* Signature moment: excedent / manque */}
            <div
              className="mt-4 flex items-center justify-between rounded-xl p-4"
              style={{
                backgroundColor: isExcedent ? "#F0FDF4" : "#FEF2F2",
                border: `1px solid ${isExcedent ? "#BBF7D0" : "#FECACA"}`,
              }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: isExcedent ? "#DCFCE7" : "#FEE2E2", color: isExcedent ? "#15803D" : "#DC2626" }}
                >
                  {isExcedent ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                </span>
                <span className="text-sm font-bold" style={{ color: isExcedent ? "#15803D" : "#DC2626" }}>
                  {isExcedent ? "Excédent" : "Manque"}
                </span>
              </div>
              <span
                dir="ltr"
                className="font-mono text-xl font-extrabold"
                style={{ color: isExcedent ? "#15803D" : "#DC2626" }}
              >
                {fmt(Math.abs(totals.diff))} DA
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 print:hidden">
              <button
                onClick={saveReportToHistory}
                disabled={savingReport}
                className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-[#166534] py-3 text-sm font-bold text-white hover:bg-[#14532d] disabled:opacity-60"
              >
                {savingReport ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                حفظ التقرير في السجل
              </button>
              <button
                onClick={printReport}
                className="flex flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Printer size={17} /> طباعة / PDF
              </button>
              <button
                onClick={shareWhatsApp}
                className="flex flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Share2 size={17} /> WhatsApp
              </button>
              <button
                onClick={shareEmail}
                className="col-span-2 flex flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Mail size={17} /> البريد
              </button>
            </div>
          </Section>
        </div>

        {/* Historique */}
        <Section
          title="السجل — التقارير المحفوظة"
          subtitle={`${reportsIndex.length} تقرير محفوظ`}
          icon={History}
          accent="#475569"
          open={open.historique}
          onToggle={() => toggle("historique")}
        >
          {reportsIndex.length === 0 ? (
            <p className="text-sm text-slate-400">لا توجد تقارير محفوظة بعد. اضغط "حفظ التقرير في السجل" بعد إنشاء التقرير.</p>
          ) : (
            <div className="space-y-2">
              {reportsIndex.map((r) => {
                const d = new Date(r.date);
                const exc = r.diff >= 0;
                return (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
                    <div>
                      <div className="text-sm font-semibold text-slate-800">
                        {d.toLocaleDateString("fr-FR")} — {d.toLocaleTimeString("fr-FR")}
                      </div>
                      <div dir="ltr" className="text-xs text-slate-500">
                        Carburant: {fmt(r.carburant)} DA ·{" "}
                        <span style={{ color: exc ? "#15803D" : "#DC2626" }} className="font-semibold">
                          {exc ? "Excédent" : "Manque"} {fmt(Math.abs(r.diff))} DA
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => openSavedReport(r.id)}
                        className="rounded-md p-2 text-slate-500 hover:bg-slate-200"
                        title="عرض"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => deleteSavedReport(r.id)}
                        className="rounded-md p-2 text-red-500 hover:bg-red-50"
                        title="حذف"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>

        <div className="h-6" />
      </main>

      {/* Reset confirm modal */}
      {resetConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:hidden">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">تأكيد التفريغ</h3>
              <button onClick={() => setResetConfirm(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              سيتم حذف جميع البيانات المدخلة اليوم (المسودة الحالية) وبدء حساب يوم جديد. التقارير المحفوظة في السجل تبقى محفوظة. هذا الإجراء لا يمكن التراجع عنه.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setResetConfirm(false)}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                إلغاء
              </button>
              <button
                onClick={doReset}
                className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                تفريغ جميع الحقول
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Viewed saved report modal */}
      {viewedReport ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:hidden">
          <div className="max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-xl bg-white p-5 shadow-lg">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">تقرير محفوظ</h3>
              <button onClick={() => setViewedReport(null)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div dir="ltr" className="space-y-1.5 text-sm text-slate-700">
              <Row label="Total Mazout" value={viewedReport.totals.mazout} />
              <Row label="Total Essence" value={viewedReport.totals.essence} />
              <Row label="Total Carburant" value={viewedReport.totals.carburant} bold />
              <Row label="Total Produits" value={viewedReport.totals.produits} />
              <Row label="Total Crédit" value={viewedReport.totals.credit} negative />
              <Row label="Total TPE" value={viewedReport.totals.tpeVal} negative />
              <Row label="Total Repas" value={viewedReport.totals.repasTotal} negative />
              <div className="my-2 border-t border-dashed border-slate-200" />
              <Row label="Solde Théorique" value={viewedReport.totals.soldeTheorique} bold />
              <Row label="Espèces Réelles" value={viewedReport.totals.espVal} bold />
              <div className="mt-1.5 text-xs text-slate-400">{new Date(viewedReport.date).toLocaleString("fr-FR")}</div>
            </div>
            <div
              className="mt-4 flex items-center justify-between rounded-xl p-3"
              style={{
                backgroundColor: viewedReport.totals.diff >= 0 ? "#F0FDF4" : "#FEF2F2",
                border: `1px solid ${viewedReport.totals.diff >= 0 ? "#BBF7D0" : "#FECACA"}`,
              }}
            >
              <span
                className="text-sm font-bold"
                style={{ color: viewedReport.totals.diff >= 0 ? "#15803D" : "#DC2626" }}
              >
                {viewedReport.totals.diff >= 0 ? "Excédent" : "Manque"}
              </span>
              <span
                dir="ltr"
                className="font-mono text-lg font-extrabold"
                style={{ color: viewedReport.totals.diff >= 0 ? "#15803D" : "#DC2626" }}
              >
                {fmt(Math.abs(viewedReport.totals.diff))} DA
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}