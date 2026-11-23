// Career detail pages (APP_SPEC §5.3).

export type CareerDetail = {
  dayToDay: string[];
  tools: string[];
  required: string[];
  helpful: string[];
  entryRoutes: string[];
  entryRoles: string[];
  challenges: string[];
  faq: { q: string; a: string }[];
};

export const careerDetails: Record<string, CareerDetail> = {
  "data-analyst": {
    dayToDay: [
      "Turn vague business questions into questions data can answer",
      "Pull data from databases with SQL and from spreadsheets",
      "Clean messy data so the numbers can be trusted",
      "Find trends and explain why they happen",
      "Build charts and dashboards the team checks every week",
      "Write short reports with recommendations",
    ],
    tools: ["Excel / Google Sheets", "SQL (PostgreSQL, BigQuery)", "Looker Studio", "Power BI", "Python (optional)"],
    required: [
      "Data Literacy",
      "Spreadsheet Analysis",
      "Statistics Basics",
      "SQL Fundamentals",
      "Data Cleaning",
      "Data Visualization",
      "Analytical Thinking",
    ],
    helpful: ["Python or R", "Presentation skills", "Basic business knowledge (sales, marketing, finance)"],
    entryRoutes: [
      "Degree in information systems, statistics, math, economics, or computer science",
      "Any degree plus a strong portfolio of projects",
      "Bootcamps or online courses plus portfolio evidence",
    ],
    entryRoles: ["Data Analyst Intern", "Junior Data Analyst", "Reporting Analyst", "Business Intelligence Analyst"],
    challenges: [
      "Real data is messy; a lot of the job is cleaning it",
      "Stakeholders often ask unclear questions",
      "Your work only matters if people understand and act on it",
    ],
    faq: [
      { q: "Do I need to be good at math?", a: "You need comfortable basic statistics and logic, not advanced math. Clear thinking matters more." },
      { q: "Do I need to code?", a: "SQL is expected. Python helps but is not required for most entry-level roles." },
      { q: "How long does it take to be job-ready?", a: "With 5–10 hours a week, most learners reach entry level in 6–12 months, depending on their starting point." },
    ],
  },
  "stock-broker": {
    dayToDay: ["Advise clients on buying and selling securities", "Execute trades on the exchange", "Follow market news and company reports"],
    tools: ["Trading platforms", "Excel", "Market data terminals"],
    required: ["Capital market basics", "Communication", "Regulation and compliance (WPPE license in Indonesia)"],
    helpful: ["Financial statement analysis", "Sales skills"],
    entryRoutes: ["Economics, finance, or management degree", "WPPE certification"],
    entryRoles: ["Sales Trainee", "Equity Sales", "Customer Service at a securities firm"],
    challenges: ["High pressure and targets", "Markets move fast", "Strict regulation"],
    faq: [{ q: "Do I need a license?", a: "In Indonesia, brokers need a WPPE license from OJK." }],
  },
  "crm-analyst": {
    dayToDay: ["Segment customers by behavior", "Measure campaign results", "Keep customer data clean and organized"],
    tools: ["CRM platforms (Salesforce, HubSpot)", "SQL", "Excel"],
    required: ["Data Literacy", "SQL Fundamentals", "Customer segmentation"],
    helpful: ["Marketing basics", "A/B testing"],
    entryRoutes: ["Marketing, information systems, or business degree"],
    entryRoles: ["CRM Associate", "Marketing Analyst"],
    challenges: ["Customer data is often incomplete", "Proving a campaign caused a result is hard"],
    faq: [{ q: "Is this a marketing or data role?", a: "Both. You use data to help marketing teams target customers." }],
  },
  "risk-fraud-analyst": {
    dayToDay: ["Monitor transactions for suspicious patterns", "Investigate flagged cases", "Tune fraud detection rules"],
    tools: ["SQL", "Excel", "Fraud monitoring systems"],
    required: ["Data Literacy", "SQL Fundamentals", "Analytical Thinking"],
    helpful: ["Statistics", "Banking or payments knowledge"],
    entryRoutes: ["Finance, accounting, statistics, or information systems degree"],
    entryRoles: ["Fraud Analyst", "Risk Analyst Trainee"],
    challenges: ["Fraudsters change tactics quickly", "False alarms annoy real customers"],
    faq: [{ q: "Where do these analysts work?", a: "Banks, fintech, e-commerce, and payment companies." }],
  },
  "data-engineer": {
    dayToDay: ["Build pipelines that move data between systems", "Design data warehouses", "Keep data fresh and reliable"],
    tools: ["SQL", "Python", "Airflow", "Cloud data warehouses"],
    required: ["SQL", "Programming (Python)", "Databases"],
    helpful: ["Cloud platforms", "Linux"],
    entryRoutes: ["Computer science or information systems degree"],
    entryRoles: ["Junior Data Engineer", "ETL Developer"],
    challenges: ["Pipelines break at night", "Other teams depend on your work"],
    faq: [{ q: "How is this different from a data analyst?", a: "Engineers build the systems that deliver data; analysts use that data to answer questions." }],
  },
  "product-analyst": {
    dayToDay: ["Measure how users use features", "Run and analyze A/B tests", "Help product managers decide what to build"],
    tools: ["SQL", "Product analytics tools (Mixpanel, Amplitude)", "Spreadsheets"],
    required: ["SQL Fundamentals", "Statistics Basics", "Analytical Thinking"],
    helpful: ["User research", "Product sense"],
    entryRoutes: ["Any analytical degree plus portfolio"],
    entryRoles: ["Junior Product Analyst", "Growth Analyst"],
    challenges: ["Experiments are easy to misread", "You influence without authority"],
    faq: [{ q: "Do I need to code?", a: "SQL is expected; some teams also use Python." }],
  },
  "financial-analyst": {
    dayToDay: ["Build budgets and forecasts", "Analyze financial statements", "Explain differences between plan and actual"],
    tools: ["Excel", "Accounting systems", "Power BI"],
    required: ["Spreadsheet Analysis", "Accounting basics", "Financial modeling"],
    helpful: ["SQL", "Presentation skills"],
    entryRoutes: ["Accounting, finance, or economics degree"],
    entryRoles: ["Junior Financial Analyst", "FP&A Associate"],
    challenges: ["Month-end deadlines", "High accuracy expected"],
    faq: [{ q: "Is Excel enough?", a: "Advanced Excel is the core skill; SQL and BI tools are a growing advantage." }],
  },
  "data-scientist": {
    dayToDay: ["Build predictive models", "Design experiments", "Explain model results to the business"],
    tools: ["Python", "SQL", "Jupyter", "scikit-learn"],
    required: ["Statistics", "Programming (Python)", "SQL", "Machine learning basics"],
    helpful: ["Domain knowledge", "Cloud platforms"],
    entryRoutes: ["Statistics, math, computer science degree", "Data analyst experience plus ML skills"],
    entryRoles: ["Junior Data Scientist", "ML Analyst"],
    challenges: ["Many projects never reach production", "Requires strong math and coding"],
    faq: [{ q: "Should I start as a data analyst?", a: "Often yes. Many data scientists start as analysts and build modeling skills on top." }],
  },
};
