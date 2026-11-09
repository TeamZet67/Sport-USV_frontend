import type {
  Facility,
  FacilityFilters,
  FacilityInput,
} from '../types/facility';
import { httpClient } from './httpClient';

const FACILITIES_PATH = '/facilities';

/**
 * Fetches the facilities, optionally filtered by type and status.
 *
 * @param filters Optional `type` and `active` filters.
 * @return The facilities ordered by id.
 */
export async function getFacilities(
  filters: FacilityFilters = {},
): Promise<Facility[]> {
  const response = await httpClient.get<Facility[]>(FACILITIES_PATH, {
    params: filters,
  });
  return response.data;
}

/**
 * Fetches a single facility.
 *
 * @param id The facility id.
 * @return The facility.
 */
export async function getFacility(id: number): Promise<Facility> {
  const response = await httpClient.get<Facility>(`${FACILITIES_PATH}/${id}`);
  return response.data;
}

/**
 * Creates a new facility.
 *
 * @param input The facility data.
 * @return The created facility, including its id.
 */
export async function createFacility(input: FacilityInput): Promise<Facility> {
  const response = await httpClient.post<Facility>(FACILITIES_PATH, input);
  return response.data;
}

/**
 * Replaces the data of an existing facility.
 *
 * @param id The facility id.
 * @param input The new facility data.
 * @return The updated facility.
 */
export async function updateFacility(
  id: number,
  input: FacilityInput,
): Promise<Facility> {
  const response = await httpClient.put<Facility>(
    `${FACILITIES_PATH}/${id}`,
    input,
  );
  return response.data;
}

/**
 * Deletes a facility.
 *
 * @param id The facility id.
 */
export async function deleteFacility(id: number): Promise<void> {
  await httpClient.delete(`${FACILITIES_PATH}/${id}`);
}
