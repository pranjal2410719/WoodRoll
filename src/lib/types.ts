export type AttendanceStatus = "present" | "half" | "absent";

export interface DayRecord {
  status: AttendanceStatus;
  /** regular hours worked (excluding overtime) */
  hours: number;
  /** overtime hours worked */
  overtime: number;
}

export interface Payment {
  id: string;
  /** ISO date string yyyy-mm-dd */
  date: string;
  amount: number;
  note?: string;
}

export interface Worker {
  id: string;
  name: string;
  role: string;
  phone: string;
  avatar: string;
  /** wage for a standard 8h day, in INR */
  dailyWage: number;
  joinedAt: string;
  attendance: Record<string, DayRecord>;
  payments: Payment[];
}

export interface StockItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  lowAt: number;
  pricePerUnit: number;
  /** photo URL or a data URL saved on this phone */
  image?: string;
  description?: string;
  material?: string;
  finish?: string;
  size?: string;
  sku?: string;
  /** ISO date string yyyy-mm-dd */
  addedAt?: string;
}

export type CalendarMode = "attendance" | "payments";
