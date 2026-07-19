import { create } from 'zustand';
import {
  getDashboardStats,
  getLeadsLast30DaysChartData,
  getRecentActivities,
} from '@/lib/services/leadService';
import { Activity } from '@/types/activity';

type DashboardStats = {
  totalStudents: number;
  newLeadsThisWeek: number;
  totalLeads: number;
  convertedThisWeek: number;
};

type ChartData = { date: string; newLeads: number; conversions: number };

type DashboardState = {
  stats: DashboardStats | null;
  isLoading: boolean;
  chartData: ChartData[];
  recentActivities: Activity[];
  fetchStats: () => Promise<void>;
};

export const useDashboardStore = create<DashboardState>(set => ({
  stats: null,
  isLoading: true,
  chartData: [],
  recentActivities: [],
  fetchStats: async () => {
    set({ isLoading: true });
    try {
      // Fetch all dashboard data in parallel for efficiency
      const [stats, chartData, recentActivities] = await Promise.all([
        getDashboardStats(),
        getLeadsLast30DaysChartData(),
        getRecentActivities(),
      ]);
      set({ stats, chartData, recentActivities, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
      set({ isLoading: false });
    }
  },
}));