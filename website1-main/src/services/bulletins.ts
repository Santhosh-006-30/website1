import { supabase } from '../lib/supabase';
import {
  BULLETIN_TENURES,
  DEFAULT_BULLETINS,
  type BulletinEdition,
} from '../data/bulletins';
import { adminUpsertContent, getWebsiteContent } from './content';

const CONTENT_SECTION = 'bulletins';
const CONTENT_KEY = 'catalog_v1';

function parseCatalog(raw?: string): BulletinEdition[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (item): item is BulletinEdition =>
        Boolean(item && typeof item === 'object' && item.id && item.title && item.tenure)
    );
  } catch {
    return null;
  }
}

/**
 * Load published bulletins for public display, with automatic fallback to DEFAULT_BULLETINS.
 */
export async function getPublishedBulletins(): Promise<BulletinEdition[]> {
  try {
    if (supabase) {
      const content = await getWebsiteContent(CONTENT_SECTION);
      const custom = parseCatalog(content[CONTENT_KEY]);
      if (custom && custom.length > 0) {
        return custom.filter((b) => b.published !== false);
      }
    }
  } catch {
    // Fallback gracefully to bundled catalog
  }
  return DEFAULT_BULLETINS.filter((b) => b.published !== false);
}

/**
 * Load full bulletin catalog (including drafts) for the Admin CMS.
 */
export async function adminGetBulletins(): Promise<BulletinEdition[]> {
  try {
    if (supabase) {
      const content = await getWebsiteContent(CONTENT_SECTION);
      const custom = parseCatalog(content[CONTENT_KEY]);
      if (custom && custom.length > 0) {
        return custom;
      }
    }
  } catch {
    // Fallback
  }
  return DEFAULT_BULLETINS;
}

/**
 * Persist updated bulletin catalog to website_content (`bulletins` / `catalog_v1`).
 */
export async function adminSaveBulletins(bulletins: BulletinEdition[]): Promise<BulletinEdition[]> {
  await adminUpsertContent(
    CONTENT_SECTION,
    CONTENT_KEY,
    JSON.stringify(bulletins),
    { count: bulletins.length, tenures: BULLETIN_TENURES.map((t) => t.id) }
  );
  return bulletins;
}
