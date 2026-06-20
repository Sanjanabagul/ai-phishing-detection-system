import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ScanResult {
  id: string;
  type: 'url' | 'email' | 'sms' | 'website';
  input: string;
  riskScore: number;
  threatLevel: string;
  confidence: number;
  findings: string[];
  recommendations: string[];
  details: Record<string, unknown>;
  timestamp: Date;
}

interface ScanStats {
  totalScans: number;
  threatsDetected: number;
  safeScans: number;
  avgRiskScore: number;
}

interface ScanState {
  scans: ScanResult[];
  currentScan: ScanResult | null;
  isScanning: boolean;
  stats: ScanStats;
  addScan: (scan: ScanResult) => void;
  setCurrentScan: (scan: ScanResult | null) => void;
  clearCurrentScan: () => void;
  getStats: () => ScanStats;
}

const computeStats = (scans: ScanResult[]): ScanStats => {
  const totalScans = scans.length;
  if (totalScans === 0) {
    return { totalScans: 0, threatsDetected: 0, safeScans: 0, avgRiskScore: 0 };
  }

  const threatsDetected = scans.filter((s) => s.riskScore >= 50).length;
  const safeScans = scans.filter((s) => s.riskScore < 50).length;
  const avgRiskScore = Math.round(
    scans.reduce((sum, s) => sum + s.riskScore, 0) / totalScans,
  );

  return { totalScans, threatsDetected, safeScans, avgRiskScore };
};

export const useScanStore = create<ScanState>()(
  persist(
    (set, get) => ({
      scans: [],
      currentScan: null,
      isScanning: false,
      stats: { totalScans: 0, threatsDetected: 0, safeScans: 0, avgRiskScore: 0 },

      addScan: (scan: ScanResult) => {
        set((state) => {
          const updatedScans = [scan, ...state.scans];
          return {
            scans: updatedScans,
            currentScan: scan,
            isScanning: false,
            stats: computeStats(updatedScans),
          };
        });
      },

      setCurrentScan: (scan: ScanResult | null) => {
        set({ currentScan: scan });
      },

      clearCurrentScan: () => {
        set({ currentScan: null });
      },

      getStats: (): ScanStats => {
        return computeStats(get().scans);
      },
    }),
    {
      name: 'phishguard-scans',
      partialize: (state) => ({
        scans: state.scans,
        stats: state.stats,
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            // Rehydrate Date objects from JSON strings
            state.scans = state.scans.map((s) => ({
              ...s,
              timestamp: new Date(s.timestamp),
            }));
            state.stats = computeStats(state.scans);
          }
        };
      },
    },
  ),
);
