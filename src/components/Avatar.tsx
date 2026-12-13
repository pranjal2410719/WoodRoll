import { useState } from "react";
import { Text, View } from "react-native";
import { Image } from "expo-image";
import { cn } from "../utils/cn";

const PALETTES = [
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({
  src,
  name,
  size = 48,
  className,
}: {
  src: string;
  name: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const palette = PALETTES[(name.charCodeAt(0) + name.length) % PALETTES.length];
  return (
    <View
      className={cn("relative shrink-0 overflow-hidden rounded-full items-center justify-center", palette, className)}
      style={{ width: size, height: size }}
    >
      <Text className="font-bold" style={{ fontSize: Math.round(size * 0.36) }}>
        {initials(name)}
      </Text>
      {!!src && !failed && (
        <Image
          source={{ uri: src }}
          style={{ width: size, height: size, position: "absolute", top: 0, left: 0 }}
          contentFit="cover"
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}
