/** Kinds of sports facilities (OpenAPI `FacilityType`). */
export type FacilityType = 'SPORTS_FIELD' | 'POOL' | 'GYM';

/** All facility types, in display order. */
export const FACILITY_TYPES: readonly FacilityType[] = [
  'SPORTS_FIELD',
  'POOL',
  'GYM',
];

/** Romanian labels for each facility type. */
export const FACILITY_TYPE_LABELS: Readonly<Record<FacilityType, string>> = {
  SPORTS_FIELD: 'Teren de sport',
  POOL: 'Bazin',
  GYM: 'Sală de sport',
};

/** Payload for creating or updating a facility (OpenAPI `FacilityInput`). */
export interface FacilityInput {
  name: string;
  type: FacilityType;
  description?: string | null;
  location?: string | null;
  capacity: number;
  slotDurationMinutes: number;
  isActive: boolean;
  imageUrl?: string | null;
}

/** Facility returned by the API (OpenAPI `Facility`). */
export interface Facility extends FacilityInput {
  id: number;
  description: string | null;
  location: string | null;
  imageUrl: string | null;
}

/** Optional filters for the facility list. */
export interface FacilityFilters {
  type?: FacilityType;
  active?: boolean;
}
