// src/data/content.js
// Single source of truth for all site content. Components only render this.
// Plain strings only (no HTML). Links are objects so components can render them safely.

export const profile = {
  name: "Erlend Clay",
  title: "Legal Technologist",
  employer: "CMS",
  location: "Glasgow",
  bio:
    "I'm a Legal Technologist at CMS, combining technical support and solution building, alongside a team of law-based colleagues, with my Computing Science background. I help improve how our team delivers for the firm and its clients, and push the boundaries of what we can offer, from small coded dashboards to Power Automate workflows that make internal processes more efficient. My honours dissertation on LLM-based knowledge extraction for legal judgments won the 2025 prize for best project evaluation.",
  avatar: "/profile_picture.jpeg", // resolved with PUBLIC_URL in the component
};

export const links = {
  email: "mailto:erlendclay@gmail.com",
  github: "https://github.com/CLAYE42",
  linkedin: "https://www.linkedin.com/in/erlend-clay-1735a5310/",
};

// Newest first. The first role is your current one.
export const roles = [
{
  company: "CMS",
  role: "Legal Technologist",
  time: "Dec 2026 – Present",
  summary:
    "A key member of the Legal Technology Delivery team: an expert on the firm's legal tech tools, an escalation point for the Support Analysts, and a contributor to the design and build of solutions for lawyers and clients.",
  highlights: [
    "Act as the escalation point for Legal Tech Support Analysts on complex queries from the team mailbox, and help onboard and upskill new analysts.",
    "Deliver tailored demonstrations, training sessions and workshops on the firm's legal tech tools for different stakeholder groups, driving understanding and adoption.",
    "Attend solution scoping meetings with legal teams and clients, and work with Senior Legal Technologists and Solutions Engineers to design, configure and deliver solutions.",
    "Build and implement medium-complexity legal tech solutions, from client portals and AI agent workflows to small coded dashboards, with a focus on quality, usability and compliance.",
    "Use Power Automate for internal efficiency projects, and take part in structured testing for system upgrades and new tool rollouts.",
  ],
},
  {
    company: "CMS",
    role: "Legal Tech Support Analyst",
    time: "Nov 2025 – Dec 2026",
    summary:
      "First point of contact for the firm's legal tech tools, supporting delivery of the tools under our team's remit.",
    highlights: [
      "Ran the team mailbox: triaged requests by priority and complexity, diagnosed and resolved technical issues, and escalated where needed.",
      "Supported solution building within the tools to improve lawyers' processes and strengthen client proposals.",
      "Built small coded dashboards for client-facing products, centralising the tools' API calls and structuring the code as reusable files that could be adapted per client, so each needed minimal support from the team.",
      "Configured and maintained standard sites and projects, built tailored demo sites, and handled user management, permissions and archiving.",
      "Wrote and maintained support documentation, FAQs and training materials, and trained internal and client users on best practice.",
      // TODO: add one or two numbers if you can (clients using the dashboards, set-up time saved, queries handled)
    ],
  },
  {
    company: "Sanandaf UK",
    role: "Supervisor",
    time: "Jul – Sep 2025",
    summary:
      "Rapidly promoted to Supervisor within two weeks of starting as a Cleaning Operative during the busy summer turnover of student halls, in recognition of reliability and adaptability. Oversaw cleaning operations across multiple sites, leading teams of 5–6 staff per shift and coordinating daily tasks, schedules and resource allocation. Communicated with clients to resolve issues, provided training and guidance to staff, ensured compliance with company policies and health & safety regulations, and supported the transport of equipment and resources between sites.",
    highlights: [
      "Supervised and coordinated teams of 5–6 staff per shift, delegating tasks and motivating staff to maintain high standards of cleanliness, efficiency and safety.",
      "Communicated directly with clients to resolve issues and ensure sites were completed to the expected standard.",
      "Monitored and transported resources and equipment between sites, ensuring smooth operations and service delivery.",
      "Provided training and guidance to staff, supporting compliance with company policies and health & safety regulations.",
    ],
  },
  {
    company: "Carey Hughes Solicitors",
    role: "Administrative Assistant",
    time: "Aug 2020 – Nov 2025",
    summary:
      "Responsible for the registration and ID verification process for around 100 clients per week using digital systems (ScotLIS and Amiqus), ensuring accuracy, efficiency and compliance. Provided professional client support, maintaining high standards and meeting strict deadlines for onboarding and documentation.",
    highlights: [
      "Managed client registration and ID verification for ~100 clients per week using digital systems, ensuring accuracy and efficiency.",
      "Delivered a professional and friendly service, acting as first point of contact for clients and supporting solicitors and staff.",
      "Maintained compliance with strict onboarding deadlines and handled sensitive documentation with attention to detail.",
      "Contributed to smooth office workflow by assisting in day-to-day administrative and client support operations.",
    ],
  },
];
export const [currentRole, ...earlierRoles] = roles;

// Legal tech platforms. `url` is the vendor's own site. If a vendor site is down or has moved,
// set `url` to null and the Legal Technology Hub page in `hubUrl` is used instead.
// Please click through every link once: these were written from memory except the two hub pages.
export const platforms = [
  { name: "HighQ", url: "https://legal.thomsonreuters.com/en/products/highq" },
  { name: "Harvey AI", url: "https://www.harvey.ai" },
  { name: "Legatics", url: "https://www.legatics.com" },
  { name: "Lupl", url: "https://www.lupl.com" },
  { name: "Kira", url: "https://www.litera.com/products/kira" },
  {
    name: "Office & Dragons",
    url: null, // its own site is currently broken; now part of Litera
    hubUrl: "https://www.legaltechnologyhub.com/vendors/office-and-dragons-by-litera/",
  },
  { name: "Bundledocs", url: "https://www.bundledocs.com" },
  {
    name: "Jigsaw",
    url: "https://www.jigsaw.xyz",
    hubUrl: "https://www.legaltechnologyhub.com/vendors/jigsaw/",
  },
  { name: "Orbital Copilot", url: "https://www.orbitalwitness.com" },
  { name: "Contract Express", url: "https://legal.thomsonreuters.com/en/products/contract-express" },
];

// The link to show for a platform: its own site, else the Legal Technology Hub page, else nothing.
export function platformLink(platform) {
  if (platform.url) return { label: "Website", url: platform.url };
  if (platform.hubUrl) return { label: "Legal Technology Hub", url: platform.hubUrl };
  return null;
}

// Professional delivery skills, each with the [role, verb] pairs it comes from.
export const delivery = {
  "Client portals": [["Legal Technologist", "delivers"]],
  "AI agents": [["Legal Technologist", "delivers"]],
  "Power Automate": [["Legal Technologist", "uses"]],
  "Client dashboards": [["Legal Tech Support Analyst", "built"]],
  "Technical troubleshooting": [["Legal Technologist", "performs"], ["Legal Tech Support Analyst", "performed"]],
  "Demos & training": [["Legal Technologist", "delivers"], ["Legal Tech Support Analyst", "performed"]],
  "Requirements scoping": [["Legal Technologist", "performs"]],
};
export const deliverySkills = Object.keys(delivery);

// Project tech names that differ from the skill names.
export const techAliases = { "OpenAI GPT models": "OpenAI API", C: "C/C++" };

// kind: "coding" or "professional".
// level: "strong" renders as a filled chip, "normal" as an outlined chip.
export const skills = [
  {
    kind: "coding",
    group: "Experienced",
    level: "strong",
    items: ["Python", "Java", "JavaScript", "HTML", "CSS", "SQL", "C/C++", "React", "Git"],
  },
  {
    kind: "coding",
    group: "Intermediate",
    level: "normal",
    items: ["OpenAI API", "Sentence Transformers", "LlamaIndex", "LangChain", "FAISS", "Node.js", "Django"],
  },
  {
    kind: "professional",
    group: "Professional",
    level: "normal",
    items: ["Client communication", "Presenting", "Prioritisation", "Team leadership", "Attention to detail"],
  },
];

// tier: "lead" = big tile, "featured" = tile, "other" = compact list
// category: "university" or "personal"
export const projects = [
  {
    tier: "lead",
    wonAward: true,
    category: "university",
    title: "Knowledge Triplet Extraction (Honours Dissertation)",
    award: "Prize for best dissertation evaluation, Computing Science class of 2025",
    time: "2024–2025",
    tech: ["Python", "OpenAI GPT models", "FAISS", "Sentence Transformers", "LlamaIndex", "LangChain", "JSON"],
    description:
      "Motivated by legal judgment analysis with Lexaii: a multi-step Chain-of-Action prompting pipeline for extracting knowledge triplets with LLMs. Evaluated on the WebNLG and NYT benchmarks, reaching a peak F1 of 0.75 with knowledge injection on WebNLG*.",
    dissertation: "/dissertation.pdf",
    links: [{ label: "Lexaii", url: "https://lexaii.com" }],
  },
  {
    tier: "featured",
    category: "university",
    title: "RES Web App (3rd Year Group Project)",
    time: "2023",
    tech: ["React", "Node.js", "MongoDB", "Flask"],
    description:
      "Collaborated with RES as part of a 7-person team to develop a full-stack web app for managing report templates, featuring a built-in graphing editor. Gained hands-on experience with agile development, version control and cross-functional teamwork.",
    links: [{ label: "RES", url: "https://www.res-group.com" }],
  },
  {
    tier: "featured",
    category: "university",
    title: "Studdit",
    time: "2023",
    tech: ["Django", "Python", "SQL", "JavaScript", "HTML", "CSS"],
    description:
      "Designed and built a Django web application providing a Reddit-like service for students, featuring SQL database management and a JavaScript search algorithm.",
    links: [{ label: "GitHub", url: "https://github.com/2023-WAD-group-project/studdit" }],
  },
  {
    tier: "featured",
    category: "university",
    title: "Interaction Technique Investigation",
    tech: ["HTML", "CSS", "JavaScript"],
    description:
      "A human-computer interaction project investigating a new input technique using swiping and tilting.",
    links: [{ label: "GitHub", url: "https://github.com/CLAYE42/HCS-AE" }],
  },
  {
    tier: "other",
    category: "personal",
    title: "Profile Website",
    tech: ["React", "CSS"],
    description: "This site: a React profile deployed on GitHub Pages.",
    links: [{ label: "GitHub", url: "https://github.com/CLAYE42/Web_Profile" }],
  },
  {
    tier: "other",
    category: "personal",
    title: "Budgit",
    live: "https://claye42.github.io/budgit/",
    tech: ["JavaScript"],
    // TODO: expand this description (and the tech list) once you are happy with how Budgit works.
    description: "A simple budgeting web app.",
    links: [{ label: "GitHub", url: "https://github.com/CLAYE42/budgit" }],
  },
  {
    tier: "other",
    category: "personal",
    title: "Pokédex Web App",
    live: "https://claye42.github.io/pokemon-wiki/",
    tech: ["HTML", "CSS", "JavaScript"],
    description:
      "A retro-styled Pokédex built with vanilla HTML, CSS and JavaScript and no frameworks, using live data from the PokéAPI. Features typeahead search, evolution chains, move learnsets and encounter locations.",
    links: [{ label: "GitHub", url: "https://github.com/CLAYE42/pokemon-wiki" }],
  },
  {
    tier: "other",
    category: "university",
    title: "Django Web App",
    tech: ["Django", "HTML", "CSS", "JavaScript"],
    description: "A web application built with Django, showcasing backend development skills.",
    links: [{ label: "GitHub", url: "https://github.com/CLAYE42/tango_with_django_project" }],
  },
  {
    tier: "other",
    category: "university",
    title: "TCP File Transfer Tool",
    tech: ["Python"],
    description: "Secure file transfer system using TCP sockets.",
    links: [],
  },
  {
    tier: "other",
    category: "university",
    title: "Website Timeline Monitor",
    tech: ["C"],
    description: "Program to filter websites based on an input file and access dates.",
    links: [],
  },
  {
    tier: "other",
    category: "university",
    title: "Java Games",
    tech: ["Java"],
    description: "Basic games using OOP principles for learning and experimentation.",
    links: [],
  },
];

export const education = {
  university: {
    institution: "University of Glasgow",
    qualification: "BSc (Hons) Computing Science",
    time: "2021–2025",
    classification: "Second Class Honours (Division I)",
    award: "University of Glasgow School of Computing Science – Level 4 Project with the Best Evaluation (2025)",
    awardShort: "Level 4 Project Award",
    awardYear: "2025",
    headline: [
      { name: "Individual Project", grade: "A2" },
      { name: "Human Centered Security", grade: "A4" },
      { name: "Team Project", grade: "A4" },
      { name: "Algorithmics I", grade: "A4" },
    ],
    years: [
      {
        label: "4th year",
        modules: [
          { name: "Operating Systems", grade: "B2" },
          { name: "Individual Project", grade: "A2" },
          { name: "Professional Skills & Issues", grade: "B2" },
          { name: "Machine Learning", grade: "B3" },
          { name: "Recommender Systems", grade: "B1" },
          { name: "Start-Up Growth Engineering", grade: "C1" },
          { name: "Data Product Engineering", grade: "B3" },
          { name: "Research Methods & Techniques", grade: "B3" },
          { name: "Human Centered Security", grade: "A4" },
        ],
      },
      {
        label: "3rd year",
        modules: [
          { name: "Algorithmics I", grade: "A4" },
          { name: "Networked Systems", grade: "C2" },
          { name: "Database Systems", grade: "B2" },
          { name: "Human-Centered Systems DE", grade: "B2" },
          { name: "Professional Software Development", grade: "C3" },
          { name: "Team Project", grade: "A4" },
          { name: "Cyber Security Fundamentals", grade: "C2" },
          { name: "Mobile HCI", grade: "B2" },
          { name: "Data Fundamentals", grade: "D1" },
          { name: "Systems Programming", grade: "D1" },
        ],
      },
      {
        label: "2nd year",
        modules: [
          { name: "Intro to OOP", grade: "B2" },
          { name: "Algorithms and Data Structures", grade: "B1" },
          { name: "OOP Software Engineering", grade: "B2" },
          { name: "Algorithm Foundations", grade: "C1" },
          { name: "Web App Development", grade: "B1" },
          { name: "Networks and OS Essentials", grade: "C3" },
        ],
      },
      {
        label: "1st year",
        modules: [
          { name: "Computing Science 1P", grade: "C2" },
          { name: "Computing Fundamentals", grade: "C3" },
          { name: "Computing Science 1S", grade: "C3" },
        ],
      },
    ],
  },
  school: {
    institution: "Biggar High School",
    qualification: "SQA Qualifications",
    time: "2015–2021",
    groups: [
      {
        label: "YASS",
        certificate: true,
        short: "Open University Certificate",
        items: [{ name: "Open University – Certificate of Higher Education in Computing and IT" }],
      },
      { label: "Scottish Advanced Highers", items: [{ name: "Mathematics", grade: "B" }] },
      {
        label: "Scottish Highers",
        items: [
          { name: "Mathematics", grade: "A" },
          { name: "Physics", grade: "A" },
          { name: "Computing Science", grade: "A" },
          { name: "English", grade: "B" },
          { name: "Art and Design", grade: "B" },
          { name: "Business Management", grade: "A" },
          { name: "Politics", grade: "A" },
        ],
      },
      {
        label: "Scottish National 5s",
        items: [
          { name: "Mathematics", grade: "A" },
          { name: "English", grade: "B" },
          { name: "Computing Science", grade: "A" },
          { name: "Physics", grade: "A" },
          { name: "Business Management", grade: "A" },
          { name: "Art and Design", grade: "B" },
        ],
      },
    ],
  },
};
