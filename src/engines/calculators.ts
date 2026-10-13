export interface FormulaField {
  key: string;
  label: string;
  defaultValue: number;
  step?: number;
  min?: number;
}

export interface FormulaDef {
  title: string;
  fields: FormulaField[];
  compute: (v: Record<string, number>) => { label: string; value: string }[];
}

export const FORMULAS: Record<string, FormulaDef> = {
  "simple-interest": {
    title: "Simple Interest",
    fields: [
      { key: "p", label: "Principal ($)", defaultValue: 10000 },
      { key: "r", label: "Annual Rate (%)", defaultValue: 7.5, step: 0.1 },
      { key: "t", label: "Years", defaultValue: 5 },
    ],
    compute: ({ p, r, t }) => {
      const si = (p * r * t) / 100;
      return [
        { label: "Simple Interest", value: `$${si.toFixed(2)}` },
        { label: "Total Amount", value: `$${(p + si).toFixed(2)}` },
      ];
    },
  },
  sip: {
    title: "SIP Investment Growth",
    fields: [
      { key: "m", label: "Monthly SIP ($)", defaultValue: 500 },
      { key: "r", label: "Expected Annual Return (%)", defaultValue: 12, step: 0.5 },
      { key: "y", label: "Years", defaultValue: 10 },
    ],
    compute: ({ m, r, y }) => {
      const mr = r / 100 / 12;
      const n = y * 12;
      const fv = mr === 0 ? m * n : m * ((Math.pow(1 + mr, n) - 1) / mr) * (1 + mr);
      const invested = m * n;
      return [
        { label: "Future Value", value: `$${fv.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
        { label: "Total Invested", value: `$${invested.toLocaleString()}` },
        { label: "Wealth Gained", value: `$${(fv - invested).toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
      ];
    },
  },
  inflation: {
    title: "Inflation Purchasing Power",
    fields: [
      { key: "a", label: "Amount Today ($)", defaultValue: 10000 },
      { key: "r", label: "Inflation Rate (%)", defaultValue: 3.5, step: 0.1 },
      { key: "y", label: "Years", defaultValue: 10 },
    ],
    compute: ({ a, r, y }) => {
      const futureCost = a * Math.pow(1 + r / 100, y);
      const realValue = a / Math.pow(1 + r / 100, y);
      return [
        { label: `Equivalent Cost in ${y}y`, value: `$${futureCost.toFixed(2)}` },
        { label: "Purchasing Power Today", value: `$${realValue.toFixed(2)}` },
      ];
    },
  },
  "savings-goal": {
    title: "Monthly Savings Needed",
    fields: [
      { key: "g", label: "Target Goal ($)", defaultValue: 50000 },
      { key: "s", label: "Starting Balance ($)", defaultValue: 5000 },
      { key: "r", label: "Annual Return (%)", defaultValue: 5, step: 0.25 },
      { key: "y", label: "Years", defaultValue: 5 },
    ],
    compute: ({ g, s, r, y }) => {
      const mr = r / 100 / 12;
      const n = Math.max(1, y * 12);
      const fvStart = s * Math.pow(1 + mr, n);
      const rem = Math.max(0, g - fvStart);
      const req = mr === 0 ? rem / n : rem / ((Math.pow(1 + mr, n) - 1) / mr);
      return [{ label: "Required Monthly Deposit", value: `$${req.toFixed(2)} / mo` }];
    },
  },
  "rule-of-72": {
    title: "Rule of 72 Doubling Time",
    fields: [{ key: "r", label: "Annual Return (%)", defaultValue: 8, step: 0.25, min: 0.1 }],
    compute: ({ r }) => [
      { label: "Rule of 72 Estimate", value: `${(72 / Math.max(0.01, r)).toFixed(2)} years` },
      { label: "Exact Logarithmic", value: `${(Math.log(2) / Math.log(1 + r / 100)).toFixed(2)} years` },
    ],
  },
  "unit-price": {
    title: "Unit Price Comparator",
    fields: [
      { key: "p1", label: "Option A Price ($)", defaultValue: 4.99, step: 0.1 },
      { key: "q1", label: "Option A Qty (g/mL/pcs)", defaultValue: 500 },
      { key: "p2", label: "Option B Price ($)", defaultValue: 8.49, step: 0.1 },
      { key: "q2", label: "Option B Qty (g/mL/pcs)", defaultValue: 1000 },
    ],
    compute: ({ p1, q1, p2, q2 }) => {
      const u1 = q1 > 0 ? p1 / q1 : 0;
      const u2 = q2 > 0 ? p2 / q2 : 0;
      const winner = u1 <= u2 ? "Option A is cheaper" : "Option B is cheaper";
      return [
        { label: "Option A / Unit", value: `$${u1.toFixed(4)}` },
        { label: "Option B / Unit", value: `$${u2.toFixed(4)}` },
        { label: "Verdict", value: winner },
      ];
    },
  },
  vat: {
    title: "VAT / Sales Tax Calculator",
    fields: [
      { key: "amount", label: "Amount ($)", defaultValue: 120 },
      { key: "rate", label: "Tax Rate (%)", defaultValue: 20, step: 0.5 },
    ],
    compute: ({ amount, rate }) => {
      const addTax = amount * (1 + rate / 100);
      const exclTax = amount / (1 + rate / 100);
      return [
        { label: "Add Tax (Gross)", value: `$${addTax.toFixed(2)}` },
        { label: "Tax Added", value: `$${(addTax - amount).toFixed(2)}` },
        { label: "Remove Tax (Net)", value: `$${exclTax.toFixed(2)}` },
      ];
    },
  },
  average: {
    title: "Arithmetic Mean Quick Calculator",
    fields: [
      { key: "a", label: "Value 1", defaultValue: 82 },
      { key: "b", label: "Value 2", defaultValue: 91 },
      { key: "c", label: "Value 3", defaultValue: 76 },
      { key: "d", label: "Value 4", defaultValue: 95 },
    ],
    compute: ({ a, b, c, d }) => {
      const vals = [a, b, c, d];
      const sum = vals.reduce((s, x) => s + x, 0);
      return [
        { label: "Mean (Average)", value: (sum / 4).toFixed(4) },
        { label: "Sum", value: sum.toFixed(2) },
        { label: "Range", value: (Math.max(...vals) - Math.min(...vals)).toFixed(2) },
      ];
    },
  },
  "weighted-average": {
    title: "Weighted Average",
    fields: [
      { key: "v1", label: "Value 1", defaultValue: 85 },
      { key: "w1", label: "Weight 1", defaultValue: 30 },
      { key: "v2", label: "Value 2", defaultValue: 92 },
      { key: "w2", label: "Weight 2", defaultValue: 70 },
    ],
    compute: ({ v1, w1, v2, w2 }) => {
      const wsum = w1 + w2;
      const wa = wsum ? (v1 * w1 + v2 * w2) / wsum : 0;
      return [
        { label: "Weighted Mean", value: wa.toFixed(4) },
        { label: "Total Weight", value: String(wsum) },
      ];
    },
  },
  prime: {
    title: "Prime Number Checker",
    fields: [{ key: "n", label: "Integer n", defaultValue: 97, min: 0 }],
    compute: ({ n }) => {
      const intN = Math.floor(n);
      const p = isPrime(intN);
      const factors: number[] = [];
      let rem = Math.max(1, intN);
      for (let d = 2; d * d <= rem; d++) {
        while (rem % d === 0) {
          factors.push(d);
          rem /= d;
        }
      }
      if (rem > 1 && intN > 1) factors.push(rem);
      return [
        { label: "Prime Status", value: p ? "Prime" : "Composite" },
        { label: "Prime Factorization", value: factors.length ? factors.join(" × ") : "N/A" },
      ];
    },
  },
  "gcd-lcm": {
    title: "GCD & LCM Calculator",
    fields: [
      { key: "a", label: "Integer A", defaultValue: 48 },
      { key: "b", label: "Integer B", defaultValue: 180 },
    ],
    compute: ({ a, b }) => {
      const g = gcd(a, b);
      const l = Math.abs(Math.round(a) * Math.round(b)) / g;
      return [
        { label: "GCD (Greatest Common Divisor)", value: String(g) },
        { label: "LCM (Least Common Multiple)", value: String(Math.round(l)) },
      ];
    },
  },
  factorial: {
    title: "Factorial Calculator (n!)",
    fields: [{ key: "n", label: "Integer n (0–170)", defaultValue: 10, min: 0 }],
    compute: ({ n }) => {
      const k = Math.max(0, Math.min(170, Math.floor(n)));
      let f = 1;
      for (let i = 2; i <= k; i++) f *= i;
      return [
        { label: `${k}!`, value: k <= 20 ? f.toLocaleString() : f.toExponential(6) },
        { label: "Digits", value: String(Math.floor(Math.log10(f || 1)) + 1) },
      ];
    },
  },
  exponent: {
    title: "Exponent Calculator (xⁿ)",
    fields: [
      { key: "base", label: "Base (x)", defaultValue: 2, step: 0.5 },
      { key: "exp", label: "Exponent (n)", defaultValue: 16, step: 0.5 },
    ],
    compute: ({ base, exp }) => {
      const res = Math.pow(base, exp);
      return [
        { label: `${base}^${exp}`, value: Number.isFinite(res) ? res.toLocaleString(undefined, { maximumFractionDigits: 6 }) : "Overflow" },
      ];
    },
  },
  logarithm: {
    title: "Logarithm Calculator",
    fields: [
      { key: "x", label: "Value (x > 0)", defaultValue: 1024, min: 0.0001 },
      { key: "b", label: "Custom Base (b > 1)", defaultValue: 2, min: 1.0001 },
    ],
    compute: ({ x, b }) => {
      const safeX = Math.max(1e-9, x);
      const safeB = b <= 1 ? 2 : b;
      return [
        { label: `log_${safeB}(${safeX})`, value: (Math.log(safeX) / Math.log(safeB)).toFixed(6) },
        { label: `ln(${safeX})`, value: Math.log(safeX).toFixed(6) },
        { label: `log10(${safeX})`, value: Math.log10(safeX).toFixed(6) },
      ];
    },
  },
  modulo: {
    title: "Modulo / Remainder Calculator",
    fields: [
      { key: "a", label: "Dividend (a)", defaultValue: 137 },
      { key: "b", label: "Divisor (b)", defaultValue: 12 },
    ],
    compute: ({ a, b }) => {
      const div = b === 0 ? 1 : b;
      return [
        { label: "Euclidean Remainder (a mod b)", value: String(((a % div) + Math.abs(div)) % Math.abs(div)) },
        { label: "Integer Quotient", value: String(Math.trunc(a / div)) },
      ];
    },
  },
  quadratic: {
    title: "Quadratic Equation (ax² + bx + c = 0)",
    fields: [
      { key: "a", label: "a", defaultValue: 1 },
      { key: "b", label: "b", defaultValue: -5 },
      { key: "c", label: "c", defaultValue: 6 },
    ],
    compute: ({ a, b, c }) => {
      if (a === 0) return [{ label: "Linear Root", value: b !== 0 ? String(-c / b) : "No root" }];
      const disc = b * b - 4 * a * c;
      if (disc < 0) {
        const real = (-b / (2 * a)).toFixed(3);
        const imag = (Math.sqrt(-disc) / (2 * a)).toFixed(3);
        return [{ label: "Complex Roots", value: `${real} ± ${imag}i` }];
      }
      return [
        { label: "x₁", value: ((-b + Math.sqrt(disc)) / (2 * a)).toFixed(4) },
        { label: "x₂", value: ((-b - Math.sqrt(disc)) / (2 * a)).toFixed(4) },
        { label: "Discriminant", value: disc.toFixed(2) },
      ];
    },
  },
  fraction: {
    title: "Fraction Simplifier & Decimal",
    fields: [
      { key: "num", label: "Numerator", defaultValue: 48 },
      { key: "den", label: "Denominator", defaultValue: 64 },
    ],
    compute: ({ num, den }) => {
      const d = den === 0 ? 1 : den;
      const g = gcd(num, d);
      return [
        { label: "Simplified Fraction", value: `${Math.round(num / g)} / ${Math.round(d / g)}` },
        { label: "Decimal", value: (num / d).toFixed(6) },
        { label: "Percent", value: `${((num / d) * 100).toFixed(2)}%` },
      ];
    },
  },
  "px-rem": {
    title: "PX ↔ REM Converter",
    fields: [
      { key: "px", label: "Pixels (px)", defaultValue: 16 },
      { key: "base", label: "Root Font Size (px)", defaultValue: 16 },
    ],
    compute: ({ px, base }) => [
      { label: "REM", value: `${(px / Math.max(1, base)).toFixed(4)}rem` },
      { label: "Points (pt)", value: `${(px * 0.75).toFixed(2)}pt` },
    ],
  },
  viewport: {
    title: "PX ↔ VW / VH Converter",
    fields: [
      { key: "px", label: "Element Size (px)", defaultValue: 320 },
      { key: "vw", label: "Viewport Width (px)", defaultValue: 1440 },
      { key: "vh", label: "Viewport Height (px)", defaultValue: 900 },
    ],
    compute: ({ px, vw, vh }) => [
      { label: "Viewport Width (vw)", value: `${((px / Math.max(1, vw)) * 100).toFixed(3)}vw` },
      { label: "Viewport Height (vh)", value: `${((px / Math.max(1, vh)) * 100).toFixed(3)}vh` },
    ],
  },
  "grid-8": {
    title: "8pt / Baseline Grid Calculator",
    fields: [
      { key: "px", label: "Target Width / Size (px)", defaultValue: 1200 },
      { key: "cols", label: "Columns", defaultValue: 12 },
      { key: "gutter", label: "Gutter (px)", defaultValue: 24 },
    ],
    compute: ({ px, cols, gutter }) => {
      const colW = cols > 0 ? (px - gutter * Math.max(0, cols - 1)) / cols : px;
      return [
        { label: "Nearest 8pt Snap", value: `${Math.round(px / 8) * 8}px` },
        { label: "Column Width", value: `${colW.toFixed(2)}px` },
      ];
    },
  },
  "golden-ratio": {
    title: "Golden Ratio (φ = 1.618)",
    fields: [{ key: "a", label: "Shorter Side (a)", defaultValue: 100 }],
    compute: ({ a }) => [
      { label: "Longer Side (b)", value: (a * 1.6180339887).toFixed(2) },
      { label: "Total (a + b)", value: (a * 2.6180339887).toFixed(2) },
    ],
  },
  bmi: {
    title: "Body Mass Index (BMI)",
    fields: [
      { key: "w", label: "Weight (kg)", defaultValue: 70 },
      { key: "h", label: "Height (cm)", defaultValue: 175 },
    ],
    compute: ({ w, h }) => {
      const hm = Math.max(0.5, h / 100);
      const bmi = w / (hm * hm);
      const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
      return [
        { label: "BMI", value: bmi.toFixed(1) },
        { label: "Category", value: cat },
      ];
    },
  },
  calories: {
    title: "Daily TDEE & BMR (Mifflin-St Jeor)",
    fields: [
      { key: "w", label: "Weight (kg)", defaultValue: 72 },
      { key: "h", label: "Height (cm)", defaultValue: 175 },
      { key: "age", label: "Age (years)", defaultValue: 28 },
      { key: "act", label: "Activity Factor (1.2–1.9)", defaultValue: 1.55, step: 0.05 },
    ],
    compute: ({ w, h, age, act }) => {
      const bmr = 10 * w + 6.25 * h - 5 * age + 5;
      return [
        { label: "BMR (Resting)", value: `${Math.round(bmr)} kcal/day` },
        { label: "TDEE (Maintenance)", value: `${Math.round(bmr * act)} kcal/day` },
        { label: "Mild Cut (-400 kcal)", value: `${Math.round(bmr * act - 400)} kcal/day` },
      ];
    },
  },
  age: {
    title: "Age & Milestone Calculator",
    fields: [
      { key: "year", label: "Birth Year", defaultValue: 1998 },
      { key: "month", label: "Birth Month (1–12)", defaultValue: 6 },
      { key: "day", label: "Birth Day (1–31)", defaultValue: 15 },
    ],
    compute: ({ year, month, day }) => {
      const now = new Date();
      const dob = new Date(year, Math.max(0, month - 1), day);
      const diffDays = Math.max(0, Math.floor((now.getTime() - dob.getTime()) / 86400000));
      let yrs = now.getFullYear() - dob.getFullYear();
      if (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate())) yrs--;
      return [
        { label: "Exact Age", value: `${Math.max(0, yrs)} years` },
        { label: "Total Days Lived", value: diffDays.toLocaleString() },
        { label: "Total Hours Lived", value: (diffDays * 24).toLocaleString() },
      ];
    },
  },
  "fuel-cost": {
    title: "Trip Fuel Cost Estimator",
    fields: [
      { key: "dist", label: "Distance (km)", defaultValue: 350 },
      { key: "eff", label: "Consumption (L / 100km)", defaultValue: 6.8, step: 0.2 },
      { key: "price", label: "Fuel Price ($ / L)", defaultValue: 1.65, step: 0.05 },
    ],
    compute: ({ dist, eff, price }) => {
      const liters = (dist / 100) * eff;
      return [
        { label: "Fuel Needed", value: `${liters.toFixed(2)} L` },
        { label: "Trip Cost", value: `$${(liters * price).toFixed(2)}` },
      ];
    },
  },
  "electricity-cost": {
    title: "Electricity / kWh Cost Calculator",
    fields: [
      { key: "watts", label: "Appliance Power (Watts)", defaultValue: 1200 },
      { key: "hours", label: "Hours / Day", defaultValue: 4, step: 0.5 },
      { key: "rate", label: "Electricity Rate ($ / kWh)", defaultValue: 0.16, step: 0.01 },
    ],
    compute: ({ watts, hours, rate }) => {
      const kwhDay = (watts / 1000) * hours;
      return [
        { label: "Daily Cost", value: `$${(kwhDay * rate).toFixed(2)}` },
        { label: "Monthly (30d)", value: `$${(kwhDay * rate * 30).toFixed(2)}` },
        { label: "Yearly (365d)", value: `$${(kwhDay * rate * 365).toFixed(2)}` },
      ];
    },
  },
  "running-pace": {
    title: "Running Pace & Speed",
    fields: [
      { key: "km", label: "Distance (km)", defaultValue: 10, step: 0.5 },
      { key: "mins", label: "Time (minutes)", defaultValue: 48 },
    ],
    compute: ({ km, mins }) => {
      const pace = km > 0 ? mins / km : 0;
      const pMin = Math.floor(pace);
      const pSec = Math.round((pace - pMin) * 60);
      const speed = mins > 0 ? km / (mins / 60) : 0;
      return [
        { label: "Pace", value: `${pMin}:${String(pSec).padStart(2, "0")} / km` },
        { label: "Average Speed", value: `${speed.toFixed(2)} km/h` },
      ];
    },
  },
  "profit-margin": {
    title: "Gross Profit Margin & Markup",
    fields: [
      { key: "cost", label: "Cost ($)", defaultValue: 40 },
      { key: "rev", label: "Selling Price ($)", defaultValue: 100 },
    ],
    compute: ({ cost, rev }) => {
      const profit = rev - cost;
      const margin = rev ? (profit / rev) * 100 : 0;
      const markup = cost ? (profit / cost) * 100 : 0;
      return [
        { label: "Net Profit", value: `$${profit.toFixed(2)}` },
        { label: "Gross Margin", value: `${margin.toFixed(2)}%` },
        { label: "Markup", value: `${markup.toFixed(2)}%` },
      ];
    },
  },
  markup: {
    title: "Retail Price from Cost + Markup",
    fields: [
      { key: "cost", label: "Unit Cost ($)", defaultValue: 35 },
      { key: "pct", label: "Target Markup (%)", defaultValue: 65 },
    ],
    compute: ({ cost, pct }) => {
      const price = cost * (1 + pct / 100);
      const margin = price ? ((price - cost) / price) * 100 : 0;
      return [
        { label: "Selling Price", value: `$${price.toFixed(2)}` },
        { label: "Resulting Margin", value: `${margin.toFixed(2)}%` },
      ];
    },
  },
  "break-even": {
    title: "Break-Even Units",
    fields: [
      { key: "fixed", label: "Fixed Costs ($)", defaultValue: 15000 },
      { key: "price", label: "Unit Price ($)", defaultValue: 50 },
      { key: "varc", label: "Variable Cost / Unit ($)", defaultValue: 20 },
    ],
    compute: ({ fixed, price, varc }) => {
      const contrib = Math.max(0.01, price - varc);
      const units = Math.ceil(fixed / contrib);
      return [
        { label: "Break-Even Units", value: units.toLocaleString() },
        { label: "Break-Even Revenue", value: `$${(units * price).toLocaleString()}` },
      ];
    },
  },
  revenue: {
    title: "Revenue & ARR Estimator",
    fields: [
      { key: "customers", label: "Active Customers", defaultValue: 420 },
      { key: "arpa", label: "Monthly Price / Customer ($)", defaultValue: 29 },
      { key: "growth", label: "MoM Growth (%)", defaultValue: 8 },
    ],
    compute: ({ customers, arpa, growth }) => {
      const mrr = customers * arpa;
      const proj12 = mrr * Math.pow(1 + growth / 100, 12);
      return [
        { label: "Current MRR", value: `$${mrr.toLocaleString()}` },
        { label: "Current ARR", value: `$${(mrr * 12).toLocaleString()}` },
        { label: "12-Month Projected MRR", value: `$${Math.round(proj12).toLocaleString()}` },
      ];
    },
  },
  commission: {
    title: "Sales Commission Calculator",
    fields: [
      { key: "sales", label: "Total Sales ($)", defaultValue: 45000 },
      { key: "rate", label: "Commission Rate (%)", defaultValue: 8, step: 0.5 },
      { key: "base", label: "Base Retainer ($)", defaultValue: 3000 },
    ],
    compute: ({ sales, rate, base }) => {
      const comm = (sales * rate) / 100;
      return [
        { label: "Commission Earned", value: `$${comm.toFixed(2)}` },
        { label: "Total Compensation", value: `$${(base + comm).toFixed(2)}` },
      ];
    },
  },
  salary: {
    title: "Annual ↔ Hourly Salary Converter",
    fields: [
      { key: "annual", label: "Annual Salary ($)", defaultValue: 96000 },
      { key: "hrs", label: "Hours / Week", defaultValue: 40 },
    ],
    compute: ({ annual, hrs }) => {
      const safeH = Math.max(1, hrs);
      return [
        { label: "Hourly Rate", value: `$${(annual / (safeH * 52)).toFixed(2)}/hr` },
        { label: "Monthly Gross", value: `$${(annual / 12).toFixed(2)}` },
        { label: "Bi-Weekly Gross", value: `$${(annual / 26).toFixed(2)}` },
      ];
    },
  },
  roi: {
    title: "Return on Investment (ROI)",
    fields: [
      { key: "inv", label: "Invested ($)", defaultValue: 5000 },
      { key: "ret", label: "Returned ($)", defaultValue: 7400 },
    ],
    compute: ({ inv, ret }) => {
      const net = ret - inv;
      const roi = inv ? (net / inv) * 100 : 0;
      return [
        { label: "Net Gain", value: `$${net.toFixed(2)}` },
        { label: "ROI", value: `${roi.toFixed(2)}%` },
      ];
    },
  },
  roas: {
    title: "ROAS (Return on Ad Spend)",
    fields: [
      { key: "rev", label: "Ad-Attributed Revenue ($)", defaultValue: 18500 },
      { key: "spend", label: "Ad Spend ($)", defaultValue: 4000 },
    ],
    compute: ({ rev, spend }) => [
      { label: "ROAS Multiple", value: `${spend ? (rev / spend).toFixed(2) : "0"}x` },
      { label: "ROAS %", value: `${spend ? ((rev / spend) * 100).toFixed(1) : "0"}%` },
    ],
  },
  "conversion-rate": {
    title: "Conversion Rate (CVR)",
    fields: [
      { key: "conv", label: "Conversions", defaultValue: 184 },
      { key: "visits", label: "Total Visitors", defaultValue: 5200 },
    ],
    compute: ({ conv, visits }) => [
      { label: "Conversion Rate", value: `${visits ? ((conv / visits) * 100).toFixed(2) : "0"}%` },
    ],
  },
  ctr: {
    title: "Click-Through Rate (CTR)",
    fields: [
      { key: "clicks", label: "Clicks", defaultValue: 410 },
      { key: "impr", label: "Impressions", defaultValue: 12000 },
    ],
    compute: ({ clicks, impr }) => [
      { label: "CTR", value: `${impr ? ((clicks / impr) * 100).toFixed(2) : "0"}%` },
    ],
  },
  cpm: {
    title: "CPM (Cost per 1,000 Impressions)",
    fields: [
      { key: "spend", label: "Total Spend ($)", defaultValue: 900 },
      { key: "impr", label: "Impressions", defaultValue: 150000 },
    ],
    compute: ({ spend, impr }) => [
      { label: "CPM", value: `$${impr ? ((spend / impr) * 1000).toFixed(2) : "0.00"}` },
    ],
  },
  cpc: {
    title: "CPC (Cost Per Click)",
    fields: [
      { key: "spend", label: "Total Spend ($)", defaultValue: 1200 },
      { key: "clicks", label: "Clicks", defaultValue: 860 },
    ],
    compute: ({ spend, clicks }) => [
      { label: "CPC", value: `$${clicks ? (spend / clicks).toFixed(2) : "0.00"}` },
    ],
  },
  "freelance-rate": {
    title: "Freelance Hourly Rate Planner",
    fields: [
      { key: "target", label: "Target Net Income ($/yr)", defaultValue: 110000 },
      { key: "expenses", label: "Annual Overhead ($)", defaultValue: 12000 },
      { key: "billable", label: "Billable Hours / Year", defaultValue: 1350 },
    ],
    compute: ({ target, expenses, billable }) => {
      const safeB = Math.max(1, billable);
      const hr = (target + expenses) / safeB;
      return [
        { label: "Minimum Hourly Rate", value: `$${hr.toFixed(2)}/hr` },
        { label: "Recommended (+25% tax buffer)", value: `$${(hr * 1.25).toFixed(2)}/hr` },
      ];
    },
  },
};

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}

export function isPrime(n: number): boolean {
  n = Math.floor(n);
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export function toRoman(num: number): string {
  if (num <= 0 || num > 3999) return "Out of range (1–3999)";
  const map: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let n = Math.floor(num);
  let out = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

export function numberToWords(n: number): string {
  n = Math.floor(n);
  if (n === 0) return "zero";
  if (n < 0) return "minus " + numberToWords(-n);
  const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const chunk = (x: number): string => {
    if (x < 20) return ones[x];
    if (x < 100) return tens[Math.floor(x / 10)] + (x % 10 ? "-" + ones[x % 10] : "");
    return ones[Math.floor(x / 100)] + " hundred" + (x % 100 ? " " + chunk(x % 100) : "");
  };
  const scales = ["", " thousand", " million", " billion"];
  let res = "";
  let i = 0;
  while (n > 0) {
    const c = n % 1000;
    if (c) res = chunk(c) + scales[i] + (res ? " " + res : "");
    n = Math.floor(n / 1000);
    i++;
  }
  return res.trim();
}

export function computeStatistics(nums: number[]) {
  if (!nums.length) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((s, x) => s + x, 0);
  const mean = sum / nums.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const variance = nums.reduce((s, x) => s + (x - mean) ** 2, 0) / nums.length;
  const stdDev = Math.sqrt(variance);
  return { count: nums.length, sum, mean, median, min: sorted[0], max: sorted[sorted.length - 1], stdDev, variance };
}

export const UNIT_GROUPS: Record<string, { label: string; units: Record<string, number> }> = {
  length: {
    label: "Length (base: meters)",
    units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
  },
  mass: {
    label: "Weight & Mass (base: kg)",
    units: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523, ton: 1000 },
  },
  area: {
    label: "Area (base: m²)",
    units: { "m²": 1, "km²": 1_000_000, "ft²": 0.092903, acre: 4046.856, hectare: 10000 },
  },
  volume: {
    label: "Volume (base: liters)",
    units: { L: 1, mL: 0.001, "m³": 1000, gal: 3.78541, qt: 0.946353, cup: 0.236588 },
  },
  speed: {
    label: "Speed (base: m/s)",
    units: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, knot: 0.514444 },
  },
  data: {
    label: "Data Storage (base: Bytes)",
    units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
  },
};
