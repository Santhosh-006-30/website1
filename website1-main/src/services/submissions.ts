import { supabase } from '../lib/supabase';
import type {
  ContactSubmission,
  ContactSubmissionStatus,
  JoinSubmission,
  JoinSubmissionRole,
  JoinSubmissionStatus,
} from '../types/supabase';
import { logAuditEvent } from './audit';

export interface CreateJoinSubmissionInput {
  role_type: JoinSubmissionRole;
  full_name: string;
  email: string;
  phone: string;
  organization: string;
  interest_area: string;
  motivation: string;
}

export interface CreateContactSubmissionInput {
  full_name: string;
  email: string;
  subject?: string;
  message: string;
}

export async function submitJoinApplication(
  input: CreateJoinSubmissionInput
): Promise<{ savedToDb: boolean }> {
  if (!supabase) {
    return { savedToDb: false };
  }
  const { error } = await supabase.from('join_submissions').insert([
    {
      role_type: input.role_type,
      full_name: input.full_name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      organization: input.organization.trim(),
      interest_area: input.interest_area.trim(),
      motivation: input.motivation.trim(),
    },
  ]);

  if (error) {
    throw new Error(error.message || 'Could not save application');
  }
  return { savedToDb: true };
}

export async function submitContactMessage(
  input: CreateContactSubmissionInput
): Promise<{ savedToDb: boolean }> {
  if (!supabase) {
    return { savedToDb: false };
  }
  const { error } = await supabase.from('contact_submissions').insert([
    {
      full_name: input.full_name.trim(),
      email: input.email.trim(),
      subject: input.subject?.trim() || null,
      message: input.message.trim(),
    },
  ]);

  if (error) {
    throw new Error(error.message || 'Could not send message');
  }
  return { savedToDb: true };
}

// ============================================================
// ADMIN SUBMISSIONS INBOX
// ============================================================

export async function adminGetJoinSubmissions(): Promise<JoinSubmission[]> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('join_submissions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as JoinSubmission[];
}

export async function adminUpdateJoinSubmissionStatus(
  id: string,
  status: JoinSubmissionStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase
    .from('join_submissions')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
  void logAuditEvent({
    action: 'UPDATE',
    entityType: 'join_submission',
    entityId: id,
    metadata: { status },
  });
}

export async function adminDeleteJoinSubmission(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('join_submissions').delete().eq('id', id);
  if (error) throw error;
  void logAuditEvent({
    action: 'DELETE',
    entityType: 'join_submission',
    entityId: id,
  });
}

export async function adminGetContactSubmissions(): Promise<ContactSubmission[]> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('contact_submissions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContactSubmission[];
}

export async function adminUpdateContactSubmissionStatus(
  id: string,
  status: ContactSubmissionStatus
): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase
    .from('contact_submissions')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
  void logAuditEvent({
    action: 'UPDATE',
    entityType: 'contact_submission',
    entityId: id,
    metadata: { status },
  });
}

export async function adminDeleteContactSubmission(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('contact_submissions').delete().eq('id', id);
  if (error) throw error;
  void logAuditEvent({
    action: 'DELETE',
    entityType: 'contact_submission',
    entityId: id,
  });
}
