// Career list for public pages (APP_SPEC §5.1, §8).
// Later this seeds the Career table; for now the landing page reads it directly.

export type CareerIcon =
  | "chart"
  | "briefcase"
  | "database"
  | "shield"
  | "server"
  | "box"
  | "calculator"
  | "brain";

export type CareerCard = {
  slug: string;
  title: string;
  summary: string;
  icon: CareerIcon;
  status: "available" | "coming_soon";
};

export const careers: CareerCard[] = [
  {
    slug: "data-analyst",
    title: "Data Analyst",
    summary:
      "Use data to help companies make better decisions. You'll work with numbers, charts, and reports to find trends.",
    icon: "chart",
    status: "available",
  },
  {
    slug: "stock-broker",
    title: "Stock Broker",
    summary:
      "Help people and companies buy and sell stocks. It's a fast-paced role that requires strong communication skills.",
    icon: "briefcase",
    status: "coming_soon",
  },
  {
    slug: "crm-analyst",
    title: "CRM Analyst",
    summary:
      "Help companies organize their customer data so they can understand customers and sell more effectively.",
    icon: "database",
    status: "coming_soon",
  },
  {
    slug: "risk-fraud-analyst",
    title: "Risk & Fraud Analyst",
    summary:
      "Protect companies from financial losses by identifying suspicious activity and preventing fraud.",
    icon: "shield",
    status: "coming_soon",
  },
  {
    slug: "data-engineer",
    title: "Data Engineer",
    summary:
      "Build the systems that store and process large amounts of data. You'll be the architect of data pipelines.",
    icon: "server",
    status: "coming_soon",
  },
  {
    slug: "product-analyst",
    title: "Product Analyst",
    summary:
      "Help product managers understand how users interact with software by analyzing how people use features.",
    icon: "box",
    status: "coming_soon",
  },
  {
    slug: "financial-analyst",
    title: "Financial Analyst",
    summary:
      "Analyze financial data to forecast future revenue and expenses, and help businesses make smart money decisions.",
    icon: "calculator",
    status: "coming_soon",
  },
  {
    slug: "data-scientist",
    title: "Data Scientist",
    summary:
      "Use math and programming to find patterns in data and build models that help answer hard questions.",
    icon: "brain",
    status: "coming_soon",
  },
];
