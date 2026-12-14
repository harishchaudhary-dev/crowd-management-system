import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchEntries } from '../api/entriesApi';

export const useEntries = (page: number, pageSize: number) =>
  useQuery({
    queryKey: ['entries', page, pageSize],
    queryFn: () => fetchEntries(page, pageSize),
    placeholderData: keepPreviousData,
  });
