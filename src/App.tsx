import "../global.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { BadgeIndianRupee, CalendarCheck2, CheckCircle2, Package } from "lucide-react-native";
import type { CalendarMode, DayRecord, Payment, StockItem, Worker } from "./lib/types";
import { initialStock, initialWorkers } from "./lib/data";
import { dayEarning, inr } from "./lib/calc";
import { fmtDay, todayISO } from "./lib/dates";
import { loadStock, loadWorkers, saveStock, saveWorkers } from "./lib/storage";
import AppBar from "./components/AppBar";
import BottomNav, { type Tab } from "./components/BottomNav";
import AttendanceList from "./components/AttendanceList";
import WorkerDetail from "./components/WorkerDetail";
import ActivityHistory from "./components/ActivityHistory";
import AddWorkerDrawer, { type NewWorkerInput } from "./components/AddWorkerDrawer";
import StockScreen from "./components/StockScreen";
import StockDetail from "./components/StockDetail";
import AddItemDrawer, { type NewStockInput } from "./components/AddItemDrawer";
import MarkAttendanceDrawer from "./components/MarkAttendanceDrawer";
import SettlePaymentDrawer from "./components/SettlePaymentDrawer";

type DrawerState = { type: "attendance" | "payment"; date: string } | null;

interface Toast { id: number; title: string; sub?: string; kind: "attendance" | "payment" | "stock"; }

export default function App() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("attendance");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calMode, setCalMode] = useState<CalendarMode>("attendance");
  const [historyMode, setHistoryMode] = useState<CalendarMode | null>(null);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [addWorkerOpen, setAddWorkerOpen] = useState(false);
  const [selectedStockId, setSelectedStockId] = useState<string | null>(null);
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const mainRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      const w = await loadWorkers();
      const s = await loadStock();
      setWorkers(w ?? initialWorkers);
      setStock(s ?? initialStock);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) saveWorkers(workers); }, [workers, loaded]);
  useEffect(() => { if (loaded) saveStock(stock); }, [stock, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (title: string, kind: Toast["kind"], sub?: string) => setToast({ id: Date.now(), title, sub, kind });

  const selectedWorker = useMemo(() => workers.find((w) => w.id === selectedId) ?? null, [workers, selectedId]);
  const selectedStock = useMemo(() => stock.find((s) => s.id === selectedStockId) ?? null, [stock, selectedStockId]);

  const viewKey = selectedWorker ? `detail-${selectedWorker.id}-${historyMode ?? "main"}` : selectedStock ? `stock-${selectedStock.id}` : tab;

  useEffect(() => { mainRef.current?.scrollTo?.({ y: 0, animated: true }); }, [viewKey]);

  const createWorker = (input: NewWorkerInput) => {
    const w: Worker = { id: `w-${Date.now()}`, ...input, attendance: {}, payments: [] };
    setWorkers((prev) => [w, ...prev]);
    setAddWorkerOpen(false);
    setTab("attendance");
    setSelectedId(w.id);
    setSelectedDate(null);
    setHistoryMode(null);
    showToast("Worker added", "attendance", `${w.name} · ${inr(w.dailyWage)}/day`);
  };

  const removeWorker = (id: string) => {
    const w = workers.find((x) => x.id === id);
    setWorkers((prev) => prev.filter((x) => x.id !== id));
    setSelectedId(null);
    setSelectedDate(null);
    setHistoryMode(null);
    setTab("attendance");
    showToast("Worker removed", "attendance", w ? `${w.name} deleted from this phone` : undefined);
  };

  const createItem = (input: NewStockInput) => {
    const item: StockItem = { id: `s-${Date.now()}`, ...input, sku: `FUR-${input.category.slice(0, 3).toUpperCase()}-${String(Date.now()).slice(-4)}`, addedAt: todayISO() };
    setStock((prev) => [item, ...prev]);
    setAddItemOpen(false);
    setTab("stock");
    setSelectedStockId(item.id);
    showToast("Item added", "stock", `${item.name} · ${inr(item.pricePerUnit)}`);
  };

  const removeItem = (id: string) => {
    const it = stock.find((s) => s.id === id);
    setStock((prev) => prev.filter((s) => s.id !== id));
    setSelectedStockId(null);
    setTab("stock");
    showToast("Item removed", "stock", it ? `${it.name} deleted from this phone` : undefined);
  };

  const openWorker = (w: Worker) => { setSelectedId(w.id); setSelectedDate(null); setHistoryMode(null); };
  const openWorkerRecords = (w: Worker, m: CalendarMode) => { setSelectedId(w.id); setSelectedDate(null); setCalMode(m); setHistoryMode(m); };
  const goBack = () => {
    if (historyMode) { setHistoryMode(null); return; }
    if (selectedStockId) { setSelectedStockId(null); return; }
    setSelectedId(null); setSelectedDate(null);
  };
  const switchTab = (t: Tab) => { setTab(t); setSelectedId(null); setSelectedDate(null); setHistoryMode(null); setSelectedStockId(null); setAddItemOpen(false); };

  const saveAttendance = (workerId: string, iso: string, rec: DayRecord | null) => {
    const w = workers.find((x) => x.id === workerId);
    setWorkers((prev) => prev.map((x) => {
      if (x.id !== workerId) return x;
      const attendance = { ...x.attendance };
      if (rec) attendance[iso] = rec; else delete attendance[iso];
      return { ...x, attendance };
    }));
    setDrawer(null);
    if (w) {
      if (!rec) showToast("Attendance entry removed", "attendance", fmtDay(iso));
      else if (rec.status === "absent") showToast("Marked absent", "attendance", fmtDay(iso));
      else showToast("Attendance saved", "attendance", `${fmtDay(iso)} · earned ${inr(dayEarning(w, rec))}`);
      setSelectedDate(iso);
    }
  };

  const addPayment = (workerId: string, payment: { date: string; amount: number; note?: string }) => {
    const p: Payment = { id: `p-${Date.now()}`, ...payment };
    setWorkers((prev) => prev.map((x) => (x.id === workerId ? { ...x, payments: [...x.payments, p] } : x)));
    setDrawer(null);
    setSelectedDate(payment.date);
    showToast("Payment recorded", "payment", `${fmtDay(payment.date)} · ${inr(payment.amount)} paid`);
  };

  const adjustStock = (id: string, delta: number) => setStock((prev) => prev.map((s) => (s.id === id ? { ...s, quantity: Math.max(0, s.quantity + delta) } : s)));

  const header = selectedWorker
    ? historyMode
      ? { title: historyMode === "attendance" ? "Attendance history" : "Payment history", subtitle: `${selectedWorker.name} · complete list` }
      : { title: selectedWorker.name, subtitle: `${selectedWorker.role} · ${inr(selectedWorker.dailyWage)}/day` }
    : selectedStock
      ? { title: selectedStock.name, subtitle: `${selectedStock.category} · ${selectedStock.sku ?? "Stock item"}` }
      : tab === "attendance"
        ? { title: "Attendance", subtitle: `CrewBook · ${fmtDay(todayISO())}` }
        : { title: "Stock Management", subtitle: "Finished furniture & inventory" };

  if (!loaded) {
    return (
      <View className="flex-1 items-center justify-center bg-[#0B0F0E]">
        <Text className="text-white">Loading…</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0B0F0E]">
      <View className="flex-1 bg-[#F4F5F3]">
        <AppBar title={header.title} subtitle={header.subtitle} showBack={!!(selectedWorker || selectedStock)} onBack={goBack} />

        <ScrollView ref={mainRef} className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
          {selectedWorker ? (
            historyMode ? (
              <ActivityHistory worker={selectedWorker} mode={historyMode} />
            ) : (
              <WorkerDetail
                worker={selectedWorker}
                mode={calMode}
                onModeChange={setCalMode}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                onMark={(iso) => setDrawer({ type: "attendance", date: iso })}
                onPay={(iso) => setDrawer({ type: "payment", date: iso })}
                onOpenHistory={setHistoryMode}
                onRemove={() => removeWorker(selectedWorker.id)}
              />
            )
          ) : tab === "attendance" ? (
            <AttendanceList workers={workers} onOpen={openWorker} onOpenRecords={openWorkerRecords} onAddWorker={() => setAddWorkerOpen(true)} />
          ) : selectedStock ? (
            <StockDetail item={selectedStock} onAdjust={(delta) => adjustStock(selectedStock.id, delta)} onRemove={() => removeItem(selectedStock.id)} />
          ) : (
            <StockScreen stock={stock} onOpen={(item) => setSelectedStockId(item.id)} onAdd={() => setAddItemOpen(true)} onAdjust={adjustStock} />
          )}
        </ScrollView>

        <BottomNav tab={selectedWorker ? "attendance" : tab} onChange={switchTab} />

        <AddWorkerDrawer open={addWorkerOpen} onClose={() => setAddWorkerOpen(false)} onCreate={createWorker} />
        <AddItemDrawer open={addItemOpen} onClose={() => setAddItemOpen(false)} onCreate={createItem} />
        <MarkAttendanceDrawer worker={selectedWorker} open={drawer?.type === "attendance"} initialDate={drawer?.date ?? todayISO()} onClose={() => setDrawer(null)} onSave={saveAttendance} />
        <SettlePaymentDrawer worker={selectedWorker} open={drawer?.type === "payment"} initialDate={drawer?.date ?? todayISO()} onClose={() => setDrawer(null)} onPay={addPayment} />

        {toast && (
          <View className="absolute inset-x-0 bottom-[170px] z-[70] items-center px-6">
            <View className="flex-row items-center gap-2.5 rounded-2xl bg-zinc-900 py-2.5 pl-3 pr-4 shadow-lg">
              <View className={cnToast(toast.kind)}>
                {toast.kind === "attendance" ? <CalendarCheck2 size={16} color="#6ee7b7" strokeWidth={2.4} /> : toast.kind === "stock" ? <Package size={16} color="#7dd3fc" strokeWidth={2.4} /> : <BadgeIndianRupee size={16} color="#c4b5fd" strokeWidth={2.4} />}
              </View>
              <View>
                <View className="flex-row items-center gap-1">
                  <Text className="text-[12.5px] font-extrabold text-white">{toast.title}</Text>
                  <CheckCircle2 size={12} color="#34d399" />
                </View>
                {toast.sub && <Text className="text-[11px] font-medium text-zinc-400">{toast.sub}</Text>}
              </View>
            </View>
          </View>
        )}
      </View>
      <StatusBar style="light" />
    </View>
  );
}

function cnToast(kind: Toast["kind"]) {
  return `flex h-8 w-8 items-center justify-center rounded-xl ${kind === "attendance" ? "bg-emerald-500/20" : kind === "stock" ? "bg-sky-500/20" : "bg-violet-500/20"}`;
}