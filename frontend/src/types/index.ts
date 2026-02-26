// Type definitions for the application

/**
 * Embedded image structure
 */
export interface EmbeddedImage {
  src: string;
  alt: string;
}

/**
 * MinIO configuration
 */
export interface MinIOConfig {
  endpoint: string;
  bucket: string;
}

/**
 * Profile structure
 */
export interface Profile {
  name: string;
  title: string;
  desc: string;
}

/**
 * Panic structure
 */
export interface Panic {
  panic_id: number;
  name: string;
  low_morale_desc: string;
  panic_desc: string;
}

/**
 * Sin Attribute structure
 */
export interface SinAttribute {
  id: number; // SinId enum (u8)
  attr_id: string; // AttributeId enum (CRIMSON, SCARLET, AMBER, etc.)
  name?: string; // Optional Sin enum (Wrath, Lust, Sloth, etc.)
}

/**
 * Identity type structure
 */
export interface Identity {
  _id?: string;
  images: {
    'unit-profile'?: EmbeddedImage;
    skill?: EmbeddedImage[];
  };
  data: {
    id: number;
    unit_id: number;
    sinner_id: string | number;
    season_id: number;
    rarity: number;
    passives: Record<string, unknown>;
    supports: Record<string, unknown>;
    hp_base: number;
    def_base: number;
    hp_inc: number;
    def_inc: number;
    def_correction: number;
    icon: string;
    attr: SinAttribute;
    spd_min: number[];
    spd_max: number[];
    res: unknown[];
    groups: unknown[];
    stagger: number[];
    prof: Profile;
    panic: Panic;
    skills: unknown[]; // Vec<Skill> in backend
  };
  _importedAt: string; // DateTime in backend, serialized as string
  _source: string; // Required in backend
  optimized?: boolean;
}

/**
 * Pagination response structure
 */
export interface Page<T> {
  page: number;
  perPage: number;
  totalPages: number;
  totalItems: number;
  items: T[];
}

/**
 * Search query parameters
 */
export interface SearchQueryParams {
  page?: number;
  perPage?: number;
  sort?: string;
  filter?: string;
  skipTotal?: boolean;
  rarity?: number;
  seasonId?: number;
}

/**
 * Get identity ID from Identity object
 * @param identity - Identity object
 * @returns Identity ID as string
 */
interface MongoDBObjectId {
  $oid?: string;
}

export function getIdentityId(identity: Identity): string {
  // Try to get ID from _id field first, then fallback to data.id
  if (identity._id) {
    if (typeof identity._id === 'object' && identity._id !== null) {
      const objectId = identity._id as MongoDBObjectId;
      return String(objectId.$oid || JSON.stringify(identity._id));
    }
    return String(identity._id);
  }
  if (identity.data?.id) {
    return String(identity.data.id);
  }
  // Fallback to unit_id if available
  if (identity.data?.unit_id) {
    return String(identity.data.unit_id);
  }
  return 'unknown';
}
