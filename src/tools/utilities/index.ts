import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "utilities",
  "name": "Utilities",
  "title": "Utilities",
  "description": "Unit converters and everyday calculators.",
  "accent": "yellow"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "unix-timestamp",
    "name": "Unix Timestamp",
    "description": "Current epoch time and conversions",
    "category": "utilities",
    "alsoIn": [
      "developer"
    ],
    "impl": "timestamp-converter",
    "preset": {
      "now": true
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "unix timestamp",
      "epoch now",
      "current time",
      "seconds since 1970"
    ],
    "isNew": false
  },
  {
    "id": "aspect-ratio",
    "name": "Aspect Ratio Calculator",
    "description": "Calculate and scale dimensions by ratio",
    "category": "utilities",
    "alsoIn": [
      "design"
    ],
    "impl": "aspect-ratio",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "aspect ratio",
      "16:9",
      "dimensions",
      "resolution",
      "scale"
    ],
    "isNew": false
  },
  {
    "id": "scientific-calculator-pro",
    "name": "Scientific Calculator Pro",
    "description": "Full scientific calculator: trig, logs, powers, roots, factorials, nCr, memory and history",
    "category": "utilities",
    "alsoIn": [],
    "impl": "scientific-calculator-pro",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "scientific-calculator",
      "fraction-calculator",
      "logarithm-calculator",
      "exponent-calculator"
    ],
    "keywords": [
      "scientific calculator",
      "advanced calculator",
      "online calculator",
      "trigonometry",
      "sin cos tan",
      "logarithm",
      "ln",
      "square root",
      "nth root",
      "exponent",
      "factorial",
      "gamma",
      "ncr",
      "npr",
      "permutation",
      "combination",
      "gcd",
      "lcm",
      "modulo",
      "hyperbolic",
      "degrees radians",
      "engineering notation",
      "memory",
      "casio",
      "ti-84",
      "fx-991"
    ],
    "isNew": false
  },
  {
    "id": "unit-converter",
    "name": "Unit Converter",
    "description": "Length, mass, temperature, data, speed and more",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "unit",
      "convert",
      "metric",
      "imperial",
      "conversion"
    ],
    "isNew": false
  },
  {
    "id": "length-converter",
    "name": "Length Converter",
    "description": "Convert length units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "length"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "length",
      "meters",
      "feet",
      "inches",
      "miles",
      "km",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "weight-converter",
    "name": "Weight Converter",
    "description": "Convert weight units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "mass"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "weight",
      "mass",
      "kg",
      "pounds",
      "ounces",
      "grams",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "temperature-converter",
    "name": "Temperature Converter",
    "description": "Convert temperature units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "temperature"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "temperature",
      "celsius",
      "fahrenheit",
      "kelvin",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "speed-converter",
    "name": "Speed Converter",
    "description": "Convert speed units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "speed"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "speed",
      "mph",
      "km/h",
      "knots",
      "m/s",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "area-converter",
    "name": "Area Converter",
    "description": "Convert area units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "area"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "area",
      "square meters",
      "acres",
      "hectares",
      "sq ft",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "volume-converter",
    "name": "Volume Converter",
    "description": "Convert volume units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "volume"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "volume",
      "liters",
      "gallons",
      "cups",
      "ml",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "bytes-converter",
    "name": "Bytes Converter",
    "description": "Convert bytes units instantly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "unit-converter",
    "preset": {
      "category": "data"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "bytes",
      "kb",
      "mb",
      "gb",
      "tb",
      "kib",
      "mib",
      "data size",
      "convert",
      "units"
    ],
    "isNew": false
  },
  {
    "id": "percentage-calculator",
    "name": "Percentage Calculator",
    "description": "Percent of, what percent, change and difference",
    "category": "utilities",
    "alsoIn": [],
    "impl": "percentage-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "percent",
      "percentage",
      "calculator",
      "math",
      "of"
    ],
    "isNew": false
  },
  {
    "id": "percentage-change",
    "name": "Percentage Change",
    "description": "Increase or decrease between two values",
    "category": "utilities",
    "alsoIn": [],
    "impl": "percentage-calculator",
    "preset": {
      "focus": "change"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "percentage change",
      "increase",
      "decrease",
      "growth",
      "delta"
    ],
    "isNew": false
  },
  {
    "id": "ratio-calculator",
    "name": "Ratio Calculator",
    "description": "Simplify ratios and solve a : b = c : x",
    "category": "utilities",
    "alsoIn": [],
    "impl": "ratio-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "ratio",
      "proportion",
      "simplify",
      "scale",
      "a:b"
    ],
    "isNew": false
  },
  {
    "id": "compound-interest",
    "name": "Compound Interest",
    "description": "Growth with contributions, year by year",
    "category": "utilities",
    "alsoIn": [],
    "impl": "compound-interest",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "compound interest",
      "savings",
      "investment",
      "growth",
      "future value",
      "contributions"
    ],
    "isNew": false
  },
  {
    "id": "cagr-calculator",
    "name": "CAGR Calculator",
    "description": "Compound annual growth rate between two values",
    "category": "utilities",
    "alsoIn": [],
    "impl": "cagr-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "cagr",
      "annual growth",
      "return",
      "investment",
      "rate"
    ],
    "isNew": false
  },
  {
    "id": "loan-calculator",
    "name": "Loan Calculator",
    "description": "Monthly payment, total interest and amortization",
    "category": "utilities",
    "alsoIn": [],
    "impl": "loan-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "loan",
      "mortgage",
      "payment",
      "amortization",
      "interest",
      "schedule"
    ],
    "isNew": false
  },
  {
    "id": "emi-calculator",
    "name": "EMI Calculator",
    "description": "Equated monthly installment for any loan",
    "category": "utilities",
    "alsoIn": [],
    "impl": "loan-calculator",
    "preset": {
      "label": "EMI"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "emi",
      "equated monthly installment",
      "loan emi",
      "home loan",
      "car loan"
    ],
    "isNew": false
  },
  {
    "id": "discount-calculator",
    "name": "Discount Calculator",
    "description": "Sale price, savings and stacked discounts",
    "category": "utilities",
    "alsoIn": [],
    "impl": "discount-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "discount",
      "sale",
      "price",
      "savings",
      "percent off",
      "coupon"
    ],
    "isNew": false
  },
  {
    "id": "tip-calculator",
    "name": "Tip Calculator",
    "description": "Tip and split the bill",
    "category": "utilities",
    "alsoIn": [],
    "impl": "tip-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "tip",
      "gratuity",
      "split bill",
      "restaurant"
    ],
    "isNew": false
  },
  {
    "id": "time-calculator",
    "name": "Time Calculator",
    "description": "Add and subtract hours, minutes and seconds",
    "category": "utilities",
    "alsoIn": [],
    "impl": "time-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "time calculator",
      "add time",
      "hours",
      "minutes",
      "duration",
      "timesheet"
    ],
    "isNew": false
  },
  {
    "id": "date-difference",
    "name": "Date Difference",
    "description": "Days, weeks and business days between dates",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-difference",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "date difference",
      "days between",
      "age",
      "countdown",
      "business days",
      "add days"
    ],
    "isNew": false
  },
  {
    "id": "timezone-converter",
    "name": "Time Zone Converter",
    "description": "Compare a moment across time zones",
    "category": "utilities",
    "alsoIn": [],
    "impl": "timezone-converter",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "time zone",
      "timezone",
      "world clock",
      "utc",
      "meeting planner",
      "convert time"
    ],
    "isNew": false
  },
  {
    "id": "dpi-calculator",
    "name": "DPI & Print Size",
    "description": "Pixels, inches and DPI for printing",
    "category": "utilities",
    "alsoIn": [
      "design"
    ],
    "impl": "dpi-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "dpi",
      "ppi",
      "print size",
      "inches",
      "resolution",
      "300 dpi"
    ],
    "isNew": false
  },
  {
    "id": "resolution-calculator",
    "name": "Resolution Calculator",
    "description": "Megapixels, aspect ratio and pixel density",
    "category": "utilities",
    "alsoIn": [],
    "impl": "dpi-calculator",
    "preset": {
      "mode": "resolution"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "resolution",
      "megapixels",
      "ppi",
      "screen density",
      "4k",
      "1080p"
    ],
    "isNew": false
  },
  {
    "id": "scientific-calculator",
    "name": "Scientific Calculator",
    "description": "Trigonometry, logs, powers, factorials and history",
    "category": "utilities",
    "alsoIn": [],
    "impl": "scientific-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "calculator",
      "scientific",
      "sin",
      "cos",
      "tan",
      "log",
      "math",
      "expression",
      "evaluate"
    ],
    "isNew": false
  },
  {
    "id": "simple-interest",
    "name": "Simple Interest",
    "description": "Interest on a principal without compounding",
    "category": "utilities",
    "alsoIn": [
      "business"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "simple-interest"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "compound-interest",
      "loan-calculator"
    ],
    "keywords": [
      "simple interest",
      "interest",
      "principal",
      "loan"
    ],
    "isNew": false
  },
  {
    "id": "sip-calculator",
    "name": "SIP Calculator",
    "description": "Future value of a monthly investment plan",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "sip"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "compound-interest",
      "cagr-calculator"
    ],
    "keywords": [
      "sip",
      "systematic investment",
      "mutual fund",
      "monthly investment",
      "future value"
    ],
    "isNew": false
  },
  {
    "id": "inflation-calculator",
    "name": "Inflation Calculator",
    "description": "Future cost and purchasing power over time",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "inflation"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "inflation",
      "purchasing power",
      "future cost",
      "cpi"
    ],
    "isNew": false
  },
  {
    "id": "savings-goal",
    "name": "Savings Goal Calculator",
    "description": "How long until you reach a savings target",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "savings-goal"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "savings",
      "goal",
      "save",
      "months to save"
    ],
    "isNew": false
  },
  {
    "id": "rule-of-72",
    "name": "Rule of 72",
    "description": "Years for an investment to double",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "rule-of-72"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "rule of 72",
      "double money",
      "doubling time"
    ],
    "isNew": false
  },
  {
    "id": "unit-price",
    "name": "Unit Price Comparison",
    "description": "Which pack is better value per gram, ml or piece",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "unit-price"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "unit price",
      "price per",
      "best value",
      "compare price",
      "grocery"
    ],
    "isNew": false
  },
  {
    "id": "vat-calculator",
    "name": "VAT / GST / Sales Tax",
    "description": "Add or remove tax from a price",
    "category": "utilities",
    "alsoIn": [
      "business"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "vat"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "vat",
      "gst",
      "sales tax",
      "tax",
      "add tax",
      "remove tax",
      "inclusive"
    ],
    "isNew": false
  },
  {
    "id": "average-calculator",
    "name": "Average Calculator",
    "description": "Mean, sum and count of a list of numbers",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "average"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "statistics-calculator",
      "weighted-average"
    ],
    "keywords": [
      "average",
      "mean",
      "sum"
    ],
    "isNew": false
  },
  {
    "id": "weighted-average",
    "name": "Weighted Average",
    "description": "Average where each value has a weight",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "weighted-average"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "weighted average",
      "weighted mean",
      "gpa",
      "grade"
    ],
    "isNew": false
  },
  {
    "id": "prime-checker",
    "name": "Prime Number Checker",
    "description": "Is it prime? Prime factorization and the next prime",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "prime"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "prime",
      "factorization",
      "factors",
      "composite"
    ],
    "isNew": false
  },
  {
    "id": "gcd-lcm",
    "name": "GCD & LCM Calculator",
    "description": "Greatest common divisor and least common multiple",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "gcd-lcm"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "gcd",
      "lcm",
      "hcf",
      "greatest common divisor",
      "least common multiple"
    ],
    "isNew": false
  },
  {
    "id": "factorial-calculator",
    "name": "Factorial Calculator",
    "description": "Exact n! for large numbers",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "factorial"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "factorial",
      "n!",
      "permutations"
    ],
    "isNew": false
  },
  {
    "id": "exponent-calculator",
    "name": "Exponent & Root Calculator",
    "description": "Powers and nth roots",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "exponent"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "exponent",
      "power",
      "root",
      "nth root",
      "square"
    ],
    "isNew": false
  },
  {
    "id": "logarithm-calculator",
    "name": "Logarithm Calculator",
    "description": "log in any base, ln and log₂",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "logarithm"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "log",
      "logarithm",
      "ln",
      "natural log",
      "log2"
    ],
    "isNew": false
  },
  {
    "id": "modulo-calculator",
    "name": "Modulo Calculator",
    "description": "Modulo vs. remainder, and the integer quotient",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "modulo"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "modulo",
      "mod",
      "remainder",
      "division"
    ],
    "isNew": false
  },
  {
    "id": "quadratic-solver",
    "name": "Quadratic Equation Solver",
    "description": "Real and complex roots of ax² + bx + c",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "quadratic"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "quadratic",
      "equation",
      "roots",
      "solver",
      "discriminant"
    ],
    "isNew": false
  },
  {
    "id": "fraction-calculator",
    "name": "Fraction Calculator",
    "description": "Add, subtract, multiply and divide fractions",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "fraction"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "fraction",
      "fractions",
      "mixed number",
      "simplify"
    ],
    "isNew": false
  },
  {
    "id": "split-bill",
    "name": "Split Bill Calculator",
    "description": "Split a bill and tip between people",
    "category": "utilities",
    "alsoIn": [],
    "impl": "tip-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "split bill",
      "split",
      "share",
      "restaurant",
      "per person"
    ],
    "isNew": false
  },
  {
    "id": "proportion-calculator",
    "name": "Proportion Calculator",
    "description": "Solve a : b = c : x and simplify ratios",
    "category": "utilities",
    "alsoIn": [],
    "impl": "ratio-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "proportion",
      "rule of three",
      "cross multiply",
      "ratio"
    ],
    "isNew": false
  },
  {
    "id": "mortgage-calculator",
    "name": "Mortgage Calculator",
    "description": "Monthly payment, total interest and amortization",
    "category": "utilities",
    "alsoIn": [
      "business"
    ],
    "impl": "loan-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "mortgage",
      "home loan",
      "house",
      "monthly payment",
      "amortization"
    ],
    "isNew": false
  },
  {
    "id": "world-clock",
    "name": "World Clock",
    "description": "Current time across cities and time zones",
    "category": "utilities",
    "alsoIn": [],
    "impl": "timezone-converter",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "world clock",
      "time zones",
      "current time",
      "cities",
      "meeting planner"
    ],
    "isNew": false
  },
  {
    "id": "qr-generator",
    "name": "QR Code Generator",
    "description": "Links, text, Wi-Fi, contacts and more, PNG or SVG",
    "category": "utilities",
    "alsoIn": [
      "business",
      "social"
    ],
    "impl": "qr-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "qr-scanner",
      "barcode-generator",
      "wifi-qr"
    ],
    "keywords": [
      "qr",
      "qr code",
      "generator",
      "link",
      "url",
      "wifi",
      "vcard",
      "scan"
    ],
    "isNew": false
  },
  {
    "id": "wifi-qr",
    "name": "Wi-Fi QR Code",
    "description": "Let guests join your Wi-Fi by scanning",
    "category": "utilities",
    "alsoIn": [],
    "impl": "qr-generator",
    "preset": {
      "kind": "wifi"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "wifi qr",
      "wi-fi",
      "network",
      "password",
      "guest"
    ],
    "isNew": false
  },
  {
    "id": "vcard-qr",
    "name": "Contact QR Code (vCard)",
    "description": "A scannable business card",
    "category": "utilities",
    "alsoIn": [
      "business"
    ],
    "impl": "qr-generator",
    "preset": {
      "kind": "vcard"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "vcard",
      "contact",
      "business card",
      "qr"
    ],
    "isNew": false
  },
  {
    "id": "qr-scanner",
    "name": "QR Code Scanner",
    "description": "Read QR codes from images, screenshots or your camera",
    "category": "utilities",
    "alsoIn": [],
    "impl": "qr-scanner",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "qr scanner",
      "scan",
      "read qr",
      "decode qr",
      "camera"
    ],
    "isNew": false
  },
  {
    "id": "barcode-generator",
    "name": "Barcode Generator",
    "description": "Code 128, EAN-13, UPC-A, EAN-8 and Code 39",
    "category": "utilities",
    "alsoIn": [
      "business"
    ],
    "impl": "barcode-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "barcode",
      "code 128",
      "ean",
      "upc",
      "code 39",
      "label",
      "sku"
    ],
    "isNew": false
  },
  {
    "id": "ean-barcode",
    "name": "EAN-13 Barcode",
    "description": "Retail product barcodes with automatic check digit",
    "category": "utilities",
    "alsoIn": [],
    "impl": "barcode-generator",
    "preset": {
      "format": "ean13"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "ean",
      "ean-13",
      "ean13",
      "product barcode",
      "gtin"
    ],
    "isNew": false
  },
  {
    "id": "upc-barcode",
    "name": "UPC-A Barcode",
    "description": "US/Canada retail barcodes",
    "category": "utilities",
    "alsoIn": [],
    "impl": "barcode-generator",
    "preset": {
      "format": "upca"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "upc",
      "upc-a",
      "barcode",
      "retail"
    ],
    "isNew": false
  },
  {
    "id": "week-number",
    "name": "Week Number",
    "description": "ISO week number, day of year and week date ranges",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-tools",
    "preset": {
      "mode": "week"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "week number",
      "iso week",
      "what week is it",
      "calendar week",
      "kw"
    ],
    "isNew": false
  },
  {
    "id": "iso-8601-formatter",
    "name": "ISO 8601 Formatter",
    "description": "A date in ISO 8601, RFC 2822, Unix and more",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-tools",
    "preset": {
      "mode": "iso"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "iso 8601",
      "date format",
      "rfc 2822",
      "utc",
      "timestamp format"
    ],
    "isNew": false
  },
  {
    "id": "relative-time",
    "name": "Relative Time",
    "description": "“3 days ago” or “in 2 hours” for any date",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-tools",
    "preset": {
      "mode": "relative"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "relative time",
      "time ago",
      "from now",
      "humanize date"
    ],
    "isNew": false
  },
  {
    "id": "countdown-timer",
    "name": "Countdown",
    "description": "Live countdown to (or time since) any date",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-tools",
    "preset": {
      "mode": "countdown"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "countdown",
      "days until",
      "time until",
      "event countdown"
    ],
    "isNew": false
  },
  {
    "id": "duration-calculator",
    "name": "Duration Calculator",
    "description": "Add durations like 1h 30m + 2:20:00, convert to ISO 8601",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-tools",
    "preset": {
      "mode": "duration"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "duration",
      "add time",
      "hours minutes",
      "iso duration",
      "pt1h"
    ],
    "isNew": false
  },
  {
    "id": "working-days",
    "name": "Working Days Calculator",
    "description": "Business days between dates, skipping weekends and holidays",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-tools",
    "preset": {
      "mode": "workdays"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "working days",
      "business days",
      "weekdays",
      "workdays",
      "excluding weekends"
    ],
    "isNew": false
  },
  {
    "id": "add-days",
    "name": "Add / Subtract Days",
    "description": "The date N days before or after another",
    "category": "utilities",
    "alsoIn": [],
    "impl": "date-difference",
    "preset": {
      "mode": "add"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "add days",
      "subtract days",
      "days from today",
      "date plus"
    ],
    "isNew": false
  },
  {
    "id": "random-number",
    "name": "Random Number Generator",
    "description": "Secure random numbers in any range, unique or sorted",
    "category": "utilities",
    "alsoIn": [],
    "impl": "random-generator",
    "preset": {
      "mode": "number"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random number",
      "rng",
      "random integer",
      "lottery",
      "pick a number"
    ],
    "isNew": false
  },
  {
    "id": "random-color",
    "name": "Random Color Generator",
    "description": "Random colors with HEX, RGB and HSL",
    "category": "utilities",
    "alsoIn": [],
    "impl": "random-generator",
    "preset": {
      "mode": "color"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random color",
      "color generator",
      "random hex"
    ],
    "isNew": false
  },
  {
    "id": "random-name",
    "name": "Random Name Generator",
    "description": "Made-up names and usernames for testing",
    "category": "utilities",
    "alsoIn": [],
    "impl": "random-generator",
    "preset": {
      "mode": "name"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random name",
      "name generator",
      "fake name"
    ],
    "isNew": false
  },
  {
    "id": "random-picker",
    "name": "Random Picker",
    "description": "Pick winners or shuffle a list fairly",
    "category": "utilities",
    "alsoIn": [],
    "impl": "random-generator",
    "preset": {
      "mode": "picker"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "random picker",
      "raffle",
      "giveaway",
      "wheel",
      "shuffle list",
      "choose random"
    ],
    "isNew": false
  },
  {
    "id": "dice-roller",
    "name": "Dice Roller & Coin Flip",
    "description": "Roll any dice (d4–d100) or flip a coin",
    "category": "utilities",
    "alsoIn": [],
    "impl": "random-generator",
    "preset": {
      "mode": "dice"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "dice",
      "roll dice",
      "d20",
      "coin flip",
      "heads or tails"
    ],
    "isNew": false
  },
  {
    "id": "number-base-converter",
    "name": "Number Base Converter",
    "description": "Binary, octal, decimal, hex and any base 2–36, any size",
    "category": "utilities",
    "alsoIn": [
      "developer"
    ],
    "impl": "number-tools",
    "preset": {
      "mode": "base"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "base converter",
      "binary to decimal",
      "decimal to hex",
      "hex to decimal",
      "radix",
      "two's complement",
      "base 36"
    ],
    "isNew": false
  },
  {
    "id": "roman-numerals",
    "name": "Roman Numeral Converter",
    "description": "Numbers to Roman numerals and back (1–3999)",
    "category": "utilities",
    "alsoIn": [],
    "impl": "number-tools",
    "preset": {
      "mode": "roman"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "roman numerals",
      "roman numeral converter",
      "mmxxiv",
      "number to roman"
    ],
    "isNew": false
  },
  {
    "id": "number-to-words",
    "name": "Number to Words",
    "description": "Write any number out in English words",
    "category": "utilities",
    "alsoIn": [],
    "impl": "number-tools",
    "preset": {
      "mode": "words",
      "style": "standard"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "number to words",
      "spell number",
      "numbers in words",
      "write number",
      "ordinal"
    ],
    "isNew": false
  },
  {
    "id": "amount-in-words",
    "name": "Amount in Words (Cheque Writer)",
    "description": "Money amounts written out for cheques and invoices",
    "category": "utilities",
    "alsoIn": [
      "business"
    ],
    "impl": "number-tools",
    "preset": {
      "mode": "words",
      "style": "cheque"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "cheque writer",
      "check writer",
      "amount in words",
      "dollars in words",
      "invoice amount words"
    ],
    "isNew": false
  },
  {
    "id": "stopwatch",
    "name": "Stopwatch",
    "description": "Precise stopwatch with lap times",
    "category": "utilities",
    "alsoIn": [],
    "impl": "timer",
    "preset": {
      "mode": "stopwatch"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "stopwatch",
      "lap timer",
      "chronometer",
      "stop watch"
    ],
    "isNew": false
  },
  {
    "id": "timer",
    "name": "Countdown Timer",
    "description": "Minutes-and-seconds timer with an alarm",
    "category": "utilities",
    "alsoIn": [],
    "impl": "timer",
    "preset": {
      "mode": "timer"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "timer",
      "countdown",
      "kitchen timer",
      "alarm",
      "5 minute timer",
      "online timer"
    ],
    "isNew": false
  },
  {
    "id": "pomodoro-timer",
    "name": "Pomodoro Timer",
    "description": "Focus and break rounds (25/5/15) with sound",
    "category": "utilities",
    "alsoIn": [],
    "impl": "timer",
    "preset": {
      "mode": "pomodoro"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pomodoro",
      "focus timer",
      "productivity",
      "work timer",
      "study timer",
      "tomato"
    ],
    "isNew": false
  },
  {
    "id": "bmi-calculator",
    "name": "BMI Calculator",
    "description": "Body mass index and the healthy weight range for your height",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "bmi"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "bmi",
      "body mass index",
      "healthy weight",
      "bmi calculator"
    ],
    "isNew": false
  },
  {
    "id": "calorie-calculator",
    "name": "Calorie Calculator (TDEE)",
    "description": "Daily calories to maintain, lose or gain weight",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "calories"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "calories",
      "tdee",
      "bmr",
      "calorie calculator",
      "maintenance calories",
      "mifflin"
    ],
    "isNew": false
  },
  {
    "id": "age-calculator",
    "name": "Age Calculator",
    "description": "Exact age in years, months and days, and the next birthday",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "age"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "age calculator",
      "how old am i",
      "date of birth",
      "birthday",
      "age in days"
    ],
    "isNew": false
  },
  {
    "id": "fuel-cost-calculator",
    "name": "Fuel Cost Calculator",
    "description": "Trip fuel cost from distance, economy and price",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "fuel-cost"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "fuel cost",
      "gas cost",
      "trip cost",
      "mpg",
      "petrol cost",
      "road trip"
    ],
    "isNew": false
  },
  {
    "id": "electricity-cost-calculator",
    "name": "Electricity Cost Calculator",
    "description": "Running cost of a device per day, month and year",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "electricity-cost"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "electricity cost",
      "power cost",
      "kwh",
      "energy cost",
      "watts",
      "appliance cost"
    ],
    "isNew": false
  },
  {
    "id": "pace-calculator",
    "name": "Running Pace Calculator",
    "description": "Pace, speed and race-time predictions",
    "category": "utilities",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "running-pace"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pace calculator",
      "running pace",
      "min per km",
      "marathon time",
      "5k pace",
      "race predictor"
    ],
    "isNew": false
  },
  {
    "id": "hardware-tester",
    "name": "Pre-Call Hardware & Pixel Tester",
    "description": "Check webcam mirror, live microphone level, stereo L/R speakers, and monitor dead pixels",
    "category": "utilities",
    "alsoIn": [
      "media"
    ],
    "impl": "hardware-tester",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 99,
    "multiPriority": null,
    "hint": "Instant Zoom/Meet pre-flight camera, mic, speaker & screen test",
    "related": [
      "webcam-recorder",
      "tone-generator"
    ],
    "keywords": [
      "hardware",
      "webcam",
      "mic",
      "microphone",
      "speaker",
      "stereo",
      "dead pixel",
      "screen"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
