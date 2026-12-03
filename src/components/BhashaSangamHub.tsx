import React, { useState, useEffect, useRef } from 'react';
import { BHASHA_PHRASES } from '../data/ebsbData';
import { PhraseCard } from '../types';
import {
  Volume2,
  Sparkles,
  Send,
  Copy,
  Check,
  BookOpen,
  Square,
  Loader2,
  AlertCircle,
  Upload,
  Trash2,
  Mic,
} from 'lucide-react';
import {
  playDialectAudio,
  stopDialectAudio,
  saveCustomRecording,
  deleteCustomRecording,
  listCustomRecordingKeys,
  DialectAudioMode,
} from '../utils/dialectAudio';

export const BhashaSangamHub: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customClips, setCustomClips] = useState<Set<string>>(new Set());
  const [uploadTargetKey, setUploadTargetKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Custom AI Translator state
  const [customPhrase, setCustomPhrase] = useState<string>('');
  const [translating, setTranslating] = useState<boolean>(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [translationResult, setTranslationResult] = useState<any>(null);

  const categories = ['All', 'Greetings', 'Respect & Civility', 'Travel & Food', 'Celebration'];

  useEffect(() => {
    listCustomRecordingKeys().then((keys) => {
      setCustomClips(new Set(keys));
    });
    return () => {
      stopDialectAudio();
    };
  }, []);

  const filteredPhrases = BHASHA_PHRASES.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  const triggerUploadForClip = (clipKey: string) => {
    setUploadTargetKey(clipKey);
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !uploadTargetKey) return;
    try {
      await saveCustomRecording(uploadTargetKey, file);
      setCustomClips((prev) => new Set(prev).add(uploadTargetKey));
    } catch (err) {
      console.error('Could not save custom audio:', err);
    } finally {
      setUploadTargetKey(null);
    }
  };

  const handleRemoveCustomClip = async (clipKey: string) => {
    try {
      await deleteCustomRecording(clipKey);
      setCustomClips((prev) => {
        const next = new Set(prev);
        next.delete(clipKey);
        return next;
      });
    } catch (err) {
      console.error('Could not delete custom audio:', err);
    }
  };

  const handlePlayDialect = async (
    clipKey: string,
    staticAudioPath: string | undefined,
    text: string,
    fallbackText: string,
    dialect: DialectAudioMode
  ) => {
    if (playingId === clipKey || loadingAudioId === clipKey) {
      stopDialectAudio();
      setPlayingId(null);
      setLoadingAudioId(null);
      return;
    }

    setLoadingAudioId(clipKey);
    setPlayingId(null);

    await playDialectAudio({
      clipKey,
      staticAudioPath,
      text,
      fallbackText,
      dialect,
      onStart: () => {
        setLoadingAudioId(null);
        setPlayingId(clipKey);
      },
      onEnd: () => {
        setLoadingAudioId(null);
        setPlayingId(null);
      },
      onError: () => {
        setLoadingAudioId(null);
        setPlayingId(null);
      },
    });
  };

  const inferDialectMode = (languageName: string): DialectAudioMode => {
    const lower = (languageName || '').toLowerCase();
    if (lower.includes('sanskrit')) return 'sanskrit';
    if (lower.includes('hindi')) return 'hindi';
    if (lower.includes('malvi')) return 'malvi';
    if (lower.includes('manipuri') || lower.includes('meitei')) return 'manipuri';
    if (lower.includes('naga') || lower.includes('ao')) return 'nagamese';
    return 'default';
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCustomTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPhrase.trim() || translating) return;

    setTranslating(true);
    setTranslateError(null);
    try {
      const res = await fetch('/api/ai/translate-phrase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phrase: customPhrase.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not translate this phrase right now. Please try again.');
      }
      if (!Array.isArray(data.translations) || data.translations.length === 0) {
        throw new Error('The translator returned an empty response. Please try again.');
      }
      setTranslationResult(data);
    } catch (err) {
      console.error('Translation error:', err);
      setTranslateError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach the Bhasha Translator right now. Please retry in a moment.'
      );
    } finally {
      setTranslating(false);
    }
  };

  const renderAudioControls = (
    clipKey: string,
    staticAudioPath: string,
    text: string,
    fallbackText: string,
    dialect: DialectAudioMode,
    accentClass: string,
    label: string
  ) => {
    const isPlaying = playingId === clipKey;
    const isLoading = loadingAudioId === clipKey;
    const hasCustom = customClips.has(clipKey);

    return (
      <div className="flex items-center gap-1.5 shrink-0">
        {hasCustom && (
          <button
            type="button"
            onClick={() => void handleRemoveCustomClip(clipKey)}
            className="p-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-200 transition-colors"
            title="Remove uploaded native recording"
            aria-label={`Remove custom recording for ${label}`}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
        <button
          type="button"
          onClick={() => triggerUploadForClip(clipKey)}
          className={`p-1.5 rounded-full border transition-colors ${
            hasCustom
              ? 'bg-emerald-50 text-[#138808] border-emerald-200 hover:bg-[#138808] hover:text-white'
              : 'bg-white text-slate-500 border-slate-200 hover:border-[#f26522] hover:text-[#f26522]'
          }`}
          title={hasCustom ? 'Replace native dialect recording (MP3/WAV)' : 'Upload native speaker recording (MP3/WAV)'}
          aria-label={`Upload native audio for ${label}`}
        >
          <Upload className="w-3 h-3" />
        </button>
        <button
          type="button"
          onClick={() => void handlePlayDialect(clipKey, staticAudioPath, text, fallbackText, dialect)}
          className={`p-2 rounded-full transition-colors ${
            isPlaying ? 'bg-[#163c6b] text-white' : accentClass
          }`}
          title={isPlaying ? `Stop ${label}` : `Listen ${label}`}
          aria-label={isPlaying ? `Stop ${label}` : `Listen ${label}`}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isPlaying ? (
            <Square className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
      </div>
    );
  };

  return (
    <section id="bhasha-sangam" className="py-16 sm:py-24 text-slate-900 relative border-b border-slate-200">
      {/* Hidden File Input for Native Dialect Audio Uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => void handleFileSelected(e)}
        className="hidden"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#fff2e6] text-[#b83d0d] border border-[#fed7ba] text-xs font-bold uppercase tracking-wider shadow-xs">
            Language &amp; Script Integration
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#163c6b] tracking-tight">
            Bhasha Sangam Language Hub
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
            Language is the window to a state's soul. Learn everyday phrases, greetings, and scripts across{' '}
            <strong>Hindi, Meiteilon, Nagamese, Malvi, and Marathi</strong> under the National Bhasha Sangam initiative.
          </p>
        </div>

        {/* AI Custom Translator Box */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-md overflow-hidden">
          <div className="h-1.5 w-full ebsb-tricolor-bar" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#f26522] text-white shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#163c6b]">AI Instant Bhasha Translator</h3>
                <p className="text-xs text-slate-600 font-medium">
                  Type any sentence to translate into Meiteilon, Nagamese, Malvi, Sanskrit &amp; Hindi with natural pronunciation
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleCustomTranslate(e)} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={customPhrase}
                onChange={(e) => {
                  setCustomPhrase(e.target.value);
                  if (translateError) setTranslateError(null);
                }}
                placeholder="e.g. Welcome to IIT Indore cultural fest!"
                className="flex-1 bg-white text-slate-900 text-xs sm:text-sm px-5 py-3.5 rounded-full border border-slate-300 focus:outline-none focus:border-[#f26522] shadow-xs font-medium"
              />
              <button
                type="submit"
                disabled={translating || !customPhrase.trim()}
                className="px-7 py-3.5 rounded-full bg-[#f26522] hover:bg-[#dc4f12] disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shrink-0 shadow-sm"
              >
                {translating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Translate Phrase</span>
                  </>
                )}
              </button>
            </form>

            {translateError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block">Translation Unavailable</span>
                  <span>{translateError}</span>
                </div>
              </div>
            )}

            {/* Translation Result Output */}
            {translationResult && (
              <div className="mt-6 pt-6 border-t border-slate-200 space-y-4 animate-fadeIn">
                <div className="text-xs text-[#163c6b] font-bold uppercase">
                  Translations for: "{translationResult.originalPhrase}"
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {translationResult.translations?.map((tr: any, idx: number) => {
                    const trKey = `tr-${idx}-${tr.language}`;
                    const isPlaying = playingId === trKey;
                    const isLoading = loadingAudioId === trKey;
                    const mode = inferDialectMode(tr.language);
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#f8f9fb] border border-slate-200 space-y-2 text-xs flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center gap-2 text-[#163c6b] font-bold">
                            <span>{tr.language}</span>
                            <div className="flex items-center gap-1.5">
                              {tr.region && (
                                <span className="text-[10px] text-slate-500 font-semibold">{tr.region}</span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  void handlePlayDialect(
                                    trKey,
                                    undefined,
                                    `${tr.nativeText} (${tr.transliteration})`,
                                    tr.transliteration || tr.nativeText,
                                    mode
                                  )
                                }
                                className={`p-1.5 rounded-full transition-colors ${
                                  isPlaying
                                    ? 'bg-[#163c6b] text-white'
                                    : 'bg-white text-[#f26522] border border-slate-200 hover:bg-[#f26522] hover:text-white'
                                }`}
                                title={`Listen in ${tr.language}`}
                              >
                                {isLoading ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : isPlaying ? (
                                  <Square className="w-3 h-3 fill-current" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div className="text-sm font-black text-[#163c6b]">{tr.nativeText}</div>
                          <div className="text-[11px] text-slate-600 italic">"{tr.transliteration}"</div>
                        </div>
                        {tr.culturalNote && (
                          <p className="text-[10px] text-slate-500 border-t border-slate-200 pt-1.5 mt-1">
                            {tr.culturalNote}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dialect Audio Info Note */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#f0f5fa] border border-[#bcd2ea] text-xs text-[#163c6b]">
          <div className="flex items-start sm:items-center gap-2.5">
            <Mic className="w-4 h-4 text-[#f26522] shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-medium leading-relaxed">
              <strong>Dialect-Specific Audio Ready:</strong> Each card uses natural dialect speech synthesis and automatically plays native speaker recordings when uploaded via the{' '}
              <Upload className="w-3 h-3 inline text-[#f26522]" /> icon or placed in{' '}
              <code className="bg-white px-1.5 py-0.5 rounded border border-[#bcd2ea] text-[11px]">
                public/audio/bhasha/
              </code>
              .
            </span>
          </div>
        </div>

        {/* Phrasebook Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-xl font-black text-[#163c6b] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#f26522]" />
              <span>Curated Conversation Flashcards</span>
            </h3>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#f26522] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:border-[#f26522] border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Phrase Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPhrases.map((card: PhraseCard) => (
              <div
                key={card.id}
                className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#f26522] hover:shadow-md transition-all space-y-4 shadow-sm"
              >
                {/* Category & English Phrase */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] uppercase font-extrabold text-[#b83d0d] bg-[#fff2e6] px-2.5 py-0.5 rounded-full border border-[#fed7ba]">
                      {card.category}
                    </span>
                    <h4 className="text-lg font-black text-[#163c6b] mt-1">{card.english}</h4>
                  </div>

                  <button
                    onClick={() =>
                      handleCopy(
                        card.id,
                        `${card.english}\nHindi: ${card.hindi}\nManipuri: ${card.manipuri}\nNagamese: ${card.nagamese}\nMalvi: ${card.malvi}`
                      )
                    }
                    className="p-2 rounded-full bg-[#f8f9fb] border border-slate-200 text-slate-600 hover:text-[#163c6b] transition-colors"
                    title="Copy all translations"
                  >
                    {copiedId === card.id ? (
                      <Check className="w-4 h-4 text-[#138808]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Multilingual Rows */}
                <div className="space-y-3 text-xs">
                  {/* Hindi */}
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f8f9fb] border border-slate-200">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#163c6b] font-bold block">
                        Hindi (Host State)
                        {customClips.has(`bhasha-${card.id}-hi`) && (
                          <span className="ml-1.5 text-[9px] text-[#138808] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Native Recording
                          </span>
                        )}
                      </span>
                      <span lang="hi" className="font-devanagari text-sm font-bold text-[#102847] leading-relaxed">
                        {card.hindi}
                      </span>
                    </div>
                    {renderAudioControls(
                      `bhasha-${card.id}-hi`,
                      `/audio/bhasha/${card.id}-hi.mp3`,
                      card.hindi.replace(/\([^)]*\)/g, '').trim(),
                      card.audioPhonetic.hindi,
                      'hindi',
                      'bg-[#f0f5fa] text-[#163c6b] hover:bg-[#163c6b] hover:text-white',
                      'Hindi'
                    )}
                  </div>

                  {/* Manipuri / Meiteilon */}
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f8f9fb] border border-slate-200">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#b83d0d] font-bold block">
                        Manipuri / Meiteilon (Paired)
                        {customClips.has(`bhasha-${card.id}-mni`) && (
                          <span className="ml-1.5 text-[9px] text-[#138808] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Native Recording
                          </span>
                        )}
                      </span>
                      <span lang="bn" className="font-bengali text-sm font-bold text-[#102847] leading-relaxed">
                        {card.manipuri}
                      </span>
                      <span className="text-[10px] text-slate-500 block font-semibold">
                        [{card.audioPhonetic.manipuri}]
                      </span>
                    </div>
                    {renderAudioControls(
                      `bhasha-${card.id}-mni`,
                      `/audio/bhasha/${card.id}-mni.mp3`,
                      card.audioPhonetic.manipuri.replace(/-/g, ' '),
                      card.audioPhonetic.manipuri,
                      'manipuri',
                      'bg-[#fff2e6] text-[#f26522] hover:bg-[#f26522] hover:text-white',
                      'Manipuri'
                    )}
                  </div>

                  {/* Nagamese / Ao */}
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f8f9fb] border border-slate-200">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#0f7506] font-bold block">
                        Nagamese / Ao Naga (Paired)
                        {customClips.has(`bhasha-${card.id}-nag`) && (
                          <span className="ml-1.5 text-[9px] text-[#138808] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Native Recording
                          </span>
                        )}
                      </span>
                      <span className="text-sm font-bold text-[#102847]">{card.nagamese}</span>
                    </div>
                    {renderAudioControls(
                      `bhasha-${card.id}-nag`,
                      `/audio/bhasha/${card.id}-nag.mp3`,
                      card.nagamese,
                      card.audioPhonetic.nagamese || card.nagamese,
                      'nagamese',
                      'bg-[#eefaf2] text-[#138808] hover:bg-[#138808] hover:text-white',
                      'Nagamese'
                    )}
                  </div>

                  {/* Malvi Dialect */}
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#fff6f0] border border-[#fed7ba] text-slate-700">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#b83d0d] font-bold block">
                        Malvi (Indore Regional Dialect)
                        {customClips.has(`bhasha-${card.id}-malvi`) && (
                          <span className="ml-1.5 text-[9px] text-[#138808] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Native Recording
                          </span>
                        )}
                      </span>
                      <span lang="hi" className="font-devanagari text-xs font-bold text-[#163c6b] leading-relaxed">
                        {card.malvi}
                      </span>
                    </div>
                    {renderAudioControls(
                      `bhasha-${card.id}-malvi`,
                      `/audio/bhasha/${card.id}-malvi.mp3`,
                      card.malvi.replace(/\([^)]*\)/g, '').trim(),
                      card.malvi,
                      'malvi',
                      'bg-white text-[#b83d0d] border border-[#fed7ba] hover:bg-[#f26522] hover:text-white',
                      'Malvi'
                    )}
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
