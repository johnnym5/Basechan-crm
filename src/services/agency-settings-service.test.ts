import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AgencySettings } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getById: vi.fn(), save: vi.fn() }));
const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, path: string) => path),
  where: vi.fn((field: string, operator: string, value: string) => ({ field, operator, value })),
  query: vi.fn((...constraints: unknown[]) => constraints),
  getDocs: vi.fn(),
  Timestamp: class MockTimestamp { constructor(private readonly ms: number) {} toMillis() { return this.ms; } },
}));

vi.mock('@/lib/db', () => ({ dbOps: db }));
vi.mock('@/lib/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => firestore);

import { getAgencySettings, updateAgencySettings } from './agency-settings-service';

const identity = (role: TrustedIdentity['role'], uid = 'staff-a', agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });
const agencySettings: AgencySettings = {
  id: 'agency_agency-a_config', agencyId: 'agency-a', pipelineStages: ['Lead', 'Applied'], customFields: [],
  intakeCycles: [], documentRules: [], testScoreMapping: {}, defaultCommissionRate: 0,
  communicationFallbackPriority: [], updatedAt: 10,
};

describe('agency settings service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: true });
    db.getAll.mockResolvedValue([agencySettings, { ...agencySettings, id: 'other', agencyId: 'agency-b', pipelineStages: ['Foreign'] }]);
    db.getById.mockImplementation(async (_store: string, id: string) => id === agencySettings.id ? agencySettings : undefined);
    db.save.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('does not query settings without trusted identity', async () => {
    await expect(getAgencySettings(null)).resolves.toMatchObject({ agencyId: '', pipelineStages: ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'] });
    expect(db.getAll).not.toHaveBeenCalled();
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });

  it('returns only settings for the trusted agency and queries Firestore by agency', async () => {
    await expect(getAgencySettings(identity('counselor'))).resolves.toEqual(agencySettings);
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
  });

  it('does not let read-only staff update settings or accept agency reassignment', async () => {
    await expect(updateAgencySettings(identity('counselor'), { pipelineStages: ['Lead'] })).rejects.toThrow(/unavailable/i);
    await expect(updateAgencySettings(identity('admin'), { agencyId: 'agency-b' } as Partial<AgencySettings>)).rejects.toThrow(/agency ownership/i);
    expect(db.save).not.toHaveBeenCalled();
  });

  it('saves settings under a tenant-specific ID with trusted agency ownership', async () => {
    const updated = await updateAgencySettings(identity('operations'), { pipelineStages: ['Lead', 'Counselling'] });
    expect(updated).toMatchObject({ id: agencySettings.id, agencyId: 'agency-a', pipelineStages: ['Lead', 'Counselling'] });
    expect(db.save).toHaveBeenCalledWith('settings', expect.objectContaining({ agencyId: 'agency-a' }));
  });
});
