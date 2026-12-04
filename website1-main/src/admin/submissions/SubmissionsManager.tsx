import React, { useState, useEffect, useCallback } from 'react';
import { Inbox, Mail, Phone, Trash2, Building2, UserCheck, MessageSquare } from 'lucide-react';
import {
  adminGetJoinSubmissions,
  adminUpdateJoinSubmissionStatus,
  adminDeleteJoinSubmission,
  adminGetContactSubmissions,
  adminUpdateContactSubmissionStatus,
  adminDeleteContactSubmission,
} from '../../services/submissions';
import type {
  ContactSubmission,
  ContactSubmissionStatus,
  JoinSubmission,
  JoinSubmissionStatus,
} from '../../types/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { TableSkeleton } from '../shared/LoadingSpinner';
import { EmptyState } from '../shared/EmptyState';
import { showToast } from '../shared/Toast';

type InboxTab = 'join' | 'contact';

export const SubmissionsManager: React.FC = () => {
  const { canWrite, canDelete } = useAuth();
  const [tab, setTab] = useState<InboxTab>('join');
  const [loading, setLoading] = useState(true);
  const [joinItems, setJoinItems] = useState<JoinSubmission[]>([]);
  const [contactItems, setContactItems] = useState<ContactSubmission[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: InboxTab; id: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [joins, contacts] = await Promise.all([
        adminGetJoinSubmissions(),
        adminGetContactSubmissions(),
      ]);
      setJoinItems(joins);
      setContactItems(contacts);
    } catch (err: any) {
      showToast.error(err.message || 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleJoinStatus = async (id: string, status: JoinSubmissionStatus) => {
    try {
      await adminUpdateJoinSubmissionStatus(id, status);
      setJoinItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      showToast.success('Application status updated');
    } catch (err: any) {
      showToast.error(err.message || 'Failed to update status');
    }
  };

  const handleContactStatus = async (id: string, status: ContactSubmissionStatus) => {
    try {
      await adminUpdateContactSubmissionStatus(id, status);
      setContactItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      showToast.success('Message status updated');
    } catch (err: any) {
      showToast.error(err.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'join') {
        await adminDeleteJoinSubmission(deleteTarget.id);
        setJoinItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      } else {
        await adminDeleteContactSubmission(deleteTarget.id);
        setContactItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      }
      setDeleteTarget(null);
      showToast.success('Submission deleted');
    } catch (err: any) {
      showToast.error(err.message || 'Failed to delete submission');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Submissions Inbox</h1>
          <p className="text-sm text-slate-400">
            Review member/volunteer join applications and public contact inquiries from Supabase.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('join')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              tab === 'join'
                ? 'bg-[#D7B65A] text-[#07111F]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Join Applications ({joinItems.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('contact')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              tab === 'contact'
                ? 'bg-[#D7B65A] text-[#07111F]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Contact Messages ({contactItems.length})</span>
          </button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : tab === 'join' ? (
        joinItems.length === 0 ? (
          <EmptyState
            icon={<Inbox className="w-8 h-8 text-slate-500" />}
            title="No join applications yet"
            description="Applications submitted via the Home or /join page will appear here."
          />
        ) : (
          <div className="space-y-4">
            {joinItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl p-5 bg-[#0c192e]/80 border border-white/10 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase bg-[#D7B65A]/15 text-[#D7B65A] border border-[#D7B65A]/30">
                      {item.role_type}
                    </span>
                    <h3 className="text-base font-semibold text-slate-100">{item.full_name}</h3>
                    <span className="text-xs text-slate-500">
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Application status"
                      value={item.status}
                      disabled={!canWrite}
                      onChange={(e) =>
                        void handleJoinStatus(item.id, e.target.value as JoinSubmissionStatus)
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#07111F] border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-[#D7B65A]"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="accepted">Accepted</option>
                      <option value="archived">Archived</option>
                    </select>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ kind: 'join', id: item.id })}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        title="Delete application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                  <a href={`mailto:${item.email}`} className="flex items-center gap-1.5 hover:text-[#D7B65A]">
                    <Mail className="w-3.5 h-3.5 text-[#D7B65A]" />
                    {item.email}
                  </a>
                  <a href={`tel:${item.phone}`} className="flex items-center gap-1.5 hover:text-[#D7B65A]">
                    <Phone className="w-3.5 h-3.5 text-[#D7B65A]" />
                    {item.phone}
                  </a>
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#D7B65A]" />
                    {item.organization}
                  </span>
                </div>

                <p className="text-xs text-[#D7B65A]">Interest: {item.interest_area}</p>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {item.motivation}
                </p>
              </div>
            ))}
          </div>
        )
      ) : contactItems.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="w-8 h-8 text-slate-500" />}
          title="No contact messages yet"
          description="Inquiries submitted from the /contact page will appear here."
        />
      ) : (
        <div className="space-y-4">
          {contactItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl p-5 bg-[#0c192e]/80 border border-white/10 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-base font-semibold text-slate-100">
                    {item.subject || 'General Inquiry'} — {item.full_name}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <a href={`mailto:${item.email}`} className="hover:text-[#D7B65A]">
                      {item.email}
                    </a>
                    <span>·</span>
                    <span>{new Date(item.created_at).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Message status"
                    value={item.status}
                    disabled={!canWrite}
                    onChange={(e) =>
                      void handleContactStatus(item.id, e.target.value as ContactSubmissionStatus)
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#07111F] border border-white/15 text-xs text-slate-200 focus:outline-none focus:border-[#D7B65A]"
                  >
                    <option value="new">New</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ kind: 'contact', id: item.id })}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                      title="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Submission?"
        message="This permanently removes the selected record from Supabase."
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
};
