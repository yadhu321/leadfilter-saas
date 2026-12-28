'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Filter,
  FileText,
  BarChart3,
  ArrowRight,
  Building2,
  Sofa,
  MessageCircle,
  Zap,
  ShieldCheck,
} from 'lucide-react';

// ⚠️ Ivide ningalude WhatsApp number country code-ode (91) kodukkuka
const WHATSAPP_NUMBER = '919292060326';

export default function HomePage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      name: 'Starter',
      desc: 'For individual brokers & freelancers starting with Meta Ads.',
      monthly: '₹999',
      yearly: '₹9,990',
      yearlyNote: 'Save ₹1,998 (2 months free)',
      features: [
        '1 Custom Lead Filter Link (/your-name)',
        'Budget & Requirement Qualification',
        'Instant PDF Brochure Delivery',
        'Leads Dashboard & Status Tracking',
        'Direct WhatsApp Redirect',
      ],
      highlighted: false,
      cta: 'Start with Starter',
    },
    {
      name: 'Pro',
      desc: 'Best for active Real Estate agencies & Interior studios.',
      monthly: '₹2,999',
      yearly: '₹29,990',
      yearlyNote: 'Save ₹5,998 (2 months free)',
      features: [
        'Everything in Starter',
        'Meta Pixel Integration (Hot Lead Tracking)',
        'Up to 5 Property / Project Catalog Pages',
        'Instagram Auto-DM Link Setup Guide',
        'Priority WhatsApp Support',
      ],
      highlighted: true,
      cta: 'Get Pro Plan',
    },
    {
      name: 'Ultra',
      desc: 'Full automation for high-volume builders & teams.',
      monthly: '₹5,999',
      yearly: '₹59,990',
      yearlyNote: 'Save ₹11,998 (2 months free)',
      features: [
        'Everything in Pro',
        'Unlimited Project Catalog Pages',
        'Done-For-You Instagram Auto-DM Setup',
        'Custom Branding & Priority Onboarding',
        'Dedicated Strategy Support',
      ],
      highlighted: false,
      cta: 'Contact for Ultra',
    },
  ];

  const getWhatsAppUrl = (planName: string) => {
    const text = encodeURIComponent(
      `Hi, I'm interested in the LeadFilter ${planName} (${billing}) plan. Please share the setup details.`
    );
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Filter className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Lead<span className="text-emerald-400">Filter</span>
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#features" className="hover:text-white transition">
              Features
            </a>
            <a href="#demos" className="hover:text-white transition">
              Live Demos
            </a>
            <a href="#pricing" className="hover:text-white transition">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
            >
              Client Login
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hi, I want a demo of LeadFilter for my business.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              <MessageCircle className="h-4 w-4" />
              Book Demo
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pt-20 pb-16 sm:px-6 lg:pt-28 lg:pb-24">
        <div className="pointer-events-none absolute inset-x-0 -top-24 -z-10 flex justify-center">
          <div className="h-72 w-[40rem] rounded-full bg-emerald-500/15 blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
            <Zap className="h-3.5 w-3.5" />
            Built for Real Estate Brokers & Interior Designers
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Stop wasting time on{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              time-pass leads
            </span>{' '}
            from Instagram Ads.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
            LeadFilter automatically qualifies your Instagram & Facebook ad enquiries by budget and requirement, delivers your PDF brochure instantly, and sends Meta Pixel events for real hot leads.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/demo-homes"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition sm:w-auto"
            >
              <Building2 className="h-4 w-4" />
              Try Real Estate Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo-interiors"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white hover:border-slate-500 hover:bg-slate-800 transition sm:w-auto"
            >
              <Sofa className="h-4 w-4 text-emerald-400" />
              Try Interior Design Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Live Demos Section */}
      <section id="demos" className="border-y border-slate-800/80 bg-slate-900/40 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Experience Live Demos
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              See the exact mobile-first qualification flow your clients will experience.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition hover:border-emerald-500/40">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-white">Real Estate Lead Filter</h3>
              <p className="mt-2 text-sm text-slate-400">
                Shows property price upfront, filters serious buyers by budget, collects WhatsApp details, and unlocks instant PDF brochure download.
              </p>
              <Link
                href="/demo-homes"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Open /demo-homes <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition hover:border-emerald-500/40">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                <Sofa className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-white">Interior Design Lead Filter</h3>
              <p className="mt-2 text-sm text-slate-400">
                Pre-qualifies homeowners based on flat/villa size, budget range, and timeline before they ever land in your WhatsApp chat.
              </p>
              <Link
                href="/demo-interiors"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-400 hover:text-teal-300"
              >
                Open /demo-interiors <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Why Agencies Switch to LeadFilter
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Everything you need to turn cold ad clicks into high-intent WhatsApp conversations.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Filter,
                title: 'Smart Budget Filtering',
                desc: 'Only serious prospects who match your minimum price range proceed to message you on WhatsApp.',
              },
              {
                icon: FileText,
                title: 'Instant PDF Brochure',
                desc: 'Automatically deliver project brochures, floor plans, or rate cards right after lead submission.',
              },
              {
                icon: BarChart3,
                title: 'Meta Pixel Hot-Lead Tracking',
                desc: 'Train your Instagram & Facebook Ads algorithm with real qualified leads instead of junk clicks.',
              },
              {
                icon: ShieldCheck,
                title: 'Clean Lead Dashboard',
                desc: 'View every enquiry in one place, update lead status, add notes, and manage your catalog easily.',
              },
              {
                icon: MessageCircle,
                title: 'WhatsApp-First Flow',
                desc: 'Designed for how real estate & interior deals actually close—fast, mobile-friendly, and WhatsApp-ready.',
              },
              {
                icon: Zap,
                title: 'Launch in Under 10 Minutes',
                desc: 'No coding required. Plug your LeadFilter link into your Meta Ads or Instagram Auto-DM and go live.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-slate-800/80 bg-slate-900/30 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Choose a plan that fits your lead volume. Save 2 months with yearly billing.
            </p>

            {/* Billing Toggle */}
            <div className="mt-6 inline-flex items-center rounded-full border border-slate-800 bg-slate-950 p-1">
              <button
                onClick={() => setBilling('monthly')}
                className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${
                  billing === 'monthly'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling('yearly')}
                className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${
                  billing === 'yearly'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Yearly <span className="ml-1 text-xs opacity-80">(2 Months Free)</span>
              </button>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 ${
                  plan.highlighted
                    ? 'border-emerald-500/60 bg-slate-900 shadow-xl shadow-emerald-500/10'
                    : 'border-slate-800 bg-slate-950'
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-bold text-slate-950">
                    Most Popular
                  </span>
                )}

                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <p className="mt-1.5 text-sm text-slate-400">{plan.desc}</p>

                <div className="mt-6">
                  <span className="text-4xl font-extrabold text-white">
                    {billing === 'monthly' ? plan.monthly : plan.yearly}
                  </span>
                  <span className="ml-1.5 text-sm text-slate-400">
                    /{billing === 'monthly' ? 'month' : 'year'}
                  </span>
                  {billing === 'yearly' && (
                    <p className="mt-1 text-xs font-medium text-emerald-400">
                      {plan.yearlyNote}
                    </p>
                  )}
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-300">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={getWhatsAppUrl(plan.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    plan.highlighted
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'border border-slate-700 bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" />
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 px-4 py-8 text-center text-sm text-slate-500">
        <p>© {new Date().getFullYear()} LeadFilter. Built for high-converting ad campaigns.</p>
      </footer>
    </div>
  );
}