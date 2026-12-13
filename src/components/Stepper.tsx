import { Pressable, Text, View } from "react-native";
import { Minus, Plus } from "lucide-react-native";

export default function Stepper({
  value,
  onChange,
  min = 0,
  max = 12,
  step = 0.5,
  accent = "emerald",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  accent?: "emerald" | "violet";
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 2) / 2));
  const btn = "h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm border border-zinc-900/[0.07]";
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        disabled={value <= min}
        onPress={() => onChange(clamp(value - step))}
        accessibilityLabel="Decrease"
        className={btn}
        style={{ opacity: value <= min ? 0.35 : 1 }}
      >
        <Minus size={16} strokeWidth={2.6} color="#3f3f46" />
      </Pressable>
      <View className="items-center" style={{ minWidth: 52 }}>
        <Text className="text-[19px] font-extrabold tabular-nums tracking-tight text-zinc-900">
          {value.toFixed(1)}
          <Text className="text-[12px] font-bold text-zinc-400"> h</Text>
        </Text>
      </View>
      <Pressable
        disabled={value >= max}
        onPress={() => onChange(clamp(value + step))}
        accessibilityLabel="Increase"
        className={btn}
        style={{ opacity: value >= max ? 0.35 : 1 }}
      >
        <Plus size={16} strokeWidth={2.6} color="#3f3f46" />
      </Pressable>
    </View>
  );
}
