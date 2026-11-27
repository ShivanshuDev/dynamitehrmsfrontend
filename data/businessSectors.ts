import {
  BusinessSector,
  BusinessSectorId,
  SectorConfig,
  SectorHierarchyBandConfig,
  SectorPostGroup,
} from "@/types/businessSector";
import { getSectorJsonConfig } from "./sectors";

export const BUSINESS_SECTORS: BusinessSector[] = [
  {
    id: "healthcare",
    name: "1. Healthcare",
    badgeColor: "rose",
    categories: [
      "Hospitals",
      "Multi-specialty Hospitals",
      "Clinics",
      "Diagnostic Centers",
      "Pathology Labs",
      "Dental Clinics",
      "Eye Hospitals",
      "IVF Centers",
      "Physiotherapy Centers",
      "Medical Stores",
      "Ambulance Services",
      "Blood Banks",
      "Nursing Homes",
      "Telemedicine",
      "Home Healthcare",
    ],
  },
  {
    id: "education",
    name: "2. Education",
    badgeColor: "blue",
    categories: [
      "Schools",
      "Colleges",
      "Universities",
      "Coaching Institutes",
      "Training Centers",
      "Online Learning Platforms",
      "Skill Development Centers",
      "Day Care Centers",
      "Montessori Schools",
      "Libraries",
      "Vocational Institutes",
    ],
  },
  {
    id: "real_estate",
    name: "3. Real Estate",
    badgeColor: "amber",
    categories: [
      "Residential Builders",
      "Commercial Builders",
      "Property Dealers",
      "Property Management",
      "Construction Companies",
      "Interior Designers",
      "Architects",
      "Smart City Projects",
      "Warehouses",
      "Industrial Parks",
    ],
  },
  {
    id: "manufacturing",
    name: "4. Manufacturing",
    badgeColor: "orange",
    categories: [
      "Automobile Manufacturing",
      "Textile Manufacturing",
      "Plastic Manufacturing",
      "Food Manufacturing",
      "Chemical Manufacturing",
      "Pharmaceutical Manufacturing",
      "Furniture Manufacturing",
      "Steel Manufacturing",
      "Cement Manufacturing",
      "Packaging Manufacturing",
      "Electronics Manufacturing",
      "Machinery Manufacturing",
    ],
  },
  {
    id: "it",
    name: "5. Information Technology (IT)",
    badgeColor: "indigo",
    categories: [
      "Software Development",
      "SaaS Companies",
      "AI & Machine Learning",
      "Mobile App Development",
      "Cloud Computing",
      "DevOps",
      "Cybersecurity",
      "Data Analytics",
      "Blockchain",
      "Web Development",
      "ERP Solutions",
      "CRM Solutions",
    ],
  },
  {
    id: "banking_finance",
    name: "6. Banking & Finance",
    badgeColor: "emerald",
    categories: [
      "Banks",
      "NBFCs",
      "Insurance Companies",
      "Mutual Funds",
      "Stock Brokers",
      "Financial Advisors",
      "Investment Firms",
      "FinTech",
      "Payment Gateways",
      "Loan Providers",
      "Credit Card Companies",
    ],
  },
  {
    id: "retail",
    name: "7. Retail",
    badgeColor: "teal",
    categories: [
      "Supermarkets",
      "Department Stores",
      "Grocery Stores",
      "Electronics Stores",
      "Furniture Stores",
      "Clothing Stores",
      "Jewelry Stores",
      "Book Stores",
      "Toy Stores",
      "Pharmacy Chains",
    ],
  },
  {
    id: "ecommerce",
    name: "8. E-Commerce",
    badgeColor: "purple",
    categories: [
      "Online Shopping",
      "Marketplace",
      "D2C Brands",
      "Grocery Delivery",
      "Food Delivery",
      "B2B Commerce",
      "Wholesale Platforms",
    ],
  },
  {
    id: "hospitality",
    name: "9. Hospitality",
    badgeColor: "yellow",
    categories: [
      "Hotels",
      "Resorts",
      "Restaurants",
      "Cafes",
      "Bars",
      "Clubs",
      "Banquet Halls",
      "Catering Services",
      "Homestays",
      "Guest Houses",
    ],
  },
  {
    id: "tourism_travel",
    name: "10. Tourism & Travel",
    badgeColor: "sky",
    categories: [
      "Travel Agencies",
      "Tour Operators",
      "Visa Consultants",
      "Airlines",
      "Cruise Operators",
      "Taxi Services",
      "Bus Operators",
      "Adventure Tourism",
    ],
  },
  {
    id: "food_beverage",
    name: "11. Food & Beverage",
    badgeColor: "red",
    categories: [
      "Restaurants",
      "Bakery",
      "Sweet Shops",
      "Dairy",
      "Beverage Companies",
      "Ice Cream Parlors",
      "Fast Food Chains",
      "Cloud Kitchens",
    ],
  },
  {
    id: "automobile",
    name: "12. Automobile",
    badgeColor: "zinc",
    categories: [
      "Car Dealers",
      "Bike Dealers",
      "Service Centers",
      "Spare Parts",
      "EV Manufacturers",
      "Charging Stations",
      "Car Rental",
      "Fleet Management",
    ],
  },
  {
    id: "agriculture",
    name: "13. Agriculture",
    badgeColor: "lime",
    categories: [
      "Farming",
      "Organic Farming",
      "Dairy Farming",
      "Poultry",
      "Fisheries",
      "Seed Companies",
      "Fertilizer Companies",
      "Irrigation",
      "AgriTech",
    ],
  },
  {
    id: "logistics_supply_chain",
    name: "14. Logistics & Supply Chain",
    badgeColor: "amber",
    categories: [
      "Courier Services",
      "Warehousing",
      "Freight Forwarding",
      "Shipping",
      "Cold Storage",
      "Packers & Movers",
      "Inventory Management",
    ],
  },
  {
    id: "construction",
    name: "15. Construction",
    badgeColor: "orange",
    categories: [
      "Civil Contractors",
      "Infrastructure",
      "Roads",
      "Bridges",
      "Metro Rail",
      "Building Contractors",
      "EPC Companies",
    ],
  },
  {
    id: "telecommunications",
    name: "16. Telecommunications",
    badgeColor: "cyan",
    categories: [
      "Mobile Operators",
      "Internet Providers",
      "Broadband",
      "Fiber Networks",
      "Satellite Communication",
    ],
  },
  {
    id: "energy_utilities",
    name: "17. Energy & Utilities",
    badgeColor: "emerald",
    categories: [
      "Solar",
      "Wind",
      "Hydropower",
      "Thermal Power",
      "Nuclear",
      "Electricity Distribution",
      "Oil & Gas",
      "LPG",
      "PNG",
    ],
  },
  {
    id: "pharmaceutical",
    name: "18. Pharmaceutical",
    badgeColor: "rose",
    categories: [
      "Drug Manufacturers",
      "Medical Devices",
      "Biotechnology",
      "Vaccine Companies",
      "Clinical Research",
      "CRO",
      "API Manufacturers",
    ],
  },
  {
    id: "media_entertainment",
    name: "19. Media & Entertainment",
    badgeColor: "violet",
    categories: [
      "TV Channels",
      "OTT Platforms",
      "Film Production",
      "Music Industry",
      "Radio",
      "Gaming",
      "Animation",
      "VFX",
    ],
  },
  {
    id: "advertising_marketing",
    name: "20. Advertising & Marketing",
    badgeColor: "pink",
    categories: [
      "Digital Marketing",
      "SEO",
      "Social Media",
      "Branding",
      "PR Agencies",
      "Advertising Agencies",
      "Event Marketing",
    ],
  },
  {
    id: "legal_services",
    name: "21. Legal Services",
    badgeColor: "slate",
    categories: [
      "Law Firms",
      "Legal Consultancy",
      "Arbitration",
      "Notary",
      "Corporate Law",
      "IP Law",
    ],
  },
  {
    id: "human_resources",
    name: "22. Human Resources",
    badgeColor: "indigo",
    categories: [
      "Recruitment Agencies",
      "Staffing Companies",
      "Payroll Services",
      "HR Consulting",
      "Executive Search",
    ],
  },
  {
    id: "government_public_sector",
    name: "23. Government & Public Sector",
    badgeColor: "blue",
    categories: [
      "Municipal Corporations",
      "Government Offices",
      "PSUs",
      "Defense",
      "Railways",
      "Smart Cities",
      "Public Infrastructure",
    ],
  },
  {
    id: "ngos_non_profit",
    name: "24. NGOs & Non-Profit",
    badgeColor: "teal",
    categories: [
      "Charitable Trusts",
      "Foundations",
      "Social Welfare",
      "Education NGOs",
      "Healthcare NGOs",
    ],
  },
  {
    id: "textile_apparel",
    name: "25. Textile & Apparel",
    badgeColor: "fuchsia",
    categories: [
      "Garment Manufacturers",
      "Fashion Brands",
      "Textile Mills",
      "Handloom",
      "Footwear",
      "Leather Goods",
    ],
  },
  {
    id: "beauty_wellness",
    name: "26. Beauty & Wellness",
    badgeColor: "rose",
    categories: [
      "Salons",
      "Spa",
      "Gym",
      "Yoga Centers",
      "Fitness Clubs",
      "Cosmetic Clinics",
      "Skin Clinics",
    ],
  },
  {
    id: "security_services",
    name: "27. Security Services",
    badgeColor: "zinc",
    categories: [
      "Security Agencies",
      "CCTV Installation",
      "Cyber Security",
      "Fire Safety",
      "Access Control",
    ],
  },
  {
    id: "mining_metals",
    name: "28. Mining & Metals",
    badgeColor: "stone",
    categories: [
      "Coal Mining",
      "Iron Ore",
      "Gold Mining",
      "Copper",
      "Aluminum",
      "Steel Plants",
    ],
  },
  {
    id: "printing_publishing",
    name: "29. Printing & Publishing",
    badgeColor: "amber",
    categories: [
      "Printing Press",
      "Newspaper",
      "Magazine",
      "Book Publishers",
      "Packaging Printing",
    ],
  },
  {
    id: "electronics",
    name: "30. Electronics",
    badgeColor: "blue",
    categories: [
      "Consumer Electronics",
      "PCB Manufacturing",
      "Semiconductor",
      "Appliances",
      "Mobile Manufacturing",
    ],
  },
  {
    id: "chemicals",
    name: "31. Chemicals",
    badgeColor: "emerald",
    categories: [
      "Industrial Chemicals",
      "Paint",
      "Fertilizers",
      "Petrochemicals",
      "Specialty Chemicals",
    ],
  },
  {
    id: "furniture_home_decor",
    name: "32. Furniture & Home Decor",
    badgeColor: "orange",
    categories: [
      "Furniture Manufacturing",
      "Modular Kitchen",
      "Interior Decor",
      "Home Furnishing",
      "Lighting",
    ],
  },
  {
    id: "sports",
    name: "33. Sports",
    badgeColor: "green",
    categories: [
      "Sports Academies",
      "Stadiums",
      "Fitness Equipment",
      "Sports Goods",
      "Event Management",
    ],
  },
  {
    id: "religious_organizations",
    name: "34. Religious Organizations",
    badgeColor: "yellow",
    categories: [
      "Temples",
      "Churches",
      "Mosques",
      "Gurudwaras",
      "Religious Trusts",
      "Ashrams",
    ],
  },
  {
    id: "aviation",
    name: "35. Aviation",
    badgeColor: "sky",
    categories: [
      "Airports",
      "Airlines",
      "Cargo Airlines",
      "Aircraft Maintenance",
      "Flying Schools",
    ],
  },
  {
    id: "marine_shipping",
    name: "36. Marine & Shipping",
    badgeColor: "blue",
    categories: [
      "Ports",
      "Shipbuilding",
      "Shipping Companies",
      "Marine Logistics",
      "Fishing Industry",
    ],
  },
  {
    id: "environment",
    name: "37. Environment",
    badgeColor: "emerald",
    categories: [
      "Waste Management",
      "Recycling",
      "Water Treatment",
      "Sewage Treatment",
      "Pollution Control",
    ],
  },
  {
    id: "research_development",
    name: "38. Research & Development",
    badgeColor: "indigo",
    categories: [
      "Research Institutes",
      "Laboratories",
      "Product Development",
      "Innovation Centers",
    ],
  },
  {
    id: "event_management",
    name: "39. Event Management",
    badgeColor: "pink",
    categories: [
      "Wedding Planners",
      "Corporate Events",
      "Exhibition Organizers",
      "Concert Management",
    ],
  },
  {
    id: "home_services",
    name: "40. Home Services",
    badgeColor: "teal",
    categories: [
      "Plumbing",
      "Electrical Services",
      "Cleaning Services",
      "Pest Control",
      "Home Repair",
    ],
  },
  {
    id: "professional_services",
    name: "41. Professional Services",
    badgeColor: "slate",
    categories: [
      "Chartered Accountants",
      "Company Secretaries",
      "Auditors",
      "Business Consultants",
      "Tax Consultants",
    ],
  },
  {
    id: "warehousing_industrial_parks",
    name: "42. Warehousing & Industrial Parks",
    badgeColor: "stone",
    categories: [
      "Logistics Parks",
      "Distribution Centers",
      "Cold Storage",
      "Fulfillment Centers",
    ],
  },
  {
    id: "import_export",
    name: "43. Import & Export",
    badgeColor: "cyan",
    categories: [
      "Export Houses",
      "Import Companies",
      "Trading Companies",
      "Customs Brokers",
    ],
  },
  {
    id: "luxury_goods",
    name: "44. Luxury Goods",
    badgeColor: "violet",
    categories: [
      "Luxury Fashion",
      "Luxury Cars",
      "Luxury Hotels",
      "Jewelry",
      "Watches",
    ],
  },
  {
    id: "consumer_goods_fmcg",
    name: "45. Consumer Goods (FMCG)",
    badgeColor: "amber",
    categories: [
      "Packaged Foods",
      "Personal Care",
      "Home Care",
      "Beverages",
      "Baby Products",
    ],
  },
  {
    id: "renewable_energy",
    name: "46. Renewable Energy",
    badgeColor: "lime",
    categories: [
      "Solar EPC",
      "Solar Panel Manufacturers",
      "Wind Energy",
      "EV Infrastructure",
      "Battery Storage",
    ],
  },
  {
    id: "industrial_automation",
    name: "47. Industrial Automation",
    badgeColor: "blue",
    categories: [
      "Robotics",
      "PLC Systems",
      "Factory Automation",
      "IoT Solutions",
      "SCADA",
    ],
  },
  {
    id: "bpo_kpo",
    name: "48. BPO & KPO",
    badgeColor: "indigo",
    categories: [
      "Call Centers",
      "Customer Support",
      "Technical Support",
      "Knowledge Process Outsourcing",
      "Shared Services",
    ],
  },
  {
    id: "data_centers_cloud",
    name: "49. Data Centers & Cloud",
    badgeColor: "sky",
    categories: [
      "Data Centers",
      "Cloud Providers",
      "Managed Hosting",
      "Disaster Recovery",
    ],
  },
  {
    id: "miscellaneous_commercial_sectors",
    name: "50. Miscellaneous Commercial Sectors",
    badgeColor: "purple",
    categories: [
      "Co-working Spaces",
      "Franchise Businesses",
      "Pet Care",
      "Veterinary Hospitals",
      "Auction Houses",
      "Art Galleries",
      "NGOs",
      "Associations",
      "Chambers of Commerce",
      "Trade Organizations",
      "Industrial Associations",
      "Business Parks",
      "Science Parks",
      "Incubation Centers",
      "Startup Accelerators",
    ],
  },
];

// Helper: Normalize sector name/id
export function normalizeSectorId(nameOrId?: string): BusinessSectorId {
  if (!nameOrId) return "it";
  const s = nameOrId.toLowerCase();
  if (s.includes("health") || s.includes("hospital") || s.includes("clinic")) return "healthcare";
  if (s.includes("educat") || s.includes("school") || s.includes("college") || s.includes("universit")) return "education";
  if (s.includes("real estate") || s.includes("builder") || s.includes("propert")) return "real_estate";
  if (s.includes("manufactur") || s.includes("steel") || s.includes("cement")) return "manufacturing";
  if (s.includes("bank") || s.includes("financ") || s.includes("insurance") || s.includes("fintech")) return "banking_finance";
  if (s.includes("retail") || s.includes("supermarket")) return "retail";
  if (s.includes("e-commerce") || s.includes("ecommerce")) return "ecommerce";
  if (s.includes("hospitality") || s.includes("hotel") || s.includes("resort")) return "hospitality";
  if (s.includes("tourism") || s.includes("travel")) return "tourism_travel";
  if (s.includes("food") || s.includes("beverage") || s.includes("bakery")) return "food_beverage";
  if (s.includes("auto") || s.includes("car dealer")) return "automobile";
  if (s.includes("agri") || s.includes("farm")) return "agriculture";
  if (s.includes("logistics") || s.includes("courier") || s.includes("supply chain")) return "logistics_supply_chain";
  if (s.includes("construct") || s.includes("civil")) return "construction";
  if (s.includes("telecom") || s.includes("broadband")) return "telecommunications";
  if (s.includes("energy") || s.includes("utilit") || s.includes("solar") || s.includes("power")) return "energy_utilities";
  if (s.includes("pharma") || s.includes("drug") || s.includes("biotech")) return "pharmaceutical";
  if (s.includes("media") || s.includes("entertainment") || s.includes("film")) return "media_entertainment";
  if (s.includes("advertis") || s.includes("marketing") || s.includes("seo")) return "advertising_marketing";
  if (s.includes("legal") || s.includes("law")) return "legal_services";
  if (s.includes("human resources") || s.includes("recruitment") || s.includes("staffing")) return "human_resources";
  if (s.includes("government") || s.includes("public sector") || s.includes("psu")) return "government_public_sector";
  if (s.includes("ngo") || s.includes("non-profit") || s.includes("trust")) return "ngos_non_profit";
  if (s.includes("textile") || s.includes("apparel") || s.includes("garment")) return "textile_apparel";
  if (s.includes("beauty") || s.includes("wellness") || s.includes("salon") || s.includes("spa")) return "beauty_wellness";
  if (s.includes("security") || s.includes("cctv")) return "security_services";
  if (s.includes("mining") || s.includes("metal")) return "mining_metals";
  if (s.includes("printing") || s.includes("publishing")) return "printing_publishing";
  if (s.includes("electronic") || s.includes("semiconductor")) return "electronics";
  if (s.includes("chemical") || s.includes("paint")) return "chemicals";
  if (s.includes("furniture") || s.includes("decor")) return "furniture_home_decor";
  if (s.includes("sport") || s.includes("stadium")) return "sports";
  if (s.includes("religio") || s.includes("temple") || s.includes("church")) return "religious_organizations";
  if (s.includes("aviation") || s.includes("airport") || s.includes("airline")) return "aviation";
  if (s.includes("marine") || s.includes("shipping") || s.includes("port")) return "marine_shipping";
  if (s.includes("environment") || s.includes("waste") || s.includes("recycl")) return "environment";
  if (s.includes("research") || s.includes("development") || s.includes("laboratory")) return "research_development";
  if (s.includes("event") || s.includes("wedding")) return "event_management";
  if (s.includes("home service") || s.includes("plumb")) return "home_services";
  if (s.includes("professional service") || s.includes("accountant") || s.includes("consultant")) return "professional_services";
  if (s.includes("warehous")) return "warehousing_industrial_parks";
  if (s.includes("import") || s.includes("export")) return "import_export";
  if (s.includes("luxury")) return "luxury_goods";
  if (s.includes("fmcg") || s.includes("consumer goods")) return "consumer_goods_fmcg";
  if (s.includes("renewable")) return "renewable_energy";
  if (s.includes("automation") || s.includes("robotic")) return "industrial_automation";
  if (s.includes("bpo") || s.includes("kpo") || s.includes("call center")) return "bpo_kpo";
  if (s.includes("data center") || s.includes("cloud")) return "data_centers_cloud";
  if (s.includes("miscellaneous") || s.includes("co-working") || s.includes("accelerator")) return "miscellaneous_commercial_sectors";
  return "it";
}

// Tailored Department Presets
export const SECTOR_DEPARTMENT_PRESETS: Record<string, string[]> = {
  healthcare: [
    "Emergency & Critical Care",
    "Cardiology & Diagnostics",
    "Inpatient & Outpatient (OPD)",
    "Surgery & Anesthesia",
    "Radiology & Imaging",
    "Pathology & Laboratory",
    "Pharmacy & Dispensing",
    "Nursing Administration",
    "Medical Records & Billing",
  ],
  education: [
    "Academic Affairs & Curriculum",
    "Admissions & Student Enrollment",
    "Examinations & Evaluation",
    "Faculty of Sciences & Tech",
    "Faculty of Humanities & Arts",
    "Student Welfare & Housing",
    "Library & Digital Archives",
    "Research & Innovations",
    "Campus Operations & Admin",
  ],
  manufacturing: [
    "Plant Production & Assembly",
    "Quality Assurance & Testing (QA/QC)",
    "Supply Chain & Procurement",
    "Plant Maintenance & Tooling",
    "EHS (Environment, Health, Safety)",
    "R&D & Material Engineering",
    "Warehouse & Logistics",
    "Plant Administration",
  ],
  banking_finance: [
    "Branch Banking Operations",
    "Wealth & Investment Management",
    "Risk, Audit & Compliance",
    "Credit Appraisal & Underwriting",
    "Loan Disbursement & Recovery",
    "Treasury & Forex Desk",
    "FinTech & Digital Payments",
    "Customer Support & Grievances",
  ],
  it: [
    "Core Engineering & Software",
    "Cloud, DevOps & Infrastructure",
    "Product Management & UX",
    "Quality Assurance & Automation",
    "Cybersecurity & InfoSec",
    "AI & Data Intelligence",
    "Technical Support & IT Ops",
    "People & Corporate Operations",
  ],
  retail: [
    "Store Operations & Merchandising",
    "Supply Chain & Procurement",
    "Inventory & Stock Audit",
    "Billing & Cash Management",
    "Customer Loyalty & Experience",
    "Visual Merchandising & Marketing",
    "E-Commerce & Omnichannel",
  ],
  hospitality: [
    "Front Office & Guest Relations",
    "Food & Beverage (F&B)",
    "Executive Kitchen & Culinary",
    "Housekeeping & Facilities",
    "Banquet & Event Operations",
    "Revenue & Reservations",
    "Security & Safety",
  ],
  construction: [
    "Civil Engineering & Projects",
    "Architecture & Structural Design",
    "Site Execution & Supervision",
    "Procurement & Heavy Machinery",
    "Safety, Health & Environment (HSE)",
    "Quality Control & Survey",
    "Tendering & Contract Estimation",
  ],
  automobile: [
    "Vehicle Sales & Dealership",
    "Service Center & Repairs",
    "Spare Parts & Inventory",
    "EV Powertrain & Battery Tech",
    "Customer Support & Warranty",
    "Body Shop & Paint Tech",
    "Fleet & Mobility Services",
  ],
};

// Default fallback departments
export const DEFAULT_DEPARTMENT_PRESETS = [
  "Corporate Management",
  "Operations & Production",
  "Sales, Marketing & BD",
  "Finance, Accounts & Tax",
  "Human Resources & People",
  "Legal, Risk & Compliance",
  "Customer Success & Support",
];

// Tailored Post Groups
export const SECTOR_POST_GROUPS: Record<string, SectorPostGroup[]> = {
  healthcare: [
    {
      group: "Executive Leadership & Medical Board",
      posts: [
        "Chief Medical Officer (CMO)",
        "Medical Director",
        "Chief of Surgery",
        "Managing Director / CEO",
        "Hospital Administrator",
      ],
    },
    {
      group: "Clinical & Department Heads",
      posts: [
        "Medical Superintendent",
        "Head of Department (HOD) - Cardiology",
        "Head of Department (HOD) - Pediatrics",
        "Nursing Superintendent",
        "Chief Pharmacist",
        "Clinical Operations Manager",
      ],
    },
    {
      group: "Senior Consultants & Specialists",
      posts: [
        "Senior Consultant Physician",
        "Lead Surgeon / Specialist",
        "Senior Radiologist",
        "Head Pathologist / Biochemist",
        "Senior Anesthesiologist",
      ],
    },
    {
      group: "Doctors & Clinical Specialists",
      posts: [
        "Resident Medical Officer (RMO)",
        "Specialist Physician",
        "Junior Consultant",
        "Clinical Pharmacist",
        "Physiotherapist",
      ],
    },
    {
      group: "Nursing & Paramedical Staff",
      posts: [
        "Head Nurse / Nursing Supervisor",
        "Senior Staff Nurse",
        "Staff Nurse",
        "Operation Theater (OT) Technician",
        "Medical Lab Technician (MLT)",
        "Radiology Technician",
        "Emergency Medical Technician (EMT)",
      ],
    },
    {
      group: "Medical Interns, Ward & Support Staff",
      posts: [
        "Ward Boy / Patient Care Assistant",
        "Medical Intern (Junior Resident)",
        "Nursing Intern / Trainee",
        "Pharmacy Apprentice",
        "Paramedical Trainee",
      ],
    },
  ],
  education: [
    {
      group: "Executive & University Directorate",
      posts: [
        "Chancellor / Vice-Chancellor",
        "Principal / Director",
        "Academic Dean",
        "Registrar",
      ],
    },
    {
      group: "Academic Department Heads & Chairs",
      posts: [
        "Head of Department (HOD) - Computer Science",
        "Head of Department (HOD) - Sciences",
        "Director of Admissions",
        "Controller of Examinations (CoE)",
        "Chief Librarian",
      ],
    },
    {
      group: "Professors & Lead Faculty",
      posts: [
        "Professor / Senior Chair",
        "Lead Researcher",
        "Senior Curriculum Architect",
        "Academic Coordinator",
      ],
    },
    {
      group: "Associate Faculty & Lecturers",
      posts: [
        "Associate Professor",
        "Assistant Professor",
        "Senior Lecturer / Teacher",
        "Instructional Designer",
      ],
    },
    {
      group: "Teaching Staff & Instructors",
      posts: [
        "Lecturer / Subject Teacher",
        "Laboratory In-Charge",
        "Student Counselor",
        "Exam Officer",
      ],
    },
    {
      group: "Teaching Assistants & Interns",
      posts: [
        "Teaching Assistant (TA)",
        "Graduate Research Fellow",
        "Trainee Teacher / Intern",
        "Library Trainee",
      ],
    },
  ],
  manufacturing: [
    {
      group: "Executive Leadership & Plant Directorate",
      posts: [
        "Plant Head / VP Operations",
        "Director of Manufacturing",
        "Chief Operating Officer (COO)",
        "General Manager - Plant",
      ],
    },
    {
      group: "Production & Plant Managers",
      posts: [
        "Production Manager",
        "Quality Assurance (QA) Manager",
        "Plant Maintenance Head",
        "Supply Chain & Logistics Head",
        "EHS Safety Officer",
      ],
    },
    {
      group: "Shift Leads & Industrial Engineers",
      posts: [
        "Shift In-Charge / Shift Supervisor",
        "Senior Industrial Engineer",
        "Lead Quality Inspector",
        "Tool Room Supervisor",
      ],
    },
    {
      group: "Engineers & CNC Specialists",
      posts: [
        "Production Line Engineer",
        "CNC Programmer & Specialist",
        "Maintenance Electrical Engineer",
        "Quality Control Specialist",
      ],
    },
    {
      group: "Technicians & Machine Operators",
      posts: [
        "Machine Operator",
        "Assembly Line Technician",
        "Tool & Die Technician",
        "Welder / Fabricator",
        "Storekeeper / Inventory Associate",
      ],
    },
    {
      group: "Apprentices & Plant Trainees",
      posts: [
        "ITI Trade Apprentice",
        "Diploma Trainee Engineer",
        "Assembly Line Intern",
        "Safety Trainee",
      ],
    },
  ],
  banking_finance: [
    {
      group: "Executive & Banking Directorate",
      posts: [
        "Managing Director / CEO",
        "Chief Financial Officer (CFO)",
        "Chief Risk Officer (CRO)",
        "Head of Retail Banking",
      ],
    },
    {
      group: "Branch & Operations Managers",
      posts: [
        "Branch Manager",
        "Operations Head / AVP",
        "Credit Risk Head",
        "Audit & Compliance Manager",
      ],
    },
    {
      group: "Senior Leads & Portfolio Managers",
      posts: [
        "Senior Relationship Manager",
        "Lead Credit Underwriter",
        "Portfolio Analyst / Lead",
        "Treasury & Forex Specialist",
      ],
    },
    {
      group: "Analysts & Specialists",
      posts: [
        "Credit Appraisal Officer",
        "Financial Analyst",
        "Loan Sanctioning Officer",
        "Compliance Analyst",
      ],
    },
    {
      group: "Branch Officers & Tellers",
      posts: [
        "Branch Teller / Cashier",
        "Customer Service Executive",
        "Banking Associate",
        "Documentation Officer",
      ],
    },
    {
      group: "Management Trainees & Interns",
      posts: [
        "Management Trainee (Probationary Officer)",
        "Banking Operations Intern",
        "Financial Analytics Trainee",
      ],
    },
  ],
  it: [
    {
      group: "Executive Leadership & Board",
      posts: [
        "Chief Executive Officer (CEO)",
        "Chief Technology Officer (CTO)",
        "Chief Operating Officer (COO)",
        "VP of Engineering",
        "Chief Product Officer (CPO)",
      ],
    },
    {
      group: "Engineering & Product Management",
      posts: [
        "Engineering Manager",
        "Product Manager",
        "DevOps & Infrastructure Director",
        "QA / Testing Director",
        "HR & People Partner",
      ],
    },
    {
      group: "Senior Team Leads & Architects",
      posts: [
        "Senior Team Lead - Platform",
        "Senior Team Lead - Frontend",
        "Tech Lead & Solutions Architect",
        "Principal Systems Engineer",
      ],
    },
    {
      group: "Mid-Level Engineers (SDE 2)",
      posts: [
        "Software Development Engineer 2 (SDE 2)",
        "Senior Full Stack Engineer",
        "DevOps Specialist / Cloud Engineer",
        "Senior QA Automation Engineer",
      ],
    },
    {
      group: "Junior Engineers (SDE 1)",
      posts: [
        "Software Development Engineer 1 (SDE 1)",
        "UI Developer",
        "Backend Developer",
        "QA Engineer",
      ],
    },
    {
      group: "Interns & Apprentices",
      posts: [
        "Engineering Intern",
        "Frontend Intern",
        "DevOps Trainee",
        "QA Apprentice",
      ],
    },
  ],
};

// Generic post groups fallback
export const DEFAULT_POST_GROUPS: SectorPostGroup[] = [
  {
    group: "Executive Leadership & Board",
    posts: [
      "Managing Director / CEO",
      "Executive Director",
      "Chief Operating Officer (COO)",
      "General Director",
    ],
  },
  {
    group: "General & Operations Management",
    posts: [
      "General Manager",
      "Operations Manager",
      "Branch Manager",
      "Department Head",
      "HR Manager",
    ],
  },
  {
    group: "Team Leads & Senior Specialists",
    posts: [
      "Senior Team Lead",
      "Senior Project Lead",
      "Department Supervisor",
      "Senior Analyst",
    ],
  },
  {
    group: "Specialists & Senior Associates",
    posts: [
      "Senior Associate / Specialist",
      "Project Coordinator",
      "Operations Specialist",
      "Account Specialist",
    ],
  },
  {
    group: "Associates & Operational Staff",
    posts: [
      "Operations Associate",
      "Customer Service Associate",
      "Field Executive",
      "Administrative Assistant",
    ],
  },
  {
    group: "Interns & Apprentices",
    posts: [
      "Management Intern",
      "Operations Trainee",
      "Apprentice",
    ],
  },
];

// Sector Hierarchy Band Labels
export const SECTOR_HIERARCHY_LABELS: Record<string, SectorHierarchyBandConfig> = {
  healthcare: {
    executiveLabel: "Chief Medical Officer / Director",
    managerLabel: "Medical Superintendent / HOD",
    leadLabel: "Senior Consultant / Lead Surgeon",
    specialistLabel: "Specialist / Resident Doctor",
    associateLabel: "Staff Nurse / Clinical Tech",
    traineeLabel: "Medical Intern / Trainee",
  },
  education: {
    executiveLabel: "Chancellor / Principal / Director",
    managerLabel: "Dean / Department Head (HOD)",
    leadLabel: "Professor / Academic Lead",
    specialistLabel: "Assistant Professor / Senior Lecturer",
    associateLabel: "Teacher / Lecturer / Lab In-Charge",
    traineeLabel: "Teaching Assistant / Research Intern",
  },
  manufacturing: {
    executiveLabel: "Plant Head / VP Operations",
    managerLabel: "Production / Plant Manager",
    leadLabel: "Shift In-Charge / Line Supervisor",
    specialistLabel: "Senior Industrial / Quality Specialist",
    associateLabel: "Machine Operator / Assembler",
    traineeLabel: "Apprentice / Engineering Trainee",
  },
  banking_finance: {
    executiveLabel: "Managing Director / CFO / CRO",
    managerLabel: "Branch / Operations Manager",
    leadLabel: "Senior Relationship Lead / Analyst",
    specialistLabel: "Credit Analyst / Associate Specialist",
    associateLabel: "Branch Officer / Teller / Representative",
    traineeLabel: "Management Trainee / Banking Intern",
  },
  it: {
    executiveLabel: "CTO / VP Engineering",
    managerLabel: "Engineering / Product Manager",
    leadLabel: "Senior Team Lead / Tech Lead",
    specialistLabel: "SDE 2 / Senior Engineer",
    associateLabel: "SDE 1 / UI / Backend Developer",
    traineeLabel: "Software Engineering Intern",
  },
  construction: {
    executiveLabel: "Project Director / Chief Engineer",
    managerLabel: "Project Manager / Construction Head",
    leadLabel: "Site Engineer / Lead Architect",
    specialistLabel: "Senior Structural / Safety Specialist",
    associateLabel: "Site Supervisor / Field Surveyor",
    traineeLabel: "Graduate Trainee / Site Intern",
  },
  hospitality: {
    executiveLabel: "General Manager / Hospitality Director",
    managerLabel: "F&B / Front Office / Culinary Head",
    leadLabel: "Head Chef / Banquet Supervisor",
    specialistLabel: "Sous Chef / Guest Relations Officer",
    associateLabel: "Steward / Front Desk Executive",
    traineeLabel: "Hospitality Intern / Culinary Trainee",
  },
  retail: {
    executiveLabel: "Retail Director / VP Operations",
    managerLabel: "Store General Manager",
    leadLabel: "Floor Manager / Category Lead",
    specialistLabel: "Visual Merchandiser / Inventory Specialist",
    associateLabel: "Sales Associate / Cashier",
    traineeLabel: "Retail Trainee / Customer Assistant",
  },
};

export const DEFAULT_HIERARCHY_LABELS: SectorHierarchyBandConfig = {
  executiveLabel: "Executive / Director",
  managerLabel: "Manager / Department Head",
  leadLabel: "Team Lead / Supervisor",
  specialistLabel: "Senior Associate / Specialist",
  associateLabel: "Associate / Staff Officer",
  traineeLabel: "Intern / Trainee / Apprentice",
};

// Utilities
export function getAllSectors(): BusinessSector[] {
  return BUSINESS_SECTORS;
}

export function getSectorByIdOrName(sectorIdOrName?: string): BusinessSector | undefined {
  if (!sectorIdOrName) return BUSINESS_SECTORS.find((s) => s.id === "it");
  const normalized = normalizeSectorId(sectorIdOrName);
  return BUSINESS_SECTORS.find((s) => s.id === normalized) || BUSINESS_SECTORS[4]; // Default to IT
}

export function getCategoriesForSector(sectorIdOrName?: string): string[] {
  const sector = getSectorByIdOrName(sectorIdOrName);
  return sector?.categories || [];
}

export function getSectorDepartmentPresets(sectorIdOrName?: string): string[] {
  const jsonConfig = getSectorJsonConfig(sectorIdOrName);
  if (jsonConfig?.departments && jsonConfig.departments.length > 0) {
    return jsonConfig.departments;
  }
  const normalized = normalizeSectorId(sectorIdOrName);
  return SECTOR_DEPARTMENT_PRESETS[normalized] || DEFAULT_DEPARTMENT_PRESETS;
}

export function getSectorPostGroups(sectorIdOrName?: string): SectorPostGroup[] {
  const jsonConfig = getSectorJsonConfig(sectorIdOrName);
  if (jsonConfig?.postGroups && jsonConfig.postGroups.length > 0) {
    return jsonConfig.postGroups.map((pg) => ({ group: pg.groupName, posts: pg.posts }));
  }
  const normalized = normalizeSectorId(sectorIdOrName);
  return SECTOR_POST_GROUPS[normalized] || DEFAULT_POST_GROUPS;
}

export function getSectorHierarchyLabels(sectorIdOrName?: string): SectorHierarchyBandConfig {
  const jsonConfig = getSectorJsonConfig(sectorIdOrName);
  if (jsonConfig?.hierarchyBands) {
    return jsonConfig.hierarchyBands;
  }
  const normalized = normalizeSectorId(sectorIdOrName);
  return SECTOR_HIERARCHY_LABELS[normalized] || DEFAULT_HIERARCHY_LABELS;
}

export function getSectorConfig(sectorIdOrName?: string): SectorConfig {
  const sector = getSectorByIdOrName(sectorIdOrName) || BUSINESS_SECTORS[4];
  return {
    id: sector.id,
    name: sector.name,
    categories: sector.categories,
    departmentPresets: getSectorDepartmentPresets(sector.id),
    postGroups: getSectorPostGroups(sector.id),
    hierarchyLabels: getSectorHierarchyLabels(sector.id),
  };
}
