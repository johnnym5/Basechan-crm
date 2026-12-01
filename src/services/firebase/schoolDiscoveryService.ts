/**
 * @fileOverview School Discovery Service Node.
 * 
 * Manages institutional search and ingestion using AI flows.
 */

import { BaseService } from './baseService';
import { School, SchoolSearchLog } from '@/lib/types';
import { dbOps } from '@/lib/db';
import { discoverSchools } from '@/ai/flows/school-discovery-flow';
import { AGENCY_ID } from '@/lib/agency';

class SchoolDiscoveryService extends BaseService<SchoolSearchLog> {
  constructor() {
    super('schoolSearchLogs');
  }

  /**
   * Performs an AI-assisted search sequence.
   */
  async performSearch(input: any, userId: string) {
    const now = Date.now();
    
    try {
      const result = await discoverSchools(input);
      
      const log: SchoolSearchLog = {
        id: crypto.randomUUID(),
        query: input.name || input.keywords || "General Search",
        searchedBy: userId,
        resultsCount: result.schools.length,
        searchedAt: now,
        filters: input,
        sourceUrls: result.schools.map(s => s.website),
        status: "success",
        agencyId: AGENCY_ID
      };

      await this.save(log);
      
      return { 
        schools: result.schools, 
        summary: result.summary,
        logId: log.id 
      };
    } catch (error: any) {
      const log: SchoolSearchLog = {
        id: crypto.randomUUID(),
        query: input.name || "Failed Search",
        searchedBy: userId,
        resultsCount: 0,
        searchedAt: now,
        filters: input,
        sourceUrls: [],
        status: "failed",
        agencyId: AGENCY_ID
      };
      await this.save(log);
      throw error;
    }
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
      agencyId: AGENCY_ID,
      programmes: schoolData.programmes || [],
    };

    await dbOps.save('schools', finalSchool);
    return finalSchool;
  }
}

export const schoolDiscoveryService = new SchoolDiscoveryService();
