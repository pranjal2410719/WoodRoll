import { Pressable, Text, View } from "react-native";
import type { Worker } from "../lib/types";
import { attendanceLevel, inr, last7Days } from "../lib/calc";
import { dayName, dayNum, isToday } from "../lib/dates";
import { cn } from "../utils/cn";

const CIRCLE = ["#F0F2F0", "#A9E8C6", "#4ECB8D", "#17A763", "#0A6E42"];

export default function Last7Days({
  worker,
  selectedDate,
  onSelect,
}: {
  worker: Worker;
  selectedDate: string | null;
  onSelect: (iso: string | null) => void;
}) {
  const days = last7Days(worker);
  const totalEarned = days.reduce((s, d) => s + d.earned, 0);

  return (
    <View>
      <View className="mb-2.5 flex-row items-center justify-between gap-2 px-0.5">
        <Text className="text-[12px] font-bold uppercase tracking-wider text-zinc-400">Last 7 days</Text>
        <Text className="text-[11.5px] font-semibold text-zinc-400">
          Earned <Text className="font-bold text-zinc-600 tabular-nums">{inr(totalEarned)}</Text>
        </Text>
      </View>

      <View className="flex-row gap-1.5">
        {days.map((d) => {
          const rec = d.record;
          const hours = rec ? rec.hours + rec.overtime : 0;
          const absent = rec?.status === "absent";
          const isSel = selectedDate === d.iso;
          const dark = !absent && attendanceLevel(rec) >= 3;

          return (
            <Pressable
              key={d.iso}
              onPress={() => onSelect(isSel ? null : d.iso)}
              accessibilityLabel={`${dayName(d.iso)} ${dayNum(d.iso)}, ${absent ? "absent" : rec ? `${hours} hours` : "no record"}`}
              className="flex-1 flex-col items-center gap-1"
            >
              <View
                className={cn(
                  "aspect-square w-full items-center justify-center rounded-full",
                  isSel ? "bg-zinc-900" : absent ? "bg-rose-50 border border-rose-200" : ""
                )}
                style={
                  isSel || absent
                    ? undefined
                    : { backgroundColor: !rec ? CIRCLE[0] : CIRCLE[attendanceLevel(rec)] }
                }
              >
                <Text
                  className={cn(
                    "text-[12.5px] font-extrabold tabular-nums",
                    isSel ? "text-white" : absent ? "text-rose-500" : dark ? "text-white" : "text-zinc-700"
                  )}
                >
                  {dayNum(d.iso)}
                </Text>
                {!isSel && isToday(d.iso) && (
                  <View className="absolute inset-0 rounded-full border-2 border-emerald-500" />
                )}
              </View>
              <Text
                className={cn(
                  "text-[9px] font-semibold leading-none tabular-nums",
                  isSel ? "text-zinc-900" : absent ? "text-rose-400" : rec ? "text-zinc-500" : "text-zinc-300"
                )}
              >
                {absent ? "Off" : rec ? `${hours}h` : "—"}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
