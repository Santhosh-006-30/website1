import React, { useState, useEffect, useCallback } from 'react';
import {
  Handshake,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  X,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import {
  adminGetPartners,
  adminCreatePartner,
  adminUpdatePartner,
  adminDeletePartner,
  type PartnerPayload,
} from '../../services/partners';
import { uploadImage, validateImageFile } from '../../services/storage';
import type { Partner, PartnerCategory } from '../../types/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { TableSkeleton } from '../shared/LoadingSpinner';
import { EmptyState } from '../shared/EmptyState';
import { showToast } from '../shared/Toast';

const CATEGORIES: PartnerCategory[] = [
  'NGO',
  'Community Partner',
  'Rotary & District',
  'Club Partner',
];

interface FormState {
  name: string;
  category: PartnerCategory;
  logo_url: string;
  storage_path: string | null;
  website_url: string;
  display_order: number;
  published: boolean;
}

const EMPTY_FORM: FormState = {
  name: '',
  category: 'NGO',
  logo_url: '',
  storage_path: null,
  website_url: '',
  display_order: 1,
  published: true,
};

export const PartnersManager: React.FC = () => {
  const { canWrite, canDelete } = useAuth();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Partner | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPartners = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminGetPartners();
      setPartners(data);
    } catch (err: any) {
      showToast.error(err.message || 'Failed to load partners');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPartners();
  }, [loadPartners]);

  const openCreate = () => {
    const nextOrder =
      partners.length > 0 ? Math.max(...partners.map((p) => p.display_order || 0)) + 1 : 1;
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: nextOrder });
    setFormOpen(true);
  };

  const openEdit = (partner: Partner) => {
    setEditingId(partner.id);
    setForm({
      name: partner.name,
      category: partner.category,
      logo_url: partner.logo_url ?? '',
      storage_path: partner.storage_path ?? null,
      website_url: partner.website_url ?? '',
      display_order: partner.display_order ?? 0,
      published: partner.published,
    });
    setFormOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    const validationErr = validateImageFile(file);
    if (validationErr) {
      showToast.error(validationErr);
      return;
    }
    setUploading(true);
    try {
      const entityKey = editingId ?? `partner-${Date.now()}`;
      const res = await uploadImage('partner-logos', entityKey, file);
      setForm((prev) => ({
        ...prev,
        logo_url: res.url,
        storage_path: res.storagePath,
      }));
      showToast.success('Logo uploaded cleanly');
    } catch (err: any) {
      showToast.error(err.message || 'Logo upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast.error('Organization / NGO name is required');
      return;
    }
    setSaving(true);
    try {
      const payload: PartnerPayload = {
        name: form.name.trim(),
        category: form.category,
        logo_url: form.logo_url.trim() || null,
        storage_path: form.storage_path,
        website_url: form.website_url.trim() || null,
        display_order: Number(form.display_order) || 0,
        published: form.published,
      };
      if (editingId) {
        const updated = await adminUpdatePartner(editingId, payload);
        setPartners((prev) =>
          prev
            .map((p) => (p.id === editingId ? updated : p))
            .sort((a, b) => a.display_order - b.display_order)
        );
        showToast.success('Partner updated');
      } else {
        const created = await adminCreatePartner(payload);
        setPartners((prev) =>
          [...prev, created].sort((a, b) => a.display_order - b.display_order)
        );
        showToast.success('Partner added');
      }
      setFormOpen(false);
      setEditingId(null);
    } catch (err: any) {
      showToast.error(err.message || 'Failed to save partner');
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (partner: Partner) => {
    if (!canWrite) return;
    try {
      const updated = await adminUpdatePartner(partner.id, { published: !partner.published });
      setPartners((prev) => prev.map((p) => (p.id === partner.id ? updated : p)));
      showToast.success(updated.published ? 'Partner visible on website' : 'Partner hidden');
    } catch (err: any) {
      showToast.error(err.message || 'Failed to toggle visibility');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminDeletePartner(deleteTarget);
      setPartners((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast.success('Partner removed');
      setDeleteTarget(null);
    } catch (err: any) {
      showToast.error(err.message || 'Failed to delete partner');
    } finally {
      setDeleting(false);
    }
  };

  const filtered =
    filterCat === 'ALL' ? partners : partners.filter((p) => p.category === filterCat);

  const ngoCount = partners.filter((p) => p.category === 'NGO').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
            <Handshake className="w-6 h-6 text-[#D7B65A]" />
            <span>NGOs &amp; Partners</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage collaborating NGOs, partner clubs, and organizations shown on the About page logo strip ({ngoCount} NGOs, {partners.length} total).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadPartners()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/6 text-xs font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          {canWrite && (
            <button
              type="button"
              onClick={openCreate}
              className="btn-liquid-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add NGO / Partner</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              filterCat === cat
                ? 'bg-[#D7B65A]/20 text-[#D7B65A] border border-[#D7B65A]/40'
                : 'bg-white/4 text-slate-400 border border-white/8 hover:text-slate-200'
            }`}
          >
            {cat === 'ALL' ? `All (${partners.length})` : `${cat} (${partners.filter((p) => p.category === cat).length})`}
          </button>
        ))}
      </div>

      {/* Create / Edit Panel */}
      {formOpen && (
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-5 border border-[#D7B65A]/30">
          <div className="flex items-center justify-between border-b border-white/8 pb-3">
            <h2 className="text-lg font-semibold text-slate-100">
              {editingId ? 'Edit NGO / Partner' : 'Add New NGO / Partner'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                NGO / Organization Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Siruthuli / No Food Waste"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-[#D7B65A]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as PartnerCategory }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-[#D7B65A]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Website URL (Optional)
              </label>
              <input
                type="text"
                value={form.website_url}
                onChange={(e) => setForm((f) => ({ ...f, website_url: e.target.value }))}
                placeholder="https://example.org"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-[#D7B65A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">Display Order</label>
                <input
                  type="number"
                  value={form.display_order}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, display_order: parseInt(e.target.value, 10) || 0 }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-white/10 text-sm text-slate-100 focus:outline-none focus:border-[#D7B65A]"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                    className="rounded border-white/20 bg-slate-900 text-[#D7B65A]"
                  />
                  <span>Visible on website</span>
                </label>
              </div>
            </div>
          </div>

          {/* Logo Upload or URL */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2 border-t border-white/8">
            <div className="md:col-span-3 flex items-center justify-center bg-white rounded-xl p-3 h-24 border border-white/15">
              {form.logo_url ? (
                <img
                  src={form.logo_url}
                  alt={form.name || 'Logo preview'}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-500 text-center">No logo selected</span>
              )}
            </div>

            <div className="md:col-span-9 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#D7B65A]/15 border border-[#D7B65A]/40 text-xs font-semibold text-[#D7B65A] hover:bg-[#D7B65A]/25 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload Logo (PNG / JPG / SVG)'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleFileUpload(f);
                    }}
                  />
                </label>
                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, logo_url: '', storage_path: null }))}
                    className="px-3 py-2 rounded-xl border border-white/10 text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    Clear Logo
                  </button>
                )}
              </div>

              <input
                type="text"
                value={form.logo_url}
                onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value }))}
                placeholder="Or paste logo URL / path (e.g. /assets/partners/siruthuli-full.svg)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900/70 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-[#D7B65A]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="btn-liquid-primary px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Partner'}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Handshake className="w-8 h-8" />}
          title="No partners in this category"
          description="Add NGOs or collaborating partner clubs with their logos to display them on the About page."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((partner) => (
            <div
              key={partner.id}
              className={`glass-card rounded-2xl p-4 flex flex-col justify-between gap-4 border ${
                partner.published ? 'border-white/10' : 'border-amber-500/30 opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="h-24 rounded-xl bg-[#FAF8F2] p-3 flex items-center justify-center border border-white/20">
                  {partner.logo_url ? (
                    <img
                      src={partner.logo_url}
                      alt={partner.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#07111F]/70">
                      <Handshake className="w-7 h-7" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider mt-1">
                        Logo pending
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#D7B65A]/15 text-[#D7B65A]">
                      {partner.category}
                    </span>
                    <span className="text-[11px] text-slate-500">Order #{partner.display_order}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100 mt-1.5 line-clamp-2">
                    {partner.name}
                  </h3>
                  {partner.website_url && (
                    <a
                      href={partner.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#D7B65A] mt-1"
                    >
                      <span className="truncate max-w-[200px]">{partner.website_url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/8">
                <button
                  type="button"
                  disabled={!canWrite}
                  onClick={() => void togglePublished(partner)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer disabled:opacity-50"
                >
                  {partner.published ? (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                      <span>Hidden</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => openEdit(partner)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#D7B65A] hover:bg-white/6 cursor-pointer"
                      aria-label={`Edit ${partner.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(partner)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      aria-label={`Delete ${partner.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Partner / NGO"
        message={`Remove "${deleteTarget?.name}" from the website partners list?`}
        confirmLabel="Delete"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
