import React, { useState, useMemo } from 'react';
import { GALLERY_DATA, TESTIMONIALS_DATA } from '../data/ebsbData';
import { GalleryMedia } from '../types';
import {
  Maximize2,
  X,
  MapPin,
  Calendar,
  Quote,
  Newspaper,
  Users,
  Search,
  ExternalLink,
  CheckCircle2,
  Camera,
  FileText,
} from 'lucide-react';

type MediaReportCategory =
  | 'All'
  | 'Press & Media'
  | 'Yuva Sangam'
  | 'Workshops & Seminars'
  | 'School & Campus Outreach'
  | 'Cultural & Student Events';

interface MediaReportItem {
  id: string;
  title: string;
  date: string;
  category: Exclude<MediaReportCategory, 'All'>;
  sourceLabel: string;
  location: string;
  image: string;
  imageFit?: 'cover' | 'contain';
  summary: string;
  highlights: string[];
  organizers?: string;
  externalUrl?: string;
  externalLinkLabel?: string;
  featured?: boolean;
}

const OFFICIAL_MEDIA_REPORTS: MediaReportItem[] = [
  {
    id: 'mr-baigaon-freepress',
    title: 'IIT-I Team Visits Gramin Hospital & School to Teach Swachhata Lesson',
    date: '06–08 September 2022',
    category: 'Press & Media',
    sourceLabel: 'Free Press (Indore), Page – 02',
    location: 'Baigaon Village (Adopted by IIT Indore)',
    image: '/assets/aistudio/image_d2b9ff52.png',
    imageFit: 'contain',
    summary:
      'Featured in Free Press Indore, an IIT Indore EBSB outreach team visited the gramin hospital and government school of Baigaon village to spread awareness on Swachhata, disease prevention, and government medical facilities while distributing health and learning supplies.',
    highlights: [
      'Interacted with villagers, patients, students, teachers, and Baigaon Sarpanch Jyoti Lovelesh Meena.',
      'Distributed oximeters, first-aid kits, writing material, sports gear, and stationery to the school.',
      'Briefed students and staff on proper utilization of dustbins and hygiene practices.',
      'Announced regular mathematics and science popularization visits by IIT Indore faculty and students.',
    ],
    organizers: 'Dr. Niraj Kumar Shukla, Dr. Shilpa Raut, Suresh Chandra Thakur & Meenaxi Sen',
    featured: true,
  },
  {
    id: 'mr-yuva-sangam-phase1',
    title: 'Yuva Sangam Phase-I: 35 Manipur Youth Delegates Hosted at IIT Indore & MP Team Visits Manipur',
    date: '20–26 March & 28 March–02 April 2023',
    category: 'Yuva Sangam',
    sourceLabel: 'EBSB IIT Indore & NIT Manipur',
    location: 'IIT Indore, Rajwada, Omkareshwar, Ujjain & Manipur',
    image: '/assets/aistudio/image_0bc3a908.png',
    imageFit: 'contain',
    summary:
      'IIT Indore hosted around 35 youth delegates from Manipur (in partnership with NIT Manipur) under the Ek Bharat Shreshtha Bharat – Yuva Sangam program, followed by the return cultural exposure journey of Madhya Pradesh youth to Manipur.',
    highlights: [
      'Manipur delegation explored IIT Indore campus, Rajwada Indore, Omkareshwar, and the Ujjain Corridor (March 20–26, 2023).',
      'Madhya Pradesh youth delegation journeyed to Manipur with NIT Manipur (March 28 – April 02, 2023).',
      'Supported by Ministry of Education, Youth Affairs & Sports, Railways, DoNER, Culture, Home Affairs, AICTE, and IRCTC.',
    ],
    organizers:
      'Dr. Niraj Kumar Shukla (Convener), Dr. Mrigendra Dubey, Dr. Ananya Ghoshal, Cdr. Sunil Kumar (Retd.), Neeraj Kumar, Lalit Jain, Santosh Kumar Sharma & Dushyant Pratap',
    externalUrl: 'https://ebsb.aicte-india.org/',
    externalLinkLabel: 'Visit EBSB AICTE Yuva Sangam Portal',
    featured: true,
  },
  {
    id: 'mr-bharat-mandapam',
    title: 'Madhya Pradesh Yuva Sangam Team Cultural Showcase at Bharat Mandapam, New Delhi',
    date: '29–30 July 2023',
    category: 'Yuva Sangam',
    sourceLabel: 'Akhil Bharatiya Shiksha Samagam 2.0',
    location: 'Bharat Mandapam, Pragati Maidan, New Delhi',
    image: '/assets/aistudio/image_34f0be70.png',
    imageFit: 'cover',
    summary:
      'The Madhya Pradesh Yuva Sangam team represented IIT Indore and MP with cultural activities at Bharat Mandapam, Pragati Maidan, New Delhi during the 2nd edition of Akhil Bharatiya Shiksha Samagam coinciding with the 3rd anniversary of NEP 2020.',
    highlights: [
      'National cultural presentation celebrating Madhya Pradesh heritage and NEP 2020 milestones.',
      'Showcased Ek Bharat Shreshtha Bharat student collaboration before national education leaders.',
    ],
    organizers: 'EBSB Cell, IIT Indore',
  },
  {
    id: 'mr-dewas-mou-bhaskar',
    title: '5-Year Swachh Bharat Abhiyan MoUs with M.P. Pollution Control Board & Municipal Corporations',
    date: '01 July 2021',
    category: 'Press & Media',
    sourceLabel: 'Dainik Bhaskar (Dewas)',
    location: 'Dewas, Ujjain & Indore, Madhya Pradesh',
    image: '/assets/aistudio/image_bb19c40f.png',
    imageFit: 'contain',
    summary:
      'Reported by Dainik Bhaskar (Dewas), IIT Indore signed 5-year MoUs with the M.P. Pollution Control Board and the Municipal Corporations of Dewas, Ujjain, and Indore to advance Swachh Bharat Abhiyan, air quality management, and urban civic research.',
    highlights: [
      'Focus on air pollution monitoring, AQI enhancement, staff capacity building, and municipal technology support.',
      'Separate MoUs executed with Dewas, Ujjain, and Indore Municipal Corporations alongside M.P. Pollution Control Board.',
      'Attended by Dewas Commissioner Vishal Singh Chauhan, EBSB Convener Dr. Niraj Shukla, Lalit Jain, and Dean R&D Dr. I. A. Palani.',
    ],
    organizers: 'Dr. Niraj Kumar Shukla, Lalit Jain & Dr. I. A. Palani (Dean R&D, IIT Indore)',
    featured: true,
  },
  {
    id: 'mr-300-govt-school-visit',
    title: '300+ Students from 30 Government Schools of Indore District Visit IIT Indore',
    date: '04 November 2022',
    category: 'School & Campus Outreach',
    sourceLabel: 'EBSB IIT Indore News Report',
    location: 'IIT Indore Simrol Campus',
    image: '/assets/aistudio/image_2488d63e.png',
    imageFit: 'cover',
    summary:
      'Under the EBSB outreach banner of IIT Indore, more than 300 students accompanied by faculty mentors from 30 government schools across Indore district visited the IIT Indore campus for academic interactions and science demonstrations.',
    highlights: [
      'Large-scale auditorium orientation and STEM interaction session at IIT Indore.',
      'Also followed the September 16, 2022 educational campus visit by Medi-Caps International School students.',
    ],
    organizers: 'EBSB Cell & Outreach Volunteers, IIT Indore',
  },
  {
    id: 'mr-raa-teacher-workshops',
    title: 'Three State-Level Workshops on “गणित, विज्ञान और प्रौद्योगिकी” & 60 Online RAA Sessions',
    date: 'July – October 2022',
    category: 'Workshops & Seminars',
    sourceLabel: 'Rashtriya Avishkar Abhiyan • Rajya Shiksha Kendra (M.P. Govt.)',
    location: 'IIT Indore & Bhopal, Madhya Pradesh',
    image: '/assets/aistudio/image_0e636a6b.png',
    imageFit: 'contain',
    summary:
      'Funded by Rajya Shiksha Kendra (M.P. Govt., Bhopal) under Rashtriya Avishkar Abhiyan (RAA), IIT Indore trained 359 school teachers and DIET educators across 15 districts of Madhya Pradesh in three residential workshops plus 60 online “विज्ञान पर चर्चा” sessions.',
    highlights: [
      '1st Workshop (Aug 05–07, 2022): 109 teachers & DIETs from Agar Malwa, Shajapur, Ujjain, Ratlam & Mandsaur.',
      '2nd Workshop (Sep 02–04, 2022): 110 teachers & DIETs from Neemuch, Dhar, Alirajpur, Khargone & Khandwa.',
      '3rd Workshop (Oct 07–09, 2022): 140 teachers & DIETs from Barwani, Dewas, Burhanpur, Jhabua & Indore.',
      'Completed 60 online RAA sessions (“विज्ञान पर चर्चा – कार्यक्रम की श्रृंखला”) by July 07, 2022.',
    ],
    organizers:
      'IIT Indore: Dr. Niraj Kumar Shukla, Dr. Ashisha Kumar, Dr. Mrigendra Dubey | RSK Bhopal: Dr. Ravendra Prasad Tripathi (Nodal Officer)',
  },
  {
    id: 'mr-apna-culture-events',
    title: '“Apna Culture – Unity in Diversity”, Painting, Trivia, Cooking & Heritage Competitions',
    date: 'October 2021 – September 2022',
    category: 'Cultural & Student Events',
    sourceLabel: 'EBSB Club & Students’ Gymkhana, IIT Indore',
    location: 'Nalanda Auditorium & Online (Unstop)',
    image: '/assets/aistudio/image_f89912f5.png',
    imageFit: 'cover',
    summary:
      'A full annual calendar of student-led national integration events celebrating regional traditions, indigenous sports, visual arts, culinary exchange, and multilingual expression.',
    highlights: [
      'Apna Culture (Sept 10–11, 2022): Indigenous Sports & Regional Tradition Cultural Night at Nalanda Auditorium.',
      'Painting Competition (July 14–21, 2022): Theme “Cultures & traditions of different states of India” (₹2,000 prizes).',
      'Fun Trivia (May 29, 2022), Cooking Competition with IBCC (March 17, 2022) & Freshers Orientation (Dec 19, 2021).',
      'IIT Indore & IIT Patna Joint Essay & Quiz (Dec 12–13, 2021) for Azadi Ka Amrit Mahotsav; Valmiki Jayanti Quiz (Oct 20, 2021) & All-Regional-Languages Women Empowerment Slogan Contest (Oct 13, 2021).',
    ],
    organizers: 'EBSB Student Club & Students’ Gymkhana, IIT Indore',
  },
  {
    id: 'mr-groundwater-rutag',
    title: '1st RuTAG Ground Water Management Workshop & App Launch (with IIT Delhi) + National Talks',
    date: 'March 2021 – March 2022',
    category: 'Workshops & Seminars',
    sourceLabel: 'EBSB, RuTAG & Unnat Bharat Abhiyan, IIT Indore',
    location: 'IIT Indore (with IIT Delhi, IIT Bombay & PSA Office)',
    image: '/assets/aistudio/image_4d621e0c.png',
    imageFit: 'contain',
    summary:
      'Collaborative rural-technology workshop with IIT Delhi launching the multilingual Ground Water Management App, alongside national talks by leaders from the Office of PSA, IIT Delhi, and IIT Bombay.',
    highlights: [
      'Ground Water Management App Launch (Nov 11, 2021): Geolocator, water-level visualization & multilingual support launched by Prof. Neelesh K. Jain (Officiating Director) with Indore, Dewas, Ujjain & Sagar Municipal Corporations.',
      '“Technologies and Rural Connect” (March 22, 2022) by Dr. Ketaki Bapat (Scientist F, Office of PSA, Govt. of India).',
      '“Activities of RuTAG & CTARA at IIT Bombay” (April 16, 2021) by Prof. Anand B. Rao.',
      '“Role of Unnat Bharat Abhiyan for Inclusive & Aatmnirbhar Bharat” (April 05, 2021) by Prof. Virendra Kumar Vijay & “Mudra” (March 25, 2021) by Prof. Subir Kumar Saha (IIT Delhi).',
    ],
    organizers: 'Dr. Niraj Kumar Shukla (EBSB Convener) & Dr. Aruna Tiwari (RuTAG Coordinator, IIT Indore)',
  },
  {
    id: 'mr-army-simrol-outreach',
    title: 'Army Cadets Visit & Simrol Government School Foundational Outreach Milestones',
    date: 'September 2016 – March 2021',
    category: 'School & Campus Outreach',
    sourceLabel: 'IIT Indore EBSB Historical Archive',
    location: 'IIT Indore & Govt. School Simrol',
    image: '/assets/aistudio/image_d366a27d.png',
    imageFit: 'contain',
    summary:
      'Long-standing community partnership between IIT Indore and local schools & defense cadets, building digital literacy, science curiosity, and civic spirit.',
    highlights: [
      'Army Cadets Campus Visit to IIT Indore (March 12, 2021) & Shri Guru Tegh Bahadur Ji Essay Contest (March 27, 2021).',
      'IIT Indore 10th Anniversary School Essay Competition (Feb 17, 2020) & Student-Teacher Campus Visit (Feb 07, 2020).',
      'Inauguration of “Center of Excellence in Computer Education” at Simrol Govt. School (June 24, 2017) & Republic Day Celebration (Jan 26, 2019).',
      'Children’s Day BSBE Biology Microscope Workshop (Nov 14, 2016), Vigilance Awareness Week (Nov 05, 2016) & Computer Awareness Training (Sept 17, 2016).',
    ],
    organizers: 'IIT Indore EBSB Cell & BSBE Student Volunteers',
  },
];

export const GallerySection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'photos'>('reports');
  const [selectedReportCategory, setSelectedReportCategory] = useState<MediaReportCategory>('All');
  const [reportSearch, setReportSearch] = useState<string>('');
  const [activeReportModal, setActiveReportModal] = useState<MediaReportItem | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeMediaModal, setActiveMediaModal] = useState<GalleryMedia | null>(null);

  const reportCategories: MediaReportCategory[] = [
    'All',
    'Press & Media',
    'Yuva Sangam',
    'Workshops & Seminars',
    'School & Campus Outreach',
    'Cultural & Student Events',
  ];

  const categories = [
    'All',
    'Cultural Performance',
    'Youth Delegation',
    'Food Festival',
    'Bhasha Sangam',
    'Campus Visit',
  ];

  const filteredReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return OFFICIAL_MEDIA_REPORTS.filter((rep) => {
      const matchesCat =
        selectedReportCategory === 'All' || rep.category === selectedReportCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        rep.title.toLowerCase().includes(q) ||
        rep.summary.toLowerCase().includes(q) ||
        rep.sourceLabel.toLowerCase().includes(q) ||
        rep.location.toLowerCase().includes(q) ||
        rep.date.toLowerCase().includes(q) ||
        rep.highlights.some((h) => h.toLowerCase().includes(q)) ||
        (rep.organizers?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [selectedReportCategory, reportSearch]);

  const filteredMedia = GALLERY_DATA.filter(
    (m) => selectedCategory === 'All' || m.category === selectedCategory
  );

  return (
    <section id="gallery" className="py-12 sm:py-20 text-slate-900 relative border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#fff2e6] text-[#b83d0d] border border-[#fed7ba] text-xs font-bold uppercase tracking-wider shadow-xs">
            <Newspaper className="w-3.5 h-3.5" />
            <span>Press Coverage, Official Reports & Visual Archive</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#163c6b] tracking-tight">
            EBSB Media Reports, Gallery & Youth Stories
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
            Official IIT Indore EBSB press clippings, Yuva Sangam Phase-I delegation reports, Rashtriya Avishkar Abhiyan workshops, campus competitions, and visual memories.
          </p>

          {/* Primary View Switcher */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-extrabold transition-all ${
                activeTab === 'reports'
                  ? 'bg-[#163c6b] text-white shadow-md'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-[#163c6b]'
              }`}
            >
              <FileText className="w-4 h-4 text-[#ff9933]" />
              <span>Media Reports & News Archive ({OFFICIAL_MEDIA_REPORTS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('photos')}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-extrabold transition-all ${
                activeTab === 'photos'
                  ? 'bg-[#f26522] text-white shadow-md'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-[#f26522]'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Photo Gallery ({GALLERY_DATA.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: Official Media Reports & Press Clippings */}
        {activeTab === 'reports' && (
          <div className="space-y-8">
            {/* Filter & Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {reportCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedReportCategory(cat)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all ${
                      selectedReportCategory === cat
                        ? 'bg-[#f26522] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-[#b83d0d] border border-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Search press reports, workshops..."
                  aria-label="Search media reports"
                  className="w-full bg-white text-slate-900 text-xs pl-10 pr-4 py-2.5 rounded-full border border-slate-300 focus:outline-none focus:border-[#f26522] font-medium"
                />
              </div>
            </div>

            {/* Featured Press Clipping Spotlight (Free Press Indore) */}
            {selectedReportCategory === 'All' && !reportSearch.trim() && (
              <div className="rounded-2xl bg-white border border-[#fed7ba] shadow-md overflow-hidden">
                <div className="h-1.5 w-full ebsb-tricolor-bar" />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                  <div
                    onClick={() => setActiveReportModal(OFFICIAL_MEDIA_REPORTS[0])}
                    className="lg:col-span-5 bg-[#f8f9fb] p-4 sm:p-6 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-200 cursor-pointer group relative"
                  >
                    <img
                      src={OFFICIAL_MEDIA_REPORTS[0].image}
                      alt={OFFICIAL_MEDIA_REPORTS[0].title}
                      referrerPolicy="no-referrer"
                      className="max-h-[340px] w-full object-contain rounded-lg shadow-sm group-hover:scale-[1.02] transition-transform"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#163c6b]/90 text-white text-[11px] font-bold shadow-sm">
                      <Maximize2 className="w-3 h-3" />
                      <span>Zoom Clipping</span>
                    </span>
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#fff2e6] text-[#b83d0d] border border-[#fed7ba] text-[10px] font-extrabold uppercase tracking-wider">
                          Featured Press Report
                        </span>
                        <span className="text-xs font-bold text-[#163c6b]">
                          {OFFICIAL_MEDIA_REPORTS[0].sourceLabel}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          • {OFFICIAL_MEDIA_REPORTS[0].date}
                        </span>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-black text-[#163c6b] leading-snug">
                        {OFFICIAL_MEDIA_REPORTS[0].title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                        {OFFICIAL_MEDIA_REPORTS[0].summary}
                      </p>

                      <ul className="space-y-2 pt-1">
                        {OFFICIAL_MEDIA_REPORTS[0].highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-[#138808] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 font-semibold">
                        <Users className="w-3.5 h-3.5 text-[#f26522]" />
                        <span>{OFFICIAL_MEDIA_REPORTS[0].organizers}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveReportModal(OFFICIAL_MEDIA_REPORTS[0])}
                        className="px-4 py-2 rounded-full bg-[#163c6b] hover:bg-[#102847] text-white font-bold text-xs transition-colors"
                      >
                        Read Full Media Clipping
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Media Reports Grid */}
            {filteredReports.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
                <p className="text-sm font-bold text-[#163c6b]">
                  No media reports matched "{reportSearch}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReportSearch('');
                    setSelectedReportCategory('All');
                  }}
                  className="text-xs font-bold text-[#f26522] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredReports.map((report) => (
                  <article
                    key={report.id}
                    onClick={() => setActiveReportModal(report)}
                    className="group rounded-2xl bg-white border border-slate-200 hover:border-[#f26522] hover:shadow-lg transition-all shadow-sm overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="relative h-52 bg-[#f4f6f9] overflow-hidden border-b border-slate-100">
                        <img
                          src={report.image}
                          alt={report.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full ${
                            report.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'
                          } group-hover:scale-105 transition-transform duration-500`}
                        />
                        <div className="absolute top-3 left-3 bg-[#163c6b]/90 text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                          {report.category}
                        </div>
                        <div className="absolute top-3 right-3 p-2 rounded-full bg-white/95 text-[#163c6b] group-hover:bg-[#f26522] group-hover:text-white transition-colors shadow-xs">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      <div className="p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="text-[#b83d0d]">{report.sourceLabel}</span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Calendar className="w-3 h-3 text-[#138808]" />
                            {report.date}
                          </span>
                        </div>

                        <h3 className="text-sm font-black text-[#163c6b] group-hover:text-[#f26522] transition-colors leading-snug">
                          {report.title}
                        </h3>

                        <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-3">
                          {report.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#f8f9fb] border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 text-slate-600 truncate">
                        <MapPin className="w-3 h-3 text-[#f26522] shrink-0" />
                        <span className="truncate">{report.location}</span>
                      </span>
                      <span className="shrink-0 text-[#f26522] group-hover:underline">
                        View Report
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Official Archive Reference Bar */}
            <div className="rounded-2xl bg-[#f0f5fa] border border-[#bcd2ea] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-black text-[#163c6b]">
                  Source: IIT Indore Ek Bharat Shreshtha Bharat Official News & Reports Archive
                </div>
                <p className="text-[11px] text-slate-600 font-medium">
                  Includes Yuva Sangam Phase-I reports, RAA teacher training workshops with Rajya Shiksha Kendra Bhopal, Swachh Bharat Abhiyan MoUs, and campus outreach milestones (2016–2023).
                </p>
              </div>
              <a
                href="https://ebsb.iiti.ac.in/news.html"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#163c6b] hover:bg-[#102847] text-white text-xs font-bold transition-colors"
              >
                <span>ebsb.iiti.ac.in/news.html</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* TAB 2: Photo Gallery */}
        {activeTab === 'photos' && (
          <div className="space-y-8">
            {/* Gallery Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#f26522] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:border-[#f26522] border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Media Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMedia.map((media) => (
                <div
                  key={media.id}
                  onClick={() => setActiveMediaModal(media)}
                  className="group relative rounded-2xl bg-white border border-slate-200 overflow-hidden cursor-pointer hover:border-[#f26522] hover:shadow-lg transition-all shadow-sm"
                >
                  <div className="relative h-60 overflow-hidden bg-slate-200">
                    <img
                      src={media.url}
                      alt={media.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#102847]/75 via-transparent to-transparent" />

                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 bg-white/95 text-[#163c6b] font-extrabold text-[10px] uppercase px-3 py-1 rounded-full shadow-sm">
                      {media.category}
                    </div>

                    <div className="absolute top-3 right-3 p-2.5 rounded-full bg-white/90 text-[#163c6b] group-hover:bg-[#f26522] group-hover:text-white transition-colors shadow-sm">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="p-5 space-y-2">
                    <h3 className="text-sm font-bold text-[#163c6b] group-hover:text-[#f26522] transition-colors line-clamp-1">
                      {media.title}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#f26522]" />
                        {media.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#138808]" />
                        {media.date}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Media Report Detail Modal */}
        {activeReportModal && (
          <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full overflow-hidden relative shadow-2xl text-slate-900 my-8">
              <div className="h-1.5 w-full ebsb-tricolor-bar" />
              <div className="p-6 sm:p-7 space-y-5 relative max-h-[85vh] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setActiveReportModal(null)}
                  aria-label="Close report modal"
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-600 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="bg-[#f8f9fb] rounded-xl border border-slate-200 p-3 flex items-center justify-center">
                  <img
                    src={activeReportModal.image}
                    alt={activeReportModal.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[400px] w-full object-contain rounded-lg"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase text-[#b83d0d] bg-[#fff2e6] px-3 py-1 rounded-full border border-[#fed7ba]">
                      {activeReportModal.category}
                    </span>
                    <span className="text-xs font-bold text-[#163c6b]">
                      {activeReportModal.sourceLabel}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">
                      • {activeReportModal.date}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#163c6b] leading-snug">
                    {activeReportModal.title}
                  </h3>

                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-[#f26522]" />
                    <span>{activeReportModal.location}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                    {activeReportModal.summary}
                  </p>

                  <div className="rounded-xl bg-[#f8f9fb] border border-slate-200 p-4 space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#163c6b]">
                      Key Report Highlights
                    </div>
                    <ul className="space-y-2">
                      {activeReportModal.highlights.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-[#138808] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeReportModal.organizers && (
                    <div className="rounded-xl bg-[#fffaf5] border border-[#fed7ba] p-3.5 text-xs">
                      <span className="font-extrabold text-[#b83d0d]">Coordinators / Team: </span>
                      <span className="text-slate-700 font-medium">{activeReportModal.organizers}</span>
                    </div>
                  )}

                  {activeReportModal.externalUrl && (
                    <div className="pt-1">
                      <a
                        href={activeReportModal.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f26522] hover:bg-[#dc4f12] text-white text-xs font-bold transition-colors shadow-sm"
                      >
                        <span>{activeReportModal.externalLinkLabel || 'Open Official Link'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Photo Lightbox Modal */}
        {activeMediaModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full overflow-hidden relative shadow-2xl text-slate-900">
              <div className="h-1.5 w-full ebsb-tricolor-bar" />
              <div className="p-6 space-y-4 relative">
                <button
                  onClick={() => setActiveMediaModal(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-600 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>

                <img
                  src={activeMediaModal.url}
                  alt={activeMediaModal.title}
                  className="w-full h-80 sm:h-96 object-cover rounded-xl shadow-sm"
                  referrerPolicy="no-referrer"
                />

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase text-[#b83d0d] bg-[#fff2e6] px-3 py-1 rounded-full border border-[#fed7ba]">
                      {activeMediaModal.category}
                    </span>
                    <span className="text-xs text-slate-600 font-medium">
                      • {activeMediaModal.location} ({activeMediaModal.date})
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-[#163c6b]">{activeMediaModal.title}</h3>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    {activeMediaModal.caption}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Student Testimonials Showcase */}
        <div className="pt-8 border-t border-slate-200 space-y-8">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black text-[#163c6b]">Delegate & Student Experiences</h3>
            <p className="text-xs text-slate-600 font-medium">
              Voices from inter-state youth exchange programs at IIT Indore
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS_DATA.map((t) => (
              <div
                key={t.id}
                className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#f26522] transition-colors space-y-4 relative shadow-sm"
              >
                <Quote className="w-8 h-8 text-[#fed7ba] absolute top-4 right-4" />

                <p className="text-xs text-slate-700 font-medium italic leading-relaxed">
                  "{t.comment}"
                </p>

                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-[#f26522]"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-[#163c6b]">{t.name}</h4>
                    <p className="text-[10px] text-[#b83d0d] font-extrabold">
                      {t.role} ({t.state})
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">{t.institution}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
