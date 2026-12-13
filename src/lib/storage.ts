import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import type { StockItem, Worker } from "./types";

const KEY = "crewbook.workers.v1";
const STOCK_KEY = "crewbook.stock.v1";

export async function loadWorkers(): Promise<Worker[] | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Worker[]) : null;
  } catch {
    return null;
  }
}

export async function saveWorkers(workers: Worker[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(workers));
    return true;
  } catch {
    return false;
  }
}

export async function clearWorkers(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {}
}

export async function loadStock(): Promise<StockItem[] | null> {
  try {
    const raw = await AsyncStorage.getItem(STOCK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StockItem[]) : null;
  } catch {
    return null;
  }
}

export async function saveStock(stock: StockItem[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(STOCK_KEY, JSON.stringify(stock));
    return true;
  } catch {
    return false;
  }
}

async function pickAndResize(
  actions: ImageManipulator.Action[],
  quality: number
): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("Photo permission denied");
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    quality: 1,
  });
  if (result.canceled || !result.assets?.length) return null;
  const manipulated = await ImageManipulator.manipulateAsync(
    result.assets[0].uri,
    actions,
    { compress: quality, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );
  return manipulated.base64 ? `data:image/jpeg;base64,${manipulated.base64}` : manipulated.uri;
}

export async function pickAvatarPhoto(): Promise<string | null> {
  return pickAndResize([{ resize: { width: 320, height: 320 } }], 0.82);
}

export async function pickItemPhoto(): Promise<string | null> {
  return pickAndResize([{ resize: { width: 900 } }], 0.82);
}
