// Everything the site says about you lives here. Edit this file, not the pages.

export const profile = {
  name: 'Lakshya Dharwal',
  short: 'LD',
  role: 'AI and biomedical engineer',
  now: [
    { name: 'PSView', url: 'https://psview.ai' },
    { name: 'Medtronic LABS', url: 'https://www.medtroniclabs.org' },
  ],
  about:
    'I build AI systems that read the human body: agentic pipelines that reason over biomedical evidence, genomic tools that settle ambiguous clinical calls, and medical devices taken from concept through patent. I like work where the science has to hold up and the engineering has to ship.',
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
    resume: '/resume.pdf',
  },
};

// The resume card on the home page. Replace public/resume.pdf and bump `updated`.
export const resume = {
  updated: 'Nov 2026',
  summary:
    'I own AI products end to end, from first prototype to production launch: agents, RAG and speech AI, shipped to real users.',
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
  { city: 'Bangalore', when: '2026', lat: 12.97, lon: 77.59, bow: 0.3, what: 'Medtronic LABS', note: 'Building AI for community health at Medtronic LABS.' },
  { city: 'New York', when: 'Now', lat: 40.71, lon: -74.01, bow: -0.2, what: 'Home base', note: 'Where I am now.' },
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
    org: 'PSView',
    tag: 'Current',
    mark: 'PS',
    role: 'AI Engineer',
    line: 'Building AI products in San Francisco.',
    dates: '2026 –',
    current: true,
  },
  {
    org: 'Medtronic LABS',
    tag: 'Internship',
    mark: 'ML',
    role: 'AI/ML Intern',
    line: 'Offline-first OCR and AI for community health programs.',
    dates: 'Aug – Nov 2026',
    current: true,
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

export type Project = {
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
    name: 'Drug Detective',
    mark: 'Dd',
    line: 'Ranks approved drugs that could treat a new disease, with the evidence for each',
    body: 'Give it a disease and it returns FDA-approved drugs worth repurposing, each with a score you can take apart. A weighted pipeline runs over Open Targets, DrugBank, PubMed and OpenFDA, checked from day one against known repurposing cases. The model only ranks and summarises; it never makes up the data.',
    tags: ['Next.js', 'FastAPI', 'LangGraph', 'Open Targets'],
    repo: 'https://github.com/lakshya-dharwal/drug-detective',
  },
  {
    name: 'SnipGen',
    mark: 'Sg',
    line: 'CRISPR guide RNA design for four Cas variants',
    body: 'An Azimuth-style on-target model trained on 5,310 measured guides (val Spearman 0.556), with population-level variant filtering so guides don’t land on common SNPs.',
    tags: ['PyTorch', 'BioPython', 'FastAPI'],
    repo: 'https://github.com/lakshya-dharwal/Snipgen',
  },
  {
    name: 'MTAP-loss reviewer',
    mark: 'Mt',
    line: 'Which shallow MTAP deletions behave like deep ones',
    body: 'A classifier on 9p21 copy-number features reaches AUC 0.97. The ablation is the finding: drop the 9p21 neighbourhood and it falls to 0.78, so co-deletion context does the work. The expression check came back null (p = 0.111) and is reported as such.',
    tags: ['scikit-learn', 'SHAP', 'cBioPortal'],
    repo: 'https://github.com/lakshya-dharwal/mtap-candidate-reviewer',
  },
  {
    name: 'Vacuum-jamming socket',
    mark: 'Vj',
    line: 'A prosthetic socket that splits shape from load',
    body: 'A vacuum-jammed bladder captures limb shape; a separate cage carries gait load, and keeps carrying it if the bladder vents mid-stride. I own the design controls, spec, CAD concepts, ISO 14971 risk file and the patent strategy.',
    tags: ['SolidWorks', 'ISO 14971', 'ISO 10328'],
  },
  {
    name: 'FDA Device Intelligence',
    mark: 'Fd',
    line: 'An agent that answers questions over live recall and adverse-event data',
    body: 'Claude picks and calls OpenFDA tools through MCP servers. Every query logs cost, latency and tool use to Firestore on Cloud Run, with a dashboard for regulatory folks.',
    tags: ['MCP', 'Anthropic API', 'Cloud Run'],
    repo: 'https://github.com/lakshya-dharwal/FDA-Device-Intelligence',
  },
  {
    name: 'MedAssist Edge',
    mark: 'Me',
    line: 'Offline diagnostic help for medical-device field engineers',
    body: 'Local RAG over ~5,000 chunks of FDA MAUDE reports and IAEA/AAPM QC protocols, running Llama 3.2 on ordinary hardware with no internet.',
    tags: ['Ollama', 'LangChain', 'ChromaDB'],
    repo: 'https://github.com/lakshya-dharwal/MedAssist-Edge',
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
];
