import { create } from 'zustand';
import type { ScanResult } from '@/types';

interface ScanState {
  scans: ScanResult[];
  isScanning: boolean;
  addScan: (scan: ScanResult) => void;
  setScanning: (v: boolean) => void;
  clearScans: () => void;
  totalScans: number;
  threatsDetected: number;
  safeScans: number;
}

export const useScanStore = create<ScanState>((set, get) => ({
  scans: [],
  isScanning: false,
  addScan: (scan) =>
    set((state) => {
      const scans = [scan, ...state.scans];
      return {
        scans,
        totalScans: scans.length,
        threatsDetected: scans.filter((s) => s.riskScore > 40).length,
        safeScans: scans.filter((s) => s.riskScore <= 40).length,
      };
    }),
  setScanning: (v) => set({ isScanning: v }),
  clearScans: () =>
    set({ scans: [], totalScans: 0, threatsDetected: 0, safeScans: 0 }),
  totalScans: 0,
  threatsDetected: 0,
  safeScans: 0,
}));
