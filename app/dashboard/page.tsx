'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Flame,
  ThermometerSun,
  Phone,
  RefreshCw,
  Loader2,
  Building2,
  Users,
  LogOut,
  TrendingUp,
  Save,
  CheckCircle2,
  StickyNote,
} from 'lucide-react';

interface Lead {
  id: string;
  name: string;
  phone: string;
  budget_range: string;
  timeline: string;
  calculated_quote: number;
  lead_score: 'HOT' | 'WARM' | 'COLD';
  status: string;
  notes?: string;
  created_at: string;
  answers?: { finish?: string };
  organizations?: {
    name: string;
    business_type: string;
  };
  catalog_items?: {
    title: string;
  };
}

const CRM_STATUSES = ['New', 'Called', 'Visit Booked', 'Closed'] as const;

export default function DashboardPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'HOT' | 'WARM' | 'COLD'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Local draft notes per lead id
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function fetchLeads() {
    setLoading(true);
    setErrorMsg(null);
    const { data, error } = await supabase
      .from('leads')
      .select(`
        *,
        organizations ( name, business_type ),
        catalog_items ( title )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      const list = (data as Lead[]) || [];
      setLeads(list);
      const drafts: Record<string, string> = {};
      list.forEach((l) => {
        drafts[l.id] = l.notes || '';
      });
      setNoteDrafts(drafts);
    }
    setLoading(false);
  }

  useEffect(() => {
    async function checkSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.replace('/login');
          return;
        }
        setUserEmail(session.user.email || null);
        setCheckingAuth(false);
        fetchLeads();
      } catch {
        router.replace('/login');
      }
    }
    checkSession();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  const handleStatusChange = async (leadId: string, newStatus: string) => {
    setSavingId(leadId);
    const { error } = await supabase
      .from('leads')
      .update({ status: newStatus })
      .eq('id', leadId);

    if (error) {
      setErrorMsg(`Failed to update status: ${error.message}`);
    } else {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
      );
      setSavedId(leadId);
      setTimeout(() => setSavedId(null), 1500);
    }
    setSavingId(null);
  };

  const handleSaveNote = async (leadId: string) => {
    setSavingId(leadId);
    const noteText = noteDrafts[leadId] || '';
    const { error } = await supabase
      .from('leads')
      .update({ notes: noteText })
      .eq('id', leadId);

    if (error) {
      setErrorMsg(`Failed to save note: ${error.message}`);
    } else {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, notes: noteText } : l))
      );
      setSavedId(leadId);
      setTimeout(() => setSavedId(null), 1800);
    }
    setSavingId(null);
  };

  const formatINR = (num: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num || 0);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0E2428]">
        <Loader2 className="w-8 h-8 animate-spin text-[#C9604B]" />
      </div>
    );
  }

  const filteredLeads = leads.filter((l) => {
    const matchesScore = filter === 'ALL' || l.lead_score === filter;
    const currentStatus = l.status || 'New';
    const matchesStatus = statusFilter === 'ALL' || currentStatus === statusFilter;
    return matchesScore && matchesStatus;
  });

  const hotCount = leads.filter((l) => l.lead_score === 'HOT').length;
  const warmCount = leads.filter((l) => l.lead_score === 'WARM').length;
  const closedCount = leads.filter((l) => l.status === 'Closed').length;
  const hotRate = leads.length > 0 ? Math.round((hotCount / leads.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0E2428] text-[#FAF7F2] p-4 md:p-8 font-sans selection:bg-[#C9604B]/30">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E4047] pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#C9604B]/15 border border-[#C9604B]/40 flex items-center justify-center">
                <span className="text-[#E88C78] font-bold text-sm">L</span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-[#FAF7F2]">
                LeadFilter CRM
              </h1>
            </div>
            <p className="text-xs text-[#8FA7AB] pl-10">
              {userEmail ? `Signed in as ${userEmail}` : 'Qualified High-Ticket Inquiries'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <a
              href="/dashboard/catalog"
              className="inline-flex items-center gap-2 bg-[#1E4750] border border-[#326B78] hover:border-[#C9604B]/60 text-[#FAF7F2] text-xs font-medium px-4 py-2.5 rounded-xl transition"
            >
              Manage Catalog
            </a>
            <button
              onClick={fetchLeads}
              className="inline-flex items-center gap-2 bg-[#132F35] border border-[#224A52] hover:border-[#C9604B]/60 text-[#DCE8EA] text-xs font-medium px-4 py-2.5 rounded-xl transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#C9604B]' : ''}`} />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-[#132F35] border border-[#224A52] hover:border-[#C9604B]/50 hover:text-[#F5A897] text-[#8FA7AB] text-xs font-medium px-4 py-2.5 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </header>

        {/* Analytics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#132F35] p-5 rounded-2xl border border-[#224A52]">
            <div className="flex items-center gap-2 text-[#9BB0B4] text-xs font-medium mb-3">
              <Users className="w-4 h-4 text-[#8FA7AB]" /> Total Leads
            </div>
            <div className="text-3xl font-semibold text-[#FAF7F2] tracking-tight">
              {leads.length}
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#2B2626] to-[#132F35] p-5 rounded-2xl border border-[#C9604B]/45">
            <div className="flex items-center gap-2 text-[#F29B89] text-xs font-medium mb-3">
              <Flame className="w-4 h-4" /> HOT Leads
            </div>
            <div className="text-3xl font-semibold text-[#FAF7F2] tracking-tight">
              {hotCount}
            </div>
          </div>

          <div className="bg-[#132F35] p-5 rounded-2xl border border-[#224A52]">
            <div className="flex items-center gap-2 text-[#DFC4A6] text-xs font-medium mb-3">
              <ThermometerSun className="w-4 h-4" /> WARM Leads
            </div>
            <div className="text-3xl font-semibold text-[#FAF7F2] tracking-tight">
              {warmCount}
            </div>
          </div>

          <div className="bg-[#132F35] p-5 rounded-2xl border border-[#224A52]">
            <div className="flex items-center gap-2 text-[#92C2C7] text-xs font-medium mb-3">
              <TrendingUp className="w-4 h-4" /> Priority / Closed
            </div>
            <div className="text-3xl font-semibold text-[#FAF7F2] tracking-tight">
              {hotRate}% <span className="text-sm font-normal text-[#8FA7AB]">({closedCount} won)</span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-1.5 bg-[#132F35] p-1 rounded-xl border border-[#224A52] overflow-x-auto">
            {(['ALL', 'HOT', 'WARM', 'COLD'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  filter === tab
                    ? 'bg-[#C9604B] text-white'
                    : 'text-[#8FA7AB] hover:text-[#FAF7F2]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#132F35] border border-[#224A52] text-[#DCE8EA] text-xs font-medium rounded-xl px-3.5 py-2.5 outline-none focus:border-[#C9604B]"
            >
              <option value="ALL">All Statuses</option>
              {CRM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span className="text-xs text-[#7D999E] whitespace-nowrap">
              {filteredLeads.length} leads
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 bg-[#C9604B]/15 border border-[#C9604B]/40 rounded-xl text-sm text-[#F5A897]">
            Error: {errorMsg}
          </div>
        )}

        {/* Lead Rows with CRM Status + Notes */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-[#C9604B]" />
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="bg-[#132F35] rounded-2xl border border-[#224A52] p-14 text-center text-[#8FA7AB] text-sm">
            No matching inquiries found.
          </div>
        ) : (
          <div className="bg-[#132F35] rounded-2xl border border-[#224A52] divide-y divide-[#1E4047] overflow-hidden">
            {filteredLeads.map((lead) => {
              const badgeStyle =
                lead.lead_score === 'HOT'
                  ? 'bg-[#C9604B]/20 text-[#F5A897] border border-[#C9604B]/40'
                  : lead.lead_score === 'WARM'
                  ? 'bg-[#DFC4A6]/15 text-[#E8D0B5] border border-[#DFC4A6]/30'
                  : 'bg-[#7D999E]/15 text-[#B4C8CC] border border-[#7D999E]/25';

              const waPhone = lead.phone.replace(/\D/g, '');
              const formattedPhone =
                waPhone.length === 10 ? `91${waPhone}` : waPhone;

              const waMsg = encodeURIComponent(
                `Hi ${lead.name}, thanks for your inquiry with ${
                  lead.organizations?.name || 'us'
                } regarding "${
                  lead.catalog_items?.title || 'your requirement'
                }" (Est: ${formatINR(lead.calculated_quote)}). When is a good time to talk?`
              );

              const currentStatus = lead.status || 'New';

              return (
                <div
                  key={lead.id}
                  className="p-5 hover:bg-[#183940]/60 transition space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-semibold text-[#FAF7F2] text-base">
                          {lead.name}
                        </span>
                        <span
                          className={`text-[10px] tracking-wider uppercase font-semibold px-2.5 py-0.5 rounded-full ${badgeStyle}`}
                        >
                          {lead.lead_score}
                        </span>
                        <span className="text-xs text-[#7D999E]">
                          {new Date(lead.created_at).toLocaleDateString('en-IN')}
                        </span>
                        {savedId === lead.id && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#92C2C7]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                          </span>
                        )}
                      </div>

                      <div className="text-sm text-[#D2E1E3] flex items-center gap-2 flex-wrap">
                        <Building2 className="w-3.5 h-3.5 text-[#C9604B]" />
                        <span>{lead.catalog_items?.title || 'N/A'}</span>
                        <span className="text-[#3A656E]">•</span>
                        <span className="font-semibold text-[#FAF7F2]">
                          {formatINR(lead.calculated_quote)}
                        </span>
                        {lead.answers?.finish && (
                          <span className="capitalize text-[11px] bg-[#1E4750] text-[#D2E1E3] px-2 py-0.5 rounded-md border border-[#2C5F6A]">
                            {lead.answers.finish}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-[#8FA7AB]">
                        Timeline: <span className="text-[#C8D9DC]">{lead.timeline}</span> • Budget:{' '}
                        <span className="text-[#C8D9DC]">{lead.budget_range}</span> • Phone:{' '}
                        <span className="text-[#C8D9DC]">{lead.phone}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      <select
                        value={currentStatus}
                        disabled={savingId === lead.id}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        className="bg-[#0E2428] border border-[#2B5862] text-[#FAF7F2] text-xs font-semibold rounded-xl px-3 py-2.5 outline-none focus:border-[#C9604B]"
                      >
                        {CRM_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <a
                        href={`https://wa.me/${formattedPhone}?text=${waMsg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-[#C9604B] hover:bg-[#B24F3C] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition whitespace-nowrap shadow-sm"
                      >
                        <Phone className="w-3.5 h-3.5" /> WhatsApp Now
                      </a>
                    </div>
                  </div>

                  {/* Follow-up Note Bar */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#1E4047]/70">
                    <div className="relative flex-1">
                      <StickyNote className="w-3.5 h-3.5 text-[#7D999E] absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Add follow-up note (e.g. Called, asked for brochure on Friday)..."
                        value={noteDrafts[lead.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [lead.id]: e.target.value,
                          }))
                        }
                        className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl pl-9 pr-3.5 py-2.5 text-base sm:text-xs text-[#FAF7F2] placeholder-[#5F7B80]"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={savingId === lead.id}
                      onClick={() => handleSaveNote(lead.id)}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#1E4750] hover:bg-[#265863] border border-[#326B78] text-[#FAF7F2] text-xs font-semibold px-4 py-2.5 rounded-xl transition disabled:opacity-60 shrink-0"
                    >
                      {savingId === lead.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      Save Note
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}