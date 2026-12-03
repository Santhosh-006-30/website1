import { supabase } from '../lib/supabase';
import type {
  Meeting,
  MeetingStatus,
  MeetingType,
  PaginatedResult,
  PaginationOptions,
} from '../types/supabase';
import type { MeetingPublic } from '../types';
import { logAuditEvent } from './audit';

export function mapDbMeetingToPublic(m: Meeting): MeetingPublic {
  return {
    id: m.id,
    type: m.type,
    title: m.title,
    date: m.meeting_date,
    startTime: m.start_time,
    endTime: m.end_time,
    mode: m.mode,
    venue: m.venue,
    meetingLink: m.meeting_link,
    agenda: m.agenda,
    minutesFileUrl: m.minutes_public ? m.minutes_file_url : null,
    minutesPublic: Boolean(m.minutes_public),
    status: m.status,
  };
}

// ============================================================
// PUBLIC SERVICE
// ============================================================

export async function getPublishedMeetings(): Promise<MeetingPublic[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .order('meeting_date', { ascending: false });

  if (error) {
    console.warn('[meetings] getPublishedMeetings warning:', error.message);
    return [];
  }
  return (data ?? []).map((row) => mapDbMeetingToPublic(row as Meeting));
}

export async function getNextUpcomingMeeting(): Promise<MeetingPublic | null> {
  if (!supabase) return null;
  const todayStr = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('status', 'upcoming')
    .gte('meeting_date', todayStr)
    .order('meeting_date', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.warn('[meetings] getNextUpcomingMeeting warning:', error.message);
    return null;
  }
  return data ? mapDbMeetingToPublic(data as Meeting) : null;
}

// ============================================================
// ADMIN SERVICE
// ============================================================

export async function adminGetMeetings(
  options: PaginationOptions & {
    status?: MeetingStatus | 'all';
    type?: MeetingType | 'all';
    search?: string;
  }
): Promise<PaginatedResult<Meeting>> {
  if (!supabase) throw new Error('Supabase not configured');

  const { page, pageSize, status, type, search } = options;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from('meetings').select('*', { count: 'exact' });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  if (type && type !== 'all') {
    query = query.eq('type', type);
  }
  if (search) {
    query = query.ilike('title', `%${search}%`);
  }

  const { data, error, count } = await query
    .order('meeting_date', { ascending: false })
    .range(from, to);

  if (error) throw new Error(error.message);

  return {
    data: (data ?? []) as Meeting[],
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  };
}

export async function adminGetMeeting(id: string): Promise<Meeting | null> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);
  return data as Meeting;
}

export async function adminCreateMeeting(
  meetingData: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>
): Promise<Meeting> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('meetings')
    .insert([meetingData])
    .select()
    .single();
  if (error) throw new Error(error.message);
  void logAuditEvent({
    action: 'CREATE',
    entityType: 'meeting',
    entityId: data.id,
    entityName: data.title,
    metadata: { type: data.type, meeting_date: data.meeting_date },
  });
  return data as Meeting;
}

export async function adminUpdateMeeting(
  id: string,
  updates: Partial<Omit<Meeting, 'id' | 'created_at'>>
): Promise<Meeting> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('meetings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  void logAuditEvent({
    action: 'UPDATE',
    entityType: 'meeting',
    entityId: data.id,
    entityName: data.title,
    metadata: { fields: Object.keys(updates) },
  });
  return data as Meeting;
}

export async function adminDeleteMeeting(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('meetings').delete().eq('id', id);
  if (error) throw new Error(error.message);
  void logAuditEvent({
    action: 'DELETE',
    entityType: 'meeting',
    entityId: id,
  });
}

export async function adminGetMeetingStats(): Promise<{
  total: number;
  upcoming: number;
  held: number;
  nextMeeting: { title: string; meeting_date: string; start_time: string | null } | null;
}> {
  if (!supabase) return { total: 0, upcoming: 0, held: 0, nextMeeting: null };
  const todayStr = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('meetings')
    .select('title, meeting_date, start_time, status')
    .order('meeting_date', { ascending: true });

  if (error) return { total: 0, upcoming: 0, held: 0, nextMeeting: null };

  const meetings = data ?? [];
  const upcomingRows = meetings.filter(
    (m) => m.status === 'upcoming' && m.meeting_date >= todayStr
  );
  return {
    total: meetings.length,
    upcoming: upcomingRows.length,
    held: meetings.filter((m) => m.status === 'held').length,
    nextMeeting: upcomingRows[0] ?? null,
  };
}
