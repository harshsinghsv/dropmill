import { useMemo, useState } from "react";
import {
  computeStatistics,
  FORMULAS,
  numberToWords,
  toRoman,
  UNIT_GROUPS,
} from "@/engines/calculators";
import type { ToolComponentProps } from "@/engines/types";
import { BTN_PRIMARY, CopyButton, INPUT_CLS, SectionCard, StatTile } from "./ui";

export function FormulaAndCalcView({ meta, initialData }: ToolComponentProps) {
  const impl = meta.impl;
  const preset = (meta.preset ?? {}) as Record<string, string>;

  // 1) Formula Calculator (all 40 Jellykit presets)
  const formulaKey = preset.formula || meta.id;
  const formulaDef = FORMULAS[formulaKey] || FORMULAS[meta.id] || FORMULAS["simple-interest"];
  const [fValues, setFValues] = useState<Record<string, number>>(() => {
    const out: Record<string, number> = {};
    for (const f of formulaDef.fields) out[f.key] = f.defaultValue;
    return out;
  });

  // 2) Specialized calculator states
  const [loanP, setLoanP] = useState(250000);
  const [loanR, setLoanR] = useState(6.5);
  const [loanY, setLoanY] = useState(30);

  const [pctA, setPctA] = useState(25);
  const [pctB, setPctB] = useState(200);

  const [ciP, setCiP] = useState(10000);
  const [ciR, setCiR] = useState(8);
  const [ciY, setCiY] = useState(10);
  const [ciN, setCiN] = useState(12);

  const [cagrStart, setCagrStart] = useState(10000);
  const [cagrEnd, setCagrEnd] = useState(21500);
  const [cagrYrs, setCagrYrs] = useState(5);

  const [discPrice, setDiscPrice] = useState(149);
  const [discPct, setDiscPct] = useState(25);

  const [tipBill, setTipBill] = useState(84);
  const [tipPct, setTipPct] = useState(18);
  const [tipSplit, setTipSplit] = useState(3);

  const [ratioA, setRatioA] = useState(1920);
  const [ratioB, setRatioB] = useState(1080);
  const [ratioNewA, setRatioNewA] = useState(1280);

  const [statInput, setStatInput] = useState(initialData?.text || "12, 18, 25, 29, 34, 41, 47, 52, 68");
  const stats = useMemo(() => {
    const nums = statInput
      .split(/[\s,;]+/)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    return computeStatistics(nums);
  }, [statInput]);

  // Unit Converter
  const defaultUnitGroup = preset.category && (preset.category in UNIT_GROUPS || preset.category === "temperature")
    ? preset.category
    : "length";
  const [unitGroup, setUnitGroup] = useState(defaultUnitGroup);
  const [unitVal, setUnitVal] = useState(10);
  const [fromUnit, setFromUnit] = useState(() =>
    defaultUnitGroup === "temperature" ? "C" : Object.keys(UNIT_GROUPS[defaultUnitGroup]?.units ?? UNIT_GROUPS.length.units)[0]
  );
  const [toUnit, setToUnit] = useState(() =>
    defaultUnitGroup === "temperature" ? "F" : Object.keys(UNIT_GROUPS[defaultUnitGroup]?.units ?? UNIT_GROUPS.length.units)[1] ?? "m"
  );

  // Number Tools
  const [numInput, setNumInput] = useState("2025");
  const [baseIn, setBaseIn] = useState(10);

  // Typography / CSS Scale / Spacing / Clamp / DPI
  const [baseSize, setBaseSize] = useState(16);
  const [scaleRatio, setScaleRatio] = useState(1.25);
  const [clampMin, setClampMin] = useState(16);
  const [clampMax, setClampMax] = useState(42);
  const [dpiW, setDpiW] = useState(2560);
  const [dpiH, setDpiH] = useState(1440);
  const [dpiDiag, setDpiDiag] = useState(27);

  // Scientific Calculator
  const [expr, setExpr] = useState("sqrt(144) + sin(pi / 6) * 20");

  // Time Calculator
  const [hh1, setHh1] = useState("02:45:30");
  const [hh2, setHh2] = useState("01:30:45");

  const evalSci = () => {
    try {
      const cleaned = expr
        .replace(/\bpi\b/gi, "Math.PI")
        .replace(/\be\b/g, "Math.E")
        .replace(/\bsqrt\(/g, "Math.sqrt(")
        .replace(/\bsin\(/g, "Math.sin(")
        .replace(/\bcos\(/g, "Math.cos(")
        .replace(/\btan\(/g, "Math.tan(")
        .replace(/\blog\(/g, "Math.log10(")
        .replace(/\bln\(/g, "Math.log(")
        .replace(/\babs\(/g, "Math.abs(")
        .replace(/\^/g, "**");
      if (!/^[0-9+\-*/().,\sMathPIEsqrtcintalob\*]+$/.test(cleaned)) return "Unsafe expression";
      const val = Function(`"use strict"; return (${cleaned});`)();
      return String(val);
    } catch {
      return "Syntax Error";
    }
  };

  if (impl === "unit-converter") {
    const isTemp = unitGroup === "temperature";
    const tempVal = (() => {
      if (!isTemp) return 0;
      const c = fromUnit === "C" ? unitVal : fromUnit === "F" ? ((unitVal - 32) * 5) / 9 : unitVal - 273.15;
      return toUnit === "C" ? c : toUnit === "F" ? (c * 9) / 5 + 32 : c + 273.15;
    })();
    const group = UNIT_GROUPS[unitGroup] ?? UNIT_GROUPS.length;
    const stdVal = isTemp
      ? tempVal
      : (unitVal * (group.units[fromUnit] ?? 1)) / (group.units[toUnit] ?? 1);

    return (
      <div className="space-y-4">
        <SectionCard title="Unit Category">
          <div className="flex flex-wrap gap-1.5">
            {[...Object.keys(UNIT_GROUPS), "temperature"].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setUnitGroup(k);
                  if (k === "temperature") {
                    setFromUnit("C");
                    setToUnit("F");
                  } else {
                    const keys = Object.keys(UNIT_GROUPS[k].units);
                    setFromUnit(keys[0]);
                    setToUnit(keys[1] ?? keys[0]);
                  }
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize ${
                  unitGroup === k
                    ? "action-fill"
                    : "bg-black/[0.04] dark:bg-white/[0.05] text-foreground"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </SectionCard>
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          <SectionCard title="Input Value">
            <input
              type="number"
              value={unitVal}
              onChange={(e) => setUnitVal(Number(e.target.value))}
              className={INPUT_CLS}
            />
          </SectionCard>
          <SectionCard title="From">
            <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={INPUT_CLS}>
              {(isTemp ? ["C", "F", "K"] : Object.keys(group.units)).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </SectionCard>
          <SectionCard title="To">
            <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className={INPUT_CLS}>
              {(isTemp ? ["C", "F", "K"] : Object.keys(group.units)).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </SectionCard>
        </div>
        <StatTile label="Converted Result" value={`${Number.isFinite(stdVal) ? stdVal.toLocaleString(undefined, { maximumFractionDigits: 6 }) : "—"} ${toUnit}`} />
      </div>
    );
  }

  if (impl === "number-tools") {
    const parsed = parseInt(numInput, baseIn);
    const valid = !Number.isNaN(parsed);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          <SectionCard title="Number / Value">
            <input value={numInput} onChange={(e) => setNumInput(e.target.value)} className={INPUT_CLS} />
          </SectionCard>
          <SectionCard title="Input Base">
            <select value={baseIn} onChange={(e) => setBaseIn(Number(e.target.value))} className={INPUT_CLS}>
              <option value={10}>Decimal (Base 10)</option>
              <option value={16}>Hexadecimal (Base 16)</option>
              <option value={2}>Binary (Base 2)</option>
              <option value={8}>Octal (Base 8)</option>
            </select>
          </SectionCard>
        </div>
        {valid ? (
          <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
            <StatTile label="Decimal" value={parsed.toString(10)} />
            <StatTile label="Binary" value={parsed.toString(2)} />
            <StatTile label="Hex" value={`0x${parsed.toString(16).toUpperCase()}`} />
            <StatTile label="Octal" value={parsed.toString(8)} />
            <StatTile label="Roman Numerals" value={toRoman(parsed)} />
            <StatTile label="Words" value={numberToWords(parsed)} />
          </div>
        ) : (
          <SectionCard><div className="text-[12px] text-muted-foreground">Enter a valid integer in base {baseIn}.</div></SectionCard>
        )}
      </div>
    );
  }

  if (impl === "statistics-calculator") {
    return (
      <div className="space-y-4">
        <SectionCard title="Dataset (comma, space, or newline separated numbers)">
          <textarea value={statInput} onChange={(e) => setStatInput(e.target.value)} className={INPUT_CLS + " min-h-[100px] font-mono"} />
        </SectionCard>
        {stats && (
          <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-3">
            <StatTile label="Count" value={stats.count} />
            <StatTile label="Sum" value={stats.sum.toFixed(2)} />
            <StatTile label="Mean" value={stats.mean.toFixed(4)} />
            <StatTile label="Median" value={stats.median.toFixed(4)} />
            <StatTile label="Min" value={stats.min} />
            <StatTile label="Max" value={stats.max} />
            <StatTile label="Std Dev" value={stats.stdDev.toFixed(4)} />
            <StatTile label="Variance" value={stats.variance.toFixed(4)} />
          </div>
        )}
      </div>
    );
  }

  if (impl === "loan-calculator") {
    const r = loanR / 100 / 12;
    const n = loanY * 12;
    const pmt = r === 0 ? loanP / n : (loanP * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const total = pmt * n;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <SectionCard title="Loan Principal ($)">
            <input type="number" value={loanP} onChange={(e) => setLoanP(Number(e.target.value))} className={INPUT_CLS} />
          </SectionCard>
          <SectionCard title="Interest Rate (% APR)">
            <input type="number" step={0.1} value={loanR} onChange={(e) => setLoanR(Number(e.target.value))} className={INPUT_CLS} />
          </SectionCard>
          <SectionCard title="Term (Years)">
            <input type="number" value={loanY} onChange={(e) => setLoanY(Number(e.target.value))} className={INPUT_CLS} />
          </SectionCard>
        </div>
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <StatTile label="Monthly Payment" value={`$${pmt.toFixed(2)}`} />
          <StatTile label="Total Interest" value={`$${(total - loanP).toFixed(2)}`} />
          <StatTile label="Total Paid" value={`$${total.toFixed(2)}`} />
        </div>
      </div>
    );
  }

  if (impl === "percentage-calculator") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <SectionCard title="A (%)"><input type="number" value={pctA} onChange={(e) => setPctA(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="B (Base)"><input type="number" value={pctB} onChange={(e) => setPctB(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <StatTile label={`${pctA}% of ${pctB}`} value={((pctA / 100) * pctB).toFixed(2)} />
          <StatTile label={`${pctA} is what % of ${pctB}`} value={`${pctB ? ((pctA / pctB) * 100).toFixed(2) : 0}%`} />
          <StatTile label={`% Change ${pctA} → ${pctB}`} value={`${pctA ? (((pctB - pctA) / pctA) * 100).toFixed(2) : 0}%`} />
        </div>
      </div>
    );
  }

  if (impl === "compound-interest") {
    const fv = ciP * Math.pow(1 + ciR / 100 / ciN, ciN * ciY);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-3">
          <SectionCard title="Principal ($)"><input type="number" value={ciP} onChange={(e) => setCiP(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Rate (%)"><input type="number" step={0.1} value={ciR} onChange={(e) => setCiR(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Years"><input type="number" value={ciY} onChange={(e) => setCiY(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Compounds / yr"><input type="number" value={ciN} onChange={(e) => setCiN(Math.max(1, Number(e.target.value)))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Future Value" value={`$${fv.toFixed(2)}`} />
          <StatTile label="Total Interest Earned" value={`$${(fv - ciP).toFixed(2)}`} />
        </div>
      </div>
    );
  }

  if (impl === "cagr-calculator") {
    const cagr = cagrStart > 0 && cagrYrs > 0 ? (Math.pow(cagrEnd / cagrStart, 1 / cagrYrs) - 1) * 100 : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <SectionCard title="Start Value"><input type="number" value={cagrStart} onChange={(e) => setCagrStart(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="End Value"><input type="number" value={cagrEnd} onChange={(e) => setCagrEnd(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Years"><input type="number" value={cagrYrs} onChange={(e) => setCagrYrs(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <StatTile label="Compound Annual Growth Rate (CAGR)" value={`${cagr.toFixed(2)}% / yr`} />
      </div>
    );
  }

  if (impl === "discount-calculator") {
    const saved = (discPrice * discPct) / 100;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <SectionCard title="Original Price ($)"><input type="number" value={discPrice} onChange={(e) => setDiscPrice(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Discount (%)"><input type="number" value={discPct} onChange={(e) => setDiscPct(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Final Price" value={`$${(discPrice - saved).toFixed(2)}`} />
          <StatTile label="You Save" value={`$${saved.toFixed(2)}`} />
        </div>
      </div>
    );
  }

  if (impl === "tip-calculator") {
    const tip = (tipBill * tipPct) / 100;
    const total = tipBill + tip;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <SectionCard title="Bill ($)"><input type="number" value={tipBill} onChange={(e) => setTipBill(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Tip (%)"><input type="number" value={tipPct} onChange={(e) => setTipPct(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="People"><input type="number" min={1} value={tipSplit} onChange={(e) => setTipSplit(Math.max(1, Number(e.target.value)))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <StatTile label="Tip Amount" value={`$${tip.toFixed(2)}`} />
          <StatTile label="Total Bill" value={`$${total.toFixed(2)}`} />
          <StatTile label="Per Person" value={`$${(total / tipSplit).toFixed(2)}`} />
        </div>
      </div>
    );
  }

  if (impl === "aspect-ratio" || impl === "ratio-calculator") {
    const g = ratioA && ratioB ? (function gc(x: number, y: number): number { return y ? gc(y, x % y) : Math.abs(x); })(Math.round(ratioA), Math.round(ratioB)) : 1;
    const scaledB = ratioA ? (ratioNewA * ratioB) / ratioA : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <SectionCard title="Width (A)"><input type="number" value={ratioA} onChange={(e) => setRatioA(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Height (B)"><input type="number" value={ratioB} onChange={(e) => setRatioB(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Target Width"><input type="number" value={ratioNewA} onChange={(e) => setRatioNewA(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Simplified Ratio" value={`${Math.round(ratioA / (g || 1))}:${Math.round(ratioB / (g || 1))}`} />
          <StatTile label="Scaled Height" value={scaledB.toFixed(2)} />
        </div>
      </div>
    );
  }

  if (impl === "dpi-calculator") {
    const diagPx = Math.hypot(dpiW, dpiH);
    const ppi = dpiDiag > 0 ? diagPx / dpiDiag : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
          <SectionCard title="Width (px)"><input type="number" value={dpiW} onChange={(e) => setDpiW(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Height (px)"><input type="number" value={dpiH} onChange={(e) => setDpiH(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Diagonal (in)"><input type="number" step={0.1} value={dpiDiag} onChange={(e) => setDpiDiag(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Pixel Density" value={`${ppi.toFixed(1)} PPI`} />
          <StatTile label="Total Pixels" value={`${((dpiW * dpiH) / 1e6).toFixed(2)} MP`} />
        </div>
      </div>
    );
  }

  if (impl === "type-scale" || impl === "spacing-calculator") {
    const steps = impl === "spacing-calculator"
      ? [0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8].map((m) => ({ name: `${m}x`, px: baseSize * m }))
      : [-2, -1, 0, 1, 2, 3, 4, 5].map((p) => ({ name: `Step ${p}`, px: baseSize * Math.pow(scaleRatio, p) }));
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <SectionCard title="Base Unit (px)"><input type="number" value={baseSize} onChange={(e) => setBaseSize(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Scale Ratio"><input type="number" step={0.05} value={scaleRatio} onChange={(e) => setScaleRatio(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-2">
          {steps.map((s) => (
            <StatTile key={s.name} label={s.name} value={`${s.px.toFixed(1)}px (${(s.px / 16).toFixed(3)}rem)`} />
          ))}
        </div>
      </div>
    );
  }

  if (impl === "clamp-generator") {
    const slope = ((clampMax - clampMin) / (1280 - 360)) * 100;
    const intercept = clampMin - (slope / 100) * 360;
    const css = `clamp(${clampMin}px, ${intercept.toFixed(2)}px + ${slope.toFixed(3)}vw, ${clampMax}px)`;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <SectionCard title="Min Size at 360px (px)"><input type="number" value={clampMin} onChange={(e) => setClampMin(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
          <SectionCard title="Max Size at 1280px (px)"><input type="number" value={clampMax} onChange={(e) => setClampMax(Number(e.target.value))} className={INPUT_CLS} /></SectionCard>
        </div>
        <SectionCard title="Fluid CSS clamp()" right={<CopyButton value={css} />}>
          <code className="text-[12.5px] font-mono text-foreground">{css}</code>
        </SectionCard>
      </div>
    );
  }

  if (impl === "scientific-calculator" || impl === "scientific-calculator-pro") {
    const out = evalSci();
    return (
      <div className="space-y-4">
        <SectionCard title="Mathematical Expression (sqrt, sin, cos, tan, log, ln, abs, pi, e, ^)">
          <input value={expr} onChange={(e) => setExpr(e.target.value)} className={INPUT_CLS + " font-mono"} />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["sqrt(256)", "sin(pi/4)", "log(1000)", "2^16 - 1", "(1+0.07)^10"].map((ex) => (
              <button key={ex} type="button" onClick={() => setExpr(ex)} className="rounded-lg bg-black/[0.04] dark:bg-white/[0.05] px-2 py-1 text-[11px] font-mono">
                {ex}
              </button>
            ))}
          </div>
        </SectionCard>
        <StatTile label="Evaluated Result" value={out} />
      </div>
    );
  }

  if (impl === "time-calculator") {
    const parseHMS = (s: string) => {
      const [h = 0, m = 0, sec = 0] = s.split(":").map(Number);
      return (h * 3600 + m * 60 + sec) || 0;
    };
    const fmt = (tot: number) => {
      const sign = tot < 0 ? "-" : "";
      const a = Math.abs(Math.round(tot));
      const h = Math.floor(a / 3600);
      const m = Math.floor((a % 3600) / 60);
      const sec = a % 60;
      return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    };
    const t1 = parseHMS(hh1);
    const t2 = parseHMS(hh2);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <SectionCard title="Duration A (HH:MM:SS)"><input value={hh1} onChange={(e) => setHh1(e.target.value)} className={INPUT_CLS + " font-mono"} /></SectionCard>
          <SectionCard title="Duration B (HH:MM:SS)"><input value={hh2} onChange={(e) => setHh2(e.target.value)} className={INPUT_CLS + " font-mono"} /></SectionCard>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Sum (A + B)" value={fmt(t1 + t2)} />
          <StatTile label="Difference (A − B)" value={fmt(t1 - t2)} />
        </div>
      </div>
    );
  }

  // Default: Parametric Formula Calculator
  const results = formulaDef.compute(fValues);
  return (
    <div className="space-y-4">
      <SectionCard title={formulaDef.title}>
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          {formulaDef.fields.map((f) => (
            <label key={f.key} className="block">
              <span className="mb-1 block text-[11px] font-medium text-muted-foreground">{f.label}</span>
              <input
                type="number"
                step={f.step ?? 1}
                min={f.min}
                value={fValues[f.key] ?? f.defaultValue}
                onChange={(e) => setFValues((prev) => ({ ...prev, [f.key]: Number(e.target.value) }))}
                className={INPUT_CLS}
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            const reset: Record<string, number> = {};
            for (const f of formulaDef.fields) reset[f.key] = f.defaultValue;
            setFValues(reset);
          }}
          className={`${BTN_PRIMARY} mt-3`}
        >
          Reset Defaults
        </button>
      </SectionCard>
      <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
        {results.map((r) => (
          <StatTile key={r.label} label={r.label} value={r.value} />
        ))}
      </div>
    </div>
  );
}
