import { Pressable, Text, View } from "react-native";
import { CalendarCheck2, ChevronRight, Wallet } from "lucide-react-native";
import type { CalendarMode, Worker } from "../lib/types";
import { inr, workerStats } from "../lib/calc";
import { todayISO } from "../lib/dates";
import { cn } from "../utils/cn";
import Avatar from "./Avatar";

export function BalanceBadge({ balance, className }: { balance: number; className?: string }) {
  const conf =
    balance > 0
      ? { label: `Dues ${inr(balance)}`, cls: "bg-amber-50", txt: "text-amber-700", dot: "bg-amber-500" }
      : balance < 0
        ? { label: `Advance ${inr(balance)}`, cls: "bg-sky-50", txt: "text-sky-700", dot: "bg-sky-500" }
        : { label: "Settled", cls: "bg-emerald-50", txt: "text-emerald-700", dot: "bg-emerald-500" };
  return (
    <View className={cn("flex-row items-center gap-1 rounded-full px-2 py-0.5 border border-zinc-900/[0.04]", conf.cls, className)}>
      <View className={cn("h-1.5 w-1.5 rounded-full", conf.dot)} />
      <Text className={cn("text-[11px] font-bold", conf.txt)}>{conf.label}</Text>
    </View>
  );
}

export default function WorkerCard({
  worker,
  index,
  onOpen,
  onOpenRecords,
}: {
  worker: Worker;
  index: number;
  onOpen: (w: Worker) => void;
  onOpenRecords: (w: Worker, m: CalendarMode) => void;
}) {
  const stats = workerStats(worker);
  const todayRec = worker.attendance[todayISO()];
  const attendanceCount = Object.keys(worker.attendance).length;
  const paymentCount = worker.payments.length;

  const today =
    !todayRec
      ? { text: "Not marked", cls: "bg-zinc-900/[0.04]", txt: "text-zinc-500", dot: "bg-zinc-400" }
      : todayRec.status === "present"
        ? { text: `Present · ${todayRec.hours + todayRec.overtime}h`, cls: "bg-emerald-50", txt: "text-emerald-700", dot: "bg-emerald-500" }
        : todayRec.status === "half"
          ? { text: "Half day", cls: "bg-amber-50", txt: "text-amber-700", dot: "bg-amber-500" }
          : { text: "Absent", cls: "bg-rose-50", txt: "text-rose-600", dot: "bg-rose-400" };

  return (
    <View className="rounded-3xl bg-white p-3.5 shadow-sm border border-zinc-900/[0.04]">
      <Pressable onPress={() => onOpen(worker)} className="flex-row w-full items-center gap-3">
        <Avatar src={worker.avatar} name={worker.name} size={50} />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-[15px] font-bold tracking-tight text-zinc-900">
            {worker.name}
          </Text>
          <Text numberOfLines={1} className="mt-0.5 text-[11.5px] font-semibold text-zinc-500">
            {worker.role} · {inr(worker.dailyWage)}/day
          </Text>
          <View className="mt-1.5 flex-row items-center gap-1.5">
            <View className={cn("flex-row items-center gap-1 rounded-full px-1.5 py-0.5", today.cls)}>
              <View className={cn("h-1.5 w-1.5 rounded-full", today.dot)} />
              <Text className={cn("text-[10.5px] font-bold", today.txt)}>{today.text}</Text>
            </View>
            <Text className="text-[10.5px] font-semibold text-zinc-400">{stats.workingDays} days</Text>
          </View>
        </View>
        <View className="h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900/[0.04]">
          <ChevronRight size={15} strokeWidth={2.6} color="#a1a1aa" />
        </View>
      </Pressable>

      <View className="mt-2.5 flex-row items-center justify-between gap-2">
        <Text className="text-[10.5px] font-semibold text-zinc-400">
          Earned <Text className="font-bold text-zinc-600 tabular-nums">{inr(stats.totalEarned)}</Text>
        </Text>
        <BalanceBadge balance={stats.balance} />
      </View>

      <View className="mt-3 flex-row gap-2">
        <Pressable
          onPress={() => onOpenRecords(worker, "attendance")}
          className="h-9 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600/[0.08]"
        >
          <CalendarCheck2 size={14} strokeWidth={2.5} color="#065f46" />
          <Text className="text-[11.5px] font-bold text-emerald-800">Attendance</Text>
          <View className="rounded-full bg-emerald-600/10 px-1.5 py-0.5">
            <Text className="text-[9.5px] font-extrabold tabular-nums text-emerald-800">{attendanceCount}</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => onOpenRecords(worker, "payments")}
          className="h-9 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-violet-600/[0.08]"
        >
          <Wallet size={14} strokeWidth={2.5} color="#5b21b6" />
          <Text className="text-[11.5px] font-bold text-violet-800">Payments</Text>
          <View className="rounded-full bg-violet-600/10 px-1.5 py-0.5">
            <Text className="text-[9.5px] font-extrabold tabular-nums text-violet-800">{paymentCount}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}
