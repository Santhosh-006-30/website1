import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BULLETIN_TENURES,
  type BulletinCoverPalette,
  type BulletinEdition,
} from '../../data/bulletins';
import { adminGetBulletins, adminSaveBulletins } from '../../services/bulletins';
import { uploadBulletinPdf, uploadImage, validateImageFile } from '../../services/storage';
import { useAuth } from '../../contexts/AuthContext';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { EmptyState } from '../shared/EmptyState';
import { TableSkeleton } from '../shared/LoadingSpinner';
import { showToast } from '../shared/Toast';

const PALETTES: { value: BulletinCoverPalette; label: string }[] = [
  { value: 'sapphire', label: 'Midnight Sapphire' },
  { value: 'gold', label: 'Champagne Gold' },
  { value: 'emerald', label: 'Forest Emerald' },
  { value: 'amber', label: 'Amber Sunset' },
  { value: 'crimson', label: 'Royal Crimson' },
];

const MONTHS = [
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
];

const EMPTY_FORM: BulletinEdition = {
  id: '',
  issueNumber: 'ISSUE NO. : 01',
  title: 'July Bulletin',
  themeSubtitle: '',
  month: 'July',
  year: 2026,
  tenure: BULLETIN_TENURES[0].id,
  coverImage: '',
  backdropPhoto: '/assets/events/the-one.jpg',
  accentPalette: 'sapphire',
  englishUrl: '',
  tamilUrl: '',
  editorialNote: '',
  tamilNote: '',
  highlights: [],
  editorName: 'Club Editorial & Communication Team · LIA',
  publishedDate: new Date().toISOString().slice(0, 10),
  published: true,
};

export const BulletinsManager: React.FC = () => {
  const { canWrite, canDelete } = useAuth();
  const [bulletins, setBulletins] = useState<BulletinEdition[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTenure, setFilterTenure] = useState<string>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BulletinEdition>(EMPTY_FORM);
  const [highlightsText, setHighlightsText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadingEn, setUploadingEn] = useState(false);
  const [uploadingTa, setUploadingTa] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BulletinEdition | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminGetBulletins();
      setBulletins(data);
    } catch (err: any) {
      showToast.error(err.message || 'Failed to load bulletins');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    const nextNum = bulletins.filter((b) => b.tenure === BULLETIN_TENURES[0].id).length + 1;
    setForm({
      ...EMPTY_FORM,
      id: `lia-${Date.now()}`,
      issueNumber: `ISSUE NO. : ${String(nextNum).padStart(2, '0')}`,
    });
    setHighlightsText('');
    setFormOpen(true);
  };

  const openEdit = (item: BulletinEdition) => {
    setEditingId(item.id);
    setForm({ ...item });
    setHighlightsText((item.highlights || []).join('\n'));
    setFormOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationErr = validateImageFile(file);
    if (validationErr) {
      showToast.error(validationErr);
      return;
    }
    setUploading(true);
    try {
      const res = await uploadImage('gallery-images', 'bulletins', file);
      setForm((prev) => ({ ...prev, coverImage: res.url }));
      showToast.success('Cover image uploaded');
    } catch (err: any) {
      showToast.error(err.message || 'Cover upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handlePdfUpload = async (
    lang: 'en' | 'ta',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (lang === 'en') setUploadingEn(true);
    else setUploadingTa(true);

    try {
      const entityKey = editingId || form.id || `bulletin-${Date.now()}`;
      const res = await uploadBulletinPdf(entityKey, file);
      setForm((prev) => ({
        ...prev,
        ...(lang === 'en' ? { englishUrl: res.url } : { tamilUrl: res.url }),
      }));
      showToast.success(
        `${lang === 'en' ? 'English' : 'Tamil'} bulletin PDF uploaded`
      );
    } catch (err: any) {
      showToast.error(err.message || 'Bulletin PDF upload failed');
    } finally {
      if (lang === 'en') setUploadingEn(false);
      else setUploadingTa(false);
      e.target.value = '';
    }
  };

  const handleCopyShareLink = async (item: BulletinEdition) => {
    const url = `${window.location.origin}/bulletins?tenure=${encodeURIComponent(
      item.tenure
    )}&issue=${encodeURIComponent(item.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      showToast.success('Website bulletin link copied');
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
    } catch {
      showToast.error('Could not copy link');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.month.trim()) {
      showToast.error('Title and month are required');
      return;
    }

    setSaving(true);
    try {
      const cleaned: BulletinEdition = {
        ...form,
        id: editingId || form.id || `lia-${Date.now()}`,
        title: form.title.trim(),
        themeSubtitle: form.themeSubtitle.trim(),
        coverImage: form.coverImage?.trim() || undefined,
        englishUrl: form.englishUrl?.trim() || undefined,
        tamilUrl: form.tamilUrl?.trim() || undefined,
        highlights: highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      const nextList = editingId
        ? bulletins.map((b) => (b.id === editingId ? cleaned : b))
        : [cleaned, ...bulletins];

      await adminSaveBulletins(nextList);
      setBulletins(nextList);
      setFormOpen(false);
      showToast.success(editingId ? 'Bulletin updated' : 'Bulletin added');
    } catch (err: any) {
      showToast.error(err.message || 'Failed to save bulletin');
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (item: BulletinEdition) => {
    try {
      const nextList = bulletins.map((b) =>
        b.id === item.id ? { ...b, published: !b.published } : b
      );
      await adminSaveBulletins(nextList);
      setBulletins(nextList);
      showToast.success(item.published ? 'Bulletin hidden' : 'Bulletin published');
    } catch (err: any) {
      showToast.error(err.message || 'Failed to update visibility');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const nextList = bulletins.filter((b) => b.id !== deleteTarget.id);
      await adminSaveBulletins(nextList);
      setBulletins(nextList);
      setDeleteTarget(null);
      showToast.success('Bulletin removed');
    } catch (err: any) {
      showToast.error(err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const displayed =
    filterTenure === 'ALL'
      ? bulletins
      : bulletins.filter((b) => b.tenure === filterTenure);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#D7B65A]" />
            <span>Monthly Bulletins</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage English & Tamil editions, cover artwork, and flipbook links across tenures.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium border border-white/10 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          {canWrite && (
            <>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-[#D7B65A] text-xs font-semibold border border-[#D7B65A]/40 transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Bulletin PDF</span>
              </button>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D7B65A] text-[#07111F] text-xs font-bold hover:brightness-110 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Bulletin</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tenure Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', ...BULLETIN_TENURES.map((t) => t.id)].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterTenure(t)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filterTenure === t
                ? 'bg-[#D7B65A]/20 text-[#D7B65A] border border-[#D7B65A]/40'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
            }`}
          >
            {t === 'ALL' ? 'All Tenures' : `Tenure ${t}`}
          </button>
        ))}
      </div>

      {/* Table / Grid */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-8 h-8 text-[#D7B65A]" />}
          title="No Bulletins Found"
          description="Add a monthly edition to display it on the public Bulletins showcase."
          action={
            canWrite
              ? { label: 'Add First Bulletin', onClick: openCreate }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayed.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[#0D1A30] border border-white/10 p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                {item.coverImage ? (
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-16 h-20 object-cover rounded-lg border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-20 rounded-lg bg-[#07111F] border border-[#D7B65A]/30 flex flex-col items-center justify-center text-center p-1 shrink-0">
                    <span className="text-[9px] font-bold text-[#D7B65A] uppercase">
                      {item.month.slice(0, 3)}
                    </span>
                    <span className="text-[11px] font-bold text-white">{item.year}</span>
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#D7B65A]">
                    <span>{item.tenure}</span>
                    <span>•</span>
                    <span>{item.issueNumber}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white truncate mt-0.5">
                    {item.month} {item.year} — {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {item.themeSubtitle || item.editorialNote}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      item.published
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-slate-700/60 text-slate-400'
                    }`}
                  >
                    {item.published ? 'Published' : 'Hidden'}
                  </span>
                  {item.englishUrl && (
                    <a
                      href={item.englishUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#D7B65A] hover:underline inline-flex items-center gap-1"
                    >
                      EN <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink(item)}
                    title="Copy shareable website link"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#D7B65A] cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                  </button>
                  {canWrite && (
                    <>
                      <button
                        type="button"
                        onClick={() => void togglePublished(item)}
                        title={item.published ? 'Hide bulletin' : 'Publish bulletin'}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                      >
                        {item.published ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        title="Edit bulletin"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete bulletin"
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFormOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0B172B] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">
                {editingId ? 'Edit Bulletin Edition' : 'New Bulletin Edition'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Tenure</label>
                <select
                  value={form.tenure}
                  onChange={(e) => setForm({ ...form, tenure: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                >
                  {BULLETIN_TENURES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Month</label>
                <select
                  value={form.month}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      month: e.target.value,
                      title: `${e.target.value} Bulletin`,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                >
                  {MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Year</label>
                <input
                  type="number"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: Number(e.target.value) || 2026 })}
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Bulletin Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Issue Label
                </label>
                <input
                  type="text"
                  value={form.issueNumber}
                  onChange={(e) => setForm({ ...form, issueNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Theme Subtitle
              </label>
              <input
                type="text"
                value={form.themeSubtitle}
                onChange={(e) => setForm({ ...form, themeSubtitle: e.target.value })}
                placeholder="e.g. THE ONE — 13th Installation & MAAYON Charter"
                className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-medium text-slate-300">
                    English Bulletin (PDF Upload or URL)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#D7B65A]/15 hover:bg-[#D7B65A]/25 border border-[#D7B65A]/35 text-[11px] font-semibold text-[#D7B65A] cursor-pointer">
                    <FileText className="w-3 h-3" />
                    <span>{uploadingEn ? 'Uploading...' : 'Upload PDF'}</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      disabled={uploadingEn}
                      onChange={(e) => void handlePdfUpload('en', e)}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={form.englishUrl || ''}
                  onChange={(e) => setForm({ ...form, englishUrl: e.target.value })}
                  placeholder="Upload PDF or paste PubHTML5 / PDF link"
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-medium text-slate-300">
                    Tamil Bulletin (PDF Upload or URL)
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-slate-200 cursor-pointer">
                    <FileText className="w-3 h-3" />
                    <span>{uploadingTa ? 'Uploading...' : 'Upload PDF'}</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      disabled={uploadingTa}
                      onChange={(e) => void handlePdfUpload('ta', e)}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={form.tamilUrl || ''}
                  onChange={(e) => setForm({ ...form, tamilUrl: e.target.value })}
                  placeholder="Upload PDF or paste PubHTML5 / PDF link"
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Custom Cover Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={form.coverImage || ''}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="Leave blank for auto-styled LIA cover"
                  className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#D7B65A]" />
                  <span>{uploading ? 'Uploading...' : 'Upload Cover'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={(e) => void handleCoverUpload(e)}
                    className="hidden"
                  />
                </label>
                <select
                  value={form.accentPalette}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      accentPalette: e.target.value as BulletinCoverPalette,
                    })
                  }
                  className="flex-1 px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-xs text-white"
                >
                  {PALETTES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Editorial Summary (English)
              </label>
              <textarea
                rows={2}
                value={form.editorialNote}
                onChange={(e) => setForm({ ...form, editorialNote: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/10 text-sm text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-[#D7B65A] text-[#07111F] text-xs font-bold hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Bulletin'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Bulletin"
        message={`Are you sure you want to remove "${deleteTarget?.title} (${deleteTarget?.tenure})"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
