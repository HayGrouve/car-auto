export type WorkingHours = {
  start: number;
  end: number;
};

export type DaySchedule = {
  morning?: WorkingHours;
  afternoon?: WorkingHours;
};

export type ScheduleConfig = {
  weekdays: Record<number, DaySchedule>;
};

export const DEFAULT_SCHEDULE_CONFIG: ScheduleConfig = {
  weekdays: {
    1: { morning: { start: 9, end: 18.5 } },
    2: { morning: { start: 9, end: 18.5 } },
    3: { morning: { start: 9, end: 18.5 } },
    4: { morning: { start: 9, end: 18.5 } },
    5: { morning: { start: 9, end: 18.5 } },
    6: { morning: { start: 9, end: 13.5 } },
  },
};
