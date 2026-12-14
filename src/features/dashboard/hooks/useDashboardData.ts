import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { todayRange, yesterdayRange } from '@/utils/dates';
import { fetchDemographics, fetchDwell, fetchFootfall, fetchOccupancy } from '../api/analyticsApi';

export function useDashboardData(siteId: string | undefined) {
  // Ranges are computed once per mount so query keys stay stable.
  const today = useRangeMemo(todayRange);
  const yesterday = useRangeMemo(yesterdayRange);

  const enabled = !!siteId;
  const sid = siteId ?? '';
  const footfall = useQuery({ queryKey: ['footfall', sid, today], queryFn: () => fetchFootfall(today, sid), enabled });
  const footfallPrev = useQuery({ queryKey: ['footfall', sid, yesterday], queryFn: () => fetchFootfall(yesterday, sid), enabled });
  const dwell = useQuery({ queryKey: ['dwell', sid, today], queryFn: () => fetchDwell(today, sid), enabled });
  const dwellPrev = useQuery({ queryKey: ['dwell', sid, yesterday], queryFn: () => fetchDwell(yesterday, sid), enabled });
  const occupancy = useQuery({ queryKey: ['occupancy', sid, today], queryFn: () => fetchOccupancy(today, sid), enabled });
  const demographics = useQuery({ queryKey: ['demographics', sid, today], queryFn: () => fetchDemographics(today, sid), enabled });

  return { footfall, footfallPrev, dwell, dwellPrev, occupancy, demographics };
}

function useRangeMemo<T>(factory: () => T): T {
  return useState(factory)[0];
}
