"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  DEFAULT_SCHEDULE_CONFIG,
  type ScheduleConfig,
} from "@/lib/schedule-config";

type ScheduleConfigContextValue = {
  config: ScheduleConfig;
};

const ScheduleConfigContext = createContext<ScheduleConfigContextValue>({
  config: DEFAULT_SCHEDULE_CONFIG,
});

export function ScheduleConfigProvider({ children }: { children: ReactNode }) {
  return (
    <ScheduleConfigContext.Provider value={{ config: DEFAULT_SCHEDULE_CONFIG }}>
      {children}
    </ScheduleConfigContext.Provider>
  );
}

export function useScheduleConfig(): ScheduleConfigContextValue {
  return useContext(ScheduleConfigContext);
}
