import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchEntries } from '../api/entriesApi';

export const useEntries = (siteId: string | undefined, page: number, pageSize: number) =>
  useQuery({
    queryKey: ['entries', siteId, page, pageSize],
    queryFn: () => fetchEntries(siteId!, page, pageSize),
    enabled: !!siteId,
    placeholderData: keepPreviousData,
  });
