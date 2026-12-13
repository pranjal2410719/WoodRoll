import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { CalendarCheck2, Clock3, Phone, Trash2, Wallet } from "lucide-react-native";
import type { CalendarMode, Worker } from "../lib/types";
import { inr, workerStats } from "../lib/calc";
import { fromISO, isFuture, todayISO } from "../lib/dates";
import { cn } from "../utils/cn";
import Avatar from "./Avatar";
import ContributionCalendar from "./ContributionCalendar";
import Last7Days from "./Last7Days";
import { BalanceBadge } from "./WorkerCard";

export default function WorkerDetail({
  worker,
  mode,
  onModeChange,
  selectedDate,
  onSelectDate,
  onMark,
  onPay,
  onOpenHistory,
  onRemove,
}: {
  worker: Worker;
  mode: CalendarMode;
  onModeChange: (m: CalendarMode) => void;
  selectedDate: string | null;
  onSelectDate: (iso: string | null) => void;
  onMark: (iso: string) => void;
  onPay: (iso: string) => void;
  onOpenHistory: (m: CalendarMode) => void;
  onRemove: () => void;
}) {
  const stats = workerStats(worker);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const actionDate =
    selectedDate && !isFuture(selectedDate) ? selectedDate : todayISO();

  const balanceTone =
    stats.balance > 0
      ? { bg: "bg-amber-500/[0.08]", txt: "text-amber-700", label: "Pending dues · to pay" }
      : stats.balance < 0
        ? { bg: "bg-sky-500/[0.08]", txt: "text-sky-700", label: "Advance given" }
        : { bg: "bg-emerald-600/[0.07]", txt: "text-emerald-700", label: "Payment balance" };

  return (
    <View className="px-4 pb-6 pt-4">
      <View className="relative rounded-3xl bg-white p-4 shadow-sm border border-zinc-900/[0.04]">
        <Pressable
          onPress={() => setConfirmRemove((v) => !v)}
          accessibilityLabel="Remove worker"
          className={cn(
            "absolute right-3 top-3 z-10 h-7 w-7 items-center justify-center rounded-full",
            confirmRemove ? "bg-rose-500" : "bg-zinc-900/[0.04]"
          )}
        >
          <Trash2 size={13} strokeWidth={2.4} color={confirmRemove ? "#ffffff" : "#a1a1aa"} />
        </Pressable>

        <View className="flex-row items-center gap-3.5 pr-7">
          <Avatar src={worker.avatar} name={worker.name} size={62} />
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="text-[19px] font-extrabold tracking-tight text-zinc-900">
              {worker.name}
            </Text>
            <Text numberOfLines={1} className="mt-0.5 text-[12.5px] font-semibold text-zinc-500">
              {worker.role} · {inr(worker.dailyWage)}/day
            </Text>
            <View className="mt-0.5 flex-row items-center gap-1">
              <Phone size={11} color="#a1a1aa" />
              <Text className="text-[11.5px] font-medium text-zinc-400">{worker.phone}</Text>
            </View>
          </View>
          <BalanceBadge balance={stats.balance} className="shrink-0" />
        </View>

        <View className={cn("mt-4 flex-row items-center justify-between rounded-2xl px-4 py-3", balanceTone.bg)}>
          <View>
            <Text className="text-[10.5px] font-extrabold uppercase tracking-wider text-zinc-400">
              {balanceTone.label}
            </Text>
            <Text className={cn("mt-0.5 text-[22px] font-extrabold leading-none tabular-nums", balanceTone.txt)}>
              {stats.balance === 0 ? "All settled" : inr(stats.balance)}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-[11px] font-medium text-zinc-500">
              Earned <Text className="font-bold text-zinc-700">{inr(stats.totalEarned)}</Text>
            </Text>
            <Text className="text-[11px] font-medium text-zinc-500">
              Paid <Text className="font-bold text-zinc-700">{inr(stats.totalPaid)}</Text>
            </Text>
          </View>
        </View>

        <View className="mt-3 flex-row">
          {[
            { label: "Working days", value: String(stats.workingDays) },
            { label: "Hours + OT", value: `${Math.round(stats.totalHours)}h` },
            { label: "Earned in " + new Date().toLocaleString("en", { month: "short" }), value: inr(stats.earnedThisMonth) },
          ].map((s, i) => (
            <View key={s.label} className={cn("flex-1 px-2 items-center", i > 0 && "border-l border-zinc-900/[0.05]")}>
              <Text numberOfLines={1} className="text-[15px] font-extrabold tabular-nums tracking-tight text-zinc-900">
                {s.value}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {confirmRemove && (
          <View className="mt-3 rounded-2xl bg-rose-500/[0.06] p-3 border border-rose-500/20">
            <Text className="text-[12.5px] font-extrabold text-zinc-900">Remove {worker.name}?</Text>
            <Text className="mt-0.5 text-[11px] font-medium leading-relaxed text-zinc-500">
              All attendance, payments and the photo of this worker will be deleted
              from this phone. This cannot be undone.
            </Text>
            <View className="mt-2.5 flex-row gap-2">
              <Pressable onPress={() => setConfirmRemove(false)} className="h-9 flex-1 items-center justify-center rounded-xl bg-white border border-zinc-900/[0.06]">
                <Text className="text-[12.5px] font-bold text-zinc-600">Keep worker</Text>
              </Pressable>
              <Pressable onPress={onRemove} className="h-9 flex-1 items-center justify-center rounded-xl bg-rose-500">
                <Text className="text-[12.5px] font-extrabold text-white">Remove</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      <View className="relative z-0 mt-5">
        <Last7Days worker={worker} selectedDate={selectedDate} onSelect={onSelectDate} />
      </View>

      <View className="relative z-10 mt-4">
        <ContributionCalendar
          worker={worker}
          mode={mode}
          onModeChange={onModeChange}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onMark={onMark}
          onPay={onPay}
          onOpenAll={() => onOpenHistory(mode)}
        />
      </View>

      <View className="mt-4 flex-row items-center justify-center gap-1.5">
        <Clock3 size={12} color="#a1a1aa" />
        <Text className="text-center text-[11px] font-medium text-zinc-400">
          Joined {fromISO(worker.joinedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · balances update automatically
        </Text>
      </View>

      <View className="mt-5 flex-row gap-2">
        <Pressable onPress={() => onMark(actionDate)} className="h-[52px] flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 shadow-sm">
          <CalendarCheck2 size={19} strokeWidth={2.3} color="#ffffff" />
          <Text className="text-[14px] font-extrabold text-white">Mark Attendance</Text>
        </Pressable>
        <Pressable onPress={() => onPay(actionDate)} className="h-[52px] flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-violet-600 shadow-sm">
          <Wallet size={19} strokeWidth={2.3} color="#ffffff" />
          <Text className="text-[14px] font-extrabold text-white">Settle Payment</Text>
        </Pressable>
      </View>
    </View>
  );
}
