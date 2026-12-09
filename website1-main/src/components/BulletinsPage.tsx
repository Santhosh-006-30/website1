import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Share2,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SEO } from './SEO';
import { ScrollToTop } from './ScrollToTop';
import {
  BULLETIN_TENURES,
  DEFAULT_BULLETINS,
  type BulletinCoverPalette,
  type BulletinEdition,
} from '../data/bulletins';
import { getPublishedBulletins } from '../services/bulletins';

const PALETTE_STYLES: Record<
  BulletinCoverPalette,
  { bg: string; glow: string; badge: string; accent: string }
> = {
  sapphire: {
    bg: 'from-[#0B1F42] via-[#07152E] to-[#040B18]',
    glow: 'rgba(56, 116, 203, 0.38)',
    badge: 'bg-[#0F274F]/90 text-[#E4C77B] border-[#C9A961]/40',
    accent: '#C9A961',
  },
  gold: {
    bg: 'from-[#2A200C] via-[#12192E] to-[#050C1A]',
    glow: 'rgba(201, 169, 97, 0.36)',
    badge: 'bg-[#261D0B]/90 text-[#F4D98D] border-[#E4C77B]/50',
    accent: '#E4C77B',
  },
  emerald: {
    bg: 'from-[#082624] via-[#071A27] to-[#040B16]',
    glow: 'rgba(16, 185, 129, 0.28)',
    badge: 'bg-[#0A2C27]/90 text-[#9FE6C9] border-emerald-400/35',
    accent: '#5EEAD4',
  },
  amber: {
    bg: 'from-[#2E190B] via-[#131932] to-[#060C18]',
    glow: 'rgba(245, 158, 11, 0.30)',
    badge: 'bg-[#2D1A0B]/90 text-[#FCD34D] border-amber-400/40',
    accent: '#FBBF24',
  },
  crimson: {
    bg: 'from-[#2D0F18] via-[#121630] to-[#050A17]',
    glow: 'rgba(225, 29, 72, 0.28)',
    badge: 'bg-[#2A0E18]/90 text-[#FDA4AF] border-rose-400/35',
    accent: '#F43F5E',
  },
};

function formatShortTenure(tenure: string): string {
  const parts = tenure.split('-');
  if (parts.length !== 2) return tenure;
  return `${parts[0].slice(2)}–${parts[1]}`;
}

interface CoverArtworkProps {
  bulletin: BulletinEdition;
  hovered?: boolean;
}

const BulletinCoverArtwork: React.FC<CoverArtworkProps> = ({ bulletin, hovered }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = PALETTE_STYLES[bulletin.accentPalette] || PALETTE_STYLES.sapphire;

  if (bulletin.coverImage && !imgFailed) {
    return (
      <img
        src={bulletin.coverImage}
        alt={`${bulletin.month} ${bulletin.year} — ${bulletin.title}`}
        onError={() => setImgFailed(true)}
        className={`w-full aspect-[3/4] object-cover block transition-transform duration-500 ${
          hovered ? 'scale-[1.04]' : 'scale-100'
        }`}
      />
    );
  }

  return (
    <div
      className={`relative w-full aspect-[3/4] bg-gradient-to-br ${palette.bg} text-[#F5F1E8] overflow-hidden select-none flex flex-col justify-between p-4`}
    >
      {/* Background Event Photo Overlay */}
      {bulletin.backdropPhoto && (
        <img
          src={bulletin.backdropPhoto}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-luminosity transition-transform duration-700 ${
            hovered ? 'scale-110 opacity-45' : 'scale-100'
          }`}
        />
      )}

      {/* Atmospheric gradient scrims */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 70% 28%, ${palette.glow}, transparent 60%), linear-gradient(180deg, rgba(4,9,20,0.82) 0%, rgba(7,17,31,0.38) 45%, rgba(4,9,20,0.94) 100%)`,
        }}
      />

      {/* Inner Editorial Hairline Frame */}
      <div className="relative z-10 flex flex-col justify-between h-full border border-[rgba(201,169,97,0.34)] p-3">
        {/* Top Masthead Strip */}
        <div className="flex items-start justify-between gap-2 border-b border-[rgba(245,241,232,0.16)] pb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/logos/lia-shield.png"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain shrink-0"
            />
            <div className="leading-tight min-w-0">
              <p className="font-nav text-[8px] font-bold tracking-[0.14em] uppercase text-[#E4C77B] truncate">
                ROTARACT CLUB OF LIA
              </p>
              <p className="font-nav text-[7px] tracking-[0.06em] uppercase text-[#C7D2E0] whitespace-nowrap">
                RI Dist. 3206 · ID 90062
              </p>
            </div>
          </div>
          <span
            className={`px-1.5 py-0.5 border text-[7px] font-nav font-bold tracking-[0.12em] uppercase shrink-0 ${palette.badge}`}
          >
            {bulletin.tenure}
          </span>
        </div>

        {/* Center Magazine Masthead */}
        <div className="my-auto py-4 text-center space-y-2">
          <p className="font-nav text-[8px] font-bold uppercase tracking-[0.28em] text-[#E4C77B]">
            EXPRESSING ROTARACTION
          </p>
          <div className="font-display text-2xl sm:text-[26px] font-extrabold tracking-[0.06em] uppercase text-white leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            THE LIA LEDGER
          </div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-[rgba(201,169,97,0.45)] bg-[#07111F]/75 backdrop-blur-sm">
            <span className="font-nav text-[8px] font-bold tracking-[0.16em] uppercase text-[#E4C77B]">
              {bulletin.issueNumber}
            </span>
            <span className="text-[#C9A961]/60 text-[8px]">|</span>
            <span className="font-nav text-[8px] font-bold tracking-[0.16em] uppercase text-[#F5F1E8]">
              {bulletin.month.toUpperCase()} {bulletin.year}
            </span>
          </div>
          <p className="text-[11px] font-medium text-[#E5EBF3] leading-snug line-clamp-2 pt-1 max-w-[220px] mx-auto">
            {bulletin.themeSubtitle}
          </p>
        </div>

        {/* Bottom Motto Bar */}
        <div className="border-t border-[rgba(245,241,232,0.16)] pt-2 flex items-center justify-between text-[7.5px] font-nav uppercase tracking-[0.16em] text-[#C9A961]">
          <span>LEAD • SERVE • GROW</span>
          <span className="text-[#8E9DAE]">COIMBATORE</span>
        </div>
      </div>
    </div>
  );
};

interface BulletinRowProps {
  bulletin: BulletinEdition;
  index: number;
  isLast: boolean;
  onOpenReader: (bulletin: BulletinEdition, lang: 'en' | 'ta') => void;
}

const BulletinRow: React.FC<BulletinRowProps> = ({
  bulletin,
  index,
  isLast,
  onOpenReader,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isEven = index % 2 === 0;

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isPdfUrl = (url?: string) => Boolean(url && /\.pdf(\?.*)?$/i.test(url));

  const handleOpenEdition = (lang: 'en' | 'ta') => {
    const url = lang === 'en' ? bulletin.englishUrl : bulletin.tamilUrl;
    if (url && /^https?:\/\//i.test(url) && !isPdfUrl(url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    onOpenReader(bulletin, lang);
  };

  const coverElement = (
    <div className="flex justify-center p-4 sm:p-5">
      <button
        type="button"
        onClick={() => handleOpenEdition('en')}
        aria-label={`Open ${bulletin.month} ${bulletin.year} bulletin`}
        className="group relative w-full max-w-[300px] rounded-xl overflow-hidden text-left focus-ring cursor-pointer"
        style={{
          border: hovered
            ? '1px solid rgba(201, 169, 97, 0.7)'
            : '1px solid rgba(245, 241, 232, 0.12)',
          boxShadow: hovered
            ? '0 0 0 1px rgba(201, 169, 97, 0.3), 0 22px 60px rgba(201, 169, 97, 0.18), 0 16px 40px rgba(0, 0, 0, 0.6)'
            : '0 10px 34px rgba(0, 0, 0, 0.48)',
          transform: hovered
            ? isEven
              ? 'translateX(-10px) scale(1.02)'
              : 'translateX(10px) scale(1.02)'
            : 'translateX(0) scale(1)',
          transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <BulletinCoverArtwork bulletin={bulletin} hovered={hovered} />

        {/* Subtle golden tint on hover */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background:
              'linear-gradient(to bottom, rgba(201,169,97,0.12), rgba(7,17,31,0.28))',
          }}
        />

        {/* Centered floating BookOpen medallion */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300"
          style={{ opacity: hovered ? 1 : 0 }}
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#E4C77B] to-[#A68238] text-[#060E1B] flex items-center justify-center shadow-[0_6px_24px_rgba(0,0,0,0.65)] border-2 border-[#FFF3D1]/60">
            <BookOpen className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>
      </button>
    </div>
  );

  const infoHeader = (
    <>
      <p className="font-nav text-xs font-bold tracking-[0.22em] uppercase text-[#C9A961] mb-2">
        {bulletin.year}
      </p>
      <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#F5F1E8] tracking-tight leading-[1.08] mb-3">
        {bulletin.month}
      </h2>
      <p className="text-base font-medium text-[#D6DEE8] mb-1">
        {bulletin.title}
      </p>
      <p className="text-xs sm:text-sm text-[#8E9DAE] max-w-[320px] leading-relaxed mb-7">
        {bulletin.themeSubtitle}
      </p>
    </>
  );

  const actionButtons = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => handleOpenEdition('en')}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-nav text-xs font-semibold uppercase tracking-[0.08em] bg-gradient-to-r from-[#E4C77B] via-[#C9A961] to-[#A68238] text-[#060E1B] shadow-[0_6px_20px_rgba(201,169,97,0.25)] hover:brightness-110 hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <span>Read in English</span>
        {bulletin.englishUrl && /^https?:\/\//i.test(bulletin.englishUrl) ? (
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => handleOpenEdition('ta')}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-nav text-xs font-semibold uppercase tracking-[0.08em] bg-[#0B172B]/90 text-[#F5F1E8] border border-[rgba(245,241,232,0.22)] hover:border-[#C9A961] hover:text-[#E4C77B] hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <span>Read in Tamil</span>
        {bulletin.tamilUrl && /^https?:\/\//i.test(bulletin.tamilUrl) ? (
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  return (
    <div
      ref={rowRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`grid grid-cols-1 md:grid-cols-2 items-center py-12 sm:py-16 transition-all duration-700 ${
        isLast ? '' : 'border-b border-[rgba(245,241,232,0.08)]'
      } ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
    >
      {/* Desktop Info Column (Alternates Left / Right) */}
      <div
        className={`hidden md:flex flex-col justify-center items-center text-center p-5 ${
          isEven ? 'md:order-2' : 'md:order-1'
        }`}
        style={{
          transform: hovered
            ? isEven
              ? 'translateX(10px)'
              : 'translateX(-10px)'
            : 'translateX(0)',
          transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {infoHeader}
        {actionButtons}
      </div>

      {/* Mobile Top Header */}
      <div className="flex md:hidden flex-col justify-center items-center text-center px-4 pt-2 pb-1 order-1">
        {infoHeader}
      </div>

      {/* Cover Column */}
      <div className={`order-2 ${isEven ? 'md:order-1' : 'md:order-2'}`}>
        {coverElement}
      </div>

      {/* Mobile Bottom Buttons */}
      <div className="flex md:hidden flex-col justify-center items-center px-4 pt-4 pb-2 order-3">
        {actionButtons}
      </div>
    </div>
  );
};

export const BulletinsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [bulletins, setBulletins] = useState<BulletinEdition[]>(
    DEFAULT_BULLETINS.filter((b) => b.published !== false)
  );
  const [activeEdition, setActiveEdition] = useState<{
    bulletin: BulletinEdition;
    lang: 'en' | 'ta';
  } | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const tenureParam = searchParams.get('tenure');
  const issueParam = searchParams.get('issue');
  const validTenures = BULLETIN_TENURES.map((t) => t.id);
  const selectedTenure =
    tenureParam && validTenures.includes(tenureParam)
      ? tenureParam
      : BULLETIN_TENURES[0].id;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let active = true;
    void getPublishedBulletins().then((data) => {
      if (active && data.length > 0) {
        setBulletins(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!issueParam || bulletins.length === 0) return;
    const found = bulletins.find((b) => b.id === issueParam);
    if (found) {
      setActiveEdition({ bulletin: found, lang: 'en' });
    }
  }, [issueParam, bulletins]);

  useEffect(() => {
    if (!activeEdition) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEdition(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeEdition]);

  const filteredBulletins = useMemo(
    () => bulletins.filter((b) => b.tenure === selectedTenure),
    [bulletins, selectedTenure]
  );

  const handleSelectTenure = (tenureId: string) => {
    setSearchParams({ tenure: tenureId });
  };

  const activeTenureMeta =
    BULLETIN_TENURES.find((t) => t.id === selectedTenure) || BULLETIN_TENURES[0];

  return (
    <div className="min-h-screen lia-page text-[#F5F1E8] flex flex-col relative overflow-hidden">
      <SEO
        title={`Bulletins ${activeTenureMeta.shortLabel} | Rotaract LIA`}
        description={`Monthly club bulletins and editions for Rotary Year ${selectedTenure} from Rotaract Club of Lead India Ahead, RI District 3206.`}
        canonicalPath={`/bulletins?tenure=${selectedTenure}`}
      />

      <Navbar />
      <ScrollToTop />

      {/* Ambient Atmospheric Glow Orbs & Grid (inspired by GCT reference, themed in LIA Sapphire & Gold) */}
      <div
        aria-hidden="true"
        className="fixed -top-28 -left-36 w-[540px] h-[540px] rounded-full pointer-events-none z-0 blur-[95px]"
        style={{ background: 'rgba(201, 169, 97, 0.09)' }}
      />
      <div
        aria-hidden="true"
        className="fixed top-1/3 -right-32 w-[460px] h-[460px] rounded-full pointer-events-none z-0 blur-[95px]"
        style={{ background: 'rgba(44, 102, 194, 0.12)' }}
      />
      <div
        aria-hidden="true"
        className="fixed bottom-10 left-[14%] w-[440px] h-[440px] rounded-full pointer-events-none z-0 blur-[95px]"
        style={{ background: 'rgba(201, 169, 97, 0.06)' }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(201, 169, 97, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(201, 169, 97, 0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <main className="relative z-10 flex-grow pt-28 sm:pt-36 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center sm:justify-start gap-2 text-xs text-[#8E9DAE] mb-8"
          >
            <Link to="/" className="hover:text-[#C9A961] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8E9DAE]/60" />
            <span className="text-[#C9A961] font-medium">
              Bulletins ({selectedTenure})
            </span>
          </nav>

          {/* Centered Header Block */}
          <header className="text-center mb-10 sm:mb-14">
            <p className="font-nav text-[11px] font-bold tracking-[0.28em] uppercase text-[#C9A961] mb-3">
              MONTHLY EDITIONS
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-none mb-5 bg-gradient-to-r from-[#F5F1E8] via-[#E4C77B] to-[#C9A961] bg-clip-text text-transparent">
              BULLETINS {formatShortTenure(selectedTenure)}
            </h1>

            {/* Ornamental Gold Divider */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-20 h-px bg-gradient-to-l from-[#C9A961]/60 to-transparent" />
              <div className="w-2 h-2 rounded-full bg-[#C9A961] shadow-[0_0_10px_rgba(201,169,97,0.7)]" />
              <div className="w-20 h-px bg-gradient-to-r from-[#C9A961]/60 to-transparent" />
            </div>

            {/* Tenure Selector Pills */}
            <div
              role="tablist"
              aria-label="Select Rotary Tenure"
              className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-xl bg-[#07111F]/80 border border-[rgba(201,169,97,0.22)] backdrop-blur-md"
            >
              {BULLETIN_TENURES.map((tenure) => {
                const isSelected = tenure.id === selectedTenure;
                return (
                  <button
                    key={tenure.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTenure(tenure.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-nav text-xs font-semibold uppercase tracking-[0.1em] transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#E4C77B] via-[#C9A961] to-[#A68238] text-[#060E1B] shadow-[0_4px_16px_rgba(201,169,97,0.25)]'
                        : 'text-[#8E9DAE] hover:text-[#F5F1E8] hover:bg-white/5'
                    }`}
                  >
                    <span>{tenure.label}</span>
                    {tenure.isCurrent && (
                      <span
                        className={`px-1.5 py-0.5 text-[9px] rounded font-bold tracking-[0.1em] ${
                          isSelected
                            ? 'bg-[#060E1B]/20 text-[#060E1B]'
                            : 'bg-[#C9A961]/15 text-[#C9A961]'
                        }`}
                      >
                        CURRENT
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </header>

          {/* Alternating Monthly Showcase List */}
          {filteredBulletins.length > 0 ? (
            <div className="flex flex-col">
              {filteredBulletins.map((bulletin, idx) => (
                <BulletinRow
                  key={bulletin.id}
                  bulletin={bulletin}
                  index={idx}
                  isLast={idx === filteredBulletins.length - 1}
                  onOpenReader={(b, lang) => setActiveEdition({ bulletin: b, lang })}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-6 rounded-2xl border border-[rgba(245,241,232,0.1)] bg-[#0B172B]/50 max-w-lg mx-auto">
              <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-[#C9A961]/10 border border-[#C9A961]/30 flex items-center justify-center text-[#C9A961]">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#F5F1E8] mb-2">
                Bulletins Coming Soon
              </h3>
              <p className="text-sm text-[#8E9DAE]">
                The monthly editions for Tenure {selectedTenure} will be published here.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {/* Interactive Bulletin Reader Modal */}
      {activeEdition && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveEdition(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeEdition.bulletin.title} Reader`}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#07111F] border border-[rgba(201,169,97,0.35)] shadow-[0_24px_80px_rgba(0,0,0,0.8)] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[rgba(245,241,232,0.1)]">
              <div>
                <p className="font-nav text-[11px] font-bold tracking-[0.2em] uppercase text-[#C9A961]">
                  {activeEdition.bulletin.issueNumber} · TENURE {activeEdition.bulletin.tenure}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F1E8] mt-1">
                  {activeEdition.bulletin.month} {activeEdition.bulletin.year} —{' '}
                  {activeEdition.bulletin.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveEdition(null)}
                aria-label="Close bulletin preview"
                className="p-2 rounded-lg border border-white/10 text-[#8E9DAE] hover:text-[#C9A961] hover:border-[#C9A961]/40 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Reader Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5">
                <div className="rounded-xl overflow-hidden border border-[rgba(201,169,97,0.3)] shadow-xl">
                  <BulletinCoverArtwork bulletin={activeEdition.bulletin} hovered />
                </div>
              </div>

              <div className="md:col-span-7 space-y-5">
                {/* Language Switcher */}
                <div className="inline-flex items-center gap-1.5 p-1 rounded-lg bg-[#0C192E] border border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveEdition((prev) => (prev ? { ...prev, lang: 'en' } : null))
                    }
                    className={`px-3.5 py-1.5 rounded-md font-nav text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                      activeEdition.lang === 'en'
                        ? 'bg-[#C9A961] text-[#060E1B]'
                        : 'text-[#8E9DAE] hover:text-white'
                    }`}
                  >
                    English Edition
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveEdition((prev) => (prev ? { ...prev, lang: 'ta' } : null))
                    }
                    className={`px-3.5 py-1.5 rounded-md font-nav text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                      activeEdition.lang === 'ta'
                        ? 'bg-[#C9A961] text-[#060E1B]'
                        : 'text-[#8E9DAE] hover:text-white'
                    }`}
                  >
                    தமிழ் பதிப்பு (Tamil)
                  </button>
                </div>

                <div>
                  <p className="font-nav text-[11px] font-bold uppercase tracking-[0.16em] text-[#C9A961] mb-1.5">
                    {activeEdition.bulletin.themeSubtitle}
                  </p>
                  <p className="text-sm text-[#D6DEE8] leading-relaxed">
                    {activeEdition.lang === 'ta' && activeEdition.bulletin.tamilNote
                      ? activeEdition.bulletin.tamilNote
                      : activeEdition.bulletin.editorialNote}
                  </p>
                </div>

                {activeEdition.bulletin.highlights.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    <div className="inline-flex items-center gap-2 font-nav text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A961]">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Inside This Issue</span>
                    </div>
                    <ul className="space-y-2">
                      {activeEdition.bulletin.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#C7D2E0]"
                        >
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C9A961] shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#8E9DAE] border-t border-white/10">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#C9A961]" aria-hidden="true" />
                    {activeEdition.bulletin.editorName}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#C9A961]" aria-hidden="true" />
                    {activeEdition.bulletin.publishedDate}
                  </span>
                </div>

                {/* Direct File / Flipbook Link + Embedded PDF Viewer + Share Link */}
                {(() => {
                  const activeUrl =
                    activeEdition.lang === 'en'
                      ? activeEdition.bulletin.englishUrl
                      : activeEdition.bulletin.tamilUrl;
                  const isPdf = Boolean(activeUrl && /\.pdf(\?.*)?$/i.test(activeUrl));

                  return (
                    <div className="pt-2 space-y-4">
                      {isPdf && activeUrl && (
                        <div className="rounded-xl overflow-hidden border border-[rgba(201,169,97,0.3)] bg-[#040A14]">
                          <iframe
                            src={`${activeUrl}#view=FitH`}
                            title={`${activeEdition.bulletin.title} PDF`}
                            className="w-full h-[360px] sm:h-[420px]"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        {activeUrl && (
                          <>
                            <a
                              href={activeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-nav text-xs font-semibold uppercase tracking-[0.08em] bg-gradient-to-r from-[#E4C77B] via-[#C9A961] to-[#A68238] text-[#060E1B] hover:brightness-110 transition-all"
                            >
                              <FileText className="w-4 h-4" aria-hidden="true" />
                              <span>{isPdf ? 'Open Fullscreen' : 'Open Publication'}</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                            {isPdf && (
                              <a
                                href={activeUrl}
                                download
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-nav text-xs font-semibold uppercase tracking-[0.08em] bg-white/5 border border-white/15 text-[#F5F1E8] hover:border-[#C9A961] transition-all"
                              >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Download PDF</span>
                              </a>
                            )}
                          </>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            const shareUrl = `${window.location.origin}/bulletins?tenure=${encodeURIComponent(
                              activeEdition.bulletin.tenure
                            )}&issue=${encodeURIComponent(activeEdition.bulletin.id)}`;
                            try {
                              await navigator.clipboard.writeText(shareUrl);
                              setCopiedShare(true);
                              setTimeout(() => setCopiedShare(false), 2000);
                            } catch {}
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-nav text-xs font-semibold uppercase tracking-[0.08em] bg-white/5 border border-white/15 text-[#C9A961] hover:border-[#C9A961] transition-all cursor-pointer"
                        >
                          {copiedShare ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                              <span>Link Copied</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Share Bulletin</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
