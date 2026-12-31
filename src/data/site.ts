// Everything the site says about you lives here. Edit this file, not the pages.

export const profile = {
  name: 'Lakshya Dharwal',
  short: 'LD',
  role: 'AI engineer building intelligent systems',
  now: [
    { name: 'Main & Machine', url: 'https://www.mainandmachine.com' },
  ],
  prev: [
    { name: 'PSView', url: 'https://psview.ai' },
    { name: 'Medtronic LABS', url: 'https://www.medtroniclabs.org' },
  ],
  about:
    'I build intelligent systems, from autonomous agents to scientific software. My work spans biology, healthcare, recruiting, and applied AI.',
  education: {
    degree: 'B.S.E. Biomedical Engineering',
    school: 'Arizona State University',
    honor: "Dean's List",
  },
  clock: { city: 'New York', tz: 'America/New_York' },
  links: {
    email: 'ldharwal2003@gmail.com',
    github: 'https://github.com/lakshya-dharwal',
    linkedin: 'https://www.linkedin.com/in/lakshyadharwal',
    x: 'https://x.com/LakshyaDharwal',
    resume: '/resume.pdf',
  },
};

// The resume card on the home page. Replace public/resume.pdf and bump `updated`.
export const resume = {
  updated: 'Nov 2026',
  stats: [
    { n: '200+', k: 'hires driven by the PSView AI recruiter in 6 months' },
    { n: '97.8%', k: 'top-1 guideline retrieval on the Medtronic LABS RAG engine' },
    { n: '80%', k: 'cut in sourcing cost after re-engineering search' },
  ],
};

// Fig. 1 on the home page: the route lights up stop by stop, in this order.
// `when` is the short label under each stop; keep each note to one short line.
// `bow` bends the hop into that stop (north when positive, south when negative) so long hops don't overlap.
export const places = [
  { city: 'Jaipur', when: '2024', lat: 26.91, lon: 75.79, what: 'Jaipur Foot', note: 'Prosthetic sockets, refined with patients in the field.' },
  { city: 'Tempe', when: '2025', lat: 33.43, lon: -111.94, bow: 0.12, what: 'Arizona State University', note: 'Biomedical engineering degree, and the NASA ultrasound capstone.' },
  { city: 'San Francisco', when: '2026', lat: 37.77, lon: -122.42, what: 'PSView', note: 'AI engineering at PSView.' },
  { city: 'Bangalore', when: '2026', lat: 12.97, lon: 77.59, bow: 0.3, what: 'Medtronic LABS', note: 'Built AI for community health at Medtronic LABS.' },
  { city: 'New York', when: 'Now', lat: 40.71, lon: -74.01, bow: -0.2, what: 'Main & Machine', note: 'AI engineering at Main & Machine.' },
];

export type Job = {
  org: string;
  mark: string;
  role: string;
  tag: string;
  line: string;
  dates: string;
  current?: boolean;
  bullets?: string[];
};

export const work: Job[] = [
  {
    org: 'Main & Machine',
    tag: 'Current',
    mark: 'MM',
    role: 'AI Engineer',
    line: 'Practical AI and automation for small businesses.',
    dates: 'Dec 2026 –',
    current: true,
  },
  {
    org: 'PSView',
    tag: 'Recent',
    mark: 'PS',
    role: 'AI Engineer',
    line: 'Built AI products in San Francisco.',
    dates: '2026',
  },
  {
    org: 'Medtronic LABS',
    tag: 'Internship',
    mark: 'ML',
    role: 'AI/ML Intern',
    line: 'Offline-first OCR and AI for community health programs.',
    dates: 'Aug – Nov 2026',
  },
  {
    org: 'NASA × Arizona State University',
    tag: 'Capstone',
    mark: 'NA',
    role: 'AI/ML Research Engineer',
    line: 'Organ segmentation for ultrasound exams in microgravity.',
    dates: '2025 – 2026',
    bullets: [
      'CNN organ detection and segmentation for AI-guided FAST ultrasound on Android, at 90%+ frame confidence with no connectivity.',
      'Held to a 1 W power budget and 3 s inference latency on edge hardware.',
      'Led V&V documentation and a provisional patent filing with faculty and ASU tech transfer.',
    ],
  },
  {
    org: 'Visionary Hands',
    tag: 'Contract',
    mark: 'VH',
    role: 'Computer Vision Engineer',
    line: 'Webcam ASL interpretation, replacing a sensor glove.',
    dates: 'Jan – May 2026',
    bullets: [
      'MediaPipe keypoints into a spatiotemporal model, replacing a glove MVP whose sensors kept degrading.',
      'Runs on a Jetson Orin Nano at ~80% alphabet accuracy, checked with ASL-fluent users, with live text-to-speech.',
    ],
  },
  {
    org: 'Jaipur Foot',
    tag: 'Internship',
    mark: 'JF',
    role: 'Biomedical Engineering Intern',
    line: 'Prosthetic sockets, iterated with patients in the field.',
    dates: 'May – Aug 2024',
    bullets: [
      'Socket comfort up 22% through tolerance-driven CAD changes and field testing.',
      'Manufacturing rework down 15% by feeding QA findings straight into design revisions.',
    ],
  },
];

// Stuff is sorted by `updated`, newest first. For projects with a repo it is refreshed from the
// latest GitHub commit at build time (src/lib/projects.ts); this value is the fallback.
// `id` picks the little animated picture in src/components/viz/.
export type Project = {
  id: string;
  updated: string;
  name: string;
  mark: string;
  line: string;
  body: string;
  tags: string[];
  url?: string;
  repo?: string;
};

export const projects: Project[] = [
  {
    id: 'drug-detective',
    updated: '2026-09-11',
    name: 'Drug Detective',
    mark: 'Dd',
    line: 'Ranks approved drugs that could treat a new disease, with the evidence for each',
    body: 'Give it a disease and it returns FDA-approved drugs worth repurposing, each with a score you can take apart. A weighted pipeline runs over Open Targets, DrugBank, PubMed and OpenFDA, checked from day one against known repurposing cases. The model only ranks and summarises; it never makes up the data.',
    tags: ['Next.js', 'FastAPI', 'LangGraph', 'Open Targets'],
    repo: 'https://github.com/lakshya-dharwal/drug-detective',
  },
  {
    id: 'snipgen',
    updated: '2026-07-25',
    name: 'SnipGen',
    mark: 'Sg',
    line: 'CRISPR guide RNA design for four Cas variants',
    body: 'An Azimuth-style on-target model trained on 5,310 measured guides (val Spearman 0.556), with population-level variant filtering so guides don’t land on common SNPs.',
    tags: ['PyTorch', 'BioPython', 'FastAPI'],
    repo: 'https://github.com/lakshya-dharwal/Snipgen',
  },
  {
    id: 'mtap',
    updated: '2026-07-08',
    name: 'MTAP-loss reviewer',
    mark: 'Mt',
    line: 'Which shallow MTAP deletions behave like deep ones',
    body: 'A classifier on 9p21 copy-number features reaches AUC 0.97. The ablation is the finding: drop the 9p21 neighbourhood and it falls to 0.78, so co-deletion context does the work. The expression check came back null (p = 0.111) and is reported as such.',
    tags: ['scikit-learn', 'SHAP', 'cBioPortal'],
    repo: 'https://github.com/lakshya-dharwal/mtap-candidate-reviewer',
  },
  {
    id: 'socket',
    updated: '2026-09-30',
    name: 'Vacuum-jamming socket',
    mark: 'Vj',
    line: 'A prosthetic socket that splits shape from load',
    body: 'A vacuum-jammed bladder captures limb shape; a separate cage carries gait load, and keeps carrying it if the bladder vents mid-stride. I own the design controls, spec, CAD concepts, ISO 14971 risk file and the patent strategy.',
    tags: ['SolidWorks', 'ISO 14971', 'ISO 10328'],
  },
  {
    id: 'fda',
    updated: '2026-06-02',
    name: 'FDA Device Intelligence',
    mark: 'Fd',
    line: 'An agent that answers questions over live recall and adverse-event data',
    body: 'Claude picks and calls OpenFDA tools through MCP servers. Every query logs cost, latency and tool use to Firestore on Cloud Run, with a dashboard for regulatory folks.',
    tags: ['MCP', 'Anthropic API', 'Cloud Run'],
    repo: 'https://github.com/lakshya-dharwal/FDA-Device-Intelligence',
  },
  {
    id: 'medassist',
    updated: '2026-08-18',
    name: 'MedAssist Edge',
    mark: 'Me',
    line: 'Offline diagnostic help for medical-device field engineers',
    body: 'Local RAG over ~5,000 chunks of FDA MAUDE reports and IAEA/AAPM QC protocols, running Llama 3.2 on ordinary hardware with no internet.',
    tags: ['Ollama', 'LangChain', 'ChromaDB'],
    repo: 'https://github.com/lakshya-dharwal/MedAssist-Edge',
  },
  {
    id: 'medcontext',
    updated: '2026-12-11',
    name: 'MedContext',
    mark: 'Mc',
    line: 'Shared memory for clinical AI agents that knows when a decision has gone stale',
    body: 'A clinical memory graph on Relate. Every agent decision links to the facts and sources it relied on, and to the parts of the chart it watches. When a new fact lands, say an allergy documented an hour later, every decision that depended on it goes stale and approval is blocked until it is re-run. Synthetic patients only.',
    tags: ['Relate', 'Python', 'FHIR', 'TypeScript'],
    url: 'https://medcontext-two.vercel.app',
    repo: 'https://github.com/lakshya-dharwal/medcontext',
  },
  {
    id: 'clinicos',
    updated: '2026-11-21',
    name: 'ClinicOS',
    mark: 'Co',
    line: 'An AI scribe that has to prove every line of its note',
    body: 'Writes the clinical note from a consult recording and the handwritten scripts and records a patient brings, then checks each claim against the raw evidence. Plain code, not another model, labels a claim supported, contradicted or unsupported, and every claim links to its audio timestamp or document crop. Built at the Gemini 4 NYC Hackathon.',
    tags: ['Python', 'Gemini', 'pytest'],
    repo: 'https://github.com/lakshya-dharwal/clinicos',
  },
  {
    id: 'corridor',
    updated: '2026-11-17',
    name: 'Corridor',
    mark: 'Cr',
    line: 'Real-time flight briefings with a pilot physiology layer',
    body: 'Give it a route and it returns the altitude profile, an estimated blood-oxygen curve, FAA supplemental-oxygen checks (14 CFR 91.211), a fatigue score and the live weather hazards the route crosses. A C++20 engine and HTTP/WebSocket server, Python feed workers and PostGIS. Educational, not for real flight planning.',
    tags: ['C++20', 'PostGIS', 'WebSocket', 'Python'],
    url: 'https://corridor-ykd2.onrender.com',
    repo: 'https://github.com/lakshya-dharwal/corridor',
  },
  {
    id: 'melodical',
    updated: '2026-11-27',
    name: 'Melodical',
    mark: 'Ml',
    line: 'Turn a chord progression into a full instrumental to sing over',
    body: 'Type a chord map, pick an instrument and a feel, and hear the arrangement in the browser with real sampled instruments, bass and drums. Record vocals over it and export WAV stems. For singers who don’t produce.',
    tags: ['TypeScript', 'Web Audio', 'Supabase'],
    repo: 'https://github.com/lakshya-dharwal/melodical',
  },
  {
    id: 'briefly',
    updated: '2026-11-22',
    name: 'Briefly',
    mark: 'Br',
    line: 'A creator marketplace, from brief to paid',
    body: 'Brands describe a campaign in plain English, Claude turns it into a brief, and You.com search finds creators who can actually make that content. Swipe to shortlist, match, agree on terms and track each deliverable to payment. A creator is only listed if a fetched page names them. Built at the GenZtea × localhost:nyc hackathon.',
    tags: ['Next.js', 'You.com API', 'Claude'],
    repo: 'https://github.com/lakshya-dharwal/briefly',
  },
];

// Shown as a plain list with dotted leaders. Language comes from GitHub.
export const openSource = [
  { repo: 'lakshya-dharwal/drug-detective', lang: 'Python' },
  { repo: 'lakshya-dharwal/Snipgen', lang: 'Python' },
  { repo: 'lakshya-dharwal/corridor', lang: 'C++' },
  { repo: 'lakshya-dharwal/clinicos', lang: 'Python' },
  { repo: 'lakshya-dharwal/visionary-hands', lang: 'Python' },
  { repo: 'lakshya-dharwal/melodical', lang: 'TypeScript' },
  { repo: 'lakshya-dharwal/MedAssist-Edge', lang: 'Python' },
  { repo: 'lakshya-dharwal/medcontext', lang: 'Python' },
  { repo: 'lakshya-dharwal/briefly', lang: 'TypeScript' },
];
