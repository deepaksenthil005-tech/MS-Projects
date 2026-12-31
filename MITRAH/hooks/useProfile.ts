'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { profileService } from '@/services/profile';
import { ApiError } from '@/services/api';
import { ApiResponse } from '@/types/api';
import { UpdateProfilePayload, UserProfileDto } from '@/types/profile';

/** Query-key factory for the current user's profile cache. */
export const profileKeys = {
  all: ['profile'] as const,
  me: () => [...profileKeys.all, 'me'] as const,
};

type ProfileQueryOptions = Omit<
  UseQueryOptions<ApiResponse<UserProfileDto>, ApiError, ApiResponse<UserProfileDto>>,
  'queryKey' | 'queryFn'
>;

type ProfileMutationOptions = UseMutationOptions<
  ApiResponse<UserProfileDto>,
  ApiError,
  UpdateProfilePayload | FormData
>;

/**
 * Hook to fetch the current user's profile.
 * GET /api/v1/Dashboard/me
 */
export function useMyProfile(options?: ProfileQueryOptions) {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: () => profileService.getMyProfile(),
    staleTime: 1000 * 60 * 5, // treat as fresh for 5 min
    ...options,
  });
}

/**
 * Hook to update the current user's profile.
 * PUT /api/v1/Dashboard/me
 *
 * On success the cached profile is invalidated so the page re-fetches the
 * updated data automatically.
 */
export function useUpdateProfile(options?: ProfileMutationOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload | FormData) =>
      profileService.updateMyProfile(payload),
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: profileKeys.me() });
      options?.onSuccess?.(...args);
    },
  });
}
