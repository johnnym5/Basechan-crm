/**
 * @fileOverview School Discovery Service Node.
 * 
 * Modified for static export compatibility: AI functions bypassed.
 */

import { BaseService } from './baseService';
import { School, SchoolSearchLog } from '@/lib/types';
import { dbOps } from '@/lib/db';

class SchoolDiscoveryService extends BaseService<SchoolSearchLog> {
  constructor() {
    super('schoolSearchLogs');
  }

  /**
   * Performs a manual-only search simulation.
   */
  async performSearch(input: any, userId: string) {
    const now = Date.now();
    const log: SchoolSearchLog = {
      id: crypto.randomUUID(),
      query: input.name || "Static Search",
      searchedBy: userId,
      resultsCount: 0,
      searchedAt: now,
      filters: {},
      sourceUrls: [],
      status: "failed",
    };

    await this.save(log);
    
    return { 
      schools: [], 
      summary: "AI Node Deactivated: Genkit is not available in static export mode. Please use manual registry entry.",
      logId: log.id 
    };
  }

  /**
   * Finalizes the ingestion of a school into the SIS registry.
   */
  async ingestSchool(schoolData: Partial<School>, userId: string) {
    const now = Date.now();
    const finalSchool: School = {
      ...schoolData as School,
      id: crypto.randomUUID(),
      isVerified: true,
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
      programmes: schoolData.programmes || [],
    };

    await dbOps.save('schools', finalSchool);
    return finalSchool;
  }
}

export const schoolDiscoveryService = new SchoolDiscoveryService();
