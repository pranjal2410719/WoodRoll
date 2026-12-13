import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { IndianRupee, Plus, Search, SearchX, UserCheck, Users } from "lucide-react-native";
import type { CalendarMode, Worker } from "../lib/types";
import { inr, workerStats } from "../lib/calc";
import { todayISO } from "../lib/dates";
import WorkerCard from "./WorkerCard";

export default function AttendanceList({
  workers,
  onOpen,
  onOpenRecords,
  onAddWorker,
}: {
  workers: Worker[];
  onOpen: (w: Worker) => void;
  onOpenRecords: (w: Worker, m: CalendarMode) => void;
  onAddWorker: () => void;
}) {
  const [query, setQuery] = useState("");

  const summary = useMemo(() => {
    let present = 0;
    let dues = 0;
    for (const w of workers) {
      const rec = w.attendance[todayISO()];
      if (rec && rec.status !== "absent") present++;
      const b = workerStats(w).balance;
      if (b > 0) dues += b;
    }
    return { present, dues };
  }, [workers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return workers;
    return workers.filter(
      (w) => w.name.toLowerCase().includes(q) || w.role.toLowerCase().includes(q)
    );
  }, [workers, query]);

  const tiles = [
    { icon: Users, label: "Workers", value: String(workers.length), tint: "bg-zinc-900/[0.05]", iconColor: "#3f3f46" },
    { icon: UserCheck, label: "Present today", value: `${summary.present}/${workers.length}`, tint: "bg-emerald-600/10", iconColor: "#047857" },
    { icon: IndianRupee, label: "Total dues", value: inr(summary.dues), tint: "bg-amber-500/10", iconColor: "#b45309" },
  ];

  return (
    <View className="px-4 pb-6 pt-4">
      <View className="flex-row gap-2">
        {tiles.map(({ icon: Icon, label, value, tint, iconColor }) => (
          <View key={label} className="flex-1 rounded-2xl bg-white px-3 py-2.5 border border-zinc-900/[0.04] shadow-sm">
            <View className={`mb-1.5 h-6 w-6 items-center justify-center rounded-lg ${tint}`}>
              <Icon size={13} strokeWidth={2.4} color={iconColor} />
            </View>
            <Text numberOfLines={1} className="text-[14px] font-extrabold leading-none tracking-tight text-zinc-900">
              {value}
            </Text>
            <Text numberOfLines={1} className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
              {label}
            </Text>
          </View>
        ))}
      </View>

      <View className="relative mt-4 flex-row items-center">
        <View className="absolute left-3.5 z-10">
          <Search size={17} color="#a1a1aa" />
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search worker or trade…"
          placeholderTextColor="#a1a1aa"
          className="h-11 w-full rounded-2xl bg-white pl-10 pr-4 text-[14px] font-medium text-zinc-900 shadow-sm border border-zinc-900/[0.05]"
        />
      </View>

      <View className="mt-4 flex-row items-center justify-between gap-2 px-0.5">
        <Text className="text-[12px] font-bold uppercase tracking-wider text-zinc-400">
          All workers <Text className="font-semibold normal-case tracking-normal">· {filtered.length}</Text>
        </Text>
        <Pressable
          onPress={onAddWorker}
          className="h-8 shrink-0 flex-row items-center gap-1 rounded-full bg-zinc-900 pl-2.5 pr-3"
        >
          <Plus size={13} strokeWidth={3} color="#ffffff" />
          <Text className="text-[11.5px] font-bold text-white">Add worker</Text>
        </Pressable>
      </View>

      <View className="mt-2.5 flex-col gap-2.5">
        {filtered.map((w, i) => (
          <WorkerCard key={w.id} worker={w} index={i} onOpen={onOpen} onOpenRecords={onOpenRecords} />
        ))}
      </View>

      {filtered.length === 0 && (
        <View className="flex-col items-center py-14">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900/[0.04]">
            <SearchX size={22} color="#a1a1aa" />
          </View>
          <Text className="mt-3 text-[14px] font-bold text-zinc-700">No workers found</Text>
          <Text className="mt-0.5 text-[12.5px] font-medium text-zinc-400">
            Try a different name or trade.
          </Text>
        </View>
      )}
    </View>
  );
}
