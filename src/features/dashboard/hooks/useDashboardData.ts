import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { todayRange, yesterdayRange } from '@/utils/dates';
import { fetchDemographics, fetchDwell, fetchFootfall, fetchOccupancy } from '../api/analyticsApi';

export function useDashboardData() {
  // Ranges are computed once per mount so query keys stay stable.
  const today = useRangeMemo(todayRange);
  const yesterday = useRangeMemo(yesterdayRange);

  const footfall = useQuery({ queryKey: ['footfall', today], queryFn: () => fetchFootfall(today) });
  const footfallPrev = useQuery({ queryKey: ['footfall', yesterday], queryFn: () => fetchFootfall(yesterday) });
  const dwell = useQuery({ queryKey: ['dwell', today], queryFn: () => fetchDwell(today) });
  const dwellPrev = useQuery({ queryKey: ['dwell', yesterday], queryFn: () => fetchDwell(yesterday) });
  const occupancy = useQuery({ queryKey: ['occupancy', today], queryFn: () => fetchOccupancy(today) });
  const demographics = useQuery({ queryKey: ['demographics', today], queryFn: () => fetchDemographics(today) });

  return { footfall, footfallPrev, dwell, dwellPrev, occupancy, demographics };
}

function useRangeMemo<T>(factory: () => T): T {
  return useState(factory)[0];
}
