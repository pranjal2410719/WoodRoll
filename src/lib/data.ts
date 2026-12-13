import type { DayRecord, StockItem, Worker } from "./types";
import { addDaysISO, fromISO, todayISO } from "./dates";
import { dayEarning } from "./calc";

/** Deterministic PRNG so the dummy data looks identical on every load. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface WorkerSeed {
  id: string;
  name: string;
  role: string;
  phone: string;
  avatar: string;
  dailyWage: number;
  joinedDaysAgo: number;
  seed: number;
  endState: "dues" | "advance" | "settled";
  reliability: number; // 0..1 attendance consistency
}

const WORKER_SEEDS: WorkerSeed[] = [
  { id: "w1", name: "Rajesh Kumar", role: "Mason", phone: "+91 98220 41153", avatar: "https://randomuser.me/api/portraits/men/32.jpg", dailyWage: 900, joinedDaysAgo: 196, seed: 101, endState: "dues", reliability: 0.94 },
  { id: "w2", name: "Amit Singh", role: "Carpenter", phone: "+91 97301 88542", avatar: "https://randomuser.me/api/portraits/men/45.jpg", dailyWage: 850, joinedDaysAgo: 168, seed: 202, endState: "dues", reliability: 0.9 },
  { id: "w3", name: "Suresh Yadav", role: "Electrician", phone: "+91 96571 20938", avatar: "https://randomuser.me/api/portraits/men/22.jpg", dailyWage: 950, joinedDaysAgo: 143, seed: 303, endState: "advance", reliability: 0.92 },
  { id: "w4", name: "Vikram Patel", role: "Plumber", phone: "+91 98812 64027", avatar: "https://randomuser.me/api/portraits/men/56.jpg", dailyWage: 800, joinedDaysAgo: 210, seed: 404, endState: "dues", reliability: 0.87 },
  { id: "w5", name: "Arjun Mehta", role: "Site Supervisor", phone: "+91 98225 31780", avatar: "https://randomuser.me/api/portraits/men/41.jpg", dailyWage: 1400, joinedDaysAgo: 230, seed: 505, endState: "settled", reliability: 0.97 },
  { id: "w6", name: "Deepak Verma", role: "Welder", phone: "+91 97690 45216", avatar: "https://randomuser.me/api/portraits/men/67.jpg", dailyWage: 1000, joinedDaysAgo: 121, seed: 606, endState: "dues", reliability: 0.89 },
  { id: "w7", name: "Sunita Devi", role: "Helper", phone: "+91 96320 78145", avatar: "https://randomuser.me/api/portraits/women/44.jpg", dailyWage: 550, joinedDaysAgo: 96, seed: 707, endState: "advance", reliability: 0.91 },
  { id: "w8", name: "Manoj Tiwari", role: "Helper", phone: "+91 97420 13569", avatar: "https://randomuser.me/api/portraits/men/77.jpg", dailyWage: 550, joinedDaysAgo: 154, seed: 808, endState: "dues", reliability: 0.84 },
  { id: "w9", name: "Priya Sharma", role: "Painter", phone: "+91 98901 52473", avatar: "https://randomuser.me/api/portraits/women/68.jpg", dailyWage: 750, joinedDaysAgo: 132, seed: 909, endState: "dues", reliability: 0.93 },
];

const HISTORY_DAYS = 168; // 24 weeks of history

function generateWorker(seed: WorkerSeed): Worker {
  const rand = mulberry32(seed.seed);
  const worker: Worker = {
    id: seed.id,
    name: seed.name,
    role: seed.role,
    phone: seed.phone,
    avatar: seed.avatar,
    dailyWage: seed.dailyWage,
    joinedAt: addDaysISO(todayISO(), -seed.joinedDaysAgo),
    attendance: {},
    payments: [],
  };

  const startISO = addDaysISO(todayISO(), -Math.min(HISTORY_DAYS, seed.joinedDaysAgo));
  const totalDays = Math.round(
    (fromISO(todayISO()).getTime() - fromISO(startISO).getTime()) / 86400000
  );

  let balance = 0;
  let payCount = 0;
  const pushPayment = (iso: string, amount: number, note?: string) => {
    if (amount <= 0) return;
    payCount++;
    worker.payments.push({ id: `${seed.id}-p${payCount}`, date: iso, amount, note });
    balance -= amount;
  };

  for (let i = 0; i <= totalDays; i++) {
    const iso = addDaysISO(startISO, i);
    const dow = fromISO(iso).getDay(); // 0 = Sunday
    const daysAgo = totalDays - i;
    const inFinalStretch = daysAgo <= 11;

    // ---- attendance pattern ----
    let rec: DayRecord | undefined;
    const roll = rand();
    if (dow === 0) {
      // Sundays usually off; occasionally a half shift
      if (roll < 0.1) rec = { status: "half", hours: 4, overtime: 0 };
    } else if (roll < seed.reliability) {
      const otRoll = rand();
      const overtime = otRoll < 0.42 ? Math.round(rand() * 5) * 0.5 + 0.5 : 0; // 0.5 – 3h
      const shortDay = rand() < 0.08;
      rec = { status: "present", hours: shortDay ? 6.5 : 8, overtime };
    } else if (roll < seed.reliability + 0.045) {
      rec = { status: "half", hours: 4, overtime: 0 };
    } else {
      rec = { status: "absent", hours: 0, overtime: 0 };
    }
    if (rec) {
      worker.attendance[iso] = rec;
      balance += dayEarning(worker, rec);
    }

    // ---- payment pattern: weekly Saturday payouts, occasional advances ----
    if (!inFinalStretch) {
      if (dow === 6 && balance > seed.dailyWage * 2.2) {
        const cover = 0.82 + rand() * 0.18;
        const amount = Math.floor((balance * cover) / 100) * 100;
        pushPayment(iso, amount, rand() < 0.3 ? "Weekly wages" : undefined);
      } else if (dow !== 0 && rand() < 0.012 && balance > 0) {
        // rare mid-week advance on top of regular cycle
        pushPayment(iso, 500 + Math.floor(rand() * 4) * 500, "Advance");
      }
      // periodic full settlement roughly every 6–7 weeks
      if (i > 0 && i % 45 === 0 && balance > 0) {
        pushPayment(iso, balance, "Full settlement");
      }
    }
  }

  // ---- shape the ending balance so the demo shows every state ----
  if (seed.endState === "advance") {
    pushPayment(addDaysISO(todayISO(), -3), balance + 2000, "Advance");
  } else if (seed.endState === "settled" && balance !== 0) {
    pushPayment(addDaysISO(todayISO(), -2), balance, "Full settlement");
  }

  worker.payments.sort((a, b) => (a.date < b.date ? -1 : 1));
  return worker;
}

export const initialWorkers: Worker[] = WORKER_SEEDS.map(generateWorker);

export const STOCK_CATEGORIES = ["Desks", "Tables", "Beds", "Chairs", "Storage", "Seating"];

export const initialStock: StockItem[] = [
  {
    id: "s1", name: "Study Desk 2-Drawer", category: "Desks", unit: "pcs", quantity: 12, lowAt: 4, pricePerUnit: 8500,
    image: "/items/desk-study.jpg",
    description: "Compact study desk with two soft-close drawers and a cable cut-out at the back.",
    material: "Sheesham wood · mild steel legs", finish: "Matte walnut", size: "1200 × 600 × 760 mm",
    sku: "FUR-DSK-01", addedAt: addDaysISO(todayISO(), -84),
  },
  {
    id: "s2", name: "Office Work Desk 1500", category: "Desks", unit: "pcs", quantity: 6, lowAt: 3, pricePerUnit: 11500,
    image: "/items/desk-office.jpg",
    description: "Wide work desk with one side drawer and a steel cable tray under the top.",
    material: "Engineered wood · steel frame", finish: "Light walnut", size: "1500 × 700 × 750 mm",
    sku: "FUR-DSK-02", addedAt: addDaysISO(todayISO(), -70),
  },
  {
    id: "s3", name: "Dining Table 6-Seater", category: "Tables", unit: "pcs", quantity: 4, lowAt: 2, pricePerUnit: 24500,
    image: "/items/table-dining.jpg",
    description: "Solid teak dining table for six people. Chairs are sold separately.",
    material: "Solid teak", finish: "Natural oil", size: "1800 × 900 × 760 mm",
    sku: "FUR-TBL-01", addedAt: addDaysISO(todayISO(), -120),
  },
  {
    id: "s4", name: "Round Coffee Table", category: "Tables", unit: "pcs", quantity: 9, lowAt: 3, pricePerUnit: 6800,
    image: "/items/table-coffee.jpg",
    description: "Round coffee table with a lower shelf for magazines and remote controls.",
    material: "Walnut veneer · MDF", finish: "Satin lacquer", size: "Ø 800 × 450 mm",
    sku: "FUR-TBL-02", addedAt: addDaysISO(todayISO(), -56),
  },
  {
    id: "s5", name: "Single Bed with Headboard", category: "Beds", unit: "pcs", quantity: 7, lowAt: 2, pricePerUnit: 18900,
    image: "/items/bed-single.jpg",
    description: "Single bed frame with a slatted base. Mattress is included in the price.",
    material: "Solid pine", finish: "Honey oak", size: "1900 × 900 × 900 mm",
    sku: "FUR-BED-01", addedAt: addDaysISO(todayISO(), -98),
  },
  {
    id: "s6", name: "Queen Bed with Storage", category: "Beds", unit: "pcs", quantity: 3, lowAt: 2, pricePerUnit: 34500,
    image: "/items/bed-queen.jpg",
    description: "Queen size bed with two under-bed storage drawers and a padded headboard.",
    material: "Engineered wood", finish: "Dark walnut", size: "2100 × 1600 × 950 mm",
    sku: "FUR-BED-02", addedAt: addDaysISO(todayISO(), -42),
  },
  {
    id: "s7", name: "Ergonomic Office Chair", category: "Chairs", unit: "pcs", quantity: 18, lowAt: 6, pricePerUnit: 6200,
    image: "/items/chair-office.jpg",
    description: "Mesh back chair with adjustable arms, lumbar support and a five-star base.",
    material: "Mesh · nylon frame", finish: "Black", size: "Seat height 450–550 mm",
    sku: "FUR-CHR-01", addedAt: addDaysISO(todayISO(), -63),
  },
  {
    id: "s8", name: "3-Door Wardrobe with Mirror", category: "Storage", unit: "pcs", quantity: 5, lowAt: 2, pricePerUnit: 27500,
    image: "/items/wardrobe.jpg",
    description: "Three-door wardrobe with a full mirror on the middle door and a hanging rail.",
    material: "Engineered wood", finish: "Light oak", size: "1800 × 600 × 2100 mm",
    sku: "FUR-WRD-01", addedAt: addDaysISO(todayISO(), -35),
  },
  {
    id: "s9", name: "5-Shelf Bookshelf", category: "Storage", unit: "pcs", quantity: 0, lowAt: 3, pricePerUnit: 7400,
    image: "/items/bookshelf.jpg",
    description: "Open bookshelf with five shelves and a wall anchor kit in the box.",
    material: "Teak veneer · MDF", finish: "Natural teak", size: "800 × 300 × 1800 mm",
    sku: "FUR-SHF-01", addedAt: addDaysISO(todayISO(), -21),
  },
];
