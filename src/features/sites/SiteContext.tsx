import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { fetchSites, type Site } from './api/sitesApi';

interface SiteState {
  sites: Site[];
  siteId: string | undefined;
  setSiteId: (id: string) => void;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

const KEY = 'cms.site';
const SiteContext = createContext<SiteState | null>(null);

/** Loads the tenant's sites once and keeps the selected siteId (required by every analytics endpoint). */
export function SiteProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['sites'], queryFn: fetchSites, staleTime: Infinity });
  const [selected, setSelected] = useState<string | undefined>(() => localStorage.getItem(KEY) ?? env.siteId);

  const sites = data ?? [];
  const siteId = sites.some((s) => s.siteId === selected) ? selected : sites[0]?.siteId;

  useEffect(() => {
    if (siteId) localStorage.setItem(KEY, siteId);
  }, [siteId]);

  const value = useMemo<SiteState>(
    () => ({ sites, siteId, setSiteId: setSelected, isLoading, isError, refetch: () => void refetch() }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, siteId, isLoading, isError],
  );
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
