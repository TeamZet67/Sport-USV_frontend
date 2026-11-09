import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createFacility,
  deleteFacility,
  getFacilities,
  getFacility,
  updateFacility,
} from '../api/facilityApi';
import type { FacilityFilters, FacilityInput } from '../types/facility';

/** Query keys used for facility data in the TanStack Query cache. */
export const facilityKeys = {
  all: ['facilities'] as const,
  /** Key for a filtered facility list. */
  list: (filters: FacilityFilters) =>
    [...facilityKeys.all, 'list', filters] as const,
  /** Key for a single facility. */
  detail: (id: number) => [...facilityKeys.all, 'detail', id] as const,
};

/**
 * Loads the facility list for the given filters.
 *
 * @param filters Optional `type` and `active` filters.
 * @return The TanStack Query result with the facilities.
 */
export function useFacilities(filters: FacilityFilters = {}) {
  return useQuery({
    queryKey: facilityKeys.list(filters),
    queryFn: () => getFacilities(filters),
  });
}

/**
 * Loads a single facility.
 *
 * @param id The facility id.
 * @return The TanStack Query result with the facility.
 */
export function useFacility(id: number) {
  return useQuery({
    queryKey: facilityKeys.detail(id),
    queryFn: () => getFacility(id),
  });
}

/**
 * Creates a facility and refreshes the cached facility data.
 *
 * @return The TanStack Query mutation.
 */
export function useCreateFacility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: FacilityInput) => createFacility(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: facilityKeys.all }),
  });
}

/** Variables for {@link useUpdateFacility}. */
export interface UpdateFacilityVariables {
  id: number;
  input: FacilityInput;
}

/**
 * Updates a facility and refreshes the cached facility data.
 *
 * @return The TanStack Query mutation.
 */
export function useUpdateFacility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: UpdateFacilityVariables) =>
      updateFacility(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: facilityKeys.all }),
  });
}

/**
 * Deletes a facility and refreshes the cached facility data.
 *
 * @return The TanStack Query mutation.
 */
export function useDeleteFacility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteFacility(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: facilityKeys.all }),
  });
}
