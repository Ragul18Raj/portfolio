// ─────────────────────────────────────────────────────────────────────────────
//  ALL portfolio content lives in this file. Edit text here; the page updates.
// ─────────────────────────────────────────────────────────────────────────────

export interface Link {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  hook: string;
  badges?: string[];
  intro: string;
  bullets: string[];
  stats?: string[];
  tech: string[];
  links: Link[];
  /** Planet look: three colours (light, mid, deep) and whether it has a ring. */
  planet: { colors: [string, string, string]; ring?: boolean };
}

export interface Signal {
  id: string;
  title: string;
  hook: string;
  body: string;
  links: Link[];
}

export interface SkillGroup {
  group: string;
  items: string[];
}

const LINKEDIN_POST_MINDMAP = 'https://lnkd.in/p/g3-Gjs8Z'; // AI Consortium hackathon post
const LINKEDIN_POST_CIT = 'https://lnkd.in/p/g_bkHzDC'; // CIT hackathon post

export const owner = {
  name: 'Ragul Raj T',
  first: 'RAGUL',
  last: 'RAJ T',
  subtitle: 'Data Science · Music AI · Full-Stack AI Apps',
  tagline: 'Interested in learning deeply',
  education:
    '4th-year M.Sc. Data Science student, Department of Applied Mathematics and Computational Science, Thiagarajar College of Engineering (TCE), Madurai, Tamil Nadu',
  location: 'Madurai, Tamil Nadu, India',
  email: 'ragulthirumal123@gmail.com',
  phone: '+91 8248762282',
  phoneHref: 'tel:+918248762282',
  linkedin: 'https://www.linkedin.com/in/ragul-here/',
  github: 'https://github.com/Ragul18Raj',
  resume: 'https://drive.google.com/file/d/1uPFJs9zAQt7uDwxi6B_r-i2vckiYL4Rq/view?usp=sharing',
};

export const about = {
  lead: "I'm Ragul Raj T, a 4th-year M.Sc. Data Science student at TCE Madurai and a former research intern at IIT Madras.",
  paragraphs: [
    "I'm interested in learning deeply, both the math behind models and the models themselves.",
    'I teach machines to understand music and language: detecting gamakas in Carnatic singing, recommending songs by how they actually sound, and turning Tamil text into mind maps.',
    'I like building end to end, from the model to the app people click on.',
  ],
};

export const internship = {
  role: 'Research Intern',
  org: 'IIT Madras',
  lab: 'Advanced Geometry Computing Lab, Department of Engineering Design',
  guide: 'Dr. M. Ramanathan, Professor, Department of Engineering Design',
  duration: 'June 2026 – November 2026',
  months: 6,
  summary:
    'Gamaka segmentation and classification: teaching AI to find and name the ornaments (gamakas) in Carnatic singing.',
  bullets: [
    'Built a full research pipeline: CREPE pitch tracking, tonic estimation, gamaka classification and detection models, with a strict leave-one-group-out evaluation plan.',
    'Worked with a professional Carnatic singer who annotated 618 gamakas across 31 recordings.',
    'Reached 0.987 macro-F1 at naming gamakas and 0.625 event F1 at finding them in full recordings.',
    'Built a raga-free detector and a web dashboard that runs on any recording, tested on 51 concert recordings across 40 ragas.',
  ],
  stats: [
    { value: 6, decimals: 0, suffix: '', label: 'months in the lab' },
    { value: 618, decimals: 0, suffix: '', label: 'annotated gamakas' },
    { value: 0.987, decimals: 3, suffix: '', label: 'macro-F1, naming gamakas' },
    { value: 40, decimals: 0, suffix: '', label: 'ragas tested' },
  ],
  tech: ['Python', 'PyTorch', 'TensorFlow', 'CREPE', 'Demucs', 'DTW', 'FastAPI'],
  links: [] as { label: string; url: string }[],
};

export const projects: Project[] = [
  {
    id: 'gamaka',
    index: '01',
    title: 'Gamaka Segmentation & Classification',
    hook: 'Teaching AI to hear the wiggle in Carnatic notes',
    badges: ['Research', 'IIT Madras internship'],
    intro:
      "Gamakas are the oscillations and slides that give Carnatic music its soul. This project finds and names four of them (Kampita, Nokku, Jaaru Etra, Jaaru Irakka) from a singer's pitch line alone.",
    bullets: [
      'Classification: given where a gamaka is, a DTW nearest-neighbour model names it with 0.987 macro-F1.',
      'Detection: given only the full recording, a dilated CNN finds and names gamakas with 0.625 event F1 and 0.666 frame F1, on 618 annotations by a professional singer.',
      'Raga-free detector: a PyTorch CNN + BiLSTM with Viterbi decoding that needs no tonic or raga, so it runs on any recording.',
      'Dashboard: a web tool to upload any song and see its gamakas, tried on 51 concert recordings across 40 ragas (CMD-40).',
      'Rigorous evaluation: leave-one-group-out testing, permutation tests and bootstrap confidence intervals.',
    ],
    stats: ['0.987 F1 classify', '618 annotations', '40 ragas tested'],
    tech: [
      'Python', 'PyTorch', 'TensorFlow/Keras', 'CREPE', 'Demucs', 'Essentia', 'DTW',
      'Viterbi decoding', 'NumPy', 'SciPy', 'scikit-learn', 'Numba', 'FastAPI',
      'JavaScript', 'Matplotlib', 'pytest',
    ],
    links: [
      { label: 'GitHub', url: 'https://github.com/Ragul18Raj/Gamakam-segmentation-classification' },
    ],
    planet: { colors: ['#ffd59e', '#e8743b', '#5a1a0c'] },
  },
  {
    id: 'mindmap',
    index: '02',
    title: 'Tamil Keyword Extraction & Mind-Map Generation',
    hook: 'Paste a paragraph, get a mind map',
    intro:
      'Paste a Tamil or English paragraph and get an interactive, expandable mind map. The app detects the language automatically, uses an LLM (Llama 3.1 8B via OpenRouter) with carefully engineered prompts to pull out a title, main concepts and sub-concepts, and draws them as a tree.',
    bullets: [
      'Automatic Tamil / English language detection.',
      'Save mind maps to your account and export them as PDF or PNG.',
      'Also ships as an Android app.',
    ],
    tech: [
      'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Flask', 'Python',
      'Llama 3.1 via OpenRouter', 'Supabase', 'Capacitor (Android)', 'jsPDF', 'html2canvas',
    ],
    links: [{ label: 'GitHub', url: 'https://github.com/Ragul18Raj/Mind-Map-Generator' }],
    planet: { colors: ['#c9f2ff', '#3a86ff', '#0b1f4d'], ring: true },
  },
  {
    id: 'songrec',
    index: '03',
    title: 'Audio-Based Song Recommendation',
    hook: 'Recommends songs by how they sound',
    intro:
      'Most apps recommend songs from clicks and playlists. This one listens to the audio itself.',
    bullets: [
      'Extracts MFCCs, tempo, spectral centroid and zero-crossing rate with librosa, plus deep Wav2Vec2 embeddings.',
      'Adds a genre classifier trained on the GTZAN feature set and an energy level (low, medium or high).',
      'Picks the next song by cosine similarity, from a library of ~190 tracks you can add to.',
      'Charts in the web app show why two songs sound alike.',
    ],
    tech: [
      'Python', 'librosa', 'Hugging Face Transformers (Wav2Vec2)', 'PyTorch', 'scikit-learn',
      'pandas', 'NumPy', 'Flask', 'React', 'TypeScript', 'Tailwind CSS', 'Chart.js / Recharts',
    ],
    links: [{ label: 'GitHub', url: 'https://github.com/Ragul18Raj/Song-Recommendation-System' }],
    planet: { colors: ['#f3d9ff', '#9b5de5', '#2a0b45'] },
  },
];

export const signals: Signal[] = [
  {
    id: 'mindmap-ai',
    title: 'AI Consortium Hackathon',
    hook: 'Built a Tamil mind-map AI under the clock',
    // TODO: add the event name, organiser, date, team and result.
    body: 'Built Tamil Keyword Extraction & Mind-Map Generation: an LLM-powered app that turns paragraphs into interactive mind maps, with export and an Android version.',
    links: [
      { label: 'LinkedIn post', url: LINKEDIN_POST_MINDMAP },
      { label: 'GitHub', url: 'https://github.com/Ragul18Raj/Mind-Map-Generator' },
    ],
  },
  {
    id: 'cit',
    title: 'Datathon 2026 · CIT Coimbatore',
    hook: '24 hours, one deadline, zero sleep',
    // TODO (optional): add the problem statement, what you built, your team and the result.
    body: 'Took part in Datathon 2026, a 24-hour hackathon at CIT Coimbatore. The full story is in my LinkedIn post.',
    links: [{ label: 'LinkedIn post', url: LINKEDIN_POST_CIT }],
  },
];

export const languages = ['Python', 'C++', 'Java', 'JavaScript', 'TypeScript', 'SQL'];

export const skills: SkillGroup[] = [
  {
    group: 'Deep Learning',
    items: [
      'PyTorch', 'TensorFlow/Keras', 'Hugging Face Transformers', 'CNNs (incl. dilated CNNs)',
      'BiLSTMs', 'Wav2Vec2',
    ],
  },
  {
    group: 'Machine Learning & Data',
    items: [
      'scikit-learn', 'NumPy', 'SciPy', 'pandas', 'Numba', 'joblib', 'DTW', 'Viterbi decoding',
      'k-NN', 'Logistic regression', 'Random forests', 'Feature engineering',
    ],
  },
  {
    group: 'Research & Evaluation',
    items: [
      'Leave-one-group-out cross-validation', 'Permutation tests', 'Bootstrap confidence intervals',
      'Ablations and controls', 'LaTeX/Overleaf',
    ],
  },
  {
    group: 'Audio & Music AI',
    items: [
      'CREPE (pitch tracking)', 'librosa', 'Demucs (source separation)', 'Essentia (tonic estimation)',
      'Audio feature extraction (MFCC, chroma, spectral, tempo)', 'Genre classification',
    ],
  },
  {
    group: 'NLP & LLMs',
    items: [
      'LLM prompt engineering', 'Llama 3.1 via OpenRouter API',
      'Multilingual (Tamil + English) text processing',
    ],
  },
  {
    group: 'Web & App Dev',
    items: [
      'React', 'TypeScript', 'Node.js', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Flask', 'FastAPI',
      'REST APIs', 'Capacitor (Android)', 'Chart.js / Recharts',
    ],
  },
  {
    group: 'Databases',
    items: ['MongoDB', 'MySQL', 'Supabase (PostgreSQL)'],
  },
  {
    group: 'Dev Tools',
    items: ['Git & GitHub', 'Linux (Ubuntu)', 'Jupyter / Google Colab', 'VS Code', 'pytest', 'Cloudflare Tunnel'],
  },
];

export const contact = {
  heading: "Let's build something together.",
  sub: 'Open to research collaborations, internships and interesting problems in ML, audio AI and full-stack AI apps.',
};
