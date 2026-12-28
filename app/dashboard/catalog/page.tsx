'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Building2,
  Save,
  ExternalLink,
  CheckCircle2,
  MapPin,
  ToggleLeft,
  ToggleRight,
  FileText,
  Activity,
} from 'lucide-react';

interface Organization {
  id: string;
  slug: string;
  name: string;
  business_type: 'real_estate' | 'interior';
  whatsapp_number: string;
  meta_pixel_id?: string;
}

interface CatalogItem {
  id: string;
  org_id: string;
  title: string;
  description: string;
  base_price: number;
  location_or_unit: string;
  brochure_url?: string;
  is_active: boolean;
}

export default function CatalogPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [items, setItems] = useState<CatalogItem[]>([]);

  // Org settings state
  const [orgName, setOrgName] = useState('');
  const [orgWhatsapp, setOrgWhatsapp] = useState('');
  const [orgType, setOrgType] = useState<'real_estate' | 'interior'>('real_estate');
  const [metaPixelId, setMetaPixelId] = useState('');
  const [savingOrg, setSavingOrg] = useState(false);
  const [orgSavedMsg, setOrgSavedMsg] = useState<string | null>(null);

  // New item form state
  const [title, setTitle] = useState('');
  const [locationOrUnit, setLocationOrUnit] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [brochureUrl, setBrochureUrl] = useState('');
  const [description, setDescription] = useState('');
  const [addingItem, setAddingItem] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace('/login');
        return;
      }

      const { data: orgData, error } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      const list = (orgData as Organization[]) || [];
      setOrgs(list);

      if (list.length > 0) {
        selectOrg(list[0]);
      }
      setLoading(false);
    }
    init();
  }, [router]);

  async function selectOrg(org: Organization) {
    setSelectedOrg(org);
    setOrgName(org.name);
    setOrgWhatsapp(org.whatsapp_number || '');
    setOrgType(org.business_type);
    setMetaPixelId(org.meta_pixel_id || '');
    setOrgSavedMsg(null);
    setErrorMsg(null);

    const { data: itemsData, error } = await supabase
      .from('catalog_items')
      .select('*')
      .eq('org_id', org.id)
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setItems((itemsData as CatalogItem[]) || []);
    }
  }

  async function handleSaveOrg(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrg) return;
    setSavingOrg(true);
    setErrorMsg(null);
    setOrgSavedMsg(null);

    const cleanPixel = metaPixelId.replace(/\D/g, '').trim();

    const { error } = await supabase
      .from('organizations')
      .update({
        name: orgName.trim(),
        whatsapp_number: orgWhatsapp.replace(/\D/g, ''),
        business_type: orgType,
        meta_pixel_id: cleanPixel,
      })
      .eq('id', selectedOrg.id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      const updated: Organization = {
        ...selectedOrg,
        name: orgName.trim(),
        whatsapp_number: orgWhatsapp.replace(/\D/g, ''),
        business_type: orgType,
        meta_pixel_id: cleanPixel,
      };
      setSelectedOrg(updated);
      setMetaPixelId(cleanPixel);
      setOrgs((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setOrgSavedMsg('Settings saved!');
      setTimeout(() => setOrgSavedMsg(null), 3000);
    }
    setSavingOrg(false);
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrg || !title.trim() || !basePrice) return;
    setAddingItem(true);
    setErrorMsg(null);

    const priceNum = Number(basePrice);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      setErrorMsg('Please enter a valid price.');
      setAddingItem(false);
      return;
    }

    const { data, error } = await supabase
      .from('catalog_items')
      .insert({
        org_id: selectedOrg.id,
        title: title.trim(),
        location_or_unit: locationOrUnit.trim(),
        base_price: priceNum,
        brochure_url: brochureUrl.trim(),
        description: description.trim(),
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      setErrorMsg(error.message);
    } else if (data) {
      setItems((prev) => [data as CatalogItem, ...prev]);
      setTitle('');
      setLocationOrUnit('');
      setBasePrice('');
      setBrochureUrl('');
      setDescription('');
    }
    setAddingItem(false);
  }

  async function toggleItemActive(item: CatalogItem) {
    const { error } = await supabase
      .from('catalog_items')
      .update({ is_active: !item.is_active })
      .eq('id', item.id);

    if (!error) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_active: !item.is_active } : i))
      );
    }
  }

  async function handleDeleteItem(id: string) {
    const confirmDelete = window.confirm('Delete this item permanently?');
    if (!confirmDelete) return;

    const { error } = await supabase.from('catalog_items').delete().eq('id', id);
    if (error) {
      setErrorMsg(error.message);
    } else {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  }

  const formatINR = (num: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num || 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0E2428]">
        <Loader2 className="w-8 h-8 animate-spin text-[#C9604B]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E2428] text-[#FAF7F2] p-4 md:p-8 font-sans selection:bg-[#C9604B]/30">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E4047] pb-5">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="w-9 h-9 rounded-xl bg-[#132F35] border border-[#224A52] hover:border-[#C9604B]/60 flex items-center justify-center text-[#DCE8EA] transition shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-[#FAF7F2]">
                Catalog & Ads Settings
              </h1>
              <p className="text-xs text-[#8FA7AB]">
                Manage properties, brochures, WhatsApp & Meta Pixel ID
              </p>
            </div>
          </div>

          {selectedOrg && (
            <Link
              href={`/${selectedOrg.slug}`}
              target="_blank"
              className="inline-flex items-center justify-center gap-2 bg-[#132F35] border border-[#224A52] hover:border-[#C9604B]/60 text-[#DCE8EA] text-xs font-medium px-4 py-2.5 rounded-xl transition"
            >
              Preview /{selectedOrg.slug} <ExternalLink className="w-3.5 h-3.5 text-[#C9604B]" />
            </Link>
          )}
        </header>

        {/* Organization Switcher */}
        {orgs.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {orgs.map((org) => {
              const active = selectedOrg?.id === org.id;
              return (
                <button
                  key={org.id}
                  onClick={() => selectOrg(org)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                    active
                      ? 'bg-[#C9604B] border-[#C9604B] text-white'
                      : 'bg-[#132F35] border-[#224A52] text-[#B8CACC] hover:border-[#C9604B]/50'
                  }`}
                >
                  {org.name} ({org.business_type === 'interior' ? 'Interior' : 'Real Estate'})
                </button>
              );
            })}
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-[#C9604B]/15 border border-[#C9604B]/40 rounded-xl text-xs text-[#F5A897]">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Brand Settings + Add Item Form */}
          <div className="lg:col-span-5 space-y-6">
            {/* Brand & Tracking Settings Card */}
            <form
              onSubmit={handleSaveOrg}
              className="bg-[#132F35] border border-[#224A52] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#FAF7F2]">Brand & Tracking Settings</h2>
                {orgSavedMsg && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#92C2C7]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {orgSavedMsg}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1">Business Name</label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1">
                    WhatsApp Number (with country code, e.g. 919876543210)
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={orgWhatsapp}
                    onChange={(e) => setOrgWhatsapp(e.target.value)}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#C9604B]" /> Meta Pixel ID (Optional)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g. 123456789012345"
                    value={metaPixelId}
                    onChange={(e) => setMetaPixelId(e.target.value)}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80]"
                  />
                  <p className="text-[11px] text-[#7D999E] mt-1">
                    Tracks PageView & Lead events automatically on /{selectedOrg?.slug}
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1">Layout Type</label>
                  <select
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value as 'real_estate' | 'interior')}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2]"
                  >
                    <option value="real_estate">Real Estate (Standard Layout)</option>
                    <option value="interior">Interior Design (Studio Estimator)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingOrg}
                className="w-full flex items-center justify-center gap-2 bg-[#1E4750] hover:bg-[#265863] border border-[#326B78] text-[#FAF7F2] text-xs font-semibold py-3 rounded-xl transition disabled:opacity-60"
              >
                {savingOrg ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Settings
              </button>
            </form>

            {/* Add New Catalog Item Card */}
            <form
              onSubmit={handleAddItem}
              className="bg-[#132F35] border border-[#224A52] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-sm font-semibold text-[#FAF7F2] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C9604B]" /> Add New{' '}
                {orgType === 'interior' ? 'Package' : 'Property'}
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    placeholder={
                      orgType === 'interior'
                        ? 'e.g. 3BHK Full Home Interior'
                        : 'e.g. Luxury 4BHK Villa'
                    }
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#9BB0B4] mb-1">Base Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="1500000"
                      value={basePrice}
                      onChange={(e) => setBasePrice(e.target.value)}
                      className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9BB0B4] mb-1">
                      {orgType === 'interior' ? 'Unit / Sq.ft' : 'Location'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={orgType === 'interior' ? '1,600 sq.ft' : 'Kakkanad, Kochi'}
                      value={locationOrUnit}
                      onChange={(e) => setLocationOrUnit(e.target.value)}
                      className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#C9604B]" /> PDF Brochure Link (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/..."
                    value={brochureUrl}
                    onChange={(e) => setBrochureUrl(e.target.value)}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9BB0B4] mb-1">
                    Short Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Key highlights..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#0E2428] border border-[#224A52] focus:border-[#C9604B] outline-none rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#FAF7F2] placeholder-[#5F7B80]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={addingItem}
                className="w-full flex items-center justify-center gap-2 bg-[#C9604B] hover:bg-[#B24F3C] active:scale-[0.99] text-white text-xs font-semibold py-3.5 rounded-xl transition disabled:opacity-60 shadow-md"
              >
                {addingItem ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Add to Catalog
                  </>
                )}
              </button>
            </form>
          </div>

          {/* RIGHT: Existing Catalog Items List */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-[#FAF7F2] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#C9604B]" /> Active Listings ({items.length})
              </h2>
            </div>

            {items.length === 0 ? (
              <div className="bg-[#132F35] border border-[#224A52] rounded-2xl p-12 text-center text-sm text-[#8FA7AB]">
                No items yet. Add your first property or package using the form.
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`bg-[#132F35] border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                      item.is_active ? 'border-[#224A52]' : 'border-[#1B3A40] opacity-65'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-[#FAF7F2] text-sm sm:text-base">
                          {item.title}
                        </h3>
                        <span
                          className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                            item.is_active
                              ? 'bg-[#1E4F58] text-[#92C2C7]'
                              : 'bg-[#2B3739] text-[#8FA7AB]'
                          }`}
                        >
                          {item.is_active ? 'Live' : 'Hidden'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#9BB0B4] flex-wrap">
                        <span className="font-bold text-[#E88C78]">
                          {formatINR(item.base_price)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#7D999E]" />
                          {item.location_or_unit}
                        </span>
                        {item.brochure_url && (
                          <a
                            href={item.brochure_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#92C2C7] hover:underline"
                          >
                            <FileText className="w-3 h-3" /> Brochure
                          </a>
                        )}
                      </div>

                      {item.description && (
                        <p className="text-xs text-[#8FA7AB] line-clamp-2">{item.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleItemActive(item)}
                        className="inline-flex items-center gap-1.5 bg-[#0E2428] border border-[#224A52] hover:border-[#92C2C7] text-[#DCE8EA] text-xs px-3 py-2 rounded-xl transition"
                        title="Toggle visibility"
                      >
                        {item.is_active ? (
                          <ToggleRight className="w-4 h-4 text-[#92C2C7]" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-[#7D999E]" />
                        )}
                        {item.is_active ? 'Hide' : 'Show'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="inline-flex items-center justify-center bg-[#0E2428] border border-[#224A52] hover:border-[#C9604B] hover:text-[#F5A897] text-[#8FA7AB] p-2 rounded-xl transition"
                        title="Delete item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}