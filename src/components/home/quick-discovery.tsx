"use client";

import { ArrowRight, CalendarDays, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  studioCategories,
  visitorCapacityOptions,
  type StudioCategory,
} from "@/lib/site";
import { STUDIO_CATEGORY_LABELS } from "@/shared";

const ALL_CATEGORIES = "all";
const ANY_CAPACITY = "0";

/**
 * Quick discovery below the hero. It only forwards planning criteria to the
 * Explore page as query parameters (`?date=&capacity=&category=`). No request
 * is made to a booking or availability service, and the helper copy says so.
 */
export function QuickDiscovery() {
  const router = useRouter();
  const id = useId();
  const [date, setDate] = useState("");
  const [capacity, setCapacity] = useState(ANY_CAPACITY);
  const [category, setCategory] = useState<StudioCategory | typeof ALL_CATEGORIES>(ALL_CATEGORIES);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const params = new URLSearchParams();
    if (date) params.set("date", date);
    if (capacity !== ANY_CAPACITY) params.set("capacity", capacity);
    if (category !== ALL_CATEGORIES) params.set("category", category);

    const query = params.toString();
    router.push(query ? `/studios?${query}` : "/studios");
  }

  return (
    <div className="mt-4 rounded-lg border border-line bg-paper p-4 shadow-card sm:p-5 lg:mt-5 lg:p-6">
      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4 lg:col-span-3">
          <label htmlFor={`${id}-date`} className="eyebrow text-muted">
            Preferred date
          </label>
          <div className="relative mt-2.5">
            <CalendarDays
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <Input
              id={`${id}-date`}
              type="date"
              name="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11 pl-10"
            />
          </div>
        </div>

        <div className="md:col-span-4 lg:col-span-2">
          <span id={`${id}-capacity-label`} className="eyebrow text-muted">
            Visitors
          </span>
          <Select value={capacity} onValueChange={setCapacity}>
            <SelectTrigger
              aria-labelledby={`${id}-capacity-label`}
              className="mt-2.5 h-11"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {visitorCapacityOptions.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-4 lg:col-span-3">
          <span id={`${id}-category-label`} className="eyebrow text-muted">
            Category
          </span>
          <Select
            value={category}
            onValueChange={(value) =>
              setCategory(value === ALL_CATEGORIES ? ALL_CATEGORIES : (value as StudioCategory))
            }
          >
            <SelectTrigger
              aria-labelledby={`${id}-category-label`}
              className="mt-2.5 h-11"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
              {studioCategories.map((option) => (
                <SelectItem key={option} value={option}>
                  {STUDIO_CATEGORY_LABELS[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2.5 md:col-span-12 lg:col-span-4">
          <Button type="submit" size="lg" className="h-11 w-full">
            Find studios
            <ArrowRight aria-hidden="true" />
          </Button>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Planning only — dates aren&apos;t confirmed online yet. We&apos;ll carry these details
              to Explore to narrow the list.
            </span>
          </p>
        </div>
      </form>
    </div>
  );
}
