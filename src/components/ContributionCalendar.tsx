import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ArrowUpRight, CalendarCheck2, ChevronLeft, ChevronRight, Wallet } from "lucide-react-native";
import type { CalendarMode, Worker } from "../lib/types";
import { attendanceLevel, inr, paymentLevel, paymentsByDate } from "../lib/calc";
import { dayNum, fmtDay, fromISO, isFuture, isToday, monthShort, toISO, todayISO } from "../lib/dates";
import { cn } from "../utils/cn";
import DayPopover from "./DayPopover";

const ATT_COLORS = ["#F5F7F5", "#A9E8C6", "#4ECB8D", "#17A763", "#0A6E42"];
const PAY_COLORS = ["#F5F7F5", "#DDD0FB", "#B294F9", "#8358E8", "#5526B8"];

const monthKey = (y: number, m: number) => y * 12 + m;

export default function ContributionCalendar({
  worker,
  mode,
  onModeChange,
  selectedDate,
  onSelectDate,
  onMark,
  onPay,
  onOpenAll,
}: {
  worker: Worker;
  mode: CalendarMode;
  onModeChange: (m: CalendarMode) => void;
  selectedDate: string | null;
  onSelectDate: (iso: string | null) => void;
  onMark: (iso: string) => void;
  onPay: (iso: string) => void;
  onOpenAll: () => void;
}) {
  const paidByDate = useMemo(() => paymentsByDate(worker), [worker]);

  const today = todayISO();
  const now = fromISO(today);
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const colors = mode === "attendance" ? ATT_COLORS : PAY_COLORS;

  useEffect(() => {
    if (!selectedDate) return;
    const d = fromISO(selectedDate);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  }, [selectedDate]);

  useEffect(() => {
    const d = fromISO(todayISO());
    setView({ y: d.getFullYear(), m: d.getMonth() });
  }, [worker.id]);

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    const out: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(toISO(new Date(view.y, view.m, d)));
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [view]);

  const joined = fromISO(worker.joinedAt);
  const thisMonth = monthKey(now.getFullYear(), now.getMonth());
  const viewMk = monthKey(view.y, view.m);
  const canPrev = viewMk > monthKey(joined.getFullYear(), joined.getMonth());
  const canNext = viewMk < thisMonth;

  const step = (dir: -1 | 1) => {
    onSelectDate(null);
    const d = new Date(view.y, view.m + dir, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const summary = useMemo(() => {
    const inMonth = new Set(cells.filter((c): c is string => !!c));
    if (mode === "attendance") {
      let days = 0;
      let hours = 0;
      for (const [iso, rec] of Object.entries(worker.attendance)) {
        if (!inMonth.has(iso)) continue;
        if (rec.status === "present") days += 1;
        if (rec.status === "half") days += 0.5;
        hours += rec.hours + rec.overtime;
      }
      return `${days} days · ${Math.round(hours)} hrs worked`;
    }
    let total = 0;
    for (const p of worker.payments) if (inMonth.has(p.date)) total += p.amount;
    return `${inr(total)} paid out`;
  }, [cells, worker, mode]);

  return (
    <View className="relative z-10">
      <View className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-900/[0.04]">
        <View className="flex-row items-start justify-between gap-2">
          <View className="min-w-0 flex-1">
            <Text className="text-[14px] font-extrabold tracking-tight text-zinc-900">Activity</Text>
            <Text numberOfLines={1} className="mt-0.5 text-[11px] font-semibold tabular-nums text-zinc-400">
              {summary}
            </Text>
          </View>
          <Pressable onPress={onOpenAll} accessibilityLabel={`See all ${mode}`} className="mt-0.5 h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900/[0.05]">
            <ArrowUpRight size={16} strokeWidth={2.6} color="#71717a" />
          </Pressable>
        </View>

        <View className="mt-3 flex-row gap-1 rounded-2xl bg-zinc-900/[0.045] p-1">
          {(["attendance", "payments"] as CalendarMode[]).map((m) => {
            const active = mode === m;
            const Icon = m === "attendance" ? CalendarCheck2 : Wallet;
            const color = active ? (m === "attendance" ? "#065f46" : "#5b21b6") : "#a1a1aa";
            return (
              <Pressable
                key={m}
                onPress={() => {
                  onModeChange(m);
                  onSelectDate(null);
                }}
                className={cn(
                  "h-8 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl",
                  active && "bg-white shadow-sm"
                )}
              >
                <Icon size={13} strokeWidth={2.4} color={color} />
                <Text className="text-[11.5px] font-bold capitalize" style={{ color }}>{m}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-3 flex-row items-center justify-between">
          <Pressable onPress={() => step(-1)} disabled={!canPrev} className="h-8 w-8 items-center justify-center rounded-xl border border-zinc-900/[0.06]" style={{ opacity: canPrev ? 1 : 0.3 }}>
            <ChevronLeft size={16} strokeWidth={2.6} color="#52525b" />
          </Pressable>
          <Text className="text-[12px] font-extrabold tracking-tight text-zinc-800">
            {monthShort(`${view.y}-${String(view.m + 1).padStart(2, "0")}-01`)} {view.y}
          </Text>
          <Pressable onPress={() => step(1)} disabled={!canNext} className="h-8 w-8 items-center justify-center rounded-xl border border-zinc-900/[0.06]" style={{ opacity: canNext ? 1 : 0.3 }}>
            <ChevronRight size={16} strokeWidth={2.6} color="#52525b" />
          </Pressable>
        </View>

        <View className="mt-2 flex-row flex-wrap">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <Text key={i} className="w-[14.28%] text-center text-[9.5px] font-bold uppercase tracking-wide text-zinc-400">{d}</Text>
          ))}
        </View>

        <View className="mt-1 flex-row flex-wrap">
          {cells.map((iso, i) => {
            if (!iso) return <View key={`e-${i}`} className="w-[14.28%]"><View className="h-9" /></View>;
            const future = isFuture(iso);
            const level =
              mode === "attendance"
                ? attendanceLevel(worker.attendance[iso])
                : paymentLevel(paidByDate[iso] ?? 0, worker.dailyWage);
            const selected = selectedDate === iso;
            const todayCell = isToday(iso);
            const dark = level >= 3;

            return (
              <Pressable
                key={iso}
                disabled={future}
                accessibilityLabel={fmtDay(iso)}
                onPress={() => onSelectDate(selected ? null : iso)}
                className="w-[14.28%] items-center py-0.5"
              >
                <View
                  className={cn("h-9 w-full items-center justify-center rounded-[10px]", selected && "border-2 border-zinc-900", todayCell && !selected && "border border-zinc-900/40")}
                  style={{ backgroundColor: future ? "transparent" : colors[level] }}
                >
                  <Text
                    className={cn(
                      "text-[11.5px] font-bold tabular-nums",
                      future ? "text-zinc-300" : dark ? "text-white" : level === 0 ? "text-zinc-500" : "text-zinc-800"
                    )}
                  >
                    {dayNum(iso)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-3 flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <Text className="text-[10.5px] font-semibold text-zinc-500">Tap a date for details</Text>
          <View className="flex-row items-center gap-1">
            <Text className="text-[10px] font-semibold text-zinc-400">Less</Text>
            {colors.map((c) => (
              <View key={c} className="rounded-[2.5px] border border-zinc-900/[0.04]" style={{ width: 9, height: 9, backgroundColor: c }} />
            ))}
            <Text className="ml-0.5 text-[10px] font-semibold text-zinc-400">More</Text>
          </View>
        </View>
      </View>

      {!!selectedDate && (
        <View className="mt-3">
          <DayPopover
            worker={worker}
            iso={selectedDate}
            onClose={() => onSelectDate(null)}
            onMark={onMark}
            onPay={onPay}
          />
        </View>
      )}
    </View>
  );
}
