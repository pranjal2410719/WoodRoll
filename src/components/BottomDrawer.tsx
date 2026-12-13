import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { X } from "lucide-react-native";

export default function BottomDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityLabel="Close drawer"
          onPress={onClose}
          className="absolute inset-0 bg-zinc-950/45"
        />
        <View className="flex-col rounded-t-[26px] bg-[#FBFBF9] px-5 pb-5 pt-2.5 shadow-lg" style={{ maxHeight: "92%" }}>
          <View className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-zinc-900/15" />
          <View className="mb-2 flex-row items-start justify-between gap-3">
            <View className="min-w-0 flex-1">
              <Text className="text-[17px] font-extrabold tracking-tight text-zinc-900">{title}</Text>
              {!!subtitle && (
                <Text className="mt-0.5 text-[12px] font-medium text-zinc-500">{subtitle}</Text>
              )}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close"
              className="h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900/[0.05]"
            >
              <X size={16} strokeWidth={2.5} color="#52525b" />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View className="pt-2">{children}</View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
