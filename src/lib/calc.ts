import type { DayRecord, Payment, Worker } from "./types";
import { addDaysISO, todayISO } from "./dates";

export const STANDARD_HOURS = 8;
export const OT_MULTIPLIER = 1.5;

export const inr = (n: number): string =>
  `₹${Math.round(Math.abs(n)).toLocaleString("en-IN")}`;

export const inrSigned = (n: number): string =>
  `${n < 0 ? "−" : ""}${inr(n)}`;

export function hourlyRate(worker: Worker): number {
  return worker.dailyWage / STANDARD_HOURS;
}

/** Earnings for a single day record, rounded to the nearest rupee. */
export function dayEarning(worker: Worker, rec?: DayRecord): number {
  if (!rec || rec.status === "absent") return 0;
  const rate = hourlyRate(worker);
  return Math.round(rec.hours * rate + rec.overtime * rate * OT_MULTIPLIER);
}

export interface WorkerStats {
  /** present = 1, half = 0.5 */
  workingDays: number;
  daysPresent: number;
  daysHalf: number;
  daysAbsent: number;
  totalHours: number;
  totalOvertime: number;
  totalEarned: number;
  totalPaid: number;
  /** earned − paid.  > 0 → dues pending (to pay worker) · < 0 → advance given */
  balance: number;
  earnedThisMonth: number;
}

export function workerStats(worker: Worker): WorkerStats {
  const monthPrefix = todayISO().slice(0, 7);
  let workingDays = 0,
    daysPresent = 0,
    daysHalf = 0,
    daysAbsent = 0,
    totalHours = 0,
    totalOvertime = 0,
    totalEarned = 0,
    earnedThisMonth = 0;

  for (const [iso, rec] of Object.entries(worker.attendance)) {
    if (rec.status === "present") {
      daysPresent++;
      workingDays += 1;
    } else if (rec.status === "half") {
      daysHalf++;
      workingDays += 0.5;
    } else {
      daysAbsent++;
    }
    totalHours += rec.hours + rec.overtime;
    totalOvertime += rec.overtime;
    const earn = dayEarning(worker, rec);
    totalEarned += earn;
    if (iso.startsWith(monthPrefix)) earnedThisMonth += earn;
  }

  const totalPaid = worker.payments.reduce((s, p) => s + p.amount, 0);
  return {
    workingDays,
    daysPresent,
    daysHalf,
    daysAbsent,
    totalHours,
    totalOvertime,
    totalEarned,
    totalPaid,
    balance: totalEarned - totalPaid,
    earnedThisMonth,
  };
}

/** Payments grouped by date: iso → total amount */
export function paymentsByDate(worker: Worker): Record<string, number> {
  const map: Record<string, number> = {};
  for (const p of worker.payments) map[p.date] = (map[p.date] ?? 0) + p.amount;
  return map;
}

export function paymentsOnDate(worker: Worker, iso: string): Payment[] {
  return worker.payments.filter((p) => p.date === iso);
}

/** 0–4 intensity for the attendance calendar (GitHub-style). */
export function attendanceLevel(rec?: DayRecord): number {
  if (!rec || rec.status === "absent") return 0;
  const total = rec.hours + rec.overtime;
  if (total <= 4.5) return 1;
  if (total <= 8) return 2;
  if (total <= 10) return 3;
  return 4;
}

/** 0–4 intensity for the payments calendar, scaled against the daily wage. */
export function paymentLevel(amount: number, dailyWage: number): number {
  if (amount <= 0) return 0;
  if (amount < dailyWage) return 1;
  if (amount < dailyWage * 3) return 2;
  if (amount < dailyWage * 6) return 3;
  return 4;
}

export interface DayDetail {
  iso: string;
  record?: DayRecord;
  earned: number;
  payments: Payment[];
  paid: number;
}

export function dayDetail(worker: Worker, iso: string): DayDetail {
  const record = worker.attendance[iso];
  const payments = paymentsOnDate(worker, iso);
  return {
    iso,
    record,
    earned: dayEarning(worker, record),
    payments,
    paid: payments.reduce((s, p) => s + p.amount, 0),
  };
}

export interface Last7Day {
  iso: string;
  record?: DayRecord;
  earned: number;
  paid: number;
}

/** Today + previous 6 days, oldest → newest. */
export function last7Days(worker: Worker): Last7Day[] {
  const paid = paymentsByDate(worker);
  const out: Last7Day[] = [];
  for (let i = 6; i >= 0; i--) {
    const iso = addDaysISO(todayISO(), -i);
    const record = worker.attendance[iso];
    out.push({ iso, record, earned: dayEarning(worker, record), paid: paid[iso] ?? 0 });
  }
  return out;
}

/** Was the worker paid everything they had earned up to & incl. this date? */
export function isSettledOn(worker: Worker, iso: string): boolean {
  let earned = 0;
  for (const [d, rec] of Object.entries(worker.attendance)) {
    if (d <= iso) earned += dayEarning(worker, rec);
  }
  let paid = 0;
  for (const p of worker.payments) if (p.date <= iso) paid += p.amount;
  return paid > 0 && paid >= earned;
}
