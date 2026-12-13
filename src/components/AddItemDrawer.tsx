import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import { Camera, ImagePlus, PackagePlus, X } from "lucide-react-native";
import { STOCK_CATEGORIES } from "../lib/data";
import { inr } from "../lib/calc";
import { pickItemPhoto } from "../lib/storage";
import { cn } from "../utils/cn";
import BottomDrawer from "./BottomDrawer";

export interface NewStockInput {
  name: string;
  category: string;
  unit: string;
  quantity: number;
  lowAt: number;
  pricePerUnit: number;
  image: string;
  material: string;
  finish: string;
  size: string;
  description: string;
}

const UNITS = ["pcs", "sets", "boxes"];

const field =
  "h-11 w-full rounded-xl bg-white px-3.5 text-[13.5px] font-semibold text-zinc-900 border border-zinc-900/[0.07]";
const labelCls = "mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-zinc-400";

export default function AddItemDrawer({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (input: NewStockInput) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(STOCK_CATEGORIES[0]);
  const [unit, setUnit] = useState("pcs");
  const [quantity, setQuantity] = useState("1");
  const [lowAt, setLowAt] = useState("2");
  const [price, setPrice] = useState("");
  const [material, setMaterial] = useState("");
  const [finish, setFinish] = useState("");
  const [size, setSize] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setName("");
    setCategory(STOCK_CATEGORIES[0]);
    setUnit("pcs");
    setQuantity("1");
    setLowAt("2");
    setPrice("");
    setMaterial("");
    setFinish("");
    setSize("");
    setDescription("");
    setImage("");
    setError("");
    setBusy(false);
  };

  const close = () => {
    onClose();
    reset();
  };

  const pickPhoto = async () => {
    setBusy(true);
    setError("");
    try {
      const uri = await pickItemPhoto();
      if (uri) setImage(uri);
    } catch {
      setError("Could not read that image. Try another one.");
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    const cleanName = name.trim();
    const amount = Number(price.replace(/[^0-9.]/g, ""));
    const qty = Number(quantity.replace(/[^0-9.]/g, ""));
    const low = Number(lowAt.replace(/[^0-9.]/g, ""));

    if (cleanName.length < 2) {
      setError("Enter the item name.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a price above 0.");
      return;
    }
    if (!Number.isFinite(qty) || qty < 0) {
      setError("Quantity cannot be less than 0.");
      return;
    }
    if (!Number.isFinite(low) || low < 0) {
      setError("Low-stock alert cannot be less than 0.");
      return;
    }

    onCreate({
      name: cleanName,
      category,
      unit,
      quantity: Math.round(qty),
      lowAt: Math.round(low),
      pricePerUnit: Math.round(amount),
      image,
      material: material.trim(),
      finish: finish.trim(),
      size: size.trim(),
      description: description.trim(),
    });
    reset();
  };

  return (
    <BottomDrawer open={open} onClose={close} title="Add stock item" subtitle="Saved on this phone only">
      <View className="flex-col gap-4">
        <View>
          <Text className={labelCls}>Photo</Text>
          <Pressable onPress={pickPhoto} className="relative w-full overflow-hidden rounded-2xl bg-white border border-zinc-900/[0.07]" style={{ aspectRatio: 16 / 10 }}>
            {image ? (
              <Image source={{ uri: image }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
            ) : (
              <View className="absolute inset-0 flex-col items-center justify-center gap-1.5">
                <ImagePlus size={22} strokeWidth={1.9} color="#a1a1aa" />
                <Text className="text-[11.5px] font-semibold text-zinc-400">
                  {busy ? "Preparing photo…" : "Tap to pick a photo"}
                </Text>
              </View>
            )}
            <View className="absolute bottom-2 right-2 flex-row h-8 items-center gap-1.5 rounded-full bg-zinc-900/85 px-3">
              <Camera size={13} strokeWidth={2.4} color="#ffffff" />
              <Text className="text-[11px] font-bold text-white">{image ? "Change" : "Add"}</Text>
            </View>
          </Pressable>
          {!!image && (
            <Pressable onPress={() => setImage("")} className="mx-auto mt-1.5 flex-row items-center gap-1">
              <X size={12} strokeWidth={2.6} color="#f43f5e" />
              <Text className="text-[11px] font-bold text-rose-500">Remove photo</Text>
            </Pressable>
          )}
        </View>

        <View>
          <Text className={labelCls}>Item name</Text>
          <TextInput value={name} onChangeText={setName} placeholder="e.g. Office Chair" placeholderTextColor="#a1a1aa" className={field} />
        </View>

        <View>
          <Text className={labelCls}>Category</Text>
          <View className="flex-row flex-wrap gap-1.5">
            {STOCK_CATEGORIES.map((c) => (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                className={cn(
                  "h-8 items-center justify-center rounded-full px-3 border",
                  category === c ? "bg-zinc-900 border-zinc-900" : "bg-white border-zinc-900/[0.07]"
                )}
              >
                <Text className={cn("text-[12px] font-bold", category === c ? "text-white" : "text-zinc-500")}>{c}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="flex-row gap-2.5">
          <View className="flex-1">
            <Text className={labelCls}>Quantity</Text>
            <TextInput value={quantity} onChangeText={setQuantity} keyboardType="numeric" className={cn(field, "tabular-nums")} />
          </View>
          <View className="flex-1">
            <Text className={labelCls}>Alert below</Text>
            <TextInput value={lowAt} onChangeText={setLowAt} keyboardType="numeric" className={cn(field, "tabular-nums")} />
          </View>
        </View>

        <View>
          <Text className={labelCls}>Unit</Text>
          <View className="flex-row gap-1.5">
            {UNITS.map((u) => (
              <Pressable
                key={u}
                onPress={() => setUnit(u)}
                className={cn(
                  "h-8 flex-1 items-center justify-center rounded-full border",
                  unit === u ? "bg-zinc-900 border-zinc-900" : "bg-white border-zinc-900/[0.07]"
                )}
              >
                <Text className={cn("text-[12px] font-bold", unit === u ? "text-white" : "text-zinc-500")}>{u}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View>
          <Text className={labelCls}>Price per unit</Text>
          <View className="relative flex-row items-center">
            <Text className="absolute left-3 z-10 text-[13.5px] font-bold text-zinc-400">₹</Text>
            <TextInput value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="0" placeholderTextColor="#a1a1aa" className={cn(field, "pl-7 tabular-nums")} />
          </View>
          <Text className="mt-1 text-[10px] font-semibold text-zinc-400">
            {Number(price) > 0 ? `${inr(Number(price))} per ${unit.replace(/s$/, "")}` : "Enter an amount"}
          </Text>
        </View>

        <View>
          <Text className={labelCls}>Details (optional)</Text>
          <View className="flex-col gap-2">
            <TextInput value={material} onChangeText={setMaterial} placeholder="Material · e.g. solid teak" placeholderTextColor="#a1a1aa" className={field} />
            <View className="flex-row gap-2">
              <View className="flex-1">
                <TextInput value={finish} onChangeText={setFinish} placeholder="Finish" placeholderTextColor="#a1a1aa" className={field} />
              </View>
              <View className="flex-1">
                <TextInput value={size} onChangeText={setSize} placeholder="Size" placeholderTextColor="#a1a1aa" className={field} />
              </View>
            </View>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
              placeholder="Short note about this item"
              placeholderTextColor="#a1a1aa"
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-[13px] font-semibold text-zinc-900 border border-zinc-900/[0.07]"
              style={{ minHeight: 64, textAlignVertical: "top" }}
            />
          </View>
        </View>

        {!!error && (
          <Text className="rounded-xl bg-rose-500/[0.07] px-3 py-2 text-[11.5px] font-semibold text-rose-600 overflow-hidden">
            {error}
          </Text>
        )}

        <Pressable onPress={submit} disabled={busy} className="h-12 w-full flex-row items-center justify-center gap-2 rounded-2xl bg-violet-600 shadow-sm" style={{ opacity: busy ? 0.6 : 1 }}>
          <PackagePlus size={17} strokeWidth={2.5} color="#ffffff" />
          <Text className="text-[15px] font-extrabold text-white">Add item</Text>
        </Pressable>

        <Text className="pb-1 text-center text-[10.5px] font-medium leading-relaxed text-zinc-400">
          This item and its photo stay only on this phone. No one else can see them.
        </Text>
      </View>
    </BottomDrawer>
  );
}
