"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  buildQuarterHourOptions,
  decimalHourToLabel,
  validateLunchSettings,
  type LunchBreakSettings,
} from "@/lib/schedule-config";
import { useScheduleConfig } from "@/components/schedule/ScheduleConfigProvider";

export function ScheduleLunchSettings() {
  const { settings, isLoading } = useScheduleConfig();
  const saveSettings = useMutation(api.scheduleSettings.save);

  const bounds = useMemo(
    () => ({
      workdayMorningStart: settings.workdayMorningStart,
      workdayAfternoonEnd: settings.workdayAfternoonEnd,
    }),
    [settings.workdayAfternoonEnd, settings.workdayMorningStart],
  );

  const startOptions = useMemo(
    () =>
      buildQuarterHourOptions(
        bounds.workdayMorningStart + 1,
        bounds.workdayAfternoonEnd - 0.5,
      ),
    [bounds],
  );

  const [lunchStart, setLunchStart] = useState(
    decimalHourToLabel(settings.lunchBreak.start),
  );
  const [lunchEnd, setLunchEnd] = useState(
    decimalHourToLabel(settings.lunchBreak.end),
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    setLunchStart(decimalHourToLabel(settings.lunchBreak.start));
    setLunchEnd(decimalHourToLabel(settings.lunchBreak.end));
  }, [isLoading, settings.lunchBreak.end, settings.lunchBreak.start]);

  const endOptions = useMemo(() => {
    const startDecimal = startOptions.find((o) => o.value === lunchStart)?.decimal;
    if (startDecimal === undefined) {
      return buildQuarterHourOptions(
        bounds.workdayMorningStart + 1.25,
        bounds.workdayAfternoonEnd,
      );
    }
    return buildQuarterHourOptions(
      startDecimal + 0.25,
      bounds.workdayAfternoonEnd,
    );
  }, [bounds, lunchStart, startOptions]);

  const durationLabel = useMemo(() => {
    const start = startOptions.find((o) => o.value === lunchStart)?.decimal;
    const end = endOptions.find((o) => o.value === lunchEnd)?.decimal;
    if (start === undefined || end === undefined || end <= start) {
      return null;
    }
    const mins = Math.round((end - start) * 60);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} ч ${m} мин`;
    if (h > 0) return `${h} ч`;
    return `${m} мин`;
  }, [endOptions, lunchEnd, lunchStart, startOptions]);

  const handleSave = async () => {
    const start = startOptions.find((o) => o.value === lunchStart)?.decimal;
    const end = endOptions.find((o) => o.value === lunchEnd)?.decimal;
    if (start === undefined || end === undefined) {
      toast.error("Изберете валидни часове за обедната почивка");
      return;
    }
    const lunch: LunchBreakSettings = { start, end };
    const check = validateLunchSettings(lunch, bounds);
    if (!check.valid) {
      toast.error(check.error ?? "Невалидна обедна почивка");
      return;
    }

    setSaving(true);
    try {
      await saveSettings({
        lunchBreak: lunch,
        lunchWeekdays: settings.lunchWeekdays,
      });
      toast.success("Обедната почивка е запазена");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Грешка при запазване",
      );
    } finally {
      setSaving(false);
    }
  };

  const dirty =
    lunchStart !== decimalHourToLabel(settings.lunchBreak.start) ||
    lunchEnd !== decimalHourToLabel(settings.lunchBreak.end);

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-medium">Обедна почивка</h2>
        <p className="text-muted-foreground text-sm">
          Понеделник–петък. Празната ивица в дневния график и блокираните
          часове за запис се обновяват след запазване.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="lunch-start">Начало</Label>
          <Select
            value={lunchStart}
            onValueChange={setLunchStart}
            disabled={isLoading || saving}
          >
            <SelectTrigger id="lunch-start" className="w-full">
              <SelectValue placeholder="Начало" />
            </SelectTrigger>
            <SelectContent>
              {startOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lunch-end">Край</Label>
          <Select
            value={lunchEnd}
            onValueChange={setLunchEnd}
            disabled={isLoading || saving}
          >
            <SelectTrigger id="lunch-end" className="w-full">
              <SelectValue placeholder="Край" />
            </SelectTrigger>
            <SelectContent>
              {endOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {durationLabel ? (
        <p className="text-muted-foreground text-xs">
          Продължителност: {durationLabel} ({lunchStart} – {lunchEnd})
        </p>
      ) : null}

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        disabled={isLoading || saving || !dirty}
        onClick={() => void handleSave()}
      >
        {saving ? "Запазване…" : "Запази почивката"}
      </Button>
    </div>
  );
}
