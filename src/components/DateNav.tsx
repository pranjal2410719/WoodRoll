import { useMemo, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react-native";
import { addDaysISO, dayNum, fmtFull, fromISO, isFuture, isToday, monthShort, relativeLabel, toISO, todayISO } from "../lib/dates";
import { cn } from "../utils/cn";

export default function DateNav({
  date,
  onChange,
  maxToday = true,
}: {
  date: string;
  onChange: (iso: string) => void;
  maxToday?: boolean;
}) {
  const today = todayISO();
  const atToday = date >= today;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [view, setView] = useState(() => {
    const d = fromISO(date);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    const out: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(toISO(new Date(view.y, view.m, d)));
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [view]);

  const openPicker = () => {
    const d = fromISO(date);
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setPickerOpen(true);
  };

  const arrow =
    "h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm border border-zinc-900/[0.07]";

  return (
    <View className="flex-row items-center gap-2">
      <Pressable className={arrow} onPress={() => onChange(addDaysISO(date, -1))} accessibilityLabel="Previous day">
        <ChevronLeft size={17} strokeWidth={2.5} color="#3f3f46" />
      </Pressable>

      <Pressable onPress={openPicker} className="h-11 flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-white px-3 border border-zinc-900/[0.07] shadow-sm">
        <CalendarDays size={15} color="#a1a1aa" />
        <Text className="text-[13.5px] font-bold text-zinc-800">{fmtFull(date)}</Text>
        {["Today", "Yesterday"].includes(relativeLabel(date)) && (
          <Text
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide overflow-hidden",
              date === today ? "bg-emerald-600/10 text-emerald-700" : "bg-zinc-900/[0.05] text-zinc-500"
            )}
          >
            {relativeLabel(date)}
          </Text>
        )}
      </Pressable>

      <Pressable
        className={arrow}
        disabled={maxToday && atToday}
        onPress={() => onChange(addDaysISO(date, 1))}
        accessibilityLabel="Next day"
        style={{ opacity: maxToday && atToday ? 0.35 : 1 }}
      >
        <ChevronRight size={17} strokeWidth={2.5} color="#3f3f46" />
      </Pressable>

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: "rgba(9,9,11,0.45)" }}>
          <View className="w-full rounded-3xl bg-white p-4 shadow-xl" style={{ maxWidth: 360 }}>
            <View className="flex-row items-center justify-between">
              <Text className="text-[15px] font-extrabold text-zinc-900">Pick a date</Text>
              <Pressable onPress={() => setPickerOpen(false)} className="h-8 w-8 items-center justify-center rounded-full bg-zinc-900/[0.05]">
                <X size={15} strokeWidth={2.5} color="#52525b" />
              </Pressable>
            </View>
            <View className="mt-3 flex-row items-center justify-between">
              <Pressable
                className="h-8 w-8 items-center justify-center rounded-xl border border-zinc-900/[0.06]"
                onPress={() => {
                  const d = new Date(view.y, view.m - 1, 1);
                  setView({ y: d.getFullYear(), m: d.getMonth() });
                }}
              >
                <ChevronLeft size={16} strokeWidth={2.6} color="#52525b" />
              </Pressable>
              <Text className="text-[13px] font-extrabold text-zinc-800">
                {monthShort(`${view.y}-${String(view.m + 1).padStart(2, "0")}-01`)} {view.y}
              </Text>
              <Pressable
                className="h-8 w-8 items-center justify-center rounded-xl border border-zinc-900/[0.06]"
                onPress={() => {
                  const d = new Date(view.y, view.m + 1, 1);
                  setView({ y: d.getFullYear(), m: d.getMonth() });
                }}
              >
                <ChevronRight size={16} strokeWidth={2.6} color="#52525b" />
              </Pressable>
            </View>
            <View className="mt-2 flex-row flex-wrap">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <Text key={i} className="w-[14.28%] text-center text-[10px] font-bold uppercase text-zinc-400">{d}</Text>
              ))}
            </View>
            <View className="mt-1 flex-row flex-wrap">
              {cells.map((iso, i) =>
                iso ? (
                  <Pressable
                    key={iso}
                    disabled={maxToday && isFuture(iso)}
                    onPress={() => {
                      onChange(iso);
                      setPickerOpen(false);
                    }}
                    className="w-[14.28%] items-center py-1"
                  >
                    <View
                      className={cn(
                        "h-9 w-9 items-center justify-center rounded-full",
                        iso === date && "bg-zinc-900",
                        isToday(iso) && iso !== date && "border border-emerald-500"
                      )}
                    >
                      <Text
                        className={cn(
                          "text-[12px] font-bold tabular-nums",
                          iso === date ? "text-white" : isFuture(iso) && maxToday ? "text-zinc-300" : "text-zinc-700"
                        )}
                      >
                        {dayNum(iso)}
                      </Text>
                    </View>
                  </Pressable>
                ) : (
                  <View key={`e-${i}`} className="w-[14.28%] py-1"><View className="h-9 w-9" /></View>
                )
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
