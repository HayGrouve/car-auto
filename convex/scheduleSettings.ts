import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth } from "./lib/requireAuth";
import {
  DEFAULT_SCHEDULE_SETTINGS,
  validateScheduleSettings,
  type ScheduleSettings,
} from "../src/lib/schedule-config";

const lunchBreakValidator = v.object({
  start: v.number(),
  end: v.number(),
});

function normalizeSettings(raw: ScheduleSettings): ScheduleSettings {
  return {
    lunchBreak: {
      start: raw.lunchBreak.start,
      end: raw.lunchBreak.end,
    },
    lunchWeekdays:
      raw.lunchWeekdays.length > 0
        ? [...raw.lunchWeekdays].sort((a, b) => a - b)
        : [...DEFAULT_SCHEDULE_SETTINGS.lunchWeekdays],
    workdayMorningStart:
      raw.workdayMorningStart ?? DEFAULT_SCHEDULE_SETTINGS.workdayMorningStart,
    workdayAfternoonEnd:
      raw.workdayAfternoonEnd ?? DEFAULT_SCHEDULE_SETTINGS.workdayAfternoonEnd,
  };
}

export const get = query({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    const doc = await ctx.db.query("scheduleSettings").first();
    if (!doc) {
      return null;
    }
    return {
      lunchBreak: doc.lunchBreak as ScheduleSettings["lunchBreak"],
      lunchWeekdays: doc.lunchWeekdays as number[],
      workdayMorningStart: doc.workdayMorningStart as number,
      workdayAfternoonEnd: doc.workdayAfternoonEnd as number,
    } satisfies ScheduleSettings;
  },
});

export const save = mutation({
  args: {
    lunchBreak: lunchBreakValidator,
    lunchWeekdays: v.optional(v.array(v.number())),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const settings = normalizeSettings({
      lunchBreak: args.lunchBreak,
      lunchWeekdays: args.lunchWeekdays ?? DEFAULT_SCHEDULE_SETTINGS.lunchWeekdays,
      workdayMorningStart: DEFAULT_SCHEDULE_SETTINGS.workdayMorningStart,
      workdayAfternoonEnd: DEFAULT_SCHEDULE_SETTINGS.workdayAfternoonEnd,
    });

    const settingsCheck = validateScheduleSettings(settings);
    if (!settingsCheck.valid) {
      throw new Error(settingsCheck.error ?? "Невалидна обедна почивка");
    }

    const existing = await ctx.db.query("scheduleSettings").first();
    const now = Date.now();
    const payload = {
      lunchBreak: settings.lunchBreak,
      lunchWeekdays: settings.lunchWeekdays,
      workdayMorningStart: settings.workdayMorningStart,
      workdayAfternoonEnd: settings.workdayAfternoonEnd,
      updatedAt: now,
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return { ok: true as const };
    }

    await ctx.db.insert("scheduleSettings", {
      ...payload,
      createdAt: now,
    });
    return { ok: true as const };
  },
});
