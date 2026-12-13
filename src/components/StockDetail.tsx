import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { CalendarDays, Info, Layers3, Minus, Palette, Plus, Ruler, Trash2 } from "lucide-react-native";
import type { StockItem } from "../lib/types";
import { inr } from "../lib/calc";
import { fmtDay } from "../lib/dates";
import { stockStatus, stockValue, unitLabel } from "../lib/stock";
import { cn } from "../utils/cn";
import StockPhoto from "./StockPhoto";

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Ruler;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center gap-2.5 py-2">
      <View className="mt-0.5 h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-900/[0.04]">
        <Icon size={13} strokeWidth={2.2} color="#71717a" />
      </View>
      <Text className="w-[86px] shrink-0 text-[11px] font-bold uppercase tracking-wide text-zinc-400">{label}</Text>
      <Text className="min-w-0 flex-1 text-right text-[12px] font-bold text-zinc-800">{value}</Text>
    </View>
  );
}

export default function StockDetail({
  item,
  onAdjust,
  onRemove,
}: {
  item: StockItem;
  onAdjust: (delta: number) => void;
  onRemove: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const st = stockStatus(item);
  const per = unitLabel(item.unit);
  const value = stockValue(item);

  return (
    <View className="px-4 pb-6 pt-4">
      <View className="relative overflow-hidden rounded-3xl bg-white border border-zinc-900/[0.05] shadow-sm">
        <StockPhoto src={item.image} name={item.name} className="aspect-[4/3] w-full" />
        <View className={cn("absolute left-3 top-3 flex-row items-center gap-1 rounded-full bg-white/95 px-2 py-1", st.pill)}>
          <View className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
          <Text className="text-[10.5px] font-extrabold">{st.label}</Text>
        </View>
        {!!item.sku && (
          <View className="absolute bottom-3 right-3 rounded-full bg-zinc-900/80 px-2 py-1">
            <Text className="text-[10px] font-bold tracking-wide text-white">{item.sku}</Text>
          </View>
        )}
      </View>

      <View className="mt-3.5 px-0.5">
        <Text className="text-[10.5px] font-bold uppercase tracking-wider text-violet-600">{item.category}</Text>
        <Text className="mt-0.5 text-[19px] font-extrabold leading-tight tracking-tight text-zinc-900">{item.name}</Text>
        <Text className="mt-0.5 text-[12px] font-semibold text-zinc-500">
          {inr(item.pricePerUnit)} per {per}
        </Text>
      </View>

      <View className="mt-3.5 rounded-3xl bg-white p-4 border border-zinc-900/[0.05] shadow-sm">
        <View className="flex-row items-center justify-between gap-3">
          <View>
            <Text className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">On hand</Text>
            <View className="mt-0.5 flex-row items-baseline gap-1.5">
              <Text className="text-[30px] font-extrabold leading-none tabular-nums text-zinc-900">
                {item.quantity.toLocaleString("en-IN")}
              </Text>
              <Text className="text-[12px] font-bold uppercase tracking-wide text-zinc-400">{item.unit}</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => onAdjust(-1)}
              disabled={item.quantity <= 0}
              accessibilityLabel={`Remove one ${per}`}
              className="h-10 w-10 items-center justify-center rounded-full bg-zinc-900/[0.05]"
              style={{ opacity: item.quantity <= 0 ? 0.3 : 1 }}
            >
              <Minus size={17} strokeWidth={2.6} color="#3f3f46" />
            </Pressable>
            <Pressable
              onPress={() => onAdjust(1)}
              accessibilityLabel={`Add one ${per}`}
              className="h-10 w-10 items-center justify-center rounded-full bg-violet-600"
            >
              <Plus size={17} strokeWidth={2.6} color="#ffffff" />
            </Pressable>
          </View>
        </View>

        <View className="mt-3 flex-row rounded-2xl bg-zinc-900/[0.025] py-2">
          <View className="flex-1 px-2 items-center">
            <Text className="text-[13px] font-extrabold tabular-nums text-zinc-900">{inr(item.pricePerUnit)}</Text>
            <Text className="mt-0.5 text-[9.5px] font-bold uppercase tracking-wide text-zinc-400">Per {per}</Text>
          </View>
          <View className="flex-1 px-2 items-center border-x border-zinc-900/[0.06]">
            <Text className="text-[13px] font-extrabold tabular-nums text-zinc-900">{inr(value)}</Text>
            <Text className="mt-0.5 text-[9.5px] font-bold uppercase tracking-wide text-zinc-400">Stock value</Text>
          </View>
          <View className="flex-1 px-2 items-center">
            <Text className="text-[13px] font-extrabold tabular-nums text-zinc-900">{item.lowAt}</Text>
            <Text className="mt-0.5 text-[9.5px] font-bold uppercase tracking-wide text-zinc-400">Alert below</Text>
          </View>
        </View>

        {st.tone !== "in" && (
          <Text
            className={cn(
              "mt-2.5 rounded-xl px-3 py-2 text-[11.5px] font-bold overflow-hidden",
              st.tone === "out" ? "bg-rose-500/[0.07] text-rose-600" : "bg-amber-500/[0.09] text-amber-700"
            )}
          >
            {st.tone === "out" ? `None left. Restock this item soon.` : `Only ${item.quantity} left. Alert level is ${item.lowAt}.`}
          </Text>
        )}
      </View>

      {(item.material || item.finish || item.size || item.sku || item.addedAt) && (
        <View className="mt-3 rounded-3xl bg-white px-4 py-2 border border-zinc-900/[0.05] shadow-sm">
          <Text className="pt-2 text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">Item details</Text>
          <View>
            {item.material && <DetailRow icon={Layers3} label="Material" value={item.material} />}
            {item.finish && <DetailRow icon={Palette} label="Finish" value={item.finish} />}
            {item.size && <DetailRow icon={Ruler} label="Size" value={item.size} />}
            {item.sku && <DetailRow icon={Info} label="Code" value={item.sku} />}
            {item.addedAt && <DetailRow icon={CalendarDays} label="Added" value={fmtDay(item.addedAt)} />}
          </View>
        </View>
      )}

      {!!item.description && (
        <View className="mt-3 rounded-2xl bg-white px-4 py-3 border border-zinc-900/[0.05]">
          <Text className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">Note</Text>
          <Text className="mt-1 text-[12px] font-medium leading-relaxed text-zinc-600">{item.description}</Text>
        </View>
      )}

      <View className="mt-4">
        {!confirm ? (
          <Pressable onPress={() => setConfirm(true)} className="mx-auto flex-row items-center gap-1.5">
            <Trash2 size={13} strokeWidth={2.4} color="#f43f5e" />
            <Text className="text-[12px] font-bold text-rose-500">Remove item</Text>
          </Pressable>
        ) : (
          <View className="rounded-2xl bg-white p-3.5 border border-rose-500/25">
            <Text className="text-[13px] font-extrabold text-zinc-900">Remove {item.name}?</Text>
            <Text className="mt-0.5 text-[11.5px] font-medium leading-relaxed text-zinc-500">
              This item, its photo and its quantity will be deleted from this phone.
              This cannot be undone.
            </Text>
            <View className="mt-3 flex-row gap-2">
              <Pressable onPress={() => setConfirm(false)} className="h-10 flex-1 items-center justify-center rounded-xl bg-zinc-900/[0.05]">
                <Text className="text-[13px] font-bold text-zinc-600">Keep item</Text>
              </Pressable>
              <Pressable onPress={onRemove} className="h-10 flex-1 items-center justify-center rounded-xl bg-rose-500">
                <Text className="text-[13px] font-extrabold text-white">Remove</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
