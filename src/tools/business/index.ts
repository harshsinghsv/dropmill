import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "business",
  "name": "Business",
  "title": "Business tools",
  "description": "Invoices, receipts, quotes and the numbers behind a business.",
  "accent": "mint"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "invoice-generator",
    "name": "Invoice Generator",
    "description": "Professional invoices with line items, tax and discounts, saved as PDF",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "invoice"
    },
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "invoice",
      "bill",
      "billing",
      "freelance",
      "pdf invoice",
      "tax invoice"
    ],
    "isNew": false
  },
  {
    "id": "receipt-generator",
    "name": "Receipt Generator",
    "description": "Payment receipts as printable PDFs",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "receipt"
    },
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "receipt",
      "payment receipt",
      "paid",
      "proof of payment"
    ],
    "isNew": false
  },
  {
    "id": "quote-generator",
    "name": "Quote / Estimate Generator",
    "description": "Price quotes with validity dates",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "quote"
    },
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "quote",
      "estimate",
      "quotation",
      "proposal",
      "pricing"
    ],
    "isNew": false
  },
  {
    "id": "bill-generator",
    "name": "Simple Bill Generator",
    "description": "A quick bill for a customer",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "bill"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "bill",
      "simple bill",
      "cash memo"
    ],
    "isNew": false
  },
  {
    "id": "expense-report",
    "name": "Expense Report",
    "description": "Itemized expenses for reimbursement",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "expense"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "expense",
      "expense report",
      "reimbursement",
      "expenses"
    ],
    "isNew": false
  },
  {
    "id": "packing-slip",
    "name": "Packing Slip",
    "description": "Shipment contents without prices",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "packing"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "packing slip",
      "packing list",
      "shipping",
      "delivery note"
    ],
    "isNew": false
  },
  {
    "id": "profit-margin",
    "name": "Profit Margin Calculator",
    "description": "Margin, markup and profit from cost and price",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "profit-margin"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "markup-calculator",
      "break-even-calculator"
    ],
    "keywords": [
      "profit margin",
      "margin",
      "gross margin",
      "profit"
    ],
    "isNew": false
  },
  {
    "id": "markup-calculator",
    "name": "Markup Calculator",
    "description": "Selling price from cost and markup",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "markup"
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
      "markup",
      "price",
      "cost plus"
    ],
    "isNew": false
  },
  {
    "id": "break-even-calculator",
    "name": "Break-even Calculator",
    "description": "Units and revenue needed to cover costs",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "break-even"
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
      "break even",
      "breakeven",
      "fixed costs",
      "contribution margin"
    ],
    "isNew": false
  },
  {
    "id": "revenue-calculator",
    "name": "Revenue Calculator",
    "description": "Revenue now and projected with monthly growth",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "revenue"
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
      "revenue",
      "sales",
      "projection",
      "growth",
      "forecast"
    ],
    "isNew": false
  },
  {
    "id": "commission-calculator",
    "name": "Commission Calculator",
    "description": "Sales commission and total earnings",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "commission"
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
      "commission",
      "sales commission",
      "earnings"
    ],
    "isNew": false
  },
  {
    "id": "salary-calculator",
    "name": "Hourly ↔ Annual Salary",
    "description": "Convert between hourly, weekly, monthly and yearly pay",
    "category": "business",
    "alsoIn": [
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "salary"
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
      "salary",
      "hourly",
      "annual",
      "wage",
      "pay",
      "per hour"
    ],
    "isNew": false
  },
  {
    "id": "roi-calculator",
    "name": "ROI Calculator",
    "description": "Return on investment, with annualized return",
    "category": "business",
    "alsoIn": [
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "roi"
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
      "roi",
      "return on investment",
      "return",
      "profit"
    ],
    "isNew": false
  },
  {
    "id": "roas-calculator",
    "name": "ROAS Calculator",
    "description": "Return on ad spend",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "roas"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "ctr-calculator",
      "cpc-calculator",
      "cpm-calculator"
    ],
    "keywords": [
      "roas",
      "return on ad spend",
      "ads",
      "marketing"
    ],
    "isNew": false
  },
  {
    "id": "conversion-rate",
    "name": "Conversion Rate Calculator",
    "description": "Conversions as a share of visitors",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "conversion-rate"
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
      "conversion rate",
      "cro",
      "visitors",
      "conversions"
    ],
    "isNew": false
  },
  {
    "id": "ctr-calculator",
    "name": "CTR Calculator",
    "description": "Click-through rate from impressions and clicks",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "ctr"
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
      "ctr",
      "click through rate",
      "clicks",
      "impressions"
    ],
    "isNew": false
  },
  {
    "id": "cpm-calculator",
    "name": "CPM Calculator",
    "description": "Cost per thousand impressions",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "cpm"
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
      "cpm",
      "cost per mille",
      "impressions",
      "advertising"
    ],
    "isNew": false
  },
  {
    "id": "cpc-calculator",
    "name": "CPC Calculator",
    "description": "Cost per click",
    "category": "business",
    "alsoIn": [],
    "impl": "formula-calculator",
    "preset": {
      "formula": "cpc"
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
      "cpc",
      "cost per click",
      "ppc",
      "ads"
    ],
    "isNew": false
  },
  {
    "id": "invoice-hours",
    "name": "Timesheet to Invoice",
    "description": "Turn hours × rate into an invoice",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "invoice",
      "hourly": true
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
      "timesheet",
      "hours",
      "hourly invoice",
      "freelance",
      "consulting"
    ],
    "isNew": false
  },
  {
    "id": "purchase-order",
    "name": "Purchase Order Generator",
    "description": "Purchase orders to send to suppliers",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "purchase"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "purchase order",
      "po",
      "po generator",
      "order form",
      "supplier order"
    ],
    "isNew": false
  },
  {
    "id": "proforma-invoice",
    "name": "Proforma Invoice",
    "description": "A preliminary invoice for quotes and customs",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "proforma"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "proforma invoice",
      "pro forma",
      "preliminary invoice",
      "customs invoice"
    ],
    "isNew": false
  },
  {
    "id": "credit-note",
    "name": "Credit Note",
    "description": "Credit notes for refunds and invoice corrections",
    "category": "business",
    "alsoIn": [],
    "impl": "document-generator",
    "preset": {
      "kind": "credit"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "invoice-generator",
      "receipt-generator",
      "quote-generator",
      "vat-calculator"
    ],
    "keywords": [
      "credit note",
      "credit memo",
      "refund note",
      "invoice correction"
    ],
    "isNew": false
  },
  {
    "id": "freelance-rate-calculator",
    "name": "Freelance Rate Calculator",
    "description": "Hourly and day rate from your income goal, costs and tax",
    "category": "business",
    "alsoIn": [
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "freelance-rate"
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
      "freelance rate",
      "hourly rate",
      "day rate",
      "consulting rate",
      "what to charge"
    ],
    "isNew": false
  },
  {
    "id": "resume-builder",
    "name": "ATS Resume & CV Builder",
    "description": "Create clean ATS-ready resumes and export print-perfect PDFs locally",
    "category": "business",
    "alsoIn": [
      "pdf",
      "text"
    ],
    "impl": "resume-builder",
    "preset": null,
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": "Print to PDF or backup locally as JSON",
    "related": [
      "text-to-pdf",
      "word-counter"
    ],
    "keywords": [
      "resume",
      "cv",
      "ats",
      "career",
      "job",
      "pdf",
      "portfolio"
    ],
    "isNew": true
  },
  {
    "id": "email-signature-generator",
    "name": "HTML Email Signature Builder",
    "description": "Build clean table-safe rich email signatures for Gmail, Outlook, and Apple Mail",
    "category": "business",
    "alsoIn": [
      "social",
      "design"
    ],
    "impl": "email-signature-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 94,
    "multiPriority": null,
    "hint": "Copies rich formatted HTML directly to clipboard",
    "related": [
      "resume-builder",
      "vcard-qr"
    ],
    "keywords": [
      "email",
      "signature",
      "gmail",
      "outlook",
      "html",
      "business card"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
