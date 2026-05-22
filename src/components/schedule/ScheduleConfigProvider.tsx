"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import {
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_SCHEDULE_SETTINGS,
  settingsToConfig,
  type ScheduleConfig,
  type ScheduleSettings,
} from "@/lib/schedule-config";

type ScheduleConfigContextValue = {
  config: ScheduleConfig;
  settings: ScheduleSettings;
  isLoading: boolean;
};

const ScheduleConfigContext = createContext<ScheduleConfigContextValue>({
  config: DEFAULT_SCHEDULE_CONFIG,
  settings: DEFAULT_SCHEDULE_SETTINGS,
  isLoading: true,
});

export function ScheduleConfigProvider({ children }: { children: ReactNode }) {
  const raw = useQuery(api.scheduleSettings.get);

  const value = useMemo((): ScheduleConfigContextValue => {
    if (raw === undefined) {
      return {
        config: DEFAULT_SCHEDULE_CONFIG,
        settings: DEFAULT_SCHEDULE_SETTINGS,
        isLoading: true,
      };
    }
    const settings = raw ?? DEFAULT_SCHEDULE_SETTINGS;
    return {
      config: settingsToConfig(settings),
      settings,
      isLoading: false,
    };
  }, [raw]);

  return (
    <ScheduleConfigContext.Provider value={value}>
      {children}
    </ScheduleConfigContext.Provider>
  );
}

export function useScheduleConfig(): ScheduleConfigContextValue {
  return useContext(ScheduleConfigContext);
}
