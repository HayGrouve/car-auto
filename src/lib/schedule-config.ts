export type WorkingHours = {
  start: number;
  end: number;
};

export type DaySchedule = {
  morning?: WorkingHours;
  afternoon?: WorkingHours;
};

export type LunchBreakSettings = {
  /** Decimal hour, e.g. 12 = 12:00, 13.5 = 13:30 */
  start: number;
  end: number;
};

export type ScheduleSettings = {
  lunchBreak: LunchBreakSettings;
  /** Weekdays with split shift (1 = Mon … 5 = Fri). */
  lunchWeekdays: number[];
  workdayMorningStart: number;
  workdayAfternoonEnd: number;
};

export type ScheduleConfig = {
  weekdays: Record<number, DaySchedule>;
};

export const DEFAULT_LUNCH_BREAK: LunchBreakSettings = {
  start: 12,
  end: 13.5,
};

export const DEFAULT_LUNCH_WEEKDAYS = [1, 2, 3, 4, 5] as const;

export const DEFAULT_SCHEDULE_SETTINGS: ScheduleSettings = {
  lunchBreak: DEFAULT_LUNCH_BREAK,
  lunchWeekdays: [...DEFAULT_LUNCH_WEEKDAYS],
  workdayMorningStart: 9,
  workdayAfternoonEnd: 18.5,
};

const SATURDAY_SCHEDULE: DaySchedule = {
  morning: { start: 9, end: 13.5 },
};

/** Build per-weekday schedules from lunch + fixed workday bounds. */
export function buildWeekdaysFromSettings(
  settings: ScheduleSettings,
): Record<number, DaySchedule> {
  const weekdays: Record<number, DaySchedule> = {
    6: SATURDAY_SCHEDULE,
  };

  for (const dow of settings.lunchWeekdays) {
    weekdays[dow] = {
      morning: {
        start: settings.workdayMorningStart,
        end: settings.lunchBreak.start,
      },
      afternoon: {
        start: settings.lunchBreak.end,
        end: settings.workdayAfternoonEnd,
      },
    };
  }

  return weekdays;
}

export const DEFAULT_SCHEDULE_CONFIG: ScheduleConfig = {
  weekdays: buildWeekdaysFromSettings(DEFAULT_SCHEDULE_SETTINGS),
};

export function settingsToConfig(
  raw: ScheduleSettings | null | undefined,
): ScheduleConfig {
  if (!raw) {
    return DEFAULT_SCHEDULE_CONFIG;
  }
  return { weekdays: buildWeekdaysFromSettings(raw) };
}

export function inferLunchFromConfig(
  config: ScheduleConfig,
): LunchBreakSettings | null {
  const mon = config.weekdays[1];
  if (mon?.morning && mon?.afternoon) {
    return { start: mon.morning.end, end: mon.afternoon.start };
  }
  return null;
}

export function configToSettings(config: ScheduleConfig): ScheduleSettings {
  const lunch = inferLunchFromConfig(config) ?? DEFAULT_LUNCH_BREAK;
  const mon = config.weekdays[1];
  return {
    lunchBreak: lunch,
    lunchWeekdays: [...DEFAULT_LUNCH_WEEKDAYS],
    workdayMorningStart: mon?.morning?.start ?? DEFAULT_SCHEDULE_SETTINGS.workdayMorningStart,
    workdayAfternoonEnd:
      mon?.afternoon?.end ?? DEFAULT_SCHEDULE_SETTINGS.workdayAfternoonEnd,
  };
}

export function decimalHourToLabel(hour: number): string {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function labelToDecimalHour(label: string): number {
  const parts = label.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) {
    return 0;
  }
  return h + m / 60;
}

export type QuarterHourOption = {
  value: string;
  label: string;
  decimal: number;
};

/** 15-minute options between `fromHour` and `toHour` (exclusive end step). */
export function buildQuarterHourOptions(
  fromHour: number,
  toHour: number,
): QuarterHourOption[] {
  const out: QuarterHourOption[] = [];
  const startMins = Math.round(fromHour * 60);
  const endMins = Math.round(toHour * 60);
  for (let m = startMins; m <= endMins; m += 15) {
    const decimal = m / 60;
    const label = decimalHourToLabel(decimal);
    out.push({ value: label, label, decimal });
  }
  return out;
}

export function validateLunchSettings(
  lunch: LunchBreakSettings,
  bounds: Pick<ScheduleSettings, "workdayMorningStart" | "workdayAfternoonEnd">,
): { valid: boolean; error?: string } {
  if (lunch.start >= lunch.end) {
    return { valid: false, error: "Крайът на почивката трябва да е след началото" };
  }
  if (lunch.start < bounds.workdayMorningStart) {
    return {
      valid: false,
      error: "Обедната почивка не може да започва преди работното време",
    };
  }
  if (lunch.end > bounds.workdayAfternoonEnd) {
    return {
      valid: false,
      error: "Обедната почивка не може да завърши след края на работния ден",
    };
  }
  const durationMins = Math.round((lunch.end - lunch.start) * 60);
  if (durationMins < 15) {
    return { valid: false, error: "Минималната обедна почивка е 15 минути" };
  }
  const morningMins = Math.round((lunch.start - bounds.workdayMorningStart) * 60);
  if (morningMins < 15) {
    return {
      valid: false,
      error: "Сутрешният блок трябва да е поне 15 минути",
    };
  }
  const afternoonMins = Math.round(
    (bounds.workdayAfternoonEnd - lunch.end) * 60,
  );
  if (afternoonMins < 15) {
    return {
      valid: false,
      error: "Следобедният блок трябва да е поне 15 минути",
    };
  }
  return { valid: true };
}

/** Pure validation for persisted settings (safe on Convex — no `Date` TZ). */
export function validateScheduleSettings(
  settings: ScheduleSettings,
): { valid: boolean; error?: string } {
  const lunchCheck = validateLunchSettings(settings.lunchBreak, settings);
  if (!lunchCheck.valid) {
    return lunchCheck;
  }

  const config = buildWeekdaysFromSettings(settings);
  for (const dow of settings.lunchWeekdays) {
    const day = config[dow];
    if (!day?.morning || !day.afternoon) {
      return {
        valid: false,
        error: "Липсва сутрешен или следобеден блок за работен ден",
      };
    }
    if (day.morning.end !== settings.lunchBreak.start) {
      return { valid: false, error: "Несъответствие между почивка и сутрешен край" };
    }
    if (day.afternoon.start !== settings.lunchBreak.end) {
      return {
        valid: false,
        error: "Несъответствие между почивка и следобедно начало",
      };
    }
    if (day.morning.start >= day.morning.end) {
      return { valid: false, error: "Невалиден сутрешен блок" };
    }
    if (day.afternoon.start >= day.afternoon.end) {
      return { valid: false, error: "Невалиден следобеден блок" };
    }
  }

  return { valid: true };
}
