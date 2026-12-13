import { Pressable, Text, View } from "react-native";
import { ChevronLeft, HardHat } from "lucide-react-native";

export default function AppBar({
  title,
  subtitle,
  showBack,
  onBack,
}: {
  title: string;
  subtitle?: string;
  showBack: boolean;
  onBack?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}) {
  return (
    <View className="relative z-30 shrink-0 border-b border-zinc-900/[0.06] bg-[#F4F5F3]">
      <View className="h-14 flex-row items-center gap-2 px-3">
        <View className="w-10 items-start justify-center">
          {showBack ? (
            <Pressable
              onPress={onBack}
              accessibilityLabel="Go back"
              className="h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm active:opacity-80"
            >
              <ChevronLeft size={20} strokeWidth={2.4} color="#27272a" />
            </Pressable>
          ) : (
            <View className="h-9 w-9 items-center justify-center rounded-[11px] bg-zinc-900 shadow-sm">
              <HardHat size={18} strokeWidth={2.2} color="#ffffff" />
            </View>
          )}
        </View>
        <View className="min-w-0 flex-1 items-center">
          <Text numberOfLines={1} className="text-[15px] font-bold leading-tight tracking-tight text-zinc-900">
            {title}
          </Text>
          {!!subtitle && (
            <Text numberOfLines={1} className="text-[11px] font-medium leading-tight text-zinc-500">
              {subtitle}
            </Text>
          )}
        </View>
        <View className="w-10" />
      </View>
    </View>
  );
}
