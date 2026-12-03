import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  ExternalLink,
  Library,
  FileText,
  GraduationCap,
  Landmark,
  Search,
  Sparkles,
  ScrollText,
  Compass,
  FlaskConical,
  Layers,
  Globe,
} from 'lucide-react';

interface IksSectionProps {
  onOpenAiModal?: (tab?: 'assistant' | 'quiz', initialQuery?: string) => void;
  onNavigate?: (sectionId: string) => void;
}

type IksCategory = 'all' | 'resources' | 'texts' | 'articles';

interface IksResourceItem {
  id: string;
  category: Exclude<IksCategory, 'all'>;
  title: string;
  organization: string;
  description: string;
  url: string;
  linkLabel: string;
  tags: string[];
  featured?: boolean;
}

interface ClassicalTextItem {
  id: string;
  title: string;
  sanskritTitle: string;
  authorEra: string;
  domain: string;
  summary: string;
  archiveName: string;
  url: string;
}

const IKS_RESOURCES: IksResourceItem[] = [
  {
    id: 'res-vijnana-kosa',
    category: 'texts',
    title: 'Bhāratīya-Vijñāna-Kośa (भारतीय-विज्ञान-कोशः) — IKS Science & Technology Texts',
    organization: 'Integrated IKS Digital Repository • Created by Buddhodev Ghosh (vijnana-kosa.vercel.app)',
    description:
      'Flagship open-access repository of primary Indian Science & Technology texts spanning Gaṇita, Jyotiṣa, Āyurveda, Rasāyana, Vāstuśāstra, and Vṛkṣāyurveda with OAI-PMH 2.0, IIIF 3.0, TEI P5, and BibTeX/RIS citation standards.',
    url: 'https://vijnana-kosa.vercel.app/',
    linkLabel: 'Open Bhāratīya-Vijñāna-Kośa',
    tags: ['Flagship IKS Archive', 'Gaṇita & Jyotiṣa', 'IIIF & TEI P5'],
    featured: true,
  },
  // Official Portals & Standard IKS Resources
  {
    id: 'res-iksindia',
    category: 'resources',
    title: 'IKS Division — Ministry of Education, Govt. of India',
    organization: 'AICTE / Ministry of Education (iksindia.org)',
    description:
      'The official national portal for Indian Knowledge Systems featuring NEP 2020 curriculum frameworks, IKS Centers across IITs/universities, research grants, internships, and teacher orientation programs.',
    url: 'https://iksindia.org/',
    linkLabel: 'Visit iksindia.org',
    tags: ['Official Portal', 'NEP 2020', 'Grants & Curricula'],
    featured: true,
  },
  {
    id: 'res-cisks-iiti',
    category: 'resources',
    title: 'Center for Indian Scientific Knowledge Systems (CISKS), IIT Indore',
    organization: 'Indian Institute of Technology Indore (cisks.iiti.ac.in)',
    description:
      'IIT Indore’s interdisciplinary center dedicated to understanding, preserving, and adapting India’s classical scientific heritage—spanning mathematics, metallurgy, Vrikshayurveda, and computational Sanskrit.',
    url: 'https://cisks.iiti.ac.in/',
    linkLabel: 'Visit IIT Indore CISKS',
    tags: ['IIT Indore', 'Interdisciplinary Research', 'Sanskrit & Engineering'],
    featured: true,
  },
  {
    id: 'res-iiti-library',
    category: 'resources',
    title: 'Learning Resource Centre (Library), IIT Indore',
    organization: 'Indian Institute of Technology Indore (library.iiti.ac.in)',
    description:
      'Official IIT Indore central library portal offering campus catalog search, scholarly e-journals, reference databases, institutional repository, and IKS & humanities reading collections.',
    url: 'https://library.iiti.ac.in/',
    linkLabel: 'Visit IIT Indore Library',
    tags: ['IIT Indore', 'LRC Library', 'Academic Catalog'],
    featured: true,
  },
  {
    id: 'res-tkdl',
    category: 'resources',
    title: 'Traditional Knowledge Digital Library (TKDL)',
    organization: 'CSIR & Ministry of AYUSH, Govt. of India',
    description:
      'Pioneering Indian prior-art digital repository documenting hundreds of thousands of traditional formulations from Ayurveda, Unani, Siddha, Sowa Rigpa, and Yoga to safeguard indigenous knowledge.',
    url: 'https://www.tkdl.res.in/',
    linkLabel: 'Explore TKDL',
    tags: ['Ayurveda', 'Prior Art', 'CSIR'],
  },
  {
    id: 'res-swayam',
    category: 'resources',
    title: 'SWAYAM & NPTEL Indian Knowledge Systems Courses',
    organization: 'Ministry of Education • IITs & IIMs',
    description:
      'Free, credit-transferable national MOOCs covering IKS Concepts and Applications in Science, Engineering, Humanities, Sustainable Architecture, and Leadership.',
    url: 'https://swayam.gov.in/',
    linkLabel: 'Browse SWAYAM Courses',
    tags: ['MOOCs', 'NPTEL', 'Academic Credits'],
  },
  {
    id: 'res-ndli',
    category: 'resources',
    title: 'National Digital Library of India (NDLI)',
    organization: 'IIT Kharagpur • Ministry of Education',
    description:
      'Single-window national repository hosting digitized rare Indic books, historical treatises, bilingual commentaries, lecture series, and open-access educational resources.',
    url: 'https://ndl.iitkgp.ac.in/',
    linkLabel: 'Search NDLI',
    tags: ['Digital Library', 'Rare Books', 'Open Access'],
  },
  {
    id: 'res-ignca',
    category: 'resources',
    title: 'Indira Gandhi National Centre for the Arts (IGNCA)',
    organization: 'Ministry of Culture, Govt. of India',
    description:
      'Premier national institution preserving India’s artistic, textual, and intangible cultural traditions—including the Kalakosa fundamental texts series and digital heritage archives.',
    url: 'https://ignca.gov.in/',
    linkLabel: 'Visit IGNCA',
    tags: ['Arts & Aesthetics', 'Kalakosa', 'Cultural Heritage'],
  },

  // Classical Texts & Digital Manuscript Archives
  {
    id: 'txt-gretil',
    category: 'texts',
    title: 'GRETIL — Göttingen Register of Electronic Texts in Indian Languages',
    organization: 'Georg-August-Universität Göttingen',
    description:
      'Comprehensive international open-access archive of machine-readable critical editions in Sanskrit, Pali, and Prakrit—covering the Vedas, Upanishads, Puranas, Jyotisha, Ganita, and Ayurveda.',
    url: 'https://gretil.sub.uni-goettingen.de/gretil.html',
    linkLabel: 'Open GRETIL Archive',
    tags: ['Critical Editions', 'Sanskrit & Pali', 'Open Corpus'],
    featured: true,
  },
  {
    id: 'txt-namami',
    category: 'texts',
    title: 'National Mission for Manuscripts (NAMAMI — Kriti Sampada)',
    organization: 'Ministry of Culture, Govt. of India',
    description:
      'National database and preservation mission cataloging millions of Indian palm-leaf, birch-bark, and paper manuscripts across astronomy, medicine, philosophy, and regional literature.',
    url: 'https://www.namami.gov.in/',
    linkLabel: 'Explore NAMAMI',
    tags: ['Manuscripts', 'Kriti Sampada', 'Conservation'],
  },
  {
    id: 'txt-sanskritdocs',
    category: 'texts',
    title: 'Sanskrit Documents Digital Repository',
    organization: 'Open Volunteer Scholarly Archive',
    description:
      'Widely used searchable repository of Devanagari and transliterated Sanskrit texts—including classical shastras, subhashitas, philosophical sutras, and scientific treatises.',
    url: 'https://sanskritdocuments.org/',
    linkLabel: 'Browse Sanskrit Documents',
    tags: ['Devanagari', 'IAST', 'Primary Texts'],
  },
  {
    id: 'txt-bori',
    category: 'texts',
    title: 'Bhandarkar Oriental Research Institute (BORI)',
    organization: 'Pune • Indological Research Archive',
    description:
      'Home to the monumental Critical Edition of the Mahabharata and over 28,000 ancient manuscripts, critical commentaries, and Indological research monographs.',
    url: 'https://bori.ac.in/',
    linkLabel: 'Visit BORI Archive',
    tags: ['Critical Edition', 'Mahabharata', 'Indology'],
  },
  {
    id: 'txt-ashtadhyayi',
    category: 'texts',
    title: 'Ashtadhyayi Digital Reference & Grammatical Suite',
    organization: 'Paninian Grammar Open Portal (ashtadhyayi.com)',
    description:
      'Interactive digital concordance of Maharishi Panini’s Ashtadhyayi (~4,000 sutras), Dhatupatha, and classical commentaries—foundational to formal language theory and computational linguistics.',
    url: 'https://ashtadhyayi.com/',
    linkLabel: 'Study Ashtadhyayi',
    tags: ['Panini', 'Linguistics', 'Formal Systems'],
  },
  {
    id: 'txt-dli',
    category: 'texts',
    title: 'Digital Library of India (DLI) — Rare Indic Books Collection',
    organization: 'Digital Library of India Archive (Internet Archive & NDLI)',
    description:
      'Massive digitized collection of out-of-copyright Indian books, rare Sanskrit treatises, regional classics, and historical scholarly editions preserved from libraries across India.',
    url: 'https://archive.org/details/digitallibraryindia',
    linkLabel: 'Browse Digital Library of India',
    tags: ['DLI Archive', 'Rare Indic Books', 'Open Access'],
  },
  {
    id: 'txt-vedantatattvam',
    category: 'texts',
    title: 'Vedānta-tattvaṁ — Classical Vedānta Philosophy & Bhashya Canon',
    organization: 'Vedānta-tattvaṁ Digital Research Portal (vedantatattvam.com)',
    description:
      'Specialized Sanskrit text reader (Granthasāraṇī) and multi-school Vedānta archive covering Advaita, Viśiṣṭādvaita, Dvaita, and foundational commentaries on the Brahmasūtras and Upaniṣads.',
    url: 'https://vedantatattvam.com/',
    linkLabel: 'Visit vedantatattvam.com',
    tags: ['Vedanta', 'Brahmasutras', 'Bhashya Analysis'],
  },
  {
    id: 'txt-rasasarani',
    category: 'texts',
    title: 'Rasa-saraṇiḥ — Sanskrit Poetics (Kāvyaśāstra) & Aesthetics',
    organization: 'Rasa-saraṇiḥ Digital Repository (rasasarani.in)',
    description:
      'Curated repository for Sanskrit literary criticism, aesthetics (Rasavidyā), figures of speech (Alaṅkāra), dramaturgy, and treatises on classical Indian music and performing arts.',
    url: 'https://rasasarani.in/',
    linkLabel: 'Visit rasasarani.in',
    tags: ['Kavyashastra', 'Rasa & Aesthetics', 'Alankara'],
  },
  {
    id: 'txt-tarkavidya',
    category: 'texts',
    title: 'Tarka-Vidyā — Nyāya & Vaiśeṣika Logic and Epistemology',
    organization: 'Tarka-Vidyā Scholarly Archive (tarkavidya.com)',
    description:
      'Digital research platform dedicated to classical Indian logic (Tarka-śāstra), Nyāya epistemology, and Vaiśeṣika realism rooted in the traditions of Gautama and Kaṇāda.',
    url: 'https://tarkavidya.com/',
    linkLabel: 'Visit tarkavidya.com',
    tags: ['Nyaya', 'Vaisheshika', 'Indian Logic'],
  },

  // Scholarly Articles, Peer-Reviewed Journals & Dissertations
  {
    id: 'art-ijhs',
    category: 'articles',
    title: 'Indian Journal of History of Science (IJHS)',
    organization: 'Indian National Science Academy (INSA) & Springer',
    description:
      'India’s flagship peer-reviewed quarterly (est. 1966) publishing rigorous research articles on ancient and medieval Indian mathematics, astronomy, metallurgy, medicine, and engineering.',
    url: 'https://link.springer.com/journal/43539',
    linkLabel: 'Read IJHS Articles',
    tags: ['Peer-Reviewed', 'INSA', 'History of Science'],
    featured: true,
  },
  {
    id: 'art-insa',
    category: 'articles',
    title: 'INSA History of Science Monographs & Commission Archive',
    organization: 'Indian National Science Academy, New Delhi',
    description:
      'Authoritative scholarly volumes and sourcebooks on Indian astronomical siddhantas, Rasashastra alchemy & metallurgy, botanical treatises, and classical mathematical traditions.',
    url: 'https://insaindia.res.in/',
    linkLabel: 'Visit INSA Portal',
    tags: ['Monographs', 'Sourcebooks', 'National Academy'],
  },
  {
    id: 'art-resonance',
    category: 'articles',
    title: 'Resonance — Journal of Science Education (Indic Science Essays)',
    organization: 'Indian Academy of Sciences (IASc), Bengaluru',
    description:
      'Open-access peer-reviewed essays examining Madhava’s Kerala School of infinite series, Pingala’s binary combinatorics, Sulba Sutra geometry, and classical Indian acoustics.',
    url: 'https://www.ias.ac.in/Journals/Resonance_-_Journal_of_Science_Education',
    linkLabel: 'Browse Resonance',
    tags: ['Mathematics', 'Kerala School', 'Open Access'],
  },
  {
    id: 'art-currentscience',
    category: 'articles',
    title: 'Current Science — Archaeoastronomy, Metallurgy & Traditional Ecology',
    organization: 'Current Science Association & IASc',
    description:
      'Peer-reviewed multidisciplinary journal publishing empirical studies on Wootz crucible steel, Delhi Iron Pillar corrosion resistance, Harappan hydrology, and traditional water systems.',
    url: 'https://www.currentscience.ac.in/',
    linkLabel: 'Explore Current Science',
    tags: ['Metallurgy', 'Hydrology', 'Empirical Studies'],
  },
  {
    id: 'art-shodhganga',
    category: 'articles',
    title: 'Shodhganga — Indian Electronic Theses & Dissertations',
    organization: 'INFLIBNET Centre (UGC), Govt. of India',
    description:
      'National open-access repository of doctoral theses across Indian universities covering Sanskrit scientific literature, Ayurveda, Vastu Shastra, Indian logic (Nyaya), and regional knowledge traditions.',
    url: 'https://shodhganga.inflibnet.ac.in/',
    linkLabel: 'Search Shodhganga',
    tags: ['PhD Theses', 'UGC / INFLIBNET', 'Open Research'],
  },
];

const CLASSICAL_TEXTS_CURATED: ClassicalTextItem[] = [
  {
    id: 'ct-aryabhatiya',
    title: 'Aryabhatiya',
    sanskritTitle: 'आर्यभटीयम्',
    authorEra: 'Aryabhata (499 CE)',
    domain: 'Mathematics & Astronomy',
    summary:
      'Landmark treatise introducing the place-value system, approximation of π (3.1416), sine tables (ardhajya), axial rotation of Earth, and eclipse calculations.',
    archiveName: 'GRETIL Digital Corpus',
    url: 'https://gretil.sub.uni-goettingen.de/gretil.html',
  },
  {
    id: 'ct-ashtadhyayi',
    title: 'Ashtadhyayi',
    sanskritTitle: 'अष्टाध्यायी',
    authorEra: 'Maharishi Panini (~5th–4th c. BCE)',
    domain: 'Linguistics & Formal Grammar',
    summary:
      'Generative algebraic grammar of Sanskrit in 3,959 concise sutras—widely cited as a precursor to Backus–Naur Form and formal computer language grammars.',
    archiveName: 'Ashtadhyayi Portal',
    url: 'https://ashtadhyayi.com/',
  },
  {
    id: 'ct-arthashastra',
    title: 'Arthashastra',
    sanskritTitle: 'अर्थशास्त्रम्',
    authorEra: 'Kautilya (~4th c. BCE)',
    domain: 'Economics, Governance & Law',
    summary:
      'Comprehensive manual on statecraft, public finance, urban planning, environmental protection, trade regulation, and diplomatic strategy.',
    archiveName: 'Sanskrit Documents',
    url: 'https://sanskritdocuments.org/',
  },
  {
    id: 'ct-sushruta',
    title: 'Sushruta Samhita & Charaka Samhita',
    sanskritTitle: 'सुश्रुतसंहिता एवं चरकसंहिता',
    authorEra: 'Sushruta & Charaka (Classical Era)',
    domain: 'Holistic Medicine & Surgery',
    summary:
      'Foundational encyclopedias of Ayurveda detailing preventive health, pharmacology, surgical instrumentation, reconstructive techniques, and clinical ethics.',
    archiveName: 'TKDL & National Archives',
    url: 'https://www.tkdl.res.in/',
  },
  {
    id: 'ct-lilavati',
    title: 'Sulba Sutras & Lilavati',
    sanskritTitle: 'शुल्बसूत्राणि एवं लीलावती',
    authorEra: 'Baudhayana • Bhaskaracharya II (1150 CE)',
    domain: 'Geometry, Algebra & Calculus',
    summary:
      'Geometric constructions (including the Baudhayana–Pythagorean theorem), Chakravala cyclic algorithm for indeterminate equations, and poetic mathematical pedagogy.',
    archiveName: 'NDLI Open Archive',
    url: 'https://ndl.iitkgp.ac.in/',
  },
  {
    id: 'ct-natyashastra',
    title: 'Natyashastra',
    sanskritTitle: 'नाट्यशास्त्रम्',
    authorEra: 'Bharata Muni (~200 BCE–200 CE)',
    domain: 'Performing Arts & Aesthetics',
    summary:
      'Encyclopedic treatise on dramaturgy, musicology, classical dance (including Manipuri & Kathak roots), theatre acoustics, and the Rasa theory of aesthetics.',
    archiveName: 'IGNCA Digital Library',
    url: 'https://ignca.gov.in/',
  },
];

const IIT_INDORE_CISKS_PILLARS = [
  {
    title: 'Knowledge Paradigms & Logic',
    detail: 'Nyaya epistemology, Paninian computational linguistics, and formal knowledge representation.',
  },
  {
    title: 'Sustainable Agriculture',
    detail: 'Adapting Vrikshayurveda & Krishi Parashara principles to modern ecological farming.',
  },
  {
    title: 'Novel Materials & Metallurgy',
    detail: 'Studying classical Indian iron, zinc distillation (Zawar), and Wootz steel technologies.',
  },
  {
    title: 'Holistic Health & Medicine',
    detail: 'Bridging classical Ayurvedic pharmacology and wellness systems with contemporary biomedical science.',
  },
  {
    title: 'Heritage Preservation & Water Systems',
    detail: 'Documenting Malwa & Mandu historical water harvesting architecture and manuscript digitization.',
  },
];

export const IksSection: React.FC<IksSectionProps> = ({ onOpenAiModal, onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<IksCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return IKS_RESOURCES.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const filteredClassicalTexts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CLASSICAL_TEXTS_CURATED;
    return CLASSICAL_TEXTS_CURATED.filter(
      (txt) =>
        txt.title.toLowerCase().includes(q) ||
        txt.sanskritTitle.toLowerCase().includes(q) ||
        txt.domain.toLowerCase().includes(q) ||
        txt.authorEra.toLowerCase().includes(q) ||
        txt.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const categoryCounts = useMemo(
    () => ({
      all: IKS_RESOURCES.length,
      resources: IKS_RESOURCES.filter((r) => r.category === 'resources').length,
      texts: IKS_RESOURCES.filter((r) => r.category === 'texts').length,
      articles: IKS_RESOURCES.filter((r) => r.category === 'articles').length,
    }),
    []
  );

  const getCategoryMeta = (category: Exclude<IksCategory, 'all'>) => {
    switch (category) {
      case 'resources':
        return {
          label: 'Standard IKS Resource',
          badgeClass: 'bg-[#edf3fa] text-[#163c6b] border-[#bcd2ea]',
          icon: Landmark,
        };
      case 'texts':
        return {
          label: 'Text & Manuscript Archive',
          badgeClass: 'bg-[#fff2e6] text-[#b83d0d] border-[#fed7ba]',
          icon: ScrollText,
        };
      case 'articles':
        return {
          label: 'Scholarly Journal / Research',
          badgeClass: 'bg-[#eefaf2] text-[#0c5d06] border-[#abe7bf]',
          icon: FileText,
        };
    }
  };

  return (
    <section id="iks" className="py-12 sm:py-16 text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-[#102847] via-[#163c6b] to-[#1e4d87] text-white shadow-xl relative overflow-hidden border border-[#163c6b]">
          <div className="h-1.5 w-full ebsb-tricolor-bar" />
          <div className="p-7 sm:p-11 space-y-6 relative">
            <div
              className="absolute top-3 right-6 opacity-10 pointer-events-none text-7xl sm:text-9xl font-serif text-orange-200 select-none"
              aria-hidden="true"
            >
              ज्ञानम्
            </div>

            <div className="space-y-3 max-w-3xl relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f26522]/20 text-orange-200 border border-[#f26522]/40 text-xs font-bold uppercase tracking-wider">
                <Library className="w-3.5 h-3.5" />
                <span>Ministry of Education • NEP 2020 • IIT Indore CISKS</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                Indian Knowledge Systems (IKS)
              </h2>
              <p className="text-slate-200 text-sm sm:text-base font-medium leading-relaxed">
                Explore curated national portals, classical Sanskrit & Indic primary text archives, peer-reviewed history-of-science journals, and IIT Indore’s interdisciplinary research connecting traditional Indian wisdom with modern science and technology.
              </p>
            </div>

            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 relative z-10">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://iksindia.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f26522] hover:bg-[#dc4f12] text-white text-xs font-extrabold transition-colors shadow-md"
                >
                  <Globe className="w-4 h-4" />
                  <span>MoE IKS Portal (iksindia.org)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://cisks.iiti.ac.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-extrabold transition-colors"
                >
                  <GraduationCap className="w-4 h-4 text-[#ff9933]" />
                  <span>IIT Indore CISKS</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://library.iiti.ac.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-extrabold transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#ff9933]" />
                  <span>IIT Indore Library</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {onOpenAiModal && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenAiModal(
                      'assistant',
                      'Explain the key pillars of Indian Knowledge Systems (IKS) and IIT Indore CISKS research.'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#138808] hover:bg-[#0f7506] text-white text-xs font-bold border border-emerald-400/40 transition-colors shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-orange-200" />
                  <span>Ask AI Guide about IKS</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Flagship Integrated Repository Spotlight: Bhāratīya-Vijñāna-Kośa */}
        <div className="rounded-2xl bg-gradient-to-br from-[#fffaf5] via-white to-[#f0f5fa] border-2 border-[#f26522]/45 shadow-md overflow-hidden">
          <div className="h-1.5 w-full ebsb-tricolor-bar" />
          <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f26522] text-white text-[10px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" />
                  <span>Integrated Flagship IKS Repository</span>
                </span>
                <span className="text-[11px] font-bold text-[#163c6b] bg-[#edf3fa] px-2.5 py-0.5 rounded-full border border-[#bcd2ea]">
                  Science & Technology Texts
                </span>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-[#163c6b] tracking-tight">
                  Bhāratīya-Vijñāna-Kośa{' '}
                  <span lang="sa" className="font-serif text-[#b83d0d] font-bold text-xl sm:text-2xl">
                    (भारतीय-विज्ञान-कोशः)
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed mt-1.5">
                  Browse our integrated IKS Science & Technology digital library covering classical primary texts in{' '}
                  <strong>Gaṇita, Jyotiṣa, Āyurveda, Rasāyana, Vāstuśāstra & Vṛkṣāyurveda</strong>—complete with scholarly metadata, OAI-PMH 2.0, IIIF 3.0, TEI P5, and direct citation exports.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('vijnana-kosa');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#163c6b] hover:bg-[#102847] text-white text-xs font-extrabold shadow-md transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#ff9933]" />
                  <span>Open Inside Portal</span>
                </button>
              )}
              <a
                href="https://vijnana-kosa.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#fff2e6] hover:bg-[#f26522] text-[#b83d0d] hover:text-white border border-[#fed7ba] text-xs font-extrabold transition-colors"
              >
                <span>Open Standalone</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter IKS resources by category">
            {[
              { id: 'all' as IksCategory, label: `All Resources (${categoryCounts.all})` },
              { id: 'resources' as IksCategory, label: `Standard Portals & Courses (${categoryCounts.resources})` },
              { id: 'texts' as IksCategory, label: `Texts & Archives (${categoryCounts.texts})` },
              { id: 'articles' as IksCategory, label: `Scholarly Articles & Journals (${categoryCounts.articles})` },
            ].map((tab) => {
              const isSelected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all ${
                    isSelected
                      ? 'bg-[#f26522] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-[#b83d0d] border border-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search portals, texts, journals, topics..."
              aria-label="Search IKS resources, texts, and scholarly articles"
              className="w-full bg-white text-slate-900 text-xs pl-10 pr-4 py-2.5 rounded-full border border-slate-300 focus:outline-none focus:border-[#f26522] font-medium"
            />
          </div>
        </div>

        {/* Directory Cards: Standard IKS Resources, Text Archives & Scholarly Journals */}
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-[#163c6b]">
                {activeCategory === 'all' && 'Curated IKS Portals, Digital Archives & Scholarly Journals'}
                {activeCategory === 'resources' && 'Standard National IKS Portals & Academic Courses'}
                {activeCategory === 'texts' && 'Classical Text Repositories & Manuscript Archives'}
                {activeCategory === 'articles' && 'Peer-Reviewed Scholarly Journals & Research Articles'}
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                Verified institutional links opening directly in a new tab for study and research.
              </p>
            </div>
            <span className="shrink-0 text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              {filteredResources.length} {filteredResources.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          {filteredResources.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
              <p className="text-sm font-bold text-[#163c6b]">
                No IKS entries matched "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="text-xs font-bold text-[#f26522] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((item) => {
                const meta = getCategoryMeta(item.category);
                const CategoryIcon = meta.icon;

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl bg-white border transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between overflow-hidden ${
                      item.featured
                        ? 'border-[#f26522]/45 hover:border-[#f26522]'
                        : 'border-slate-200 hover:border-[#163c6b]/50'
                    }`}
                  >
                    {item.featured && <div className="h-1 w-full ebsb-portal-bar" />}
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
                          >
                            <CategoryIcon className="w-3 h-3" />
                            <span>{meta.label}</span>
                          </span>
                        </div>

                        <div>
                          <h4 className="text-base font-black text-[#163c6b] leading-snug">
                            {item.title}
                          </h4>
                          <p className="text-[11px] font-bold text-[#b83d0d] mt-1">
                            {item.organization}
                          </p>
                        </div>

                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#f8f9fb] hover:bg-[#163c6b] text-[#163c6b] hover:text-white border border-slate-200 hover:border-[#163c6b] text-xs font-extrabold transition-colors"
                        >
                          <span>{item.linkLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Foundational Classical Texts Compendium */}
        {(activeCategory === 'all' || activeCategory === 'texts') && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#b83d0d] bg-[#fff2e6] px-2.5 py-0.5 rounded-full border border-[#fed7ba]">
                  <BookOpen className="w-3 h-3" />
                  <span>Foundational Indic Corpus</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-[#163c6b]">
                  Landmark Classical IKS Texts & Primary Treatises
                </h3>
                <p className="text-xs text-slate-600 font-medium">
                  Canonical scientific, linguistic, medical, economic, and aesthetic works referenced in NEP 2020 IKS courses.
                </p>
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                Click any treatise to access its open digital repository
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredClassicalTexts.map((text) => (
                <div
                  key={text.id}
                  className="p-5 rounded-xl bg-[#fffaf5] border border-[#fed7ba]/80 hover:border-[#f26522] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-black text-[#163c6b]">{text.title}</h4>
                        <p lang="sa" className="text-sm font-serif font-bold text-[#b83d0d]">
                          {text.sanskritTitle}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded bg-white text-[#163c6b] border border-slate-200">
                        {text.domain}
                      </span>
                    </div>

                    <div className="text-[11px] font-bold text-slate-500">{text.authorEra}</div>

                    <p className="text-xs text-slate-700 font-medium leading-relaxed">
                      {text.summary}
                    </p>
                  </div>

                  <a
                    href={text.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-2 text-xs font-extrabold text-[#b83d0d] hover:text-[#163c6b] pt-3 border-t border-[#fed7ba]/70 transition-colors"
                  >
                    <span>Read via {text.archiveName}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* IIT Indore CISKS Research Focus & EBSB Synergy */}
        <div className="rounded-2xl bg-gradient-to-r from-[#102847] via-[#163c6b] to-[#138808]/90 text-white shadow-lg overflow-hidden border border-[#163c6b]">
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider bg-white/15 text-orange-200 px-3 py-1 rounded-full border border-white/25">
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>IIT Indore Institutional Excellence</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Five Strategic IKS Research Thrusts at IIT Indore (CISKS)
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
                  Bridging classical Sanskrit scientific literature with contemporary engineering, sustainable regional heritage of Madhya Pradesh, and pan-Indian EBSB cultural exchange.
                </p>
              </div>

              <a
                href="https://cisks.iiti.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#163c6b] hover:bg-[#fff6f0] font-black text-xs shadow-md transition-colors"
              >
                <Compass className="w-4 h-4 text-[#f26522]" />
                <span>Explore CISKS IIT Indore</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {IIT_INDORE_CISKS_PILLARS.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#ff9933]">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Pillar 0{idx + 1}</span>
                  </div>
                  <h4 className="text-xs font-black text-white leading-snug">{pillar.title}</h4>
                  <p className="text-[11px] text-slate-200 font-medium leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
