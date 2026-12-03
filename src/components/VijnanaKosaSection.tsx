import React, { useState } from 'react';
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  RefreshCw,
  BookOpen,
  Sparkles,
  FlaskConical,
  Database,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

interface VijnanaKosaSectionProps {
  onNavigate?: (sectionId: string) => void;
  onOpenAiModal?: (tab?: 'assistant' | 'quiz', initialQuery?: string) => void;
}

const VIJNANA_KOSA_URL = 'https://vijnana-kosa.vercel.app/';

const DISCIPLINES = [
  'Gaṇita (Mathematics)',
  'Jyotiṣa (Astronomy)',
  'Āyurveda (Medicine)',
  'Rasāyana (Chemistry & Metallurgy)',
  'Vāstuśāstra (Architecture)',
  'Vṛkṣāyurveda (Agronomy)',
];

const STANDARDS = ['OAI-PMH 2.0', 'IIIF 3.0', 'TEI P5', 'Dublin Core', 'BibTeX / RIS / Zotero'];

export const VijnanaKosaSection: React.FC<VijnanaKosaSectionProps> = ({
  onNavigate,
  onOpenAiModal,
}) => {
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const handleReload = () => {
    setIsLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  return (
    <section
      id="vijnana-kosa"
      className={
        isExpanded
          ? 'fixed inset-0 z-50 bg-[#f4f6f9] flex flex-col overflow-hidden'
          : 'py-8 sm:py-12 text-slate-900 relative'
      }
    >
      <div
        className={
          isExpanded
            ? 'flex flex-col flex-1 min-h-0 w-full'
            : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'
        }
      >
        {/* Integrated Portal Header Banner (Compact when Expanded) */}
        {!isExpanded && (
          <div className="rounded-2xl bg-gradient-to-br from-[#102847] via-[#163c6b] to-[#1e4d87] text-white shadow-xl relative overflow-hidden border border-[#163c6b]">
            <div className="h-1.5 w-full ebsb-tricolor-bar" />
            <div className="p-6 sm:p-8 space-y-5 relative">
              <div
                className="absolute top-3 right-6 opacity-10 pointer-events-none text-6xl sm:text-8xl font-serif text-orange-200 select-none"
                aria-hidden="true"
              >
                विज्ञानकोशः
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
                <div className="space-y-2.5 max-w-3xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f26522]/20 text-orange-200 border border-[#f26522]/40 text-[11px] font-bold uppercase tracking-wider">
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>IKS Science & Technology Texts • Integrated Digital Repository</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                      Bhāratīya-Vijñāna-Kośa
                    </h2>
                    <p lang="sa" className="text-sm sm:text-base font-serif font-semibold text-[#ff9933]">
                      भारतीय-विज्ञान-कोशः — Classical Indian Science & Technology Primary Text Archive
                    </p>
                  </div>

                  <p className="text-slate-200 text-xs sm:text-sm font-medium leading-relaxed">
                    Explore primary texts and digitized scholarly editions of Indian Science and Technology within Indian Knowledge Systems (IKS)—curated with native OAI-PMH 2.0, IIIF 3.0, TEI P5, Dublin Core, BibTeX, RIS, and Zotero metadata.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('iks');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>All IKS Resources</span>
                    </button>
                  )}

                  {onOpenAiModal && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAiModal(
                          'assistant',
                          'Tell me about major classical Indian Science and Technology texts in Bhāratīya-Vijñāna-Kośa covering Gaṇita, Jyotiṣa, Āyurveda, Rasāyana, Vāstuśāstra, and Vṛkṣāyurveda.'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#138808] hover:bg-[#0f7506] text-white text-xs font-bold border border-emerald-400/40 transition-colors shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-200" />
                      <span>Ask AI Guide</span>
                    </button>
                  )}

                  <a
                    href={VIJNANA_KOSA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#f26522] hover:bg-[#dc4f12] text-white text-xs font-extrabold transition-colors shadow-md"
                  >
                    <span>Open Standalone</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Discipline & Metadata Standards Strip */}
              <div className="pt-4 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
                <div className="flex flex-wrap items-center gap-1.5">
                  {DISCIPLINES.map((disc) => (
                    <span
                      key={disc}
                      className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold text-slate-100"
                    >
                      {disc}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Database className="w-3.5 h-3.5 text-[#ff9933] mr-0.5" />
                  {STANDARDS.map((std) => (
                    <span
                      key={std}
                      className="px-2 py-0.5 rounded bg-[#0c1f38]/70 border border-white/15 text-[10px] font-bold text-orange-200"
                    >
                      {std}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Seamless Integrated Live Repository Frame */}
        <div
          className={
            isExpanded
              ? 'flex flex-col flex-1 min-h-0 bg-white'
              : 'rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden flex flex-col'
          }
        >
          {/* Integrated Viewer Toolbar */}
          <div className="bg-[#163c6b] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#0c1f38] shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#f26522] text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold tracking-tight truncate">
                  Bhāratīya-Vijñāna-Kośa — Live IKS Science & Technology Repository
                </div>
                <div className="text-[10px] text-slate-200 truncate">
                  Curated by Sri Buddhodev Ghosh • Integrated directly inside IIT Indore EBSB Portal
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-colors border border-white/15"
                title="Reload Bhāratīya-Vijñāna-Kośa"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Reload</span>
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-colors border border-white/15"
                title={isExpanded ? 'Exit Fullscreen View' : 'Expand Fullscreen View'}
              >
                {isExpanded ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Exit Fullscreen</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Fullscreen</span>
                  </>
                )}
              </button>

              <a
                href={VIJNANA_KOSA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f26522] hover:bg-[#dc4f12] text-white text-[11px] font-bold transition-colors shadow-xs"
              >
                <span>Open New Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Embedded Iframe Surface */}
          <div
            className={`relative w-full bg-[#faf8f5] ${
              isExpanded ? 'flex-1 min-h-0' : 'h-[78vh] min-h-[640px]'
            }`}
          >
            {isLoading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#fffaf5]/95 backdrop-blur-xs gap-3 p-6 text-center">
                <Loader2 className="w-8 h-8 text-[#f26522] animate-spin" />
                <div className="space-y-1">
                  <p className="text-sm font-black text-[#163c6b]">
                    Loading Bhāratīya-Vijñāna-Kośa...
                  </p>
                  <p className="text-xs text-slate-600 font-medium">
                    Connecting to the IKS Science & Technology Primary Text Repository
                  </p>
                </div>
              </div>
            )}

            <iframe
              key={iframeKey}
              src={VIJNANA_KOSA_URL}
              title="Bhāratīya-Vijñāna-Kośa — IKS Science & Technology Digital Repository"
              onLoad={() => setIsLoading(false)}
              className="w-full h-full border-0 bg-white"
              allow="clipboard-write; fullscreen"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
