import type { Faculty } from "@/types/faculty";
import { stripHonorific } from "@/lib/format";

const PORTRAITS = [
  "/portraits/01.jpg",
  "/portraits/02.jpg",
  "/portraits/03.jpg",
  "/portraits/04.jpg",
  "/portraits/05.jpg",
  "/portraits/06.jpg",
  "/portraits/07.jpg",
  "/portraits/08.jpg",
  "/portraits/10.jpg",
  "/portraits/11.jpg",
  "/portraits/12.jpg",
];

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toEmail(name: string): string {
  const clean = stripHonorific(name)
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(".");
  return `${clean}@alliance.edu.in`;
}

const FEATURED_FACULTY: Omit<Faculty, "id" | "slug" | "email" | "officialProfileUrl">[] = [
  {
    name: "Dr. Ibnehad Khan",
    designation: "Assistant Professor",
    department: "Computer Science & Engineering",
    school: "School of Engineering",
    photoUrl: PORTRAITS[0],
    floor: 2,
    cabin: "214",
    table: "3",
    about:
      "Teaches Data Structures, Algorithms, and Machine Learning. Actively mentors undergraduate capstone projects in applied NLP and educational technology.",
    publications: [
      {
        title: "Adaptive Transformer Models for Low-Resource Academic Question Answering",
        venue: "IEEE Access",
        year: "2025",
      },
      {
        title: "Graph-Based Student Performance Forecasting in Higher Education",
        venue: "Springer LNCS",
        year: "2024",
      },
      {
        title: "Lightweight Edge Inference for Campus IoT Telemetry",
        venue: "ACM Compute",
        year: "2023",
      },
    ],
    achievements: [
      "Best Faculty Mentor Award — School of Engineering (2025)",
      "DST-SERB Research Grant Recipient (₹18 Lakhs) for AI in Education",
      "Chair, Undergraduate Final-Year Project Evaluation Committee",
    ],
  },
  {
    name: "Dr. Ibrahim Shaikh",
    designation: "Professor",
    department: "Mechanical Engineering",
    school: "School of Engineering",
    photoUrl: PORTRAITS[1],
    floor: 3,
    cabin: "305",
    table: "1",
    about:
      "Works on thermal systems, solar desalination, and sustainable manufacturing. Over 16 years of teaching and industrial R&D experience.",
    publications: [
      {
        title: "Hybrid Phase-Change Thermal Storage for Campus Microgrids",
        venue: "Applied Thermal Engineering",
        year: "2025",
      },
      {
        title: "CFD Optimisation of Micro-Channel Heat Exchangers",
        venue: "Int. Journal of Heat & Mass Transfer",
        year: "2023",
      },
    ],
    achievements: [
      "Patent Granted (IN-441892): Compact Solar Thermal Collector",
      "Fellow, Institution of Engineers (India)",
      "Reviewer for Elsevier Energy & Buildings",
    ],
  },
  {
    name: "Prof. Isha Verma",
    designation: "Assistant Professor",
    department: "Marketing",
    school: "School of Business",
    photoUrl: PORTRAITS[2],
    floor: 1,
    cabin: "118",
    table: "4",
    about:
      "Teaches Consumer Behaviour, Brand Strategy, and Digital Marketing. Previously led brand campaigns for leading FMCG companies in Bengaluru.",
    publications: [
      {
        title: "Short-Form Video Trust Signals Among Gen-Z Indian Consumers",
        venue: "Journal of Consumer Marketing",
        year: "2025",
      },
      {
        title: "Omnichannel Retail Loyalty in Tier-2 Indian Cities",
        venue: "IIMB Management Review",
        year: "2024",
      },
    ],
    achievements: [
      "Best Case Study Award — AIMS Management Convention (2024)",
      "Faculty Advisor, Campus Marketing & Brand Club",
    ],
  },
  {
    name: "Dr. Indira Nair",
    designation: "Professor",
    department: "Economics",
    school: "School of Liberal Arts",
    photoUrl: PORTRAITS[3],
    floor: 4,
    cabin: "402",
    table: "2",
    about:
      "Specialises in development economics, labour markets, and public policy. Advises state-level policy working groups and supervises Ph.D. scholars.",
    publications: [
      {
        title: "Urban Informal Labour Resilience Post-Digital Payments Adoption",
        venue: "Economic & Political Weekly",
        year: "2025",
      },
      {
        title: "Fiscal Decentralisation and Rural Healthcare Outcomes in South India",
        venue: "World Development",
        year: "2024",
      },
      {
        title: "Microcredit Access and Women-Led Enterprises: A Panel Study",
        venue: "Journal of Development Studies",
        year: "2022",
      },
    ],
    achievements: [
      "ICSSR Senior Research Fellowship Awardee (2024)",
      "Keynote Speaker — Indian Econometric Society Annual Conference",
      "Editorial Board Member, South Asian Journal of Policy",
    ],
  },
  {
    name: "Dr. Ishaan Gupta",
    designation: "Assistant Professor",
    department: "Data Science",
    school: "School of Engineering",
    photoUrl: PORTRAITS[4],
    floor: 2,
    cabin: "218",
    table: "1",
    about:
      "Teaches Applied Statistics and Deep Learning. Research focuses on explainable computer vision for clinical diagnostics.",
    publications: [
      {
        title: "Explainable Vision Transformers for Retinal Screening",
        venue: "Medical Image Analysis",
        year: "2025",
      },
      {
        title: "Few-Shot Domain Adaptation in Chest X-Ray Classification",
        venue: "IEEE JBHI",
        year: "2024",
      },
    ],
    achievements: [
      "Young Scientist Award — Karnataka Science & Technology Academy",
      "NVIDIA Academic Hardware Grant Recipient (2024)",
    ],
  },
  {
    name: "Dr. Pravin Rao",
    designation: "Professor",
    department: "Finance",
    school: "School of Business",
    photoUrl: PORTRAITS[5],
    floor: 3,
    cabin: "301",
    table: "2",
    about:
      "Teaches Corporate Finance, Derivatives, and Investment Analysis. Two decades of combined investment banking and academic leadership.",
    publications: [
      {
        title: "ESG Disclosure Quality and Cost of Capital in Indian Mid-Caps",
        venue: "Journal of Corporate Finance",
        year: "2025",
      },
      {
        title: "Algorithmic Liquidity Shocks in Emerging Equity Markets",
        venue: "Pacific-Basin Finance Journal",
        year: "2023",
      },
    ],
    achievements: [
      "CFA Institute University Affiliation Program Lead",
      "Distinguished Teaching Excellence Award (2024)",
    ],
  },
  {
    name: "Dr. Priya Menon",
    designation: "Associate Professor",
    department: "Psychology",
    school: "School of Liberal Arts",
    photoUrl: PORTRAITS[6],
    floor: 2,
    cabin: "207",
    table: "5",
    about:
      "Research in cognitive psychology, attention, and student mental well-being. Leads campus peer-counselling workshops.",
    publications: [
      {
        title: "Digital Fatigue and Academic Burnout Among University Undergraduates",
        venue: "Current Psychology",
        year: "2025",
      },
      {
        title: "Mindfulness Micro-Interventions Before High-Stakes Exams",
        venue: "Journal of Educational Psychology",
        year: "2023",
      },
    ],
    achievements: [
      "Licensed Clinical Psychologist (RCI Registered)",
      "Best Paper Award — National Academy of Psychology (2024)",
    ],
  },
  {
    name: "Prof. Pranav Joshi",
    designation: "Assistant Professor",
    department: "Electronics & Communication",
    school: "School of Engineering",
    photoUrl: PORTRAITS[7],
    floor: 1,
    cabin: "110",
    table: "2",
    about:
      "Teaches Embedded Systems, RTOS, and IoT Hardware Design. Mentors student robotics and hackathon teams.",
    publications: [
      {
        title: "Ultra-Low-Power LoRaWAN Mesh for Smart Campus Energy Metering",
        venue: "IEEE Sensors Journal",
        year: "2024",
      },
    ],
    achievements: [
      "Mentor, Smart India Hackathon National Winning Team (2024)",
      "Coordinator, Campus Robotics & Maker Lab",
    ],
  },
  {
    name: "Dr. Arjun Reddy",
    designation: "Professor",
    department: "Computer Science & Engineering",
    school: "School of Engineering",
    photoUrl: PORTRAITS[8],
    floor: 4,
    cabin: "410",
    table: "1",
    about:
      "Teaches Distributed Systems and Cloud Computing. Research explores fault-tolerant consensus and serverless scheduling.",
    publications: [
      {
        title: "Cold-Start Aware Scheduling for Multi-Region Serverless Workloads",
        venue: "IEEE Trans. on Cloud Computing",
        year: "2025",
      },
      {
        title: "Byzantine-Resilient State Sync in Edge Clusters",
        venue: "ACM EuroSys Workshop",
        year: "2024",
      },
    ],
    achievements: [
      "Senior Member, IEEE & ACM",
      "Google Cloud Research Credits Awardee (2025)",
    ],
  },
  {
    name: "Dr. Ananya Iyer",
    designation: "Associate Professor",
    department: "Law",
    school: "School of Law",
    photoUrl: PORTRAITS[9],
    floor: 1,
    cabin: "104",
    table: "3",
    about:
      "Specialises in constitutional law, data privacy, and cyber governance. Faculty advisor for the national moot court society.",
    publications: [
      {
        title: "Algorithmic Accountability Under India's Digital Personal Data Protection Act",
        venue: "National Law School of India Review",
        year: "2025",
      },
      {
        title: "Cross-Border Data Flows and Constitutional Privacy Standards",
        venue: "Indian Journal of Law & Technology",
        year: "2024",
      },
    ],
    achievements: [
      "Best Moot Court Faculty Coach — Jessup India Rounds (2025)",
      "Invited Expert Witness, Cyber Law Policy Briefing",
    ],
  },
  {
    name: "Dr. Meera Pillai",
    designation: "Assistant Professor",
    department: "English",
    school: "School of Liberal Arts",
    photoUrl: PORTRAITS[10],
    floor: 2,
    cabin: "203",
    table: "2",
    about:
      "Teaches Academic Writing, Communication Skills, and Contemporary Indian Literature.",
    publications: [
      {
        title: "Postcolonial Urban Memory in Contemporary South Indian Fiction",
        venue: "Journal of Commonwealth Literature",
        year: "2024",
      },
    ],
    achievements: [
      "Sahitya Akademi Translation Grant Recipient (2024)",
      "Faculty Editor, Campus Literary Magazine",
    ],
  },
];

// Additional realistic entries so infinite scroll (20 -> 40 -> 60 -> 66) works smoothly
const EXTRA_NAMES: { name: string; gender: "m" | "f"; deptIdx: number }[] = [
  { name: "Dr. Aarav Kulkarni", gender: "m", deptIdx: 0 },
  { name: "Prof. Aditi Deshmukh", gender: "f", deptIdx: 2 },
  { name: "Dr. Akash Subramanian", gender: "m", deptIdx: 1 },
  { name: "Dr. Amrita Chatterjee", gender: "f", deptIdx: 5 },
  { name: "Prof. Bhavesh Patel", gender: "m", deptIdx: 3 },
  { name: "Dr. Chitra Venkataraman", gender: "f", deptIdx: 4 },
  { name: "Dr. Deepak Malhotra", gender: "m", deptIdx: 0 },
  { name: "Prof. Divya Krishnan", gender: "f", deptIdx: 6 },
  { name: "Dr. Eshan Bhattacharya", gender: "m", deptIdx: 1 },
  { name: "Dr. Farhan Siddiqui", gender: "m", deptIdx: 0 },
  { name: "Prof. Gargi Sengupta", gender: "f", deptIdx: 7 },
  { name: "Dr. Gaurav Tiwari", gender: "m", deptIdx: 2 },
  { name: "Dr. Harini Balasubramanian", gender: "f", deptIdx: 3 },
  { name: "Prof. Harshvardhan Singh", gender: "m", deptIdx: 4 },
  { name: "Dr. Janani Rajagopal", gender: "f", deptIdx: 5 },
  { name: "Dr. Karthik Narayanan", gender: "m", deptIdx: 0 },
  { name: "Prof. Kavya Hegde", gender: "f", deptIdx: 2 },
  { name: "Dr. Kiranmai Rao", gender: "f", deptIdx: 6 },
  { name: "Dr. Lakshmi Narasimhan", gender: "f", deptIdx: 3 },
  { name: "Prof. Madhav Gokhale", gender: "m", deptIdx: 1 },
  { name: "Dr. Manish Agarwal", gender: "m", deptIdx: 2 },
  { name: "Dr. Nandini Murthy", gender: "f", deptIdx: 4 },
  { name: "Prof. Naveen Hegde", gender: "m", deptIdx: 0 },
  { name: "Dr. Neha Bose", gender: "f", deptIdx: 1 },
  { name: "Dr. Nikhil Bansal", gender: "m", deptIdx: 3 },
  { name: "Prof. Nivedita Sharma", gender: "f", deptIdx: 5 },
  { name: "Dr. Omkar Deshpande", gender: "m", deptIdx: 0 },
  { name: "Dr. Pallavi Joshi", gender: "f", deptIdx: 7 },
  { name: "Prof. Parthasarathy Iyer", gender: "m", deptIdx: 3 },
  { name: "Dr. Pooja Venkatesh", gender: "f", deptIdx: 2 },
  { name: "Dr. Raghavendra Kamath", gender: "m", deptIdx: 1 },
  { name: "Prof. Rajeev Menon", gender: "m", deptIdx: 4 },
  { name: "Dr. Rashmi Kulkarni", gender: "f", deptIdx: 6 },
  { name: "Dr. Revathi Sundaram", gender: "f", deptIdx: 5 },
  { name: "Prof. Rohan Das", gender: "m", deptIdx: 0 },
  { name: "Dr. Roshni Kapoor", gender: "f", deptIdx: 2 },
  { name: "Dr. Sandeep Verma", gender: "m", deptIdx: 3 },
  { name: "Prof. Sanjana Shetty", gender: "f", deptIdx: 4 },
  { name: "Dr. Santosh Kumar", gender: "m", deptIdx: 1 },
  { name: "Dr. Shalini Nair", gender: "f", deptIdx: 7 },
  { name: "Prof. Shashank Rao", gender: "m", deptIdx: 0 },
  { name: "Dr. Shruti Mahajan", gender: "f", deptIdx: 6 },
  { name: "Dr. Siddharth Jain", gender: "m", deptIdx: 2 },
  { name: "Prof. Sneha Kulkarni", gender: "f", deptIdx: 2 },
  { name: "Dr. Sriram Krishnan", gender: "m", deptIdx: 0 },
  { name: "Dr. Sujata Banerjee", gender: "f", deptIdx: 5 },
  { name: "Prof. Sumanth Reddy", gender: "m", deptIdx: 1 },
  { name: "Dr. Swati Mishra", gender: "f", deptIdx: 3 },
  { name: "Dr. Tanvi Gokhale", gender: "f", deptIdx: 4 },
  { name: "Prof. Tarun Saxena", gender: "m", deptIdx: 2 },
  { name: "Dr. Uma Maheshwari", gender: "f", deptIdx: 6 },
  { name: "Dr. Varun Chawla", gender: "m", deptIdx: 0 },
  { name: "Prof. Vidya Shenoy", gender: "f", deptIdx: 7 },
  { name: "Dr. Vikramaditya Rao", gender: "m", deptIdx: 4 },
  { name: "Dr. Yashwant Patil", gender: "m", deptIdx: 1 },
];

const DEPTS = [
  { dept: "Computer Science & Engineering", school: "School of Engineering", topic: "software architecture, distributed systems, and applied AI" },
  { dept: "Electronics & Mechanical", school: "School of Engineering", topic: "automation, embedded design, and smart manufacturing" },
  { dept: "Marketing & Strategy", school: "School of Business", topic: "consumer analytics, digital strategy, and brand management" },
  { dept: "Finance & Accounting", school: "School of Business", topic: "capital markets, fintech regulation, and corporate valuation" },
  { dept: "Corporate & Cyber Law", school: "School of Law", topic: "constitutional jurisprudence, technology law, and arbitration" },
  { dept: "Economics & Public Policy", school: "School of Liberal Arts", topic: "macroeconomic policy, econometrics, and urban development" },
  { dept: "Psychology & Behavioural Science", school: "School of Liberal Arts", topic: "cognitive science, organisational behaviour, and well-being" },
  { dept: "English & Media Studies", school: "School of Liberal Arts", topic: "academic communication, contemporary literature, and media ethics" },
];

const DESIGNATIONS = ["Assistant Professor", "Associate Professor", "Professor"];
const MALE_PORTRAITS = [PORTRAITS[0], PORTRAITS[1], PORTRAITS[4], PORTRAITS[5], PORTRAITS[7], PORTRAITS[8]];
const FEMALE_PORTRAITS = [PORTRAITS[2], PORTRAITS[3], PORTRAITS[6], PORTRAITS[9], PORTRAITS[10]];

const generatedExtras: Omit<Faculty, "id" | "slug" | "email" | "officialProfileUrl">[] = EXTRA_NAMES.map((entry, idx) => {
  const d = DEPTS[entry.deptIdx];
  const floor = (idx % 4) + 1;
  const cabinNum = floor * 100 + 10 + ((idx * 7) % 85);
  const table = String((idx % 5) + 1);
  const pool = entry.gender === "m" ? MALE_PORTRAITS : FEMALE_PORTRAITS;
  const designation = entry.name.startsWith("Prof.")
    ? "Assistant Professor"
    : DESIGNATIONS[(idx + 1) % DESIGNATIONS.length];

  return {
    name: entry.name,
    designation,
    department: d.dept,
    school: d.school,
    photoUrl: pool[idx % pool.length],
    floor,
    cabin: String(cabinNum),
    table,
    about: `Focuses on ${d.topic}. Actively guides undergraduate and postgraduate student projects and academic consultations.`,
    publications: [
      {
        title: `Empirical Advances in ${d.dept}: A Contemporary Indian Perspective`,
        venue: "International Journal of Academic Research",
        year: "2025",
      },
      {
        title: `Applied Frameworks for ${d.school} Curriculum Innovation`,
        venue: "Springer Proceedings",
        year: "2024",
      },
    ],
    achievements: [
      `Academic Excellence Recognition — ${d.school} (2025)`,
      "Faculty Coordinator for Student Research & Capstone Colloquium",
    ],
  };
});

export const MOCK_FACULTY: Faculty[] = [...FEATURED_FACULTY, ...generatedExtras]
  .map((item, index) => {
    const slug = toSlug(item.name);
    return {
      ...item,
      id: `fac-${index + 1}`,
      slug,
      email: toEmail(item.name),
      officialProfileUrl: `https://www.alliance.edu.in/faculty/${slug}/`,
    };
  })
  .sort((a, b) => stripHonorific(a.name).localeCompare(stripHonorific(b.name)));
