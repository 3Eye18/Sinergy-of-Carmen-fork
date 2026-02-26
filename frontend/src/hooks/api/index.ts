// API hooks using React Query

import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { getFriendlyErrorMessage } from '@/utils/errorHandler';
import { useNotification } from '@/contexts/NotificationContext';
import type { Page, Identity, SearchQueryParams } from '@/types';

// Query keys
export const queryKeys = {
  gifts: ['gifts'] as const,
  images: ['images'] as const,
  identities: ['identities'] as const,
  giftById: (id: string) => ['gifts', id] as const,
  imageById: (id: string) => ['images', id] as const,
  identityById: (id: string) => ['identities', id] as const,
  identitiesSearch: (params: SearchQueryParams) =>
    ['identities', 'search', params] as const,
  identitiesByName: (name: string) => ['identities', 'byName', name] as const,
  identitiesSections: ['identities', 'sections'] as const,
  identitySection: (name: string) => ['identities', 'section', name] as const,
};

// Gifts API hooks
export function useGifts() {
  return useQuery({
    queryKey: queryKeys.gifts,
    queryFn: () => apiService.get('/api/gift/synergy'),
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes - cache for 10 minutes (formerly cacheTime)
    meta: {
      errorMessage: 'Failed to fetch gifts',
    },
  });
}

export function useGiftById(id: string) {
  return useQuery({
    queryKey: queryKeys.giftById(id),
    queryFn: () => apiService.get(`/api/gift/synergy/${id}`),
    enabled: !!id,
    meta: {
      errorMessage: 'Failed to fetch gift',
    },
  });
}

// Images API hooks
export function useImages() {
  return useQuery({
    queryKey: queryKeys.images,
    queryFn: () => apiService.get('/api/images'),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    meta: {
      errorMessage: 'Failed to fetch images',
    },
  });
}

export function useImageById(id: string) {
  return useQuery({
    queryKey: queryKeys.imageById(id),
    queryFn: () => apiService.get(`/api/images/${id}`),
    enabled: !!id,
    meta: {
      errorMessage: 'Failed to fetch image',
    },
  });
}

// Mutation hooks
export function useCreateGift() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiService.post('/api/gift/synergy', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gifts });
      showSuccess('Gift created successfully');
    },
    onError: (error: unknown) => {
      const friendlyMessage = getFriendlyErrorMessage(error);
      showError(friendlyMessage);
    },
  });
}

export function useUpdateGift() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      apiService.put(`/api/gift/synergy/${id}`, data),
    onSuccess: (
      _result: unknown,
      { id }: { id: string; data: Record<string, unknown> }
    ) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gifts });
      queryClient.invalidateQueries({ queryKey: queryKeys.giftById(id) });
      showSuccess('Gift updated successfully');
    },
    onError: (error: unknown) => {
      const friendlyMessage = getFriendlyErrorMessage(error);
      showError(friendlyMessage);
    },
  });
}

export function useDeleteGift() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (id: string) => apiService.delete(`/api/gift/synergy/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gifts });
      showSuccess('Gift deleted successfully');
    },
    onError: (error: unknown) => {
      const friendlyMessage = getFriendlyErrorMessage(error);
      showError(friendlyMessage);
    },
  });
}

// Image mutations
export function useUploadImage() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (formData: FormData) =>
      apiService.post('/api/images/upload', formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.images });
      showSuccess('Image uploaded successfully');
    },
    onError: (error: unknown) => {
      const friendlyMessage = getFriendlyErrorMessage(error);
      showError(friendlyMessage);
    },
  });
}

export function useDeleteImage() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (id: string) => apiService.delete(`/api/images/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.images });
      showSuccess('Image deleted successfully');
    },
    onError: (error: unknown) => {
      const friendlyMessage = getFriendlyErrorMessage(error);
      showError(friendlyMessage);
    },
  });
}

// Identities API hooks
export function useIdentities(params: SearchQueryParams = {}) {
  return useInfiniteQuery<Page<Identity>>({
    queryKey: queryKeys.identitiesSearch(params),
    queryFn: ({ pageParam = 1 }) => {
      const queryParams = {
        page: pageParam,
        perPage: params.perPage || 20,
        ...(params.filter && { filter: params.filter }),
        ...(params.sort && { sort: params.sort }),
        // Skip total count for better performance when not needed
        skipTotal: params.skipTotal || false,
      };
      return apiService.get<Page<Identity>>('/api/identities', queryParams);
    },
    getNextPageParam: (lastPage: Page<Identity>) => {
      // Return next page number if there are more pages
      if (lastPage.page < lastPage.totalPages) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 2 * 60 * 1000, // 2 minutes - list data changes more frequently
    gcTime: 5 * 60 * 1000, // 5 minutes
    meta: {
      errorMessage: 'Failed to fetch identities',
    },
  });
}

export function useIdentityById(id: string) {
  return useQuery({
    queryKey: queryKeys.identityById(id),
    queryFn: () => apiService.get<Identity>('/api/identity', { id }),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes - identity data changes rarely
    gcTime: 30 * 60 * 1000, // 30 minutes - cache longer for identity details
    meta: {
      errorMessage: 'Failed to fetch identity',
    },
  });
}

export function useIdentitiesSections() {
  return useQuery<string[]>({
    queryKey: queryKeys.identitiesSections,
    queryFn: () => apiService.get<string[]>('/api/identities/sections'),
    staleTime: 24 * 60 * 60 * 1000, // 1 day
    gcTime: 2 * 24 * 60 * 60 * 1000, // 2 days
    meta: {
      errorMessage: 'Failed to fetch identity sections',
    },
  });
}

export function useIdentitiesByName(
  name: string,
  options: { enabled?: boolean } = {}
) {
  return useInfiniteQuery<Page<Identity>>({
    queryKey: queryKeys.identitySection(name),
    queryFn: ({ pageParam = 1 }) => {
      return apiService.get<Page<Identity>>(
        `/api/identities/sections/${encodeURIComponent(name)}`,
        {
          page: pageParam,
          perPage: 20,
          sort: 'rarity:desc',
        }
      );
    },
    enabled: options.enabled ?? !!name,
    getNextPageParam: (lastPage: Page<Identity>) => {
      if (lastPage.page < lastPage.totalPages) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes - matches backend cache
    gcTime: 10 * 60 * 1000, // 10 minutes
    meta: {
      errorMessage: 'Failed to fetch identities by name',
    },
  });
}
