import { useEffect, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import type { AttendanceStatus, DayRecord, Worker } from "../lib/types";
import { OT_MULTIPLIER, dayEarning, hourlyRate, inr, paymentsOnDate } from "../lib/calc";
import { cn } from "../utils/cn";
import Avatar from "./Avatar";
import BottomDrawer from "./BottomDrawer";
import DateNav from "./DateNav";
import Stepper from "./Stepper";

const STATUS_OPTIONS: { id: AttendanceStatus; label: string; activeCls: string }[] = [
  { id: "present", label: "Present", activeCls: "bg-emerald-600" },
  { id: "half", label: "Half Day", activeCls: "bg-amber-500" },
  { id: "absent", label: "Absent", activeCls: "bg-rose-500" },
];

export default function MarkAttendanceDrawer({
  worker,
  open,
  initialDate,
  onClose,
  onSave,
}: {
  worker: Worker | null;
  open: boolean;
  initialDate: string;
  onClose: () => void;
  onSave: (workerId: string, iso: string, rec: DayRecord | null) => void;
}) {
  const [date, setDate] = useState(initialDate);
  const [status, setStatus] = useState<AttendanceStatus>("present");
  const [hours, setHours] = useState(8);
  const [overtime, setOvertime] = useState(0);

  const loadForDate = (w: Worker, iso: string) => {
    const rec = w.attendance[iso];
    if (rec) {
      setStatus(rec.status);
      setHours(rec.hours);
      setOvertime(rec.overtime);
    } else {
      setStatus("present");
      setHours(8);
      setOvertime(0);
    }
  };

  useEffect(() => {
    if (open && worker) {
      setDate(initialDate);
      loadForDate(worker, initialDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialDate, worker?.id]);

  const existing = worker?.attendance[date];
  const paidThatDay = worker ? paymentsOnDate(worker, date).reduce((s, p) => s + p.amount, 0) : 0;

  const preview = useMemo(() => {
    if (!worker) return { base: 0, ot: 0, total: 0 };
    const rec: DayRecord = { status, hours: status === "absent" ? 0 : hours, overtime: status === "absent" ? 0 : overtime };
    const rate = hourlyRate(worker);
    return {
      base: Math.round(rec.hours * rate),
      ot: Math.round(rec.overtime * rate * OT_MULTIPLIER),
      total: dayEarning(worker, rec),
    };
  }, [worker, status, hours, overtime]);

  if (!worker) return null;
  const rate = hourlyRate(worker);

  const pickStatus = (s: AttendanceStatus) => {
    setStatus(s);
    if (s === "present") setHours(8);
    if (s === "half") {
      setHours(4);
      setOvertime(0);
    }
  };

  const changeDate = (iso: string) => {
    setDate(iso);
    loadForDate(worker, iso);
  };

  const handleSave = () => {
    const rec: DayRecord =
      status === "absent"
        ? { status, hours: 0, overtime: 0 }
        : { status, hours, overtime };
    onSave(worker.id, date, rec);
  };

  return (
    <BottomDrawer
      open={open}
      onClose={onClose}
      title="Mark Attendance"
      subtitle={`${worker.name} · ${inr(worker.dailyWage)} / day`}
    >
      <View className="flex-col gap-4">
        <View className="flex-row items-center gap-3">
          <Avatar src={worker.avatar} name={worker.name} size={40} />
          <View className="flex-1">
            <DateNav date={date} onChange={changeDate} />
          </View>
        </View>

        <View>
          <Text className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">Status</Text>
          <View className="flex-row gap-1.5">
            {STATUS_OPTIONS.map((o) => {
              const active = status === o.id;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => pickStatus(o.id)}
                  className={cn(
                    "h-10 flex-1 items-center justify-center rounded-xl border",
                    active ? `${o.activeCls} border-transparent shadow-sm` : "bg-white border-zinc-900/[0.07]"
                  )}
                >
                  <Text className={cn("text-[13px] font-bold", active ? "text-white" : "text-zinc-500")}>{o.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {status !== "absent" ? (
          <>
            <View className="flex-row items-center justify-between rounded-2xl bg-white px-3.5 py-3 border border-zinc-900/[0.05]">
              <View>
                <Text className="text-[13px] font-bold text-zinc-800">Working hours</Text>
                <Text className="text-[11px] font-medium text-zinc-400">
                  {inr(rate)}/hr · standard day 8h
                </Text>
              </View>
              <Stepper value={hours} onChange={setHours} min={0.5} max={12} />
            </View>

            <View className="flex-row items-center justify-between rounded-2xl bg-white px-3.5 py-3 border border-zinc-900/[0.05]">
              <View>
                <Text className="text-[13px] font-bold text-zinc-800">Overtime</Text>
                <Text className="text-[11px] font-medium text-zinc-400">
                  Paid at 1.5× · {inr(rate * OT_MULTIPLIER)}/hr
                </Text>
              </View>
              <Stepper value={overtime} onChange={setOvertime} min={0} max={8} />
            </View>

            <View className="rounded-2xl bg-zinc-900 px-4 py-3.5">
              <View className="flex-row justify-between">
                <Text className="text-[12px] font-medium text-zinc-400">
                  Base · {hours}h × {inr(rate)}
                </Text>
                <Text className="text-[12px] font-bold text-zinc-200">{inr(preview.base)}</Text>
              </View>
              {overtime > 0 && (
                <View className="mt-1 flex-row justify-between">
                  <Text className="text-[12px] font-medium text-zinc-400">
                    Overtime · {overtime}h × {inr(rate * OT_MULTIPLIER)}
                  </Text>
                  <Text className="text-[12px] font-bold text-zinc-200">{inr(preview.ot)}</Text>
                </View>
              )}
              <View className="mt-2 flex-row items-end justify-between border-t border-white/10 pt-2">
                <Text className="text-[12px] font-bold uppercase tracking-wide text-zinc-400">Day earnings</Text>
                <Text className="text-[20px] font-extrabold tabular-nums leading-none text-white">{inr(preview.total)}</Text>
              </View>
            </View>
          </>
        ) : (
          <View className="rounded-2xl bg-rose-500/[0.06] px-4 py-3 items-center border border-rose-500/10">
            <Text className="text-[12.5px] font-semibold text-rose-500">
              Marked absent — no earnings for this day.
            </Text>
          </View>
        )}

        {paidThatDay > 0 && (
          <Text className="text-center text-[11.5px] font-semibold text-violet-600">
            {inr(paidThatDay)} already paid on this day
          </Text>
        )}

        <Pressable onPress={handleSave} className="h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 shadow-sm">
          <Text className="text-[15px] font-extrabold text-white">
            {existing ? "Update attendance" : "Save attendance"}
          </Text>
        </Pressable>

        {!!existing && (
          <Pressable onPress={() => onSave(worker.id, date, null)} className="mx-auto flex-row items-center gap-1.5">
            <Trash2 size={14} strokeWidth={2.4} color="#f43f5e" />
            <Text className="text-[12.5px] font-bold text-rose-500">Remove this entry</Text>
          </Pressable>
        )}
      </View>
    </BottomDrawer>
  );
}
