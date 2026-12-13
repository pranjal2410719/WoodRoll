import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Minus, PackageSearch, Plus, Search } from "lucide-react-native";
import type { StockItem } from "../lib/types";
import { inr } from "../lib/calc";
import { stockStatus, stockValue, unitLabel } from "../lib/stock";
import { cn } from "../utils/cn";
import StockPhoto from "./StockPhoto";

type Filter = "all" | "low" | "out";

export default function StockScreen({
  stock,
  onOpen,
  onAdd,
  onAdjust,
}: {
  stock: StockItem[];
  onOpen: (item: StockItem) => void;
  onAdd: () => void;
  onAdjust: (id: string, delta: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(
    () => ({
      low: stock.filter((s) => s.quantity > 0 && s.quantity <= s.lowAt).length,
      out: stock.filter((s) => s.quantity <= 0).length,
      pieces: stock.reduce((sum, s) => sum + s.quantity, 0),
      value: stock.reduce((sum, s) => sum + stockValue(s), 0),
    }),
    [stock]
  );

  const filtered = stock.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      (s.sku ?? "").toLowerCase().includes(q) ||
      (s.material ?? "").toLowerCase().includes(q);
    const tone = stockStatus(s).tone;
    const matchF =
      filter === "all" || (filter === "low" && tone === "low") || (filter === "out" && tone === "out");
    return matchQ && matchF;
  });

  return (
    <View className="px-4 pb-6 pt-4">
      <View className="rounded-3xl bg-zinc-900 px-4 py-3.5">
        <View className="flex-row items-start justify-between">
          <View>
            <Text className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">Stock value</Text>
            <Text className="mt-0.5 text-[21px] font-extrabold leading-none tabular-nums text-white">
              {inr(counts.value)}
            </Text>
          </View>
          <View className="flex-row gap-1.5">
            <View className="rounded-full bg-amber-400/15 px-2.5 py-1">
              <Text className="text-[11px] font-bold text-amber-300">{counts.low} low</Text>
            </View>
            <View className="rounded-full bg-rose-400/15 px-2.5 py-1">
              <Text className="text-[11px] font-bold text-rose-300">{counts.out} out</Text>
            </View>
          </View>
        </View>
        <Text className="mt-2 border-t border-white/10 pt-2 text-[11px] font-medium text-zinc-400">
          {stock.length} items · {counts.pieces.toLocaleString("en-IN")} units on hand
        </Text>
      </View>

      <View className="relative mt-4 flex-row items-center">
        <View className="absolute left-3.5 z-10">
          <Search size={17} color="#a1a1aa" />
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search desks, beds, tables…"
          placeholderTextColor="#a1a1aa"
          className="h-11 w-full rounded-2xl bg-white pl-10 pr-4 text-[14px] font-medium text-zinc-900 shadow-sm border border-zinc-900/[0.05]"
        />
      </View>

      <View className="mt-3 flex-row gap-1.5">
        {(
          [
            { id: "all", label: "All items" },
            { id: "low", label: "Low stock" },
            { id: "out", label: "Out of stock" },
          ] as { id: Filter; label: string }[]
        ).map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            className={cn(
              "rounded-full px-3 py-1.5 border",
              filter === f.id
                ? "bg-zinc-900 border-zinc-900"
                : "bg-white border-zinc-900/[0.07]"
            )}
          >
            <Text className={cn("text-[12px] font-bold", filter === f.id ? "text-white" : "text-zinc-500")}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="mt-4 flex-row items-center justify-between gap-2 px-0.5">
        <Text className="text-[12px] font-bold uppercase tracking-wider text-zinc-400">
          Items <Text className="font-semibold normal-case tracking-normal">· {filtered.length}</Text>
        </Text>
        <Pressable onPress={onAdd} className="h-8 shrink-0 flex-row items-center gap-1 rounded-full bg-zinc-900 pl-2.5 pr-3">
          <Plus size={13} strokeWidth={3} color="#ffffff" />
          <Text className="text-[11.5px] font-bold text-white">Add item</Text>
        </Pressable>
      </View>

      <View className="mt-2.5 flex-row flex-wrap" style={{ marginHorizontal: -5 }}>
        {filtered.map((item) => {
          const st = stockStatus(item);
          return (
            <View key={item.id} style={{ width: "50%", paddingHorizontal: 5, paddingBottom: 10 }}>
              <View className="overflow-hidden rounded-2xl bg-white border border-zinc-900/[0.05] shadow-sm">
                <Pressable onPress={() => onOpen(item)} className="block w-full">
                  <View className="relative">
                    <StockPhoto src={item.image} name={item.name} className="aspect-[4/3] w-full" />
                    <StockPhotoOverlay item={item} tone={st.tone} pill={st.pill} dot={st.dot} />
                  </View>
                  <View className="px-2.5 pb-1 pt-2">
                    <Text numberOfLines={2} className="text-[12px] font-bold leading-snug text-zinc-900" style={{ minHeight: 34 }}>
                      {item.name}
                    </Text>
                    <Text numberOfLines={1} className="mt-0.5 text-[10px] font-semibold text-zinc-400">
                      {item.category} · {inr(item.pricePerUnit)}
                    </Text>
                  </View>
                </Pressable>
                <View className="flex-row items-center justify-between gap-1 px-2 pb-2 pt-1">
                  <Text className="text-[13px] font-extrabold tabular-nums text-zinc-900">
                    {item.quantity.toLocaleString("en-IN")}
                    <Text className="text-[9px] font-bold uppercase text-zinc-400"> {unitLabel(item.unit)}</Text>
                  </Text>
                  <View className="flex-row items-center gap-1">
                    <Pressable
                      onPress={() => onAdjust(item.id, -1)}
                      disabled={item.quantity <= 0}
                      accessibilityLabel={`Remove one ${unitLabel(item.unit)} of ${item.name}`}
                      className="h-7 w-7 items-center justify-center rounded-full bg-zinc-900/[0.05]"
                      style={{ opacity: item.quantity <= 0 ? 0.3 : 1 }}
                    >
                      <Minus size={13} strokeWidth={2.8} color="#52525b" />
                    </Pressable>
                    <Pressable
                      onPress={() => onAdjust(item.id, 1)}
                      accessibilityLabel={`Add one ${unitLabel(item.unit)} of ${item.name}`}
                      className="h-7 w-7 items-center justify-center rounded-full bg-violet-600"
                    >
                      <Plus size={13} strokeWidth={2.8} color="#ffffff" />
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {filtered.length === 0 && (
        <View className="flex-col items-center py-14">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900/[0.04]">
            <PackageSearch size={22} color="#a1a1aa" />
          </View>
          <Text className="mt-3 text-[14px] font-bold text-zinc-700">
            {stock.length === 0 ? "No items yet" : "Nothing matches"}
          </Text>
          <Text className="mt-0.5 text-[12.5px] font-medium text-zinc-400">
            {stock.length === 0 ? "Tap Add item to add your first item." : "Try another search or filter."}
          </Text>
        </View>
      )}
    </View>
  );
}

function StockPhotoOverlay({ tone, pill, dot }: { item: StockItem; tone: string; pill: string; dot: string }) {
  if (tone === "in") return null;
  return (
    <View className={cn("absolute left-2 top-2 flex-row items-center gap-1 rounded-full bg-white/95 px-1.5 py-0.5", pill)}>
      <View className={cn("h-1 w-1 rounded-full", dot)} />
      <Text className="text-[9.5px] font-extrabold">{tone === "out" ? "Out" : "Low"}</Text>
    </View>
  );
}
