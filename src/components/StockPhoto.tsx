import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { Package } from "lucide-react-native";
import { cn } from "../utils/cn";

const BUNDLED: Record<string, number> = {
  "bed-queen.jpg": require("../../assets/items/bed-queen.jpg"),
  "bed-single.jpg": require("../../assets/items/bed-single.jpg"),
  "bookshelf.jpg": require("../../assets/items/bookshelf.jpg"),
  "chair-office.jpg": require("../../assets/items/chair-office.jpg"),
  "desk-office.jpg": require("../../assets/items/desk-office.jpg"),
  "desk-study.jpg": require("../../assets/items/desk-study.jpg"),
  "table-coffee.jpg": require("../../assets/items/table-coffee.jpg"),
  "table-dining.jpg": require("../../assets/items/table-dining.jpg"),
  "wardrobe.jpg": require("../../assets/items/wardrobe.jpg"),
};

export default function StockPhoto({
  src,
  name,
  className,
}: {
  src?: string;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const base = src ? src.split("/").pop() ?? "" : "";
  const bundled = base ? BUNDLED[base] : undefined;
  const uriSource = src && !bundled && !src.startsWith("/") ? { uri: src } : undefined;

  return (
    <View className={cn("relative overflow-hidden bg-[#EDEEEA]", className)}>
      {!src || failed || (!bundled && !uriSource) ? (
        <View className="absolute inset-0 items-center justify-center">
          <Package size={26} strokeWidth={1.8} color="#a1a1aa" />
        </View>
      ) : (
        <Image
          source={bundled ?? uriSource}
          accessibilityLabel={name}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
          contentFit="cover"
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}
