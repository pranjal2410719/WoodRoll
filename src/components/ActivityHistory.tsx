import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { X } from "lucide-react-native";
import type { CalendarMode, Payment, Worker } from "../lib/types";
import { dayEarning, inr, inrSigned, workerStats } from "../lib/calc";
import { dayName, dayNum, fmtDay, fromISO } from "../lib/dates";
import { cn } from "../utils/cn";

function monthLabel(key: string) {
  return fromISO(`${key}-01`).toLocaleDateString("en", { month: "long", year: "numeric" });
}

function DateBlock({ iso, tone }: { iso: string; tone: "green" | "violet" }) {
  return (
    <View
      className={cn(
        "h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl",
        tone === "green" ? "bg-emerald-600/[0.08]" : "bg-violet-600/[0.08]"
      )}
    >
      <Text className={cn("text-[8.5px] font-bold uppercase leading-none", tone === "green" ? "text-emerald-700" : "text-violet-700")}>
        {dayName(iso).slice(0, 3)}
      </Text>
      <Text className={cn("text-[13px] font-extrabold leading-tight tabular-nums", tone === "green" ? "text-emerald-700" : "text-violet-700")}>
        {dayNum(iso)}
      </Text>
    </View>
  );
}

function MiniCard({
  worker,
  kind,
  iso,
  payment,
  onClose,
}: {
  worker: Worker;
  kind: CalendarMode;
  iso: string;
  payment?: Payment;
  onClose: () => void;
}) {
  const rec = worker.attendance[iso];
  const earned = dayEarning(worker, rec);
  const hours = rec ? rec.hours + rec.overtime : 0;

  return (
    <View className="w-full rounded-2xl bg-white p-3 shadow-lg border border-zinc-900/10">
      <View className="flex-row items-start justify-between gap-2">
        <View>
          <Text className="text-[13px] font-extrabold tracking-tight text-zinc-900">{fmtDay(iso)}</Text>
          <Text className="text-[10px] font-semibold text-zinc-400">
            {fromISO(iso).getFullYear()} ·{kind === "attendance" ? " Attendance entry" : " Payment entry"}
          </Text>
        </View>
        <Pressable onPress={onClose} accessibilityLabel="Close" className="h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900/[0.04]">
          <X size={13} strokeWidth={2.6} color="#71717a" />
        </Pressable>
      </View>

      {kind === "attendance" && rec && (
        <View className="mt-2.5 gap-1.5">
          <View className="flex-row items-center justify-between rounded-lg bg-zinc-900/[0.03] px-2 py-1.5">
            <Text className="text-[10.5px] font-semibold text-zinc-500">Status</Text>
            <Text
              className={cn(
                "text-[11.5px] font-extrabold",
                rec.status === "absent" ? "text-rose-600" : rec.status === "half" ? "text-amber-700" : "text-emerald-700"
              )}
            >
              {rec.status === "absent" ? "Absent" : rec.status === "half" ? "Half day" : "Present"}
            </Text>
          </View>
          <View className="flex-row items-center justify-between rounded-lg bg-zinc-900/[0.03] px-2 py-1.5">
            <Text className="text-[10.5px] font-semibold text-zinc-500">Hours</Text>
            <Text className="text-[11.5px] font-extrabold text-zinc-800">
              {rec.hours}h{rec.overtime > 0 ? ` + ${rec.overtime}h OT` : ""}
            </Text>
          </View>
          <View className="flex-row items-center justify-between rounded-lg bg-emerald-600/[0.07] px-2 py-1.5">
            <Text className="text-[10.5px] font-semibold text-emerald-800/70">Earned</Text>
            <Text className="text-[11.5px] font-extrabold text-emerald-700">{inr(earned)}</Text>
          </View>
          {rec.status !== "absent" && (
            <Text className="pt-0.5 text-[9.5px] font-medium text-zinc-400">
              Total {hours}h in the day · paid at {inr(worker.dailyWage)}/day
            </Text>
          )}
        </View>
      )}

      {kind === "payments" && payment && (
        <View className="mt-2.5">
          <Text numberOfLines={1} className="text-[11.5px] font-bold text-zinc-700">
            {payment.note ?? "Wage payment"}
          </Text>
          <View className="mt-1.5 flex-row items-end justify-between rounded-xl bg-violet-600/[0.07] px-2.5 py-2">
            <View>
              <Text className="text-[9.5px] font-bold uppercase tracking-wide text-violet-700/70">Amount paid</Text>
              <Text className="text-[16px] font-extrabold leading-tight text-violet-700 tabular-nums">{inr(payment.amount)}</Text>
            </View>
            <Text className="text-[9.5px] font-semibold text-violet-700/60">Recorded</Text>
          </View>
        </View>
      )}
    </View>
  );
}

export default function ActivityHistory({
  worker,
  mode,
}: {
  worker: Worker;
  mode: CalendarMode;
}) {
  const stats = workerStats(worker);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const attendance = useMemo(
    () => Object.entries(worker.attendance).sort((a, b) => b[0].localeCompare(a[0])),
    [worker]
  );
  const payments = useMemo(
    () =>
      [...worker.payments].sort((a, b) =>
        a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)
      ),
    [worker]
  );

  const attendanceGroups = useMemo(() => {
    const map = new Map<string, typeof attendance>();
    for (const row of attendance) {
      const key = row[0].slice(0, 7);
      const list = map.get(key);
      if (list) list.push(row);
      else map.set(key, [row]);
    }
    return [...map.entries()];
  }, [attendance]);

  const paymentGroups = useMemo(() => {
    const map = new Map<string, typeof payments>();
    for (const p of payments) {
      const key = p.date.slice(0, 7);
      const list = map.get(key);
      if (list) list.push(p);
      else map.set(key, [p]);
    }
    return [...map.entries()];
  }, [payments]);

  const tiles =
    mode === "attendance"
      ? [
          { label: "Days", value: String(stats.workingDays) },
          { label: "Hours", value: `${Math.round(stats.totalHours)}h` },
          { label: "Earned", value: inr(stats.totalEarned) },
        ]
      : [
          { label: "Paid", value: inr(stats.totalPaid) },
          { label: "Payments", value: String(payments.length) },
          { label: "Balance", value: stats.balance === 0 ? "₹0" : inrSigned(stats.balance) },
        ];

  const rows = mode === "attendance" ? attendance.length : payments.length;

  return (
    <View className="relative px-4 pb-6 pt-4">
      <View className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-900/[0.04]">
        <View className="flex-row items-center gap-2">
          <View className={cn("h-1.5 w-1.5 rounded-full", mode === "attendance" ? "bg-emerald-500" : "bg-violet-500")} />
          <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            {mode === "attendance" ? "All attendance" : "All payments"}
          </Text>
        </View>
        <View className="mt-3 flex-row">
          {tiles.map((t, i) => (
            <View key={t.label} className={cn("flex-1 px-2 items-center", i > 0 && "border-l border-zinc-900/[0.05]")}>
              <Text numberOfLines={1} className="text-[15px] font-extrabold tabular-nums tracking-tight text-zinc-900">
                {t.value}
              </Text>
              <Text className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">{t.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {rows === 0 && (
        <View className="mt-4 rounded-3xl border border-dashed border-zinc-900/10 bg-white/60 px-4 py-10 items-center">
          <Text className="text-[12.5px] font-bold text-zinc-500">
            {mode === "attendance" ? "No attendance yet" : "No payments yet"}
          </Text>
          <Text className="mt-1 text-[11px] font-medium text-zinc-400">
            Entries show here after you add them from the calendar.
          </Text>
        </View>
      )}

      {mode === "attendance" &&
        attendanceGroups.map(([key, list]) => (
          <View key={key} className="mt-4">
            <View className="mb-1.5 flex-row items-center justify-between px-1">
              <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">{monthLabel(key)}</Text>
              <Text className="text-[11px] font-semibold text-zinc-400">
                {list.length} {list.length === 1 ? "day" : "days"}
              </Text>
            </View>
            <View className="overflow-hidden rounded-2xl bg-white border border-zinc-900/[0.04]">
              {list.map(([iso, rec], idx) => {
                const earned = dayEarning(worker, rec);
                const absent = rec.status === "absent";
                const hours = rec.hours + rec.overtime;
                const open = openKey === `a:${iso}`;
                return (
                  <View key={iso} className={idx > 0 ? "border-t border-zinc-900/[0.05]" : ""}>
                    <Pressable
                      onPress={() => setOpenKey(open ? null : `a:${iso}`)}
                      className="flex-row w-full items-center gap-3 px-3.5 py-2.5"
                    >
                      <DateBlock iso={iso} tone="green" />
                      <View className="min-w-0 flex-1">
                        <Text className="text-[12.5px] font-bold text-zinc-800">
                          {absent ? "Absent" : rec.status === "half" ? "Half day" : "Present"}
                        </Text>
                        <Text className="text-[10.5px] font-semibold text-zinc-400">
                          {absent ? "No hours" : `${hours}h${rec.overtime > 0 ? ` · +${rec.overtime}h OT` : ""}`}
                        </Text>
                      </View>
                      <Text className="shrink-0 text-[12.5px] font-extrabold tabular-nums text-zinc-800">
                        {earned > 0 ? inr(earned) : "—"}
                      </Text>
                    </Pressable>
                    {open && (
                      <View className="px-3.5 pb-3">
                        <MiniCard worker={worker} kind="attendance" iso={iso} onClose={() => setOpenKey(null)} />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        ))}

      {mode === "payments" &&
        paymentGroups.map(([key, list]) => (
          <View key={key} className="mt-4">
            <View className="mb-1.5 flex-row items-center justify-between px-1">
              <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">{monthLabel(key)}</Text>
              <Text className="text-[11px] font-semibold text-zinc-400 tabular-nums">
                {inr(list.reduce((s, p) => s + p.amount, 0))}
              </Text>
            </View>
            <View className="overflow-hidden rounded-2xl bg-white border border-zinc-900/[0.04]">
              {list.map((p, idx) => {
                const open = openKey === `p:${p.id}`;
                return (
                  <View key={p.id} className={idx > 0 ? "border-t border-zinc-900/[0.05]" : ""}>
                    <Pressable
                      onPress={() => setOpenKey(open ? null : `p:${p.id}`)}
                      className="flex-row w-full items-center gap-3 px-3.5 py-2.5"
                    >
                      <DateBlock iso={p.date} tone="violet" />
                      <View className="min-w-0 flex-1">
                        <Text numberOfLines={1} className="text-[12.5px] font-bold text-zinc-800">
                          {p.note ?? "Wage payment"}
                        </Text>
                        <Text className="text-[10.5px] font-semibold text-zinc-400">Paid out</Text>
                      </View>
                      <Text className="shrink-0 text-[12.5px] font-extrabold tabular-nums text-violet-700">
                        {inr(p.amount)}
                      </Text>
                    </Pressable>
                    {open && (
                      <View className="px-3.5 pb-3">
                        <MiniCard worker={worker} kind="payments" iso={p.date} payment={p} onClose={() => setOpenKey(null)} />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        ))}

      {rows > 0 && (
        <Text className="mt-4 text-center text-[11px] font-medium text-zinc-400">
          {mode === "attendance"
            ? `${attendance.length} attendance entries · tap one for details`
            : `${payments.length} payments · tap one for details`}
        </Text>
      )}
    </View>
  );
}
