"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Activity } from '@/lib/types';

export function useActivities(studentId?: string) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const all = await dbOps.getAll<Activity>('activities');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(a => a.studentId === studentId);
      }
      setActivities(filtered.sort((a, b) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const logActivity = async (activityData: Omit<Activity, 'id' | 'updatedAt' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      updatedAt: Date.now(),
    };

    setActivities(prev => [newActivity, ...prev]);
    await dbOps.save('activities', newActivity);
    return newActivity;
  };

  return {
    activities,
    loading,
    logActivity,
    refresh: fetchActivities,
  };
}
