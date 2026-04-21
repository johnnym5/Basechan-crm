
'use server';
/**
 * @fileOverview SIS Attendance Service.
 * 
 * Manages daily attendance logs and bulk marking protocols.
 */

import { BaseService } from './baseService';
import { AttendanceRecord } from '@/lib/types';

class AttendanceService extends BaseService<AttendanceRecord> {
  constructor() {
    super('attendance');
  }

  /**
   * Saves or updates an attendance record for a specific date.
   */
  async markAttendance(record: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const records = await this.getAll();
    // Check for existing record for this student on this date
    const existing = records.find(r => r.studentId === record.studentId && r.date === record.date);

    const now = Date.now();
    const id = existing?.id || crypto.randomUUID();
    
    const finalRecord: AttendanceRecord = {
      ...record,
      id,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    await this.save(finalRecord);
    return finalRecord;
  }

  /**
   * Fetches attendance for a specific date.
   */
  async getAttendanceByDate(dateTimestamp: number): Promise<AttendanceRecord[]> {
    const all = await this.getAll();
    return all.filter(r => r.date === dateTimestamp);
  }
}

export const attendanceService = new AttendanceService();
