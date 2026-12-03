import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus, Search, Edit2, Trash2, Calendar, MapPin, Video,
  FileText, ChevronLeft, ChevronRight, Lock, Unlock
} from 'lucide-react';
import {
  adminGetMeetings,
  adminDeleteMeeting,
  adminUpdateMeeting,
} from '../../services/meetings';
import type { Meeting, MeetingStatus, MeetingType } from '../../types/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { TableSkeleton } from '../shared/LoadingSpinner';
import { EmptyState } from '../shared/EmptyState';
import { showToast } from '../shared/Toast';

export const MeetingsManager: React.FC = () => {
  const navigate = useNavigate();
  const { canDelete, canWrite } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<MeetingStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<MeetingType | 'all'>('all');

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminGetMeetings({
        page: currentPage,
        pageSize,
        status: statusFilter,
        type: typeFilter,
        search: search.trim() || undefined,
      });
      setMeetings(res.data);
      setTotalCount(res.total);
      setTotalPages(res.totalPages || 1);
    } catch (err: any) {
      showToast.error(err.message || 'Failed to fetch meetings');
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, typeFilter, search]);

  useEffect(() => {
    void fetchMeetings();
  }, [fetchMeetings]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminDeleteMeeting(deleteId);
      showToast.success('Meeting deleted');
      setDeleteId(null);
      void fetchMeetings();
    } catch (err: any) {
      showToast.error(err.message || 'Failed to delete meeting');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleMinutesPublic = async (m: Meeting) => {
    try {
      await adminUpdateMeeting(m.id, { minutes_public: !m.minutes_public });
      showToast.success(
        m.minutes_public ? 'Minutes set to private' : 'Minutes published publicly'
      );
      void fetchMeetings();
    } catch (err: any) {
      showToast.error(err.message || 'Failed to update visibility');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Calendar className="w-7 h-7 text-[#C9A961]" />
            Meetings &amp; Minutes
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Schedule BOD, General Body, and District meetings and manage public minutes PDFs
          </p>
        </div>

        {canWrite && (
          <Link
            to="/admin/meetings/new"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-[#C9A961] hover:bg-[#A88842] text-[#07111F] transition-colors w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            Add Meeting
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCurrentPage(1);
            void fetchMeetings();
          }}
          className="relative w-full md:w-80"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search meeting title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#07111F]/80 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#C9A961]"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as MeetingType | 'all');
              setCurrentPage(1);
            }}
            className="bg-[#07111F]/80 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C9A961]"
          >
            <option value="all">All Types</option>
            <option value="BOD">BOD</option>
            <option value="General Body">General Body</option>
            <option value="District">District</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as MeetingStatus | 'all');
              setCurrentPage(1);
            }}
            className="bg-[#07111F]/80 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C9A961]"
          >
            <option value="all">All Statuses</option>
            <option value="upcoming">Upcoming</option>
            <option value="held">Held</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6">
            <TableSkeleton rows={5} />
          </div>
        ) : meetings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No meetings scheduled"
            description="Create a BOD, General Body, or District meeting to display it on the website."
            actionLabel={canWrite ? 'Add Meeting' : undefined}
            onAction={canWrite ? () => navigate('/admin/meetings/new') : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-[#07111F]/70 text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Meeting</th>
                  <th className="py-3.5 px-4 font-semibold">Type</th>
                  <th className="py-3.5 px-4 font-semibold">Date &amp; Time</th>
                  <th className="py-3.5 px-4 font-semibold">Mode / Venue</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Minutes</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {meetings.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-4 px-4">
                      <Link
                        to={`/admin/meetings/${m.id}/edit`}
                        className="font-semibold text-white hover:text-[#C9A961] transition-colors"
                      >
                        {m.title}
                      </Link>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap text-xs text-[#C9A961] font-medium">
                      {m.type}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-300">
                      <div>{m.meeting_date}</div>
                      {(m.start_time || m.end_time) && (
                        <div className="text-slate-500">
                          {[m.start_time, m.end_time].filter(Boolean).join(' – ')}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        {m.mode === 'Online' ? (
                          <Video className="w-3.5 h-3.5 text-[#C9A961]" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-[#C9A961]" />
                        )}
                        <span>{m.mode}</span>
                      </div>
                      {m.venue && <div className="text-slate-500 truncate max-w-[180px]">{m.venue}</div>}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                          m.status === 'upcoming'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : m.status === 'held'
                            ? 'bg-slate-500/10 text-slate-300 border-slate-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {m.minutes_file_url ? (
                        <button
                          type="button"
                          onClick={() => handleToggleMinutesPublic(m)}
                          disabled={!canWrite}
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border cursor-pointer ${
                            m.minutes_public
                              ? 'bg-[#C9A961]/15 text-[#C9A961] border-[#C9A961]/30'
                              : 'bg-white/5 text-slate-400 border-white/10'
                          }`}
                          title="Toggle public visibility of minutes PDF"
                        >
                          {m.minutes_public ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                          <span>{m.minutes_public ? 'Public PDF' : 'Private PDF'}</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                          <FileText className="w-3 h-3" /> None
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {canWrite && (
                          <Link
                            to={`/admin/meetings/${m.id}/edit`}
                            title="Edit"
                            className="p-1.5 text-slate-400 hover:text-[#C9A961] hover:bg-white/10 rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteId(m.id)}
                            title="Delete"
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-white/10 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && meetings.length > 0 && (
          <div className="py-3.5 px-4 bg-[#07111F]/50 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-white/10 bg-white/5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-white/10 bg-white/5 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete Meeting"
        message="Are you sure you want to delete this meeting? This action cannot be undone."
        confirmLabel="Delete Meeting"
        confirmVariant="danger"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
