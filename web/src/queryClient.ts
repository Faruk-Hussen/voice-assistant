import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultStaleTime: 1000 * 60 * 5,
  defaultCacheTime: 1000 * 60 * 30,
});