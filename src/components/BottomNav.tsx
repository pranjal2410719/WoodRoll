import { Pressable, Text, View } from "react-native";
import { Boxes, CalendarCheck2 } from "lucide-react-native";
import { cn } from "../utils/cn";

export type Tab = "stock" | "attendance";

const TABS: { id: Tab; label: string; icon: typeof Boxes }[] = [
  { id: "stock", label: "Stock", icon: Boxes },
  { id: "attendance", label: "Attendance", icon: CalendarCheck2 },
];

export default function BottomNav({
  tab,
  onChange,
}: {
  tab: Tab;
  onChange: (t: Tab) => void;
}) {
  return (
    <View className="relative z-30 shrink-0 border-t border-zinc-900/[0.06] bg-white pb-2">
      <View className="mx-auto flex-row px-2 py-2" style={{ maxWidth: 320, width: "100%" }}>
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          const color = active ? (id === "attendance" ? "#047857" : "#6d28d9") : "#a1a1aa";
          return (
            <Pressable
              key={id}
              onPress={() => onChange(id)}
              className={cn(
                "flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5",
                active && (id === "attendance" ? "bg-emerald-600/[0.20]" : "bg-violet-600/[0.20]")
              )}
            >
              <Icon size={21} strokeWidth={active ? 2.4 : 2} color={color} />
              <Text
                className="text-[10.5px] font-bold tracking-wide"
                style={{ color }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
