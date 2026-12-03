import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Compass,
  X,
  Search,
  Landmark,
  ExternalLink,
  ChevronRight,
  Navigation,
  Map as MapIcon,
  Globe,
  Plane,
} from 'lucide-react';

interface LandmarkPoint {
  id: string;
  name: string;
  shortLabel: string;
  state: 'Madhya Pradesh' | 'Manipur' | 'Nagaland';
  category:
    | 'Heritage Monument'
    | 'Performing Art & Dance'
    | 'Traditional Festival'
    | 'Culinary Hotspot'
    | 'Craft & Language Hub';
  location: string;
  lat: number;
  lng: number;
  distanceFromIitiKm: number;
  nearestHub: string;
  // Cleanly spaced non-overlapping schematic coordinates & label side for Corridor Overview mode
  corridorPin: { x: number; y: number };
  labelSide: 'left' | 'right';
  image: string;
  description: string;
  ebsbHighlights: string;
  historicalSignificance: string;
  keyAttractions: string[];
}

const IIT_INDORE_COORDS = { lat: 22.5204, lng: 75.9207 };

const LANDMARKS_DATA: LandmarkPoint[] = [
  {
    id: 'mp-iiti',
    name: 'IIT Indore EBSB Cultural Cell',
    shortLabel: 'IIT Indore (Simrol)',
    state: 'Madhya Pradesh',
    category: 'Craft & Language Hub',
    location: 'Simrol, Indore (MP)',
    lat: 22.5204,
    lng: 75.9207,
    distanceFromIitiKm: 0,
    nearestHub: 'Indore Airport (32 km)',
    corridorPin: { x: 24, y: 74 },
    labelSide: 'right',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
    description:
      'The nodal engine of Ek Bharat Shreshtha Bharat at IIT Indore, conducting youth exchange programs, Bhasha Sangam workshops, and Indori gastronomy carnivals.',
    ebsbHighlights: 'Hosts visiting youth delegations from Manipur & Nagaland for 7-day immersion tours.',
    historicalSignificance:
      'Established as an Institute of National Importance in 2009, championing national unity and IKS research.',
    keyAttractions: ['Bhasha Sangam Circle', 'SAC Cultural Stage', 'Inter-state Unity Wall'],
  },
  {
    id: 'mp-chhatris',
    name: 'Rajwada Palace & Sarafa Bazaar',
    shortLabel: 'Rajwada & Sarafa',
    state: 'Madhya Pradesh',
    category: 'Culinary Hotspot',
    location: 'Heart of Indore City, MP',
    lat: 22.7186,
    lng: 75.8554,
    distanceFromIitiKm: 25,
    nearestHub: 'Indore Junction (2 km)',
    corridorPin: { x: 20, y: 56 },
    labelSide: 'left',
    image: 'https://images.unsplash.com/photo-1609949279531-cf48d64bed89?auto=format&fit=crop&w=800&q=80',
    description:
      'A 7-storey Holkar dynasty palace coupled with Sarafa, Asia’s premier night street food market renowned for Indori Poha Jalebi and Bhutte ka Kees.',
    ebsbHighlights: 'Guided Indori Food Walk location for Manipuri and Nagaland youth delegates.',
    historicalSignificance: 'Built by Malhar Rao Holkar in 1747, showcasing Maratha-Mughal architectural blend.',
    keyAttractions: ['Holkar Rajwada Royal Palace', 'Night Food Street Sarafa', 'Garadu & Sabudana Khichdi'],
  },
  {
    id: 'mp-sanchi',
    name: 'Sanchi Stupa UNESCO World Heritage',
    shortLabel: 'Sanchi Stupa',
    state: 'Madhya Pradesh',
    category: 'Heritage Monument',
    location: 'Raisen District, MP',
    lat: 23.4793,
    lng: 77.7397,
    distanceFromIitiKm: 235,
    nearestHub: 'Bhopal Airport (52 km)',
    corridorPin: { x: 29, y: 40 },
    labelSide: 'right',
    image: 'https://images.unsplash.com/photo-1627894006066-b4505f5247db?auto=format&fit=crop&w=800&q=80',
    description:
      'Ancient Buddhist complex dating from 3rd Century BCE commissioned by Emperor Ashoka, showcasing intricate Torana gateways.',
    ebsbHighlights: 'Promotes peace, ancient Indian architecture, and cross-state spiritual heritage.',
    historicalSignificance: 'Oldest stone structure in India representing Mauryan and Satavahana art.',
    keyAttractions: ['Great Stupa No. 1', 'Ashoka Pillar', 'Archaeological Museum'],
  },
  {
    id: 'mp-khajuraho',
    name: 'Khajuraho Temples & Dance Festival',
    shortLabel: 'Khajuraho Temples',
    state: 'Madhya Pradesh',
    category: 'Performing Art & Dance',
    location: 'Chhatarpur District, MP',
    lat: 24.8318,
    lng: 79.9199,
    distanceFromIitiKm: 560,
    nearestHub: 'Khajuraho Airport (5 km)',
    corridorPin: { x: 37, y: 22 },
    labelSide: 'right',
    image: 'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?auto=format&fit=crop&w=800&q=80',
    description:
      'UNESCO World Heritage Nagara style temples renowned for expressive sculptures and the annual Khajuraho Classical Dance Festival.',
    ebsbHighlights: 'Stage for joint classical dance fusion between Manipuri Raas Leela and Kathak.',
    historicalSignificance: 'Constructed by Chandela dynasty kings between 950 and 1050 CE.',
    keyAttractions: ['Kandariya Mahadeva Temple', 'Annual Dance Festival', 'Light & Sound Show'],
  },
  {
    id: 'nl-hornbill',
    name: 'Kisama Heritage Village (Hornbill Festival)',
    shortLabel: 'Kisama (Hornbill)',
    state: 'Nagaland',
    category: 'Traditional Festival',
    location: 'Kohima District, Nagaland',
    lat: 25.6059,
    lng: 94.1157,
    distanceFromIitiKm: 1890,
    nearestHub: 'Dimapur Airport (80 km)',
    corridorPin: { x: 78, y: 18 },
    labelSide: 'left',
    image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=800&q=80',
    description:
      'The venue for the world-famous Hornbill Festival, bringing together 17 Naga tribes to showcase traditional Morung architecture and songs.',
    ebsbHighlights: 'Annual highlight in IIT Indore youth exchange calendar during December.',
    historicalSignificance: 'Designed to protect and revive indigenous Naga tribal heritage.',
    keyAttractions: ['Naga Tribal Morungs', 'War Dances', 'Indigenous Craft & Food Stalls'],
  },
  {
    id: 'nl-khonoma',
    name: 'Khonoma Green Village',
    shortLabel: 'Khonoma Village',
    state: 'Nagaland',
    category: 'Heritage Monument',
    location: 'Kohima District, Nagaland',
    lat: 25.6531,
    lng: 94.0226,
    distanceFromIitiKm: 1882,
    nearestHub: 'Kohima Town (20 km)',
    corridorPin: { x: 73, y: 32 },
    labelSide: 'left',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    description:
      'Asia’s first green village, renowned for Angami Naga resistance history, community forest conservation, and terraced paddy fields.',
    ebsbHighlights: 'Case study in IIT Indore sustainability and indigenous forest conservation webinars.',
    historicalSignificance: 'Site of fierce Angami Naga resistance against British expansion in 1879.',
    keyAttractions: ['Terraced Paddy Fields', 'Blyth’s Tragopan Sanctuary', 'Historical Fort Entrances'],
  },
  {
    id: 'nl-dzukou',
    name: 'Dzüko Valley & Japfü Peak',
    shortLabel: 'Dzüko Valley',
    state: 'Nagaland',
    category: 'Heritage Monument',
    location: 'Nagaland–Manipur Border',
    lat: 25.5579,
    lng: 94.0722,
    distanceFromIitiKm: 1885,
    nearestHub: 'Viswema / Kohima (25 km)',
    corridorPin: { x: 76, y: 46 },
    labelSide: 'right',
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80',
    description:
      'The "Valley of Flowers of the Northeast" situated at 2,452m, famed for endemic Dzüko lilies, bamboo trails, and pristine trekking routes.',
    ebsbHighlights: 'Highlights nature conservation & youth adventure exchanges.',
    historicalSignificance: 'Sacred mountain terrain shared between Angami and Mao Naga communities.',
    keyAttractions: ['Dzüko Lily Blooms', 'Trekking Trails', 'Japfü Rhododendron Trees'],
  },
  {
    id: 'mn-imphal-kangla',
    name: 'Kangla Fort & Ima Keithel Market',
    shortLabel: 'Kangla & Ima Keithel',
    state: 'Manipur',
    category: 'Craft & Language Hub',
    location: 'Imphal City, Manipur',
    lat: 24.8081,
    lng: 93.9442,
    distanceFromIitiKm: 1855,
    nearestHub: 'Imphal Airport (8 km)',
    corridorPin: { x: 72, y: 60 },
    labelSide: 'left',
    image: 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=800&q=80',
    description:
      'The royal seat of ancient Meitei kingdom beside Ima Keithel—Asia’s largest 500-year-old market run exclusively by women entrepreneurs.',
    ebsbHighlights: 'Inspires student sessions on women-led local micro-enterprises and Meiteilon language.',
    historicalSignificance: 'Seat of Manipuri kings from 33 CE until British annexation in 1891.',
    keyAttractions: ['Kangla Sha Dragon Statues', 'Ima Keithel Mothers Market', 'Shree Govindajee Temple'],
  },
  {
    id: 'mn-raas',
    name: 'Manipuri Raas Leela Arena',
    shortLabel: 'Raas Leela Arena',
    state: 'Manipur',
    category: 'Performing Art & Dance',
    location: 'Govindajee Mandap, Imphal',
    lat: 24.8012,
    lng: 93.9516,
    distanceFromIitiKm: 1858,
    nearestHub: 'Imphal Airport (9 km)',
    corridorPin: { x: 77, y: 73 },
    labelSide: 'right',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
    description:
      'The sacred classical dance form introduced by King Bhagyachandra, depicting Vaishnavite devotional love with cylindrical Kumil skirts.',
    ebsbHighlights: 'Performed live at IIT Indore EBSB Cultural Evenings by visiting Manipuri artists.',
    historicalSignificance: 'Recognized as one of India’s eight major classical dance forms.',
    keyAttractions: ['Kumil Embroidered Costumes', 'Pung Cholom Drum Dance', 'Kartal Cholom'],
  },
  {
    id: 'mn-loktak',
    name: 'Loktak Lake & Keibul Lamjao',
    shortLabel: 'Loktak Lake',
    state: 'Manipur',
    category: 'Heritage Monument',
    location: 'Moirang, Bishnupur, Manipur',
    lat: 24.5594,
    lng: 93.8147,
    distanceFromIitiKm: 1842,
    nearestHub: 'Imphal Airport (45 km)',
    corridorPin: { x: 69, y: 86 },
    labelSide: 'left',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
    description:
      'The largest freshwater lake in Northeast India, famous for floating phumdis and the world’s only floating national park home to Sangai deer.',
    ebsbHighlights: 'Featured in IIT Indore eco-heritage presentations and biodiversity exchanges.',
    historicalSignificance:
      'Historic base of Indian National Army (INA) where Netaji Subhash Chandra Bose unfurled INA flag in 1944.',
    keyAttractions: ['Floating Phumdi Islands', 'Sangai Dancing Deer', 'INA War Memorial Moirang'],
  },
];

function getGoogleMapsUrl(lm: LandmarkPoint): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${lm.name}, ${lm.location}`
  )}&query_place_id=&center=${lm.lat},${lm.lng}`;
}

function getGoogleMapsPinUrl(lm: LandmarkPoint): string {
  return `https://www.google.com/maps/search/?api=1&query=${lm.lat},${lm.lng}`;
}

function getGoogleMapsDirectionsUrl(lm: LandmarkPoint): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${IIT_INDORE_COORDS.lat},${IIT_INDORE_COORDS.lng}&destination=${lm.lat},${lm.lng}`;
}

function getGoogleMapsEmbedUrl(lm: LandmarkPoint): string {
  return `https://maps.google.com/maps?q=${lm.lat},${lm.lng}&z=12&output=embed`;
}

export const CulturalMapSection: React.FC = () => {
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mapViewMode, setMapViewMode] = useState<'google-map' | 'corridor'>('google-map');
  const [focusedLandmark, setFocusedLandmark] = useState<LandmarkPoint>(LANDMARKS_DATA[0]);
  const [dossierLandmark, setDossierLandmark] = useState<LandmarkPoint | null>(null);

  const categories = [
    'All',
    'Heritage Monument',
    'Performing Art & Dance',
    'Traditional Festival',
    'Culinary Hotspot',
    'Craft & Language Hub',
  ];

  const filteredLandmarks = LANDMARKS_DATA.filter((item) => {
    const matchesState = selectedState === 'All' || item.state === selectedState;
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesState && matchesCategory && matchesSearch;
  });

  useEffect(() => {
    if (
      filteredLandmarks.length > 0 &&
      !filteredLandmarks.some((lm) => lm.id === focusedLandmark.id)
    ) {
      setFocusedLandmark(filteredLandmarks[0]);
    }
  }, [filteredLandmarks, focusedLandmark.id]);

  const getStateBadgeColors = (state: LandmarkPoint['state']) => {
    if (state === 'Madhya Pradesh') return { dot: 'bg-[#f26522]', pill: 'bg-[#fff2e6] text-[#b83d0d] border-[#fed7ba]' };
    if (state === 'Manipur') return { dot: 'bg-[#138808]', pill: 'bg-[#eefaf2] text-[#0c5d06] border-[#abe7bf]' };
    return { dot: 'bg-[#2a62a6]', pill: 'bg-[#edf3fa] text-[#163c6b] border-[#bcd2ea]' };
  };

  return (
    <section className="py-12 sm:py-20 text-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#fff2e6] text-[#b83d0d] border border-[#fed7ba] text-xs font-bold uppercase tracking-wider shadow-xs">
            Interactive Geographic Atlas &amp; Google Maps
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#163c6b] tracking-tight">
            EBSB Cultural Map: MP ↔ Manipur ↔ Nagaland
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
            Explore exact geographic locations on live Google Maps, view real distances &amp; directions from IIT Indore, and inspect heritage landmarks with zero overlapping labels.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Search Box */}
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search landmarks, festivals, cities..."
                className="w-full bg-white text-slate-900 text-xs sm:text-sm pl-11 pr-9 py-3 rounded-full border border-slate-300 focus:outline-none focus:border-[#f26522] shadow-xs font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* State Filter Tabs */}
            <div className="md:col-span-8 flex flex-wrap items-center justify-start md:justify-end gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">
                State:
              </span>
              {['All', 'Madhya Pradesh', 'Manipur', 'Nagaland'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedState(st)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    selectedState === st
                      ? 'bg-[#163c6b] text-white shadow-sm'
                      : 'bg-[#f8f9fb] text-slate-700 hover:bg-white hover:border-[#f26522] border border-slate-200'
                  }`}
                >
                  {st === 'All' ? 'All Paired States' : st}
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-slate-200 scrollbar-none">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 pr-2">
              Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#f26522] text-white shadow-xs'
                    : 'bg-[#f8f9fb] text-slate-600 hover:bg-white border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Main Interactive Map Container */}
        <div className="rounded-2xl bg-[#102847] text-white shadow-xl relative overflow-hidden border border-[#163c6b]">
          <div className="h-1.5 w-full ebsb-tricolor-bar" />

          <div className="p-5 sm:p-7 space-y-5">
            {/* Map Header & View Mode Switcher */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#ff9933]" />
                  <h3 className="text-base sm:text-lg font-black text-white">
                    {mapViewMode === 'google-map'
                      ? 'Live Google Maps Geographic Explorer'
                      : 'Zero-Overlap Corridor Overview (MP ↔ Manipur & Nagaland)'}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-200">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f26522]" /> Madhya Pradesh (Host)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#138808]" /> Manipur (Paired)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#3d7ec7]" /> Nagaland (Paired)
                  </span>
                </div>
              </div>

              {/* Mode Switcher Buttons */}
              <div className="inline-flex items-center bg-[#0c1f38] p-1 rounded-xl border border-white/15 self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => setMapViewMode('google-map')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    mapViewMode === 'google-map'
                      ? 'bg-[#f26522] text-white shadow-sm'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Live Google Maps</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapViewMode('corridor')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    mapViewMode === 'corridor'
                      ? 'bg-[#f26522] text-white shadow-sm'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Corridor Overview</span>
                </button>
              </div>
            </div>

            {filteredLandmarks.length === 0 ? (
              <div className="py-16 text-center text-slate-300 text-sm">
                No landmarks match your current search/filter. Reset filters to view all 10 EBSB sites.
              </div>
            ) : mapViewMode === 'google-map' ? (
              /* MODE 1: Live Google Maps + Clean Non-Overlapping Landmark Sidebar */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Scrollable Clean Place Selector (Zero Overlap) */}
                <div className="lg:col-span-4 bg-[#0c1f38] rounded-xl border border-white/15 p-3 flex flex-col max-h-[470px]">
                  <div className="text-[11px] font-bold text-orange-200 uppercase tracking-wider px-2 pb-2 mb-2 border-b border-white/10 flex items-center justify-between">
                    <span>Select a Landmark ({filteredLandmarks.length})</span>
                    <span className="text-[10px] text-slate-300 font-normal">Click to locate</span>
                  </div>

                  <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                    {filteredLandmarks.map((lm) => {
                      const isFocused = focusedLandmark.id === lm.id;
                      const colors = getStateBadgeColors(lm.state);
                      return (
                        <button
                          key={lm.id}
                          type="button"
                          onClick={() => setFocusedLandmark(lm)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                            isFocused
                              ? 'bg-[#163c6b] border-[#ff9933] shadow-md'
                              : 'bg-white/5 hover:bg-white/10 border-white/10'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${colors.dot} shrink-0 mt-1.5`} />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-extrabold text-white leading-snug">
                              {lm.name}
                            </div>
                            <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                              {lm.location}
                            </div>
                            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-orange-200 font-semibold">
                              <span>
                                {lm.distanceFromIitiKm === 0
                                  ? 'Host Campus'
                                  : `~${lm.distanceFromIitiKm.toLocaleString()} km from IIT Indore`}
                              </span>
                            </div>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 mt-1 ${
                              isFocused ? 'text-[#ff9933]' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Interactive Google Maps Iframe + Geo Info Bar */}
                <div className="lg:col-span-8 flex flex-col gap-3">
                  <div className="relative rounded-xl overflow-hidden border border-white/20 bg-slate-900 h-[340px] sm:h-[370px] shadow-inner">
                    <iframe
                      key={focusedLandmark.id}
                      title={`Google Map showing ${focusedLandmark.name}`}
                      src={getGoogleMapsEmbedUrl(focusedLandmark)}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>

                  {/* Focused Landmark Real-World Geography & Google Maps Actions */}
                  <div className="p-4 rounded-xl bg-[#0c1f38] border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-white">{focusedLandmark.name}</span>
                        <span className="text-[10px] font-bold bg-[#f26522]/25 text-orange-200 px-2 py-0.5 rounded-full border border-[#f26522]/40">
                          {focusedLandmark.state}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#ff9933]" />
                          {focusedLandmark.lat.toFixed(4)}° N, {focusedLandmark.lng.toFixed(4)}° E
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Plane className="w-3.5 h-3.5 text-emerald-300" />
                          {focusedLandmark.nearestHub}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={getGoogleMapsPinUrl(focusedLandmark)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f26522] hover:bg-[#dc4f12] text-white text-xs font-bold transition-colors shadow-sm"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open in Google Maps</span>
                      </a>
                      {focusedLandmark.distanceFromIitiKm > 0 && (
                        <a
                          href={getGoogleMapsDirectionsUrl(focusedLandmark)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#138808] hover:bg-[#0f7506] text-white text-xs font-bold transition-colors shadow-sm"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Directions from IITI</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setDossierLandmark(focusedLandmark)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-colors"
                      >
                        <span>Dossier</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* MODE 2: Zero-Overlap Corridor Overview Map */
              <div className="space-y-4">
                <div className="relative min-h-[440px] sm:min-h-[480px] rounded-2xl bg-gradient-to-br from-[#0c1f38] via-[#102847] to-[#163c6b] border border-white/15 overflow-hidden p-5 flex flex-col justify-between">
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

                  {/* Corridor Connection Arc SVG */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 24 74 Q 50 28 72 60"
                      fill="none"
                      stroke="#ff9933"
                      strokeWidth="0.45"
                      strokeDasharray="1.5 1.5"
                      opacity="0.55"
                    />
                    <path
                      d="M 24 74 Q 52 16 78 18"
                      fill="none"
                      stroke="#4ad178"
                      strokeWidth="0.45"
                      strokeDasharray="1.5 1.5"
                      opacity="0.5"
                    />
                  </svg>

                  {/* Corridor Header Labels */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="bg-[#f26522]/20 border border-[#f26522]/50 px-3 py-1 rounded-lg text-[10px] font-bold text-orange-200">
                      Central India Corridor (Madhya Pradesh)
                    </div>
                    <div className="hidden md:block text-[10px] font-bold text-slate-300 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                      ~1,850 km Cultural Exchange Bridge
                    </div>
                    <div className="bg-[#138808]/25 border border-[#4ad178]/45 px-3 py-1 rounded-lg text-[10px] font-bold text-emerald-200">
                      Northeast Frontier Corridor (Manipur &amp; Nagaland)
                    </div>
                  </div>

                  {/* Non-Overlapping Pin Canvas */}
                  <div className="relative w-full h-[360px] sm:h-[390px]">
                    {filteredLandmarks.map((lm) => {
                      const isSelected = focusedLandmark.id === lm.id;
                      const pinColor =
                        lm.state === 'Madhya Pradesh'
                          ? 'bg-[#f26522] text-white'
                          : lm.state === 'Manipur'
                          ? 'bg-[#138808] text-white'
                          : 'bg-[#2a62a6] text-white';

                      return (
                        <button
                          key={lm.id}
                          type="button"
                          style={{ left: `${lm.corridorPin.x}%`, top: `${lm.corridorPin.y}%` }}
                          onClick={() => setFocusedLandmark(lm)}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform ${
                            isSelected ? 'z-30 scale-105' : 'z-10 hover:z-20'
                          }`}
                        >
                          <div
                            className={`flex items-center gap-1.5 ${
                              lm.labelSide === 'left' ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            <div
                              className={`p-1.5 rounded-full ${pinColor} shadow-lg ring-2 ring-[#0c1f38] flex items-center justify-center shrink-0 ${
                                isSelected ? 'ring-[#ff9933] scale-110' : ''
                              }`}
                            >
                              <MapPin className="w-3.5 h-3.5" />
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold whitespace-nowrap border shadow-md transition-colors ${
                                isSelected
                                  ? 'bg-[#f26522] text-white border-orange-200'
                                  : 'bg-[#0c1f38]/95 text-white border-white/20 group-hover:border-[#ff9933]'
                              }`}
                            >
                              {lm.shortLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Pin Footer with Google Maps Link */}
                  <div className="relative z-10 text-xs text-slate-200 flex flex-wrap justify-between items-center gap-3 bg-[#0c1f38]/90 p-3 rounded-xl border border-white/15">
                    <div>
                      <span className="font-extrabold text-white">{focusedLandmark.name}</span>
                      <span className="text-slate-300 ml-2 text-[11px]">
                        ({focusedLandmark.location} • {focusedLandmark.lat.toFixed(2)}°N,{' '}
                        {focusedLandmark.lng.toFixed(2)}°E)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={getGoogleMapsPinUrl(focusedLandmark)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f26522] hover:bg-[#dc4f12] text-white text-[11px] font-bold"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Google Maps</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setMapViewMode('google-map')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold"
                      >
                        <span>View Live Map</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Landmarks Cards Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-[#163c6b] flex items-center gap-2">
              <Landmark className="w-5 h-5 text-[#f26522]" />
              <span>Cultural Landmarks &amp; Exchange Hubs</span>
            </h3>
            <span className="text-xs text-slate-500 font-bold">Showing {filteredLandmarks.length} results</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredLandmarks.map((lm) => (
              <div
                key={lm.id}
                onClick={() => setDossierLandmark(lm)}
                className="group rounded-2xl bg-white border border-slate-200 hover:border-[#f26522] hover:shadow-lg transition-all duration-300 shadow-sm overflow-hidden cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-slate-200">
                    <img
                      src={lm.image}
                      alt={lm.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#102847]/85 via-transparent to-transparent" />

                    <div className="absolute top-3 left-3 bg-white/95 text-[#163c6b] font-black text-[10px] uppercase px-3 py-1 rounded-full shadow-sm">
                      {lm.state}
                    </div>

                    <div className="absolute top-3 right-3 bg-[#f26522] text-white font-bold text-[10px] uppercase px-2.5 py-1 rounded-full shadow-sm">
                      {lm.category}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h4 className="text-base font-black truncate">{lm.name}</h4>
                      <p className="text-[11px] text-slate-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#ff9933] shrink-0" />
                        <span>{lm.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold text-[#163c6b] bg-[#f4f6f9] px-3 py-1.5 rounded-lg border border-slate-200">
                      <span>
                        {lm.distanceFromIitiKm === 0
                          ? 'IIT Indore Host Campus'
                          : `${lm.distanceFromIitiKm.toLocaleString()} km from IITI`}
                      </span>
                      <span className="text-slate-500 font-semibold">{lm.nearestHub}</span>
                    </div>

                    <p className="text-xs text-slate-600 font-medium line-clamp-3 leading-relaxed">
                      {lm.description}
                    </p>

                    <div className="p-3 rounded-2xl bg-orange-50 border border-orange-100 text-xs text-orange-950 space-y-1">
                      <span className="font-extrabold text-[10px] uppercase text-orange-800 block">
                        EBSB Connection:
                      </span>
                      <p className="text-[11px] font-medium leading-normal">{lm.ebsbHighlights}</p>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-3 flex items-center justify-between gap-2 text-xs font-bold border-t border-slate-100 mt-2">
                  <a
                    href={getGoogleMapsUrl(lm)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[#163c6b] hover:text-[#f26522] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Google Maps</span>
                  </a>
                  <span className="inline-flex items-center gap-1 text-[#f26522] group-hover:text-[#dc4f12]">
                    <span>Full Dossier</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Modal for Selected Landmark */}
        {dossierLandmark && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full overflow-hidden relative shadow-2xl text-slate-900">
              <div className="h-1.5 w-full ebsb-tricolor-bar" />
              <div className="p-6 sm:p-8 space-y-6 relative max-h-[90vh] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setDossierLandmark(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-600 hover:text-slate-900 z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="relative h-60 sm:h-68 rounded-xl overflow-hidden bg-slate-200">
                  <img
                    src={dossierLandmark.image}
                    alt={dossierLandmark.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102847]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-[#f26522] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                        {dossierLandmark.state}
                      </span>
                      <span className="bg-[#163c6b] text-white text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                        {dossierLandmark.category}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black">{dossierLandmark.name}</h3>
                    <p className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#ff9933]" />
                      <span>
                        {dossierLandmark.location} ({dossierLandmark.lat.toFixed(4)}° N,{' '}
                        {dossierLandmark.lng.toFixed(4)}° E)
                      </span>
                    </p>
                  </div>
                </div>

                {/* Google Maps Deep Links inside Dossier */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={getGoogleMapsPinUrl(dossierLandmark)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#163c6b] hover:bg-[#102847] text-white text-xs font-bold transition-colors shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Location in Google Maps</span>
                  </a>
                  {dossierLandmark.distanceFromIitiKm > 0 && (
                    <a
                      href={getGoogleMapsDirectionsUrl(dossierLandmark)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#138808] hover:bg-[#0f7506] text-white text-xs font-bold transition-colors shadow-xs"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Directions from IIT Indore (~{dossierLandmark.distanceFromIitiKm.toLocaleString()} km)</span>
                    </a>
                  )}
                </div>

                <div className="space-y-4 text-xs sm:text-sm font-medium text-slate-700">
                  <div>
                    <h4 className="font-extrabold text-[#163c6b] uppercase tracking-wider text-[11px] mb-1">
                      Overview &amp; Description
                    </h4>
                    <p className="leading-relaxed text-slate-600">{dossierLandmark.description}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#f0f5fa] border border-[#d6e4f2] text-[#163c6b] space-y-1">
                    <h4 className="font-black text-[#163c6b] text-xs">EBSB National Integration Relevance</h4>
                    <p className="text-xs text-slate-700 leading-relaxed">{dossierLandmark.ebsbHighlights}</p>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-[#163c6b] uppercase tracking-wider text-[11px] mb-1">
                      Historical &amp; Cultural Significance
                    </h4>
                    <p className="leading-relaxed text-slate-600">{dossierLandmark.historicalSignificance}</p>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-[#163c6b] uppercase tracking-wider text-[11px] mb-2">
                      Key Attractions &amp; Highlights
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {dossierLandmark.keyAttractions.map((att, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-full bg-[#f8f9fb] text-slate-800 font-bold text-xs border border-slate-200"
                        >
                          • {att}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-bold">
                    Nearest Transit Hub: {dossierLandmark.nearestHub}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDossierLandmark(null)}
                    className="px-6 py-2.5 rounded-full bg-[#f26522] text-white font-bold text-xs hover:bg-[#dc4f12] transition-colors shadow-sm"
                  >
                    Close Dossier
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
