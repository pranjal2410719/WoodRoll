import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { CheckCircle2, History, Wallet } from "lucide-react-native";
import type { Worker } from "../lib/types";
import { inr, workerStats } from "../lib/calc";
import { fmtDay } from "../lib/dates";
import { cn } from "../utils/cn";
import Avatar from "./Avatar";
import BottomDrawer from "./BottomDrawer";
import DateNav from "./DateNav";

export default function SettlePaymentDrawer({
  worker,
  open,
  initialDate,
  onClose,
  onPay,
}: {
  worker: Worker | null;
  open: boolean;
  initialDate: string;
  onClose: () => void;
  onPay: (workerId: string, payment: { date: string; amount: number; note?: string }) => void;
}) {
  const [date, setDate] = useState(initialDate);
  const [amount, setAmount] = useState<number | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) {
      setDate(initialDate);
      setAmount(null);
      setNote("");
    }
  }, [open, initialDate, worker?.id]);

  const stats = useMemo(() => (worker ? workerStats(worker) : null), [worker]);
  const recent = useMemo(
    () => (worker ? [...worker.payments].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3) : []),
    [worker]
  );

  if (!worker || !stats) return null;
  const balance = stats.balance;
  const amt = amount ?? 0;
  const after = balance - amt;

  const kind =
    amt === 0
      ? null
      : balance > 0 && amt < balance
        ? { label: "Partial payment against dues", cls: "bg-amber-500/10", txt: "text-amber-700" }
        : balance > 0 && amt === balance
          ? { label: "Full settlement of dues", cls: "bg-emerald-600/10", txt: "text-emerald-700" }
          : balance > 0
            ? { label: "Dues cleared + advance", cls: "bg-sky-500/10", txt: "text-sky-700" }
            : { label: "Advance payment", cls: "bg-sky-500/10", txt: "text-sky-700" };

  const chips: { label: string; value: number }[] = [
    ...(balance > 0 ? [{ label: `Full ${inr(balance)}`, value: balance }] : []),
    { label: "₹500", value: 500 },
    { label: "₹1,000", value: 1000 },
    { label: "₹2,000", value: 2000 },
    { label: "₹5,000", value: 5000 },
  ];

  const handlePay = () => {
    if (amt <= 0) return;
    onPay(worker.id, { date, amount: amt, note: note.trim() || undefined });
  };

  const balanceCls =
    balance > 0
      ? { bg: "bg-amber-500/[0.07] border-amber-600/15", txt: "text-amber-700", label: "Pending dues" }
      : balance < 0
        ? { bg: "bg-sky-500/[0.07] border-sky-600/15", txt: "text-sky-700", label: "Advance with worker" }
        : { bg: "bg-emerald-600/[0.06] border-emerald-600/15", txt: "text-emerald-700", label: "Balance" };

  return (
    <BottomDrawer
      open={open}
      onClose={onClose}
      title="Settle Payment"
      subtitle={`${worker.name} · ${worker.role}`}
    >
      <View className="flex-col gap-4">
        <View className={cn("flex-row items-center justify-between rounded-2xl px-4 py-3 border", balanceCls.bg)}>
          <View className="flex-row items-center gap-2.5">
            <Avatar src={worker.avatar} name={worker.name} size={38} />
            <View>
              <Text className="text-[11px] font-bold uppercase tracking-wide text-zinc-400">{balanceCls.label}</Text>
              <Text className={cn("text-[16px] font-extrabold leading-tight", balanceCls.txt)}>
                {balance === 0 ? "All settled" : inr(balance)}
              </Text>
            </View>
          </View>
          <Text className="text-right text-[10.5px] font-medium leading-snug text-zinc-400" style={{ maxWidth: 110 }}>
            Earned {inr(stats.totalEarned)} · Paid {inr(stats.totalPaid)}
          </Text>
        </View>

        <View>
          <Text className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">Amount to pay</Text>
          <View className="flex-row h-14 items-center gap-1 rounded-2xl bg-white px-4 border border-zinc-900/[0.07] shadow-sm">
            <Text className="text-[20px] font-extrabold text-zinc-400">₹</Text>
            <TextInput
              value={amount === null ? "" : amount.toLocaleString("en-IN")}
              onChangeText={(v) => {
                const digits = v.replace(/[^0-9]/g, "");
                setAmount(digits ? Math.min(parseInt(digits, 10), 9999999) : null);
              }}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor="#d4d4d8"
              className="h-full flex-1 text-[22px] font-extrabold tabular-nums text-zinc-900"
            />
            {!!kind && (
              <View className={cn("shrink-0 rounded-full px-2 py-1", kind.cls)}>
                <Text className={cn("text-[10px] font-extrabold", kind.txt)}>{kind.label}</Text>
              </View>
            )}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
            <View className="flex-row gap-1.5">
              {chips.map((c) => (
                <Pressable
                  key={c.label}
                  onPress={() => setAmount(c.value)}
                  className={cn(
                    "rounded-full px-3 py-1.5 border",
                    amount === c.value ? "bg-violet-600 border-violet-600" : "bg-white border-zinc-900/[0.08]"
                  )}
                >
                  <Text className={cn("text-[12px] font-bold", amount === c.value ? "text-white" : "text-zinc-600")}>
                    {c.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        <DateNav date={date} onChange={setDate} />

        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Note (optional) — e.g. Weekly wages"
          placeholderTextColor="#a1a1aa"
          className="h-11 w-full rounded-2xl bg-white px-3.5 text-[13.5px] font-medium text-zinc-900 border border-zinc-900/[0.07]"
        />

        <View className="flex-row items-center justify-between rounded-2xl bg-zinc-900/[0.04] px-4 py-3">
          <View className="flex-row items-center gap-1.5">
            {after === 0 && amt > 0 ? (
              <CheckCircle2 size={15} color="#059669" />
            ) : (
              <Wallet size={15} color="#a1a1aa" />
            )}
            <Text className="text-[12px] font-bold text-zinc-500">Balance after payment</Text>
          </View>
          <Text
            className={cn(
              "text-[14px] font-extrabold tabular-nums",
              amt === 0 ? "text-zinc-400" : after > 0 ? "text-amber-700" : after < 0 ? "text-sky-700" : "text-emerald-700"
            )}
          >
            {amt === 0 ? "—" : after === 0 ? "Fully settled" : after > 0 ? `${inr(after)} dues left` : `${inr(after)} advance`}
          </Text>
        </View>

        <Pressable
          onPress={handlePay}
          disabled={amt <= 0}
          className="h-12 w-full items-center justify-center rounded-2xl bg-violet-600 shadow-sm"
          style={{ opacity: amt <= 0 ? 0.45 : 1 }}
        >
          <Text className="text-[15px] font-extrabold text-white">
            {amt > 0 ? `Record payment of ${inr(amt)}` : "Record payment"}
          </Text>
        </Pressable>

        {recent.length > 0 && (
          <View>
            <View className="mb-1.5 flex-row items-center gap-1.5">
              <History size={12} color="#a1a1aa" />
              <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Recent payments</Text>
            </View>
            <View className="overflow-hidden rounded-2xl bg-white border border-zinc-900/[0.05]">
              {recent.map((p, i) => (
                <View key={p.id} className={cn("flex-row items-center justify-between px-3.5 py-2.5", i > 0 && "border-t border-zinc-900/[0.04]")}>
                  <View>
                    <Text className="text-[12.5px] font-bold text-zinc-700">{p.note ?? "Wage payment"}</Text>
                    <Text className="text-[11px] font-medium text-zinc-400">{fmtDay(p.date)}</Text>
                  </View>
                  <Text className="text-[13px] font-extrabold text-violet-700">{inr(p.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </BottomDrawer>
  );
}
