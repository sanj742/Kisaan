export const schemes = [
  {
    id: "pm-kisan",
    title: "PM-KISAN Scheme",
    description: "Income support for eligible landholding farmer families.",
    category: "Financial Support",
    deadline: "Check official portal",
    applicationLink: "https://pmkisan.gov.in/",
    eligibility: ["Landholding farmer families", "Exclusions apply"],
    benefits: ["Direct benefit transfer"],
    documents: ["Aadhaar", "Land and bank records"],
  },
  {
    id: "kcc",
    title: "Kisan Credit Card",
    description: "Agricultural credit through participating banks.",
    category: "Credit Facility",
    deadline: "Check with lender",
    applicationLink:
      "https://sbi.co.in/web/agri-rural/agriculture-banking/crop-loan/kisan-credit-card",
    eligibility: [
      "Farmers and eligible cultivators",
      "Lender assessment applies",
    ],
    benefits: ["Credit for agricultural needs"],
    documents: ["Identity proof", "Cultivation documents"],
  },
];
export const banks = [
  {
    name: "State Bank of India",
    url: "https://sbi.co.in/web/agri-rural",
    product: "Kisan Credit Card",
  },
  {
    name: "HDFC Bank",
    url: "https://www.hdfcbank.com/",
    product: "Agricultural Term Loan",
  },
  { name: "ICICI Bank", url: "https://www.icicibank.com/" },
  { name: "Punjab National Bank", url: "https://pnb.bank.in/" },
  { name: "Bank of Baroda", url: "https://bankofbaroda.bank.in/" },
  { name: "Canara Bank", url: "https://canarabank.bank.in/" },
];
