
/**
 * @fileOverview School Discovery Service Node.
 * 
 * Manages searching, log preservation, and clinical de-duplication.
 */

import { BaseService } from './baseService';
import { School, SchoolSearchLog, SchoolType } from '@/lib/types';
import { discoverSchools, SchoolDiscoveryInput } from '@/ai/flows/school-discovery-flow';
import { dbOps } from '@/lib/db';

class SchoolDiscoveryService extends BaseService<SchoolSearchLog> {
  constructor() {
    super('schoolSearchLogs');
  }

  /**
   * Performs an AI-assisted search and logs the sequence.
   */
  async performSearch(input: SchoolDiscoveryInput, userId: string) {
    const result = await discoverSchools(input);
    const now = Date.now();

    const log: SchoolSearchLog = {
      id: crypto.randomUUID(),
      query: input.name || input.keywords || "General Search",
      searchedBy: userId,
      resultsCount: result.schools.length,
      searchedAt: now,
      filters: {
        city: input.city || "",
        state: input.state || "",
        type: input.type || "",
      },
      sourceUrls: result.schools.map(s => s.website),
      status: result.schools.length > 0 ? "success" : "failed",
    };

    await this.save(log);
    
    // Enrich results with de-duplication metadata
    const existingSchools = await dbOps.getAll<School>('schools');
    
    const enrichedSchools = result.schools.map(discovered => {
      const duplicateMatch = existingSchools.find(existing => 
        existing.name.toLowerCase() === discovered.name.toLowerCase() ||
        (existing.website && discovered.website && existing.website.toLowerCase().includes(discovered.website.toLowerCase())) ||
        (existing.email && discovered.email && existing.email === discovered.email)
      );

      return {
        ...discovered,
        duplicateOfSchoolId: duplicateMatch?.id,
        isDuplicate: !!duplicateMatch,
        matchReason: duplicateMatch ? `Matched existing record via ${duplicateMatch.name === discovered.name ? 'Name' : 'Digital Footprint'}` : null
      };
    });

    return { 
      schools: enrichedSchools, 
      summary: result.summary,
      logId: log.id 
    };
  }

  /**
   * Finalizes the ingestion of a discovered school into the SIS registry.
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
      programmes: [], // Initialize empty
    };

    await dbOps.save('schools', finalSchool);
    return finalSchool;
  }
}

export const schoolDiscoveryService = new SchoolDiscoveryService();
