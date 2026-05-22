"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { type Id } from "@/../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Check, ChevronRight, X } from "lucide-react";
import { type VisitDoc } from "@/types/visit";

type Step = "notes" | "services" | "parts";

function WizardStringList({
  items,
  onRemove,
  emptyHint,
  rowLabelRemove,
}: {
  items: string[];
  onRemove: (index: number) => void;
  emptyHint: string;
  rowLabelRemove: string;
}) {
  const reducedMotion = useReducedMotion();

  const itemTransition =
    reducedMotion === true
      ? ({ duration: 0.1 } as const)
      : ({ type: "spring", bounce: 0.22, duration: 0.32 } as const);

  if (items.length === 0) {
    return (
      <motion.div
        layout
        className="bg-muted/30 text-muted-foreground rounded-lg border border-dashed px-4 py-8 text-center text-sm leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={itemTransition}
      >
        {emptyHint}
      </motion.div>
    );
  }

  return (
    <ul
      className="divide-border divide-y overflow-hidden rounded-lg border"
      role="list"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((text, idx) => (
          <motion.li
            key={`${idx}-${text}`}
            layout={reducedMotion === true ? false : "position"}
            className="bg-background flex gap-2 overflow-hidden px-3 py-2.5 sm:items-center sm:gap-3 sm:py-2"
            initial={
              reducedMotion === true ? { opacity: 0 } : { opacity: 0, x: -8 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion === true ? { opacity: 0 } : { opacity: 0, x: -6 }
            }
            transition={itemTransition}
          >
            <span className="text-muted-foreground w-8 shrink-0 text-right text-xs font-medium tabular-nums sm:text-sm">
              {idx + 1}.
            </span>
            <span className="min-w-0 flex-1 text-sm leading-relaxed">{text}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive h-9 w-9 shrink-0"
              onClick={() => onRemove(idx)}
              aria-label={`${rowLabelRemove}: ${text}`}
            >
              <X className="h-4 w-4" aria-hidden />
            </Button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export default function VisitWizard({ id }: { id: Id<"visits"> }) {
  const visit = useQuery(api.visits.getById, { id }) as
    | VisitDoc
    | null
    | undefined;
  const updateVisit = useMutation(api.visits.update);

  const [currentStep, setCurrentStep] = useState<Step>("notes");

  // Local state for the form fields
  const [issue, setIssue] = useState("");
  const [plan, setPlan] = useState("");

  const [services, setServices] = useState<string[]>([]);
  const [newService, setNewService] = useState("");
  const [parts, setParts] = useState<string[]>([]);
  const [newPart, setNewPart] = useState("");

  const [hydrated, setHydrated] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const reducedMotion = useReducedMotion();

  const stepSpring =
    reducedMotion === true
      ? ({ duration: 0.14 } as const)
      : ({ type: "spring", bounce: 0.22, duration: 0.38 } as const);


  useEffect(() => {
    if (!hydrated && visit) {
      setIssue(visit.notes?.issue ?? "");
      setPlan(visit.notes?.plan ?? "");
      setServices(visit.services ?? []);
      setParts(visit.parts ?? []);
      setHydrated(true);
    }
  }, [visit, hydrated]);

  const handleSave = async (
    nextStep?: Step,
    overrides?: Partial<{ services: string[]; parts: string[] }>,
  ): Promise<boolean> => {
    if (!visit) return false;
    const servicesToPersist = overrides?.services ?? services;
    const partsToPersist = overrides?.parts ?? parts;
    setIsSaving(true);
    try {
      await updateVisit({
        id,
        notes: {
          issue,
          plan,
        },
        services: servicesToPersist,
        parts: partsToPersist,
      });
      toast.success("Запазено");
      if (overrides?.services !== undefined) setServices(servicesToPersist);
      if (overrides?.parts !== undefined) setParts(partsToPersist);
      if (nextStep) {
        setCurrentStep(nextStep);
      } else {
        setCurrentStep("notes");
      }
      return true;
    } catch (error) {
      console.error(error);
      toast.error("Грешка при запазване");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  if (!visit) return <div>Зареждане...</div>;

  return (
    <div className="bg-card rounded-lg border shadow-sm">
      {/* Wizard Header / Progress */}
      <div className="border-b p-4">
        <div className="flex items-center gap-2 text-sm font-medium">
            <button
              onClick={() => setCurrentStep("notes")}
              className={`flex items-center cursor-pointer gap-1 ${currentStep === "notes" ? "text-primary" : "text-muted-foreground"}`}
            >
              <span className="bg-muted flex h-6 w-6 items-center justify-center rounded-full text-xs">
                1
              </span>
              Анализ
            </button>
            <ChevronRight className="text-muted-foreground h-4 w-4" />
            <button
              onClick={() => setCurrentStep("services")}
              className={`flex items-center cursor-pointer gap-1 ${currentStep === "services" ? "text-primary" : "text-muted-foreground"}`}
            >
              <span className="bg-muted flex h-6 w-6 items-center justify-center rounded-full text-xs">
                2
              </span>
              Услуги
            </button>
            <ChevronRight className="text-muted-foreground h-4 w-4" />
            <button
              onClick={() => setCurrentStep("parts")}
              className={`flex items-center cursor-pointer gap-1 ${currentStep === "parts" ? "text-primary" : "text-muted-foreground"}`}
            >
              <span className="bg-muted flex h-6 w-6 items-center justify-center rounded-full text-xs">
                3
              </span>
              Части
            </button>
        </div>
      </div>

      {/* Wizard Content */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {currentStep === "notes" && (
          <motion.div
            key="notes"
            className="space-y-4"
            initial={
              reducedMotion === true
                ? { opacity: 0 }
                : { opacity: 0, x: 12 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion === true
                ? { opacity: 0 }
                : { opacity: 0, x: -10 }
            }
            transition={stepSpring}
          >
            <h3 className="text-lg font-semibold">Анализ</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label>Оплакване</Label>
                <Textarea
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  placeholder="Какво е оплакването на клиента?"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>План за ремонт</Label>
                <Textarea
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder="Какво предстои да се направи?"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <Button
                onClick={() => handleSave("services")}
                disabled={isSaving}
              >
                Напред <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
          )}

          {currentStep === "services" && (
          <motion.div
            key="services"
            className="space-y-4"
            initial={
              reducedMotion === true
                ? { opacity: 0 }
                : { opacity: 0, x: 12 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion === true
                ? { opacity: 0 }
                : { opacity: 0, x: -10 }
            }
            transition={stepSpring}
          >
            <div>
              <h3 className="text-lg font-semibold">Услуги</h3>
              <p className="text-muted-foreground mt-1 mb-3 text-sm">
                Добавете извършените или планирани услуги. Всеки ред е отделна
                позиция.
              </p>
            </div>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="wizard-new-service">Нова услуга</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="wizard-new-service"
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    placeholder="Напр. Смяна на масло и филтри"
                    className="sm:flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newService.trim()) {
                        e.preventDefault();
                        setServices([...services, newService.trim()]);
                        setNewService("");
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    className="sm:w-auto"
                    onClick={() => {
                      if (newService.trim()) {
                        setServices([...services, newService.trim()]);
                        setNewService("");
                      }
                    }}
                  >
                    Добави към списъка
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-muted-foreground flex items-center justify-between text-xs font-medium tracking-wide uppercase">
                  <span>Списък</span>
                  {services.length > 0 ? (
                    <span>
                      {services.length}{" "}
                      {services.length === 1 ? "услуга" : "услуги"}
                    </span>
                  ) : null}
                </div>
                <WizardStringList
                  items={services}
                  onRemove={(idx) =>
                    setServices(services.filter((_, i) => i !== idx))
                  }
                  emptyHint="Все още няма услуги. Добавете поне една по-горе или продължете без — винаги можете да се върнете към тази стъпка."
                  rowLabelRemove="Премахни услуга"
                />
              </div>
            </div>
            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentStep("notes")}
                disabled={isSaving}
              >
                Назад
              </Button>
              <Button
                onClick={() => {
                  void (async () => {
                    const merged = newService.trim()
                      ? [...services, newService.trim()]
                      : services;
                    const ok = await handleSave("parts", { services: merged });
                    if (ok) setNewService("");
                  })();
                }}
                disabled={isSaving}
              >
                Напред <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
          )}

          {currentStep === "parts" && (
          <motion.div
            key="parts"
            className="space-y-4"
            initial={
              reducedMotion === true
                ? { opacity: 0 }
                : { opacity: 0, x: 12 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion === true
                ? { opacity: 0 }
                : { opacity: 0, x: -10 }
            }
            transition={stepSpring}
          >
            <div>
              <h3 className="text-lg font-semibold">Части</h3>
              <p className="text-muted-foreground mt-1 mb-3 text-sm">
                Материали и резервни части за посещението — по един ред за
                позиция.
              </p>
            </div>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="wizard-new-part">Нова част</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="wizard-new-part"
                    value={newPart}
                    onChange={(e) => setNewPart(e.target.value)}
                    placeholder="Напр. Моторно масло 5W-30"
                    className="sm:flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newPart.trim()) {
                        e.preventDefault();
                        setParts([...parts, newPart.trim()]);
                        setNewPart("");
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    className="sm:w-auto"
                    onClick={() => {
                      if (newPart.trim()) {
                        setParts([...parts, newPart.trim()]);
                        setNewPart("");
                      }
                    }}
                  >
                    Добави към списъка
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-muted-foreground flex items-center justify-between text-xs font-medium tracking-wide uppercase">
                  <span>Списък</span>
                  {parts.length > 0 ? (
                    <span>
                      {parts.length}{" "}
                      {parts.length === 1 ? "част" : "части"}
                    </span>
                  ) : null}
                </div>
                <WizardStringList
                  items={parts}
                  onRemove={(idx) =>
                    setParts(parts.filter((_, i) => i !== idx))
                  }
                  emptyHint="Все още няма части. Добавете позициите по-горе или преминете напред — списъкът може да се допълни по-късно."
                  rowLabelRemove="Премахни част"
                />
              </div>
            </div>
            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentStep("services")}
                disabled={isSaving}
              >
                Назад
              </Button>
              <Button
                onClick={() => {
                  void (async () => {
                    const merged = newPart.trim()
                      ? [...parts, newPart.trim()]
                      : parts;
                    const ok = await handleSave(undefined, { parts: merged });
                    if (ok) setNewPart("");
                  })();
                }}
                disabled={isSaving}
              >
                <Check className="mr-2 h-4 w-4" /> Готово
              </Button>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}