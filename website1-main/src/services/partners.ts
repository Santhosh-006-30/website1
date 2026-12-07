import { supabase } from '../lib/supabase';
import type { Partner, PartnerCategory } from '../types/supabase';
import type { PublicPartner } from '../data/partners';
import { getAssetUrl } from '../config/site';
import { logAuditEvent } from './audit';
import { deleteImage } from './storage';

export function mapDbPartnerToPublic(row: Partner): PublicPartner {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    logoUrl: row.logo_url ? getAssetUrl(row.logo_url) : null,
    websiteUrl: row.website_url ?? null,
    displayOrder: row.display_order ?? 0,
  };
}

export async function getPublishedPartners(): Promise<Partner[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('partners')
    .select('*')
    .eq('published', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[partners] getPublishedPartners error:', error.message);
    return [];
  }
  return data ?? [];
}

export async function adminGetPartners(): Promise<Partner[]> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('partners')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export interface PartnerPayload {
  name: string;
  category: PartnerCategory;
  logo_url: string | null;
  storage_path: string | null;
  website_url: string | null;
  display_order: number;
  published: boolean;
}

export async function adminCreatePartner(payload: PartnerPayload): Promise<Partner> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('partners')
    .insert([payload])
    .select()
    .single();

  if (error) throw new Error(error.message);

  void logAuditEvent({
    action: 'CREATE',
    entityType: 'partner',
    entityId: data.id,
    entityName: data.name,
    metadata: { category: data.category },
  });

  return data;
}

export async function adminUpdatePartner(
  id: string,
  updates: Partial<PartnerPayload>
): Promise<Partner> {
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('partners')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  void logAuditEvent({
    action: 'UPDATE',
    entityType: 'partner',
    entityId: data.id,
    entityName: data.name,
    metadata: updates,
  });

  return data;
}

export async function adminDeletePartner(partner: Partner): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');

  if (partner.storage_path) {
    await deleteImage('partner-logos', partner.storage_path).catch(() => {});
  }

  const { error } = await supabase.from('partners').delete().eq('id', partner.id);
  if (error) throw new Error(error.message);

  void logAuditEvent({
    action: 'DELETE',
    entityType: 'partner',
    entityId: partner.id,
    entityName: partner.name,
  });
}
