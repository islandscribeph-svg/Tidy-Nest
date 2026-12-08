"use client";

import { useMemo, useState } from "react";
import { calendarKey, easternDateInputValue, easternParts } from "@/lib/eastern-time";
import { STAGE_COLORS, projectDate } from "@/lib/pipeline";
import type { DealSummary } from "@/lib/types";
import { DealDrawer } from "@/components/deal-drawer";
import { EmptyState } from "@/components/empty-state";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function CalendarView({
  deals,
  users,
  employees,
}: {
  deals: DealSummary[];
  users: { id: string; name: string }[];
  employees: { id: string; name: string; active: boolean }[];
}) {
  const todayParts = easternParts(new Date());
  const [year, setYear] = useState(todayParts.year);
  const [month, setMonth] = useState(todayParts.month - 1); // 0-indexed
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(easternDateInputValue());
  const [dealList, setDealList] = useState<DealSummary[]>(deals);

  const dealsByDay = useMemo(() => {
    const map = new Map<string, DealSummary[]>();
    for (const deal of dealList) {
      const raw = projectDate(deal);
      if (!raw) continue;
      const key = calendarKey(raw);
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(deal);
    }
    return map;
  }, [dealList]);

  const todayKey = easternDateInputValue();

  const cells = useMemo(() => {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const startWeekday = firstOfMonth.getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    const result: { key: string | null; day: number | null }[] = [];
    for (let i = 0; i < startWeekday; i++) result.push({ key: null, day: null });
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      result.push({ key, day });
    }
    return result;
  }, [year, month]);

  function goToMonth(delta: number) {
    const d = new Date(Date.UTC(year, month + delta, 1));
    setYear(d.getUTCFullYear());
    setMonth(d.getUTCMonth());
  }

  function goToToday() {
    const parts = easternParts(new Date());
    setYear(parts.year);
    setMonth(parts.month - 1);
  }

  function handleDealSaved(updated: Partial<DealSummary> & { id: string }) {
    setDealList((ds) => ds.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)));
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-white px-3 py-3 md:px-6">
        <h1 className="text-lg font-semibold text-neutral-900">Calendar</h1>
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={() => goToMonth(-1)}
            aria-label="Previous month"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100"
          >
            ‹
          </button>
          <span className="min-w-0 flex-1 text-center text-sm font-medium text-neutral-800">
            {MONTH_NAMES[month]} {year}
          </span>
          <button
            type="button"
            onClick={() => goToMonth(1)}
            aria-label="Next month"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-100"
          >
            ›
          </button>
          <button
            type="button"
            onClick={goToToday}
            className="inline-flex min-h-11 items-center rounded-md border border-neutral-300 px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
          >
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-neutral-200 bg-neutral-50">
        {WEEKDAYS.map((w) => (
          <div key={w} className="px-2 py-1.5 text-center text-xs font-semibold uppercase text-neutral-500">
            {w}
          </div>
        ))}
      </div>

      {dealList.length === 0 && (
        <div className="p-4">
          <EmptyState
            body="Dates from your projects will land on this calendar."
            actionLabel="Add a lead"
            action="new-lead"
          />
        </div>
      )}

      <div className="grid grid-cols-7 md:hidden">
        {cells.map((cell, i) => {
          const dayDeals = cell.key ? (dealsByDay.get(cell.key) ?? []) : [];
          const selected = cell.key === selectedDay;
          return (
            <button
              key={i}
              type="button"
              disabled={!cell.day}
              onClick={() => cell.key && setSelectedDay(cell.key)}
              className={`flex min-h-11 flex-col items-center justify-center border-b border-r border-neutral-100 text-sm ${
                selected ? "bg-[#1c2116] text-white" : "bg-white text-neutral-700"
              }`}
            >
              {cell.day}
              {dayDeals.length > 0 && (
                <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${selected ? "bg-white" : "bg-[#5c6b3f]"}`} />
              )}
            </button>
          );
        })}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-white md:hidden">
        {(selectedDay ? (dealsByDay.get(selectedDay) ?? []) : []).length === 0 ? (
          <p className="px-4 py-6 text-sm text-neutral-500">Nothing on this day.</p>
        ) : (
          (dealsByDay.get(selectedDay ?? "") ?? []).map((deal) => {
            const name = [deal.contact.firstName, deal.contact.lastName].filter(Boolean).join(" ") || "Unnamed";
            const label = deal.displayName || (deal.title ? `${name} - ${deal.title}` : name);
            return (
              <button
                key={deal.id}
                type="button"
                onClick={() => setSelectedDealId(deal.id)}
                className="flex min-h-14 w-full items-center border-b border-[#f0ece3] px-4 text-left text-sm"
              >
                {label}
              </button>
            );
          })
        )}
      </div>

      <div className="hidden min-h-0 flex-1 auto-rows-fr grid-cols-7 overflow-y-auto md:grid">
        {cells.map((cell, i) => {
          const dayDeals = cell.key ? (dealsByDay.get(cell.key) ?? []) : [];
          const isToday = cell.key === todayKey;
          return (
            <div key={i} className="min-h-[110px] border-b border-r border-neutral-100 p-1.5">
              {cell.day && (
                <>
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                      isToday ? "bg-neutral-900 font-semibold text-white" : "text-neutral-400"
                    }`}
                  >
                    {cell.day}
                  </span>
                  <div className="mt-1 flex flex-col gap-0.5">
                    {dayDeals.map((deal) => {
                      const colors = STAGE_COLORS[deal.stage];
                      const name =
                        [deal.contact.firstName, deal.contact.lastName].filter(Boolean).join(" ") || "Unnamed";
                      const label = deal.displayName || (deal.title ? `${name} - ${deal.title}` : name);
                      return (
                        <button
                          key={deal.id}
                          onClick={() => setSelectedDealId(deal.id)}
                          className="flex min-h-8 items-center gap-1 truncate rounded px-1 py-1 text-left text-xs text-neutral-700 hover:bg-neutral-100"
                          title={label}
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${colors.dot}`} />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {selectedDealId && (
        <DealDrawer
          key={selectedDealId}
          dealId={selectedDealId}
          users={users}
          employees={employees}
          onClose={() => setSelectedDealId(null)}
          onSaved={handleDealSaved}
        />
      )}
    </div>
  );
}
