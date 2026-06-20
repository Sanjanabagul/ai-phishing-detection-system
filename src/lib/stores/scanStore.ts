import { create } from 'zustand';
import { generateId } from '@/lib/utils';

export type ScanType = 'url' | 'email' | 'sms' | 'website';

export interface ScanResult {
  id: string;
  type: ScanType;
  input: string;
  riskScore: number;
  threatLevel: string;
  confidence: number;
  category?: string;
  findings: string[];
  recommendations: string[];
  details?: Record<string, unknown>;
  timestamp: string;
}

interface ScanStore {
  scans: ScanResult[];
  addScan: (scan: Omit<ScanResult, 'id' | 'timestamp'>) => ScanResult;
  getScan: (id: string) => ScanResult | undefined;
  clearScans: () => void;
}

export const useScanStore = create<ScanStore>((set, get) => ({
  scans: [],
  addScan: (scan) => {
    const newScan: ScanResult = {
      ...scan,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ scans: [newScan, ...state.scans] }));
    return newScan;
  },
  getScan: (id) => get().scans.find((s) => s.id === id),
  clearScans: () => set({ scans: [] }),
}));
