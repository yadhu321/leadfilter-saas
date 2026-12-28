'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { scoreLead } from '@/lib/leadScorer';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Flame,
  ShieldCheck,
  ArrowRight,
  Loader2,
  Sparkles,
  FileText,
} from 'lucide-react';

interface Organization {
  id: string;
  slug: string;
  name: string;
  business_type: 'real_estate' | 'interior';
  whatsapp_number: string;
  brand_color: string;
  meta_pixel_id?: string;
}

interface CatalogItem {
  id: string;
  title: string;
  description: string;
  base_price: number;
  location_or_unit: string;
  brochure_url?: string;
}

const FINISH_TIERS = [
  {
    id: 'standard' as const,
    label: 'Standard',
    desc: 'Curated timbers, essential millwork & natural finishes',
  },
  {
    id: 'premium' as const,
    label: 'Premium',
    desc: 'Artisanal stone, bespoke cabinetry & designer lighting',
  },
  {
    id: 'luxury' as const,
    label: 'Luxury',
    desc: 'Custom masonry, imported stone & signature detailing',
  },
];

function LeadPageContent() {
  const params = useParams();
  const slug = params?.slug as string;
  const formRef = useRef<HTMLDivElement>(null);

  const [org, setOrg] = useState<Organization | null>(null);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [debugError, setDebugError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  const [finish, setFinish] = useState<'standard' | 'premium' | 'luxury'>('luxury');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [timeline, setTimeline] = useState('immediate');
  const [budgetRange, setBudgetRange] = useState('ready');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [leadScore, setLeadScore] = useState<'HOT' | 'WARM' | 'COLD' | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!slug) return;

      const { data: orgData, error } = await supabase
        .from('organizations')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) {
        setDebugError(`Error: ${error.message}`);
      }

      if (orgData) {
        setOrg(orgData);
        const { data: itemsData } = await supabase
          .from('catalog_items')
          .select('*')
          .eq('org_id', orgData.id)
          .eq('is_active', true);

        setItems(itemsData || []);
        if (itemsData && itemsData.length > 0) {
          setSelectedItem(itemsData[0]);
        }
      }
      setLoading(false);
    }
    loadData();
  }, [slug]);

  // Meta Pixel PageView Tracking
  useEffect(() => {
    const pixelId = org?.meta_pixel_id?.trim();
    if (!pixelId) return;

    if (!(window as any).fbq) {
      (function (f: any, b: any, e: any, v: any, n?: any, t?: any, s?: any) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    }

    (window as any).fbq('init', pixelId);
    (window as any).fbq('track', 'PageView');
  }, [org?.meta_pixel_id]);

  const formatINR = (num: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);

  const isInterior = org?.business_type === 'interior';

  const getEstimatedQuote = (tierOverride?: 'standard' | 'premium' | 'luxury') => {
    if (!selectedItem) return 0;
    const activeTier = tierOverride || finish;
    if (isInterior) {
      const multiplier = activeTier === 'luxury' ? 1.45 : activeTier === 'premium' ? 1.2 : 1;
      return Math.round(selectedItem.base_price * multiplier);
    }
    return selectedItem.base_price;
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org || !selectedItem) return;
    setSubmitting(true);

    const budgetMatches = budgetRange === 'ready';
    const score = scoreLead({ timeline, budgetMatches });
    const quote = getEstimatedQuote();

    const { error } = await supabase.from('leads').insert({
      org_id: org.id,
      item_id: selectedItem.id,
      name,
      phone,
      budget_range: budgetMatches ? 'Matches Estimate' : 'Below Estimate',
      timeline,
      calculated_quote: quote,
      lead_score: score,
      answers: isInterior ? { finish } : {},
    });

    if (!error) {
      // Meta Pixel Lead Event Tracking
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'Lead', {
          content_name: selectedItem.title,
          value: quote,
          currency: 'INR',
          lead_score: score,
        });
      }
      setLeadScore(score);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      alert(`Something went wrong: ${error.message}`);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <Loader2 className="w-8 h-8 animate-spin text-[#143A40]" />
      </div>
    );
  }

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] p-6 text-center">
        <div className="max-w-md space-y-3">
          <h1 className="text-2xl font-semibold text-[#143A40]">Page Not Found</h1>
          <p className="text-[#607073] text-sm">Check the link or try /demo-homes or /demo-interiors</p>
          {debugError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {debugError}
            </div>
          )}
        </div>
      </div>
    );
  }

  const quote = getEstimatedQuote();
  const waMessage = encodeURIComponent(
    `Hi ${org.name}! I'm ${name}. I'm interested in "${selectedItem?.title}" (${
      isInterior ? `${finish} finish, ` : ''
    }Est: ${formatINR(quote)}). Looking to proceed: ${timeline}.`
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F292B] font-sans selection:bg-[#C9604B]/20 pb-24 lg:pb-0">
      {/* Unified Top Minimal Bar */}
      <header className="border-b border-[#E6DFD3] bg-[#FAF7F2]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#143A40] flex items-center justify-center shrink-0">
              {isInterior ? (
                <Sparkles className="w-3.5 h-3.5 text-[#FAF7F2]" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-[#FAF7F2]" />
              )}
            </div>
            <span className="text-base sm:text-lg font-semibold tracking-tight text-[#143A40] truncate">
              {org.name}
            </span>
          </div>
          <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.18em] text-[#607073] font-medium">
            {isInterior ? 'Investment Estimator' : 'Exclusive Property Desk'}
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-7 md:py-14">
        {submitted ? (
          <div className="max-w-lg mx-auto bg-white border border-[#E4DDD0] rounded-3xl p-8 sm:p-10 text-center space-y-5 shadow-[0_20px_50px_-20px_rgba(20,58,64,0.12)]">
            <CheckCircle2 className="w-14 h-14 text-[#143A40] mx-auto" />
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold text-[#143A40]">
                Thank you, {name}
              </h2>
              <p className="text-sm text-[#607073]">
                {isInterior ? `Estimated ${finish} finish investment: ` : 'Selected property price: '}
                <span className="font-bold text-[#143A40]">{formatINR(quote)}</span>
              </p>
            </div>
            {leadScore === 'HOT' && (
              <div className="inline-flex items-center gap-1.5 bg-[#F9ECE9] text-[#B24F3C] border border-[#EBC6BE] text-xs font-semibold px-4 py-1.5 rounded-full">
                <Flame className="w-3.5 h-3.5" />
                {isInterior ? 'Priority Consultation Reserved' : 'Priority Site Visit Slot Reserved'}
              </div>
            )}

            <div className="space-y-3 pt-2">
              {selectedItem?.brochure_url && (
                <a
                  href={selectedItem.brochure_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#143A40] hover:bg-[#0E2428] active:scale-[0.99] text-[#FAF7F2] font-semibold py-4 rounded-xl transition text-sm shadow-sm"
                >
                  <FileText className="w-4 h-4" /> Download PDF Brochure
                </a>
              )}

              <a
                href={`https://wa.me/${org.whatsapp_number}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-[#C9604B] hover:bg-[#B24F3C] active:scale-[0.99] text-white font-semibold py-4 rounded-xl transition text-sm shadow-md"
              >
                <Phone className="w-4 h-4" /> Connect via WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-1.5">
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#C9604B] font-semibold">
                  {isInterior
                    ? 'Private Portfolio & Estimation Studio'
                    : 'Exclusive Real Estate Partner'}
                </p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#143A40] tracking-tight leading-snug">
                  {isInterior
                    ? 'Bespoke Interior Investment Estimator'
                    : 'Private Property Brochure & Assessment'}
                </h1>
                <p className="text-xs sm:text-sm text-[#607073]">
                  {isInterior
                    ? 'Select your space and craftsmanship tier for an instant estimate.'
                    : 'Choose a listed property below to receive the brochure and schedule a visit.'}
                </p>
              </div>

              {/* 01 / Select Property or Space */}
              <div className="space-y-3">
                <h2 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#607073]">
                  {isInterior ? '01 / Select Space or Package' : '01 / Select Property'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map((item) => {
                    const active = selectedItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className={`text-left p-4 sm:p-5 rounded-2xl border transition active:scale-[0.99] ${
                          active
                            ? 'bg-white border-[#143A40] ring-1 ring-[#143A40]/20 shadow-sm'
                            : 'bg-white/70 border-[#E4DDD0] hover:border-[#143A40]/40'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <span className="font-semibold text-[#143A40] text-sm leading-snug">
                            {item.title}
                          </span>
                          <span className="text-xs font-bold text-[#C9604B] whitespace-nowrap">
                            {formatINR(item.base_price)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-[#607073] mt-1.5">
                          <MapPin className="w-3 h-3 text-[#143A40] shrink-0" />
                          <span className="truncate">{item.location_or_unit}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 02 / Craftsmanship Tier (Interiors only) */}
              {isInterior && (
                <div className="space-y-3">
                  <h2 className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#607073]">
                    02 / Craftsmanship Tier
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {FINISH_TIERS.map((tier) => {
                      const active = finish === tier.id;
                      const tierPrice = getEstimatedQuote(tier.id);
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setFinish(tier.id)}
                          className={`text-left p-4 sm:p-5 rounded-2xl border transition active:scale-[0.99] flex sm:flex-col justify-between items-center sm:items-stretch gap-3 sm:min-h-[145px] ${
                            active
                              ? 'bg-[#143A40] border-[#143A40] text-[#FAF7F2] shadow-lg'
                              : 'bg-white border-[#E4DDD0] text-[#1F292B] hover:border-[#143A40]/40'
                          }`}
                        >
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm sm:text-base">{tier.label}</span>
                              {active && (
                                <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C9604B] text-white font-semibold">
                                  Selected
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-[11px] sm:text-xs leading-snug ${
                                active ? 'text-[#C6D9DC]' : 'text-[#607073]'
                              }`}
                            >
                              {tier.desc}
                            </p>
                          </div>
                          <div
                            className={`sm:mt-4 sm:pt-3 sm:border-t text-sm font-bold whitespace-nowrap ${
                              active
                                ? 'sm:border-[#24535B] text-white'
                                : 'sm:border-[#EDE7DC] text-[#143A40]'
                            }`}
                          >
                            {formatINR(tierPrice)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Unified Sticky Summary & Lead Form */}
            <div ref={formRef} className="lg:col-span-5 lg:sticky lg:top-24 scroll-mt-20">
              <div className="bg-white border border-[#E4DDD0] rounded-3xl p-5 sm:p-7 md:p-8 space-y-5 shadow-[0_24px_60px_-20px_rgba(20,58,64,0.12)]">
                <div className="text-center space-y-1.5 pb-4 border-b border-[#EDE7DC]">
                  <span className="inline-block text-[10px] uppercase tracking-[0.18em] font-semibold px-3 py-1 rounded-full bg-[#F9ECE9] text-[#B24F3C]">
                    {isInterior ? 'Estimated Investment' : 'Listed Price'}
                  </span>
                  <div className="text-3xl sm:text-4xl font-semibold text-[#143A40] tracking-tight pt-1">
                    {formatINR(quote)}
                  </div>
                  <p className="text-xs text-[#607073] capitalize">
                    {isInterior ? `${finish} tier • ` : ''}
                    {selectedItem?.title}
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#143A40] mb-1">
                      {isInterior ? 'Planned Timeline' : 'When are you planning to proceed / visit?'}
                    </label>
                    <select
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full border border-[#DCD4C6] rounded-xl px-3.5 py-3 text-base sm:text-sm text-[#1F292B] bg-[#FAF7F2] outline-none focus:border-[#143A40] transition"
                    >
                      <option value="immediate">Immediately (Within 30 days)</option>
                      <option value="1-3_months">In 1–3 months</option>
                      <option value="exploring">Just exploring options</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#143A40] mb-1">
                      Comfortable with this budget?
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBudgetRange('ready')}
                        className={`py-3 rounded-xl text-xs font-semibold border transition ${
                          budgetRange === 'ready'
                            ? 'bg-[#143A40] border-[#143A40] text-white'
                            : 'bg-[#FAF7F2] border-[#DCD4C6] text-[#607073]'
                        }`}
                      >
                        Yes, budget ready
                      </button>
                      <button
                        type="button"
                        onClick={() => setBudgetRange('low')}
                        className={`py-3 rounded-xl text-xs font-semibold border transition ${
                          budgetRange === 'low'
                            ? 'bg-[#F9ECE9] border-[#C9604B] text-[#B24F3C]'
                            : 'bg-[#FAF7F2] border-[#DCD4C6] text-[#607073]'
                        }`}
                      >
                        Need lower option
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Client Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-[#DCD4C6] rounded-xl px-3.5 py-3 text-base sm:text-sm text-[#1F292B] bg-[#FAF7F2] outline-none focus:border-[#143A40] placeholder-[#95A2A5] transition"
                  />
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    placeholder="WhatsApp Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-[#DCD4C6] rounded-xl px-3.5 py-3 text-base sm:text-sm text-[#1F292B] bg-[#FAF7F2] outline-none focus:border-[#143A40] placeholder-[#95A2A5] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 bg-[#C9604B] hover:bg-[#B24F3C] active:scale-[0.99] text-white font-semibold py-4 rounded-xl transition disabled:opacity-60 text-sm shadow-md"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      {isInterior
                        ? 'Request Consultation & Brochure'
                        : 'Request Details & Schedule Call'}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] text-[#7D8C8F]">
                  Powered by <span className="font-semibold text-[#143A40]">LeadFilter</span>
                </p>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Unified Mobile Sticky Bottom Bar */}
      {!submitted && selectedItem && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E4DDD0] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-8px_24px_-12px_rgba(20,58,64,0.16)]">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-[#607073] font-medium">
              {isInterior ? `Est. (${finish})` : 'Listed Price'}
            </p>
            <p className="text-lg font-semibold text-[#143A40] leading-tight">
              {formatINR(quote)}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToForm}
            className="bg-[#C9604B] active:scale-[0.98] text-white text-xs font-semibold px-5 py-3 rounded-xl inline-flex items-center gap-1.5 shadow-sm shrink-0"
          >
            {isInterior ? 'Get Quote' : 'Inquire Now'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function PublicLeadPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
          <Loader2 className="w-8 h-8 animate-spin text-[#143A40]" />
        </div>
      }
    >
      <LeadPageContent />
    </Suspense>
  );
}