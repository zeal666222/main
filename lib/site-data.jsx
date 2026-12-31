'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { getSupabase } from './supabase/client';
import { contentSeed, gallerySeed, servicesSeed } from './data';

const SiteContext = createContext(null);

function mapService(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    discipline: row.discipline,
    shortDesc: row.short_desc || '',
    priceInr: Number(row.price_inr || 0),
    priceUsd: Number(row.price_usd || 0),
    durationMins: row.duration_mins,
    pageSlug: row.page_slug,
    isFeatured: Boolean(row.is_featured),
    sortOrder: row.sort_order || 0,
    isActive: row.is_active
  };
}

export function SiteDataProvider({ children }) {
  const [content, setContent] = useState(contentSeed);
  const [services, setServices] = useState(servicesSeed);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const refresh = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setUsingFallback(true);
      setLoading(false);
      return;
    }

    try {
      const [contentResult, servicesResult] = await Promise.all([
        supabase.from('site_content').select('key, value'),
        supabase.from('services').select('*').eq('is_active', true).order('sort_order', { ascending: true })
      ]);

      if (!contentResult.error) {
        const next = { ...contentSeed };
        contentResult.data.forEach((row) => {
          if (row.key) next[row.key] = row.value ?? '';
        });
        setContent(next);
      }

      if (!servicesResult.error) {
        const mapped = (servicesResult.data || []).map(mapService);
        if (mapped.length) setServices(mapped);
      }

      setUsingFallback(false);
    } catch {
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const getContent = useCallback(
    (key, fallback = '') => content[key] ?? fallback,
    [content]
  );

  const getJson = useCallback(
    (key, fallback) => {
      const raw = content[key];
      if (!raw) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    [content]
  );

  const gallery = useMemo(() => getJson('gallery', gallerySeed), [getJson]);
  const serviceImages = useMemo(() => getJson('service_images', {}), [getJson]);
  const servicePageContent = useMemo(() => getJson('service_page_content', {}), [getJson]);
  const servicesBySlug = useMemo(() => {
    const map = {};
    services.forEach((service) => {
      if (!service.pageSlug) return;
      if (!map[service.pageSlug]) map[service.pageSlug] = [];
      map[service.pageSlug].push(service);
    });
    return map;
  }, [services]);

  const value = useMemo(
    () => ({
      content,
      services,
      gallery,
      serviceImages,
      servicePageContent,
      loading,
      usingFallback,
      refresh,
      getContent,
      getJson,
      servicesBySlug
    }),
    [content, services, gallery, serviceImages, servicePageContent, loading, usingFallback, refresh, getContent, getJson, servicesBySlug]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSiteData() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('useSiteData must be used inside SiteDataProvider');
  return context;
}