import { Pressable, Text, View } from "react-native";
import { CalendarPlus, Clock, Moon, Wallet, X } from "lucide-react-native";
import type { Worker } from "../lib/types";
import { dayDetail, inr, isSettledOn } from "../lib/calc";
import { fmtDay, isFuture, relativeLabel } from "../lib/dates";

export default function DayPopover({
  worker,
  iso,
  onClose,
  onMark,
  onPay,
}: {
  worker: Worker;
  iso: string;
  arrowLeft?: number;
  above?: boolean;
  onClose: () => void;
  onMark: (iso: string) => void;
  onPay: (iso: string) => void;
}) {
  const d = dayDetail(worker, iso);
  const settled = d.paid > 0 && isSettledOn(worker, iso);
  const future = isFuture(iso);
  const empty = !d.record && d.paid === 0;

  return (
    <View className="w-full rounded-2xl bg-white p-3 shadow-lg border border-zinc-900/10">
      <View className="flex-row items-start justify-between gap-2">
        <View>
          <Text className="text-[13px] font-extrabold tracking-tight text-zinc-900">{fmtDay(iso)}</Text>
          <Text className="text-[10.5px] font-semibold text-zinc-400">
            {relativeLabel(iso)}
            {settled ? <Text className="font-bold text-emerald-600"> · Settled</Text> : null}
          </Text>
        </View>
        <Pressable onPress={onClose} accessibilityLabel="Close" className="h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900/[0.04]">
          <X size={13} strokeWidth={2.6} color="#71717a" />
        </Pressable>
      </View>

      {d.record && d.record.status !== "absent" && (
        <View className="mt-2.5 flex-row items-center justify-between rounded-xl bg-emerald-600/[0.07] px-2.5 py-2">
          <View className="flex-row items-center gap-2">
            <View className="h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/15">
              <Clock size={14} strokeWidth={2.4} color="#047857" />
            </View>
            <View>
              <Text className="text-[12px] font-bold leading-tight text-zinc-800">
                {d.record.status === "half" ? "Half day" : "Worked"} · {d.record.hours}h
                {d.record.overtime > 0 ? <Text className="text-emerald-700"> +{d.record.overtime}h OT</Text> : null}
              </Text>
              <Text className="text-[10px] font-semibold leading-tight text-zinc-400">Day earnings</Text>
            </View>
          </View>
          <Text className="text-[13px] font-extrabold text-emerald-700">{inr(d.earned)}</Text>
        </View>
      )}
      {d.record?.status === "absent" && (
        <View className="mt-2.5 flex-row items-center gap-2 rounded-xl bg-rose-500/[0.06] px-2.5 py-2">
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-rose-500/10">
            <Moon size={14} strokeWidth={2.4} color="#e11d48" />
          </View>
          <Text className="text-[12px] font-bold text-zinc-700">Absent · no earnings</Text>
        </View>
      )}
      {!d.record && d.paid > 0 && !future && (
        <Text className="mt-2 text-[11.5px] font-medium text-zinc-400">
          No attendance marked for this day.
        </Text>
      )}

      {d.payments.map((p) => (
        <View key={p.id} className="mt-1.5 flex-row items-center justify-between rounded-xl bg-violet-600/[0.06] px-2.5 py-2">
          <View className="flex-row items-center gap-2">
            <View className="h-7 w-7 items-center justify-center rounded-lg bg-violet-600/10">
              <Wallet size={14} strokeWidth={2.4} color="#6d28d9" />
            </View>
            <View>
              <Text className="text-[12px] font-bold leading-tight text-zinc-800">{p.note ?? "Wage payment"}</Text>
              <Text className="text-[10px] font-semibold leading-tight text-zinc-400">Paid out</Text>
            </View>
          </View>
          <Text className="text-[13px] font-extrabold text-violet-700">{inr(p.amount)}</Text>
        </View>
      ))}

      {empty && (
        <Text className="mt-2 text-[11.5px] font-medium leading-snug text-zinc-400">
          {future ? "This day hasn't happened yet." : "No work or payment recorded for this day."}
        </Text>
      )}

      {!future && (
        <View className="mt-3 flex-row gap-1.5">
          <Pressable onPress={() => onMark(iso)} className="h-8 flex-1 flex-row items-center justify-center gap-1 rounded-[10px] bg-emerald-600">
            <CalendarPlus size={13} strokeWidth={2.5} color="#ffffff" />
            <Text className="text-[11.5px] font-bold text-white">{d.record ? "Edit day" : "Mark day"}</Text>
          </Pressable>
          <Pressable onPress={() => onPay(iso)} className="h-8 flex-1 flex-row items-center justify-center gap-1 rounded-[10px] bg-violet-600">
            <Wallet size={13} strokeWidth={2.5} color="#ffffff" />
            <Text className="text-[11.5px] font-bold text-white">Pay</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
