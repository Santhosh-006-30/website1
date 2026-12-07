import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  adminGetMeeting,
  adminCreateMeeting,
  adminUpdateMeeting,
} from '../../services/meetings';
import { uploadMeetingMinutes } from '../../services/storage';
import type { MeetingMode, MeetingStatus, MeetingType } from '../../types/supabase';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-100 placeholder-slate-500 bg-white/5 border border-white/10 outline-none focus:border-[#C9A961]';

export const MeetingForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isNew = !id;
  const navigate = useNavigate();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [form, setForm] = useState({
    type: 'BOD' as MeetingType,
    title: '',
    meeting_date: '',
    start_time: '',
    end_time: '',
    mode: 'In person' as MeetingMode,
    venue: '',
    meeting_link: '',
    agenda: '',
    minutes_file_url: '',
    minutes_storage_path: '',
    minutes_public: false,
    status: 'upcoming' as MeetingStatus,
  });

  useEffect(() => {
    if (!isNew && id) {
      adminGetMeeting(id)
        .then((m) => {
          if (m) {
            setForm({
              type: m.type,
              title: m.title,
              meeting_date: m.meeting_date,
              start_time: m.start_time ?? '',
              end_time: m.end_time ?? '',
              mode: m.mode,
              venue: m.venue ?? '',
              meeting_link: m.meeting_link ?? '',
              agenda: m.agenda ?? '',
              minutes_file_url: m.minutes_file_url ?? '',
              minutes_storage_path: m.minutes_storage_path ?? '',
              minutes_public: Boolean(m.minutes_public),
              status: m.status,
            });
          } else {
            toast.error('Meeting not found.');
            navigate('/admin/meetings');
          }
        })
        .catch(() => {
          toast.error('Failed to load meeting.');
          navigate('/admin/meetings');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isNew, navigate]);

  const handleMinutesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const result = await uploadMeetingMinutes(id || 'general', file);
      setForm((prev) => ({
        ...prev,
        minutes_file_url: result.url,
        minutes_storage_path: result.storagePath,
      }));
      toast.success('Minutes PDF uploaded');
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload minutes PDF');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Meeting title is required.');
      return;
    }
    if (!form.meeting_date) {
      toast.error('Meeting date is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type: form.type,
        title: form.title.trim(),
        meeting_date: form.meeting_date,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        mode: form.mode,
        venue: form.venue.trim() || null,
        meeting_link: form.meeting_link.trim() || null,
        agenda: form.agenda.trim() || null,
        minutes_file_url: form.minutes_file_url.trim() || null,
        minutes_storage_path: form.minutes_storage_path.trim() || null,
        minutes_public: form.minutes_public,
        status: form.status,
        created_by: null,
        updated_by: null,
      };

      if (isNew) {
        await adminCreateMeeting(payload);
        toast.success('Meeting created.');
      } else if (id) {
        await adminUpdateMeeting(id, payload);
        toast.success('Meeting updated.');
      }
      navigate('/admin/meetings');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save meeting.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[360px]">
        <Loader2 className="w-8 h-8 text-[#C9A961] animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/admin/meetings')}
          className="p-2 text-slate-400 hover:text-white hover:bg-white/8 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-100">
            {isNew ? 'New Meeting' : 'Edit Meeting'}
          </h1>
          <p className="text-sm text-slate-400">
            Manage club meeting details, agenda, and optional public minutes PDF
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#C9A961] hover:bg-[#A88842] text-[#07111F] disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving…' : 'Save Meeting'}</span>
        </button>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Meeting Type <span className="text-red-400">*</span>
            </label>
            <select
              className={inputCls}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as MeetingType })}
            >
              <option value="BOD">BOD</option>
              <option value="General Body">General Body</option>
              <option value="District">District</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Status <span className="text-red-400">*</span>
            </label>
            <select
              className={inputCls}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as MeetingStatus })}
            >
              <option value="upcoming">Upcoming</option>
              <option value="held">Held</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              className={inputCls}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Monthly BOD Meeting — August 2026"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Date <span className="text-red-400">*</span>
            </label>
            <input
              type="date"
              required
              className={inputCls}
              value={form.meeting_date}
              onChange={(e) => setForm({ ...form, meeting_date: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Mode <span className="text-red-400">*</span>
            </label>
            <select
              className={inputCls}
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value as MeetingMode })}
            >
              <option value="In person">In person</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Start Time
            </label>
            <input
              type="time"
              className={inputCls}
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              End Time
            </label>
            <input
              type="time"
              className={inputCls}
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Venue
            </label>
            <input
              type="text"
              className={inputCls}
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="e.g. Texcity Hall, Coimbatore"
            />
          </div>

          {(form.mode === 'Online' || form.mode === 'Hybrid') && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Meeting Link (shown when Online / Hybrid)
              </label>
              <input
                type="text"
                className={inputCls}
                value={form.meeting_link}
                onChange={(e) => setForm({ ...form, meeting_link: e.target.value })}
                placeholder="https://meet.google.com/..."
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Agenda
            </label>
            <textarea
              rows={4}
              className={inputCls}
              value={form.agenda}
              onChange={(e) => setForm({ ...form, agenda: e.target.value })}
              placeholder="Key discussion items and action points..."
            />
          </div>

          {/* Minutes PDF Upload */}
          <div className="md:col-span-2 pt-4 border-t border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#C9A961]" />
                  <span>Meeting Minutes (PDF)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Upload PDF minutes to Supabase Storage. Keep private unless toggled public.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingPdf ? 'Uploading…' : 'Upload PDF'}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleMinutesUpload}
                  disabled={uploadingPdf}
                  className="sr-only"
                />
              </label>
            </div>

            <input
              type="text"
              className={inputCls}
              value={form.minutes_file_url}
              onChange={(e) => setForm({ ...form, minutes_file_url: e.target.value })}
              placeholder="Or paste public PDF URL"
            />

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.minutes_public}
                onChange={(e) => setForm({ ...form, minutes_public: e.target.checked })}
                className="w-4 h-4 accent-[#C9A961]"
              />
              <span className="text-sm text-slate-300">
                Make minutes publicly downloadable on Events → Meetings tab (default off)
              </span>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
};
