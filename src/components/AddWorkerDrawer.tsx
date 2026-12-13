import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Camera, UserPlus } from "lucide-react-native";
import { inr } from "../lib/calc";
import { todayISO } from "../lib/dates";
import { pickAvatarPhoto } from "../lib/storage";
import { cn } from "../utils/cn";
import Avatar from "./Avatar";
import BottomDrawer from "./BottomDrawer";
import DateNav from "./DateNav";

export interface NewWorkerInput {
  name: string;
  role: string;
  phone: string;
  avatar: string;
  dailyWage: number;
  joinedAt: string;
}

const field =
  "h-11 w-full rounded-xl bg-white px-3.5 text-[13.5px] font-semibold text-zinc-900 border border-zinc-900/[0.07]";
const labelCls = "mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-zinc-400";

export default function AddWorkerDrawer({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (input: NewWorkerInput) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [wage, setWage] = useState("800");
  const [joinedAt, setJoinedAt] = useState(todayISO());
  const [avatar, setAvatar] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setName("");
    setRole("");
    setPhone("");
    setWage("800");
    setJoinedAt(todayISO());
    setAvatar("");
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
      const uri = await pickAvatarPhoto();
      if (uri) setAvatar(uri);
    } catch {
      setError("Could not read that image. Try another one.");
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    const cleanName = name.trim();
    const cleanRole = role.trim();
    const cleanPhone = phone.trim();
    const amount = Number(wage.replace(/[^0-9.]/g, ""));

    if (cleanName.length < 2) {
      setError("Enter the worker's name.");
      return;
    }
    if (!cleanRole) {
      setError("Enter the worker's trade or role.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a daily wage above 0.");
      return;
    }
    if (!joinedAt || joinedAt > todayISO()) {
      setError("Joined date cannot be in the future.");
      return;
    }

    onCreate({
      name: cleanName,
      role: cleanRole,
      phone: cleanPhone,
      avatar,
      dailyWage: Math.round(amount),
      joinedAt,
    });
    reset();
  };

  return (
    <BottomDrawer open={open} onClose={close} title="Add worker" subtitle="Saved on this phone only">
      <View className="flex-col gap-4">
        <View className="flex-col items-center gap-2">
          <Pressable onPress={pickPhoto} accessibilityLabel="Pick a profile photo" className="relative">
            <Avatar src={avatar} name={name || "New"} size={78} />
            <View className="absolute -bottom-0.5 -right-0.5 h-7 w-7 items-center justify-center rounded-full bg-emerald-600 shadow-sm border-2 border-[#FBFBF9]">
              <Camera size={14} strokeWidth={2.5} color="#ffffff" />
            </View>
          </Pressable>
          <Text className="text-[11px] font-semibold text-zinc-400">
            {busy ? "Preparing photo…" : avatar ? "Tap to change photo" : "Tap to add a photo"}
          </Text>
        </View>

        <View>
          <Text className={labelCls}>Name</Text>
          <TextInput value={name} onChangeText={setName} placeholder="e.g. Ravi Kumar" placeholderTextColor="#a1a1aa" className={field} />
        </View>

        <View>
          <Text className={labelCls}>Trade / role</Text>
          <TextInput value={role} onChangeText={setRole} placeholder="e.g. Mason" placeholderTextColor="#a1a1aa" className={field} />
        </View>

        <View>
          <Text className={labelCls}>Phone (optional)</Text>
          <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91 98765 43210" placeholderTextColor="#a1a1aa" className={field} />
        </View>

        <View>
          <Text className={labelCls}>Daily wage</Text>
          <View className="relative flex-row items-center">
            <Text className="absolute left-3 z-10 text-[13.5px] font-bold text-zinc-400">₹</Text>
            <TextInput
              value={wage}
              onChangeText={setWage}
              keyboardType="numeric"
              className={cn(field, "pl-7 tabular-nums")}
            />
          </View>
          <Text className="mt-1 text-[10px] font-semibold text-zinc-400">
            {Number(wage) > 0 ? `${inr(Number(wage))} per day` : "Enter an amount"}
          </Text>
        </View>

        <View>
          <Text className={labelCls}>Joined on</Text>
          <DateNav date={joinedAt} onChange={setJoinedAt} />
        </View>

        {!!error && (
          <Text className="rounded-xl bg-rose-500/[0.07] px-3 py-2 text-[11.5px] font-semibold text-rose-600 overflow-hidden">
            {error}
          </Text>
        )}

        <Pressable onPress={submit} disabled={busy} className="h-12 w-full flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 shadow-sm" style={{ opacity: busy ? 0.6 : 1 }}>
          <UserPlus size={17} strokeWidth={2.5} color="#ffffff" />
          <Text className="text-[15px] font-extrabold text-white">Add worker</Text>
        </Pressable>

        <Text className="pb-1 text-center text-[10.5px] font-medium leading-relaxed text-zinc-400">
          This worker and the photo stay only on this phone. No one else can see them.
        </Text>
      </View>
    </BottomDrawer>
  );
}
