import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SELECTED_WORKS, type WorkItem } from '../data/works';
import { SERVICES, type ServiceItem } from '../data/services';
import {
  FAQ_ITEMS,
  PROCESS_STEPS,
  STUDIO,
  type FaqItem,
  type ProcessStep,
} from '../data/studio';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type CmsSectionKey = 'works' | 'services' | 'studio' | 'process' | 'faq';

export interface StudioSettings {
  name: string;
  wordmark: string;
  tagline: string;
  location: string;
  serviceArea: string;
  offlineConsultation: {
    cities: string[];
    availabilityNote: string;
  };
  contact: {
    whatsappDisplay: string;
    whatsappNumber: string;
    whatsappUrl: string;
    email: string;
  };
  founder: {
    name: string;
    role: string;
    experienceSummary: string;
    bio: string;
    enterpriseTrackRecord: string[];
  };
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  name: STUDIO.name,
  wordmark: STUDIO.wordmark,
  tagline: STUDIO.tagline,
  location: STUDIO.location,
  serviceArea: STUDIO.serviceArea,
  offlineConsultation: {
    cities: [...STUDIO.offlineConsultation.cities],
    availabilityNote: STUDIO.offlineConsultation.availabilityNote,
  },
  contact: {
    whatsappDisplay: STUDIO.contact.whatsappDisplay,
    whatsappNumber: STUDIO.contact.whatsappNumber,
    whatsappUrl: STUDIO.contact.whatsappUrl,
    email: STUDIO.contact.email,
  },
  founder: {
    name: STUDIO.founder.name,
    role: STUDIO.founder.role,
    experienceSummary: STUDIO.founder.experienceSummary,
    bio: STUDIO.founder.bio,
    enterpriseTrackRecord: [...STUDIO.founder.enterpriseTrackRecord],
  },
};

interface CmsContextValue {
  works: WorkItem[];
  services: ServiceItem[];
  studio: StudioSettings;
  processSteps: ProcessStep[];
  faqItems: FaqItem[];
  cmsLoaded: boolean;
  refreshCms: () => Promise<void>;
  saveCmsSection: <T>(key: CmsSectionKey, data: T) => Promise<{ error: string | null }>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [works, setWorks] = useState<WorkItem[]>(SELECTED_WORKS);
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [studio, setStudio] = useState<StudioSettings>(DEFAULT_STUDIO_SETTINGS);
  const [processSteps, setProcessSteps] = useState<ProcessStep[]>(PROCESS_STEPS);
  const [faqItems, setFaqItems] = useState<FaqItem[]>(FAQ_ITEMS);
  const [cmsLoaded, setCmsLoaded] = useState(false);

  const refreshCms = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setCmsLoaded(true);
      return;
    }

    const [cmsRes, citiesRes] = await Promise.all([
      supabase.from('cms_content').select('key, data'),
      supabase.rpc('get_public_consultation_cities'),
    ]);

    const dynamicCityNames =
      !citiesRes.error && Array.isArray(citiesRes.data) && citiesRes.data.length > 0
        ? (citiesRes.data as { name: string }[]).map((c) => c.name)
        : null;

    let nextStudio: StudioSettings = {
      ...DEFAULT_STUDIO_SETTINGS,
      ...(dynamicCityNames
        ? {
            serviceArea: `Konsultasi offline (${dynamicCityNames.join(', ')}) & remote seluruh Indonesia`,
            offlineConsultation: {
              ...DEFAULT_STUDIO_SETTINGS.offlineConsultation,
              cities: dynamicCityNames,
            },
          }
        : {}),
    };

    if (!cmsRes.error && Array.isArray(cmsRes.data)) {
      for (const row of cmsRes.data as { key: CmsSectionKey; data: unknown }[]) {
        if (row.key === 'works' && Array.isArray(row.data) && row.data.length > 0) {
          setWorks(row.data as WorkItem[]);
        } else if (row.key === 'services' && Array.isArray(row.data) && row.data.length > 0) {
          setServices(row.data as ServiceItem[]);
        } else if (row.key === 'studio' && row.data && typeof row.data === 'object') {
          const incoming = row.data as Partial<StudioSettings>;
          const mergedCities = dynamicCityNames ?? incoming.offlineConsultation?.cities ?? DEFAULT_STUDIO_SETTINGS.offlineConsultation.cities;
          nextStudio = {
            ...DEFAULT_STUDIO_SETTINGS,
            ...incoming,
            serviceArea: dynamicCityNames
              ? `Konsultasi offline (${mergedCities.join(', ')}) & remote seluruh Indonesia`
              : incoming.serviceArea ?? DEFAULT_STUDIO_SETTINGS.serviceArea,
            offlineConsultation: {
              ...DEFAULT_STUDIO_SETTINGS.offlineConsultation,
              ...(incoming.offlineConsultation ?? {}),
              cities: mergedCities,
            },
            contact: {
              ...DEFAULT_STUDIO_SETTINGS.contact,
              ...(incoming.contact ?? {}),
            },
            founder: {
              ...DEFAULT_STUDIO_SETTINGS.founder,
              ...(incoming.founder ?? {}),
            },
          };
        } else if (row.key === 'process' && Array.isArray(row.data) && row.data.length > 0) {
          setProcessSteps(row.data as ProcessStep[]);
        } else if (row.key === 'faq' && Array.isArray(row.data) && row.data.length > 0) {
          setFaqItems(row.data as FaqItem[]);
        }
      }
    }

    setStudio(nextStudio);
    setCmsLoaded(true);
  }, []);

  useEffect(() => {
    void refreshCms();
  }, [refreshCms]);

  const saveCmsSection = useCallback(async <T,>(key: CmsSectionKey, data: T) => {
    if (!supabase || !isSupabaseConfigured) {
      return { error: 'Supabase belum terkonfigurasi.' };
    }

    const { error } = await supabase
      .from('cms_content')
      .upsert({ key, data }, { onConflict: 'key' });

    if (error) {
      return { error: error.message };
    }

    if (key === 'works') setWorks(data as unknown as WorkItem[]);
    if (key === 'services') setServices(data as unknown as ServiceItem[]);
    if (key === 'studio') setStudio(data as unknown as StudioSettings);
    if (key === 'process') setProcessSteps(data as unknown as ProcessStep[]);
    if (key === 'faq') setFaqItems(data as unknown as FaqItem[]);

    return { error: null };
  }, []);

  const value = useMemo<CmsContextValue>(
    () => ({
      works,
      services,
      studio,
      processSteps,
      faqItems,
      cmsLoaded,
      refreshCms,
      saveCmsSection,
    }),
    [works, services, studio, processSteps, faqItems, cmsLoaded, refreshCms, saveCmsSection]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
