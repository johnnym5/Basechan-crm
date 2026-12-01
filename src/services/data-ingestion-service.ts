/**
 * @fileOverview Global Data Ingestion Pipeline.
 * 
 * Clinical middleware for fetching, normalizing, and synchronizing global school 
 * registries into the central SIS Firestore collection.
 * 
 * Sources: UK (GIAS), Canada (Ontario CKAN), Global (OSM Overpass).
 */

import { dbOps } from '@/lib/db';
import { School, SchoolType, IntakeStatus } from '@/lib/types';
import { AGENCY_ID } from '@/lib/agency';

interface NormalizedSchool {
  id: string;
  name: string;
  country: string;
  city: string;
  address: string;
  type: SchoolType;
  geo: { lat: number; lng: number };
  source: string;
  lastUpdated: number;
}

const CONCURRENCY_LIMIT = 50;

/**
 * Normalization Middleware
 * Maps various provider schemas into the unified basechan crm format.
 */
function normalizeRecord(raw: any, source: 'UK' | 'CA' | 'OSM'): School {
  const now = Date.now();
  let normalized: Partial<School> = {
    agencyId: AGENCY_ID,
    createdAt: now,
    updatedAt: now,
    isVerified: true,
    intakeStatus: 'unknown' as IntakeStatus,
    programmes: [],
    tags: [source],
    createdBy: 'SYSTEM_SYNC_NODE'
  };

  switch (source) {
    case 'UK':
      normalized = {
        ...normalized,
        id: `UK-${raw.URN}`,
        name: raw.EstablishmentName || raw.SchoolName,
        country: 'United Kingdom',
        city: raw.Town || 'Unknown',
        address: `${raw.Street}, ${raw.Locality}`,
        type: 'university' as SchoolType, // Default for UK Higher Ed ingestion
        website: raw.SchoolWebsite || '',
        phone: raw.TelephoneNum || '',
        email: raw.MainEmail || '',
      };
      break;

    case 'CA':
      normalized = {
        ...normalized,
        id: `CA-${raw._id || crypto.randomUUID()}`,
        name: raw.SCHOOL_NAME || raw.name,
        country: 'Canada',
        city: raw.CITY || raw.city,
        address: raw.ADDRESS || '',
        type: 'college' as SchoolType,
        website: raw.WEBSITE || '',
      };
      break;

    case 'OSM':
      normalized = {
        ...normalized,
        id: `OSM-${raw.id}`,
        name: raw.tags?.name || 'Unnamed Institution',
        country: 'Global',
        city: raw.tags?.['addr:city'] || 'Various',
        address: raw.tags?.['addr:street'] || 'OSM Reference',
        type: 'secondary' as SchoolType,
      };
      break;
  }

  return normalized as School;
}

/**
 * Sync Progress Logger
 */
async function logSyncEvent(source: string, status: 'success' | 'failed', message: string) {
  await dbOps.save('sync_logs', {
    id: crypto.randomUUID(),
    source,
    status,
    message,
    timestamp: Date.now()
  });
}

/**
 * Chunk Processing Utility
 * Prevents memory limit hits by processing records in bounded sets.
 */
async function processChunks<T>(items: T[], processor: (item: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += CONCURRENCY_LIMIT) {
    const chunk = items.slice(i, i + CONCURRENCY_LIMIT);
    await Promise.all(chunk.map(processor));
  }
}

export const dataIngestionService = {
  /**
   * UK: Get Information About Schools (GIAS)
   * Simulates daily fetch from gov.uk portal.
   */
  async syncUKRegistry() {
    try {
      // PROXY NOTE: In a browser environment, this would typically hit a CORS-enabled proxy 
      // or a pre-signed S3 URL containing the daily CSV/JSON export.
      const response = await fetch('https://api.publish-teacher-training-courses.service.gov.uk/api/public/v1/providers');
      const data = await response.json();
      
      const schools = data.data.map((p: any) => normalizeRecord(p.attributes, 'UK'));
      
      await processChunks(schools, async (school) => {
        await dbOps.save('schools', school);
      });

      await logSyncEvent('UK_GIAS', 'success', `Synchronized ${schools.length} UK providers.`);
      return schools.length;
    } catch (e: any) {
      await logSyncEvent('UK_GIAS', 'failed', e.message);
      throw e;
    }
  },

  /**
   * Canada: CKAN Open Data Portal
   * Fetches from Ontario/BC datastores.
   */
  async syncCanadaRegistry() {
    try {
      // Ontario School Board API
      const response = await fetch('https://data.ontario.ca/api/3/action/datastore_search?resource_id=87002047-9759-4560-84c1-90a78627b0c8&limit=100');
      const data = await response.json();
      
      const schools = data.result.records.map((r: any) => normalizeRecord(r, 'CA'));
      
      await processChunks(schools, async (school) => {
        await dbOps.save('schools', school);
      });

      await logSyncEvent('CA_CKAN', 'success', `Synchronized ${schools.length} Canadian institutions.`);
      return schools.length;
    } catch (e: any) {
      await logSyncEvent('CA_CKAN', 'failed', e.message);
      throw e;
    }
  },

  /**
   * Global: OSM Overpass API
   * Crowdsourced school data with coordinates.
   */
  async syncOSMRegistry(bbox: string = '51.2,-0.5,51.7,0.3') { // Example: London Area
    let retryCount = 0;
    const maxRetries = 3;

    const fetchOSM = async (): Promise<any> => {
      const query = `[out:json];node[amenity=school](${bbox});out 100;`;
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query
      });

      if (response.status === 429) {
        if (retryCount < maxRetries) {
          retryCount++;
          await new Promise(res => setTimeout(res, 2000 * retryCount)); // Exponential backoff
          return fetchOSM();
        }
        throw new Error('OSM Overpass Rate Limit Exceeded');
      }

      return response.json();
    };

    try {
      const data = await fetchOSM();
      const schools = data.elements.map((el: any) => normalizeRecord(el, 'OSM'));
      
      await processChunks(schools, async (school) => {
        await dbOps.save('schools', school);
      });

      await logSyncEvent('OSM_GLOBAL', 'success', `Synchronized ${schools.length} OSM nodes.`);
      return schools.length;
    } catch (e: any) {
      await logSyncEvent('OSM_GLOBAL', 'failed', e.message);
      throw e;
    }
  }
};
