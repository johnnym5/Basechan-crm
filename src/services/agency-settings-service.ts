import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { dbOps } from '@/lib/db';
import { db } from '@/lib/firebase';
import type { AgencySettings } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const readRoles = new Set<TrustedIdentity['role']>([
  'admin', 'superadmin', 'accountant', 'finance', 'counselor', 'agent', 'sub-agent', 'operations',
]);
const writeRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'operations']);
const settingsFields = new Set<keyof AgencySettings>([
  'pipelineStages', 'customFields', 'smtpHost', 'smtpPort', 'emailSignature', 'intakeCycles',
  'documentRules', 'testScoreMapping', 'defaultCommissionRate', 'routingMode', 'intakeCapEnabled',
  'communicationFallbackPriority', 'conflictResolutionMode', 'immutableLoggingEnabled',
  'anonymizationDays', 'ipWhitelist',
]);

function settingsId(agencyId: string): string {
  return `agency_${encodeURIComponent(agencyId)}_config`;
}

function defaults(agencyId = ''): AgencySettings {
  return {
    id: agencyId ? settingsId(agencyId) : '',
    agencyId,
    pipelineStages: ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'],
    customFields: [],
    intakeCycles: [],
    documentRules: [],
    testScoreMapping: {},
    defaultCommissionRate: 0,
    communicationFallbackPriority: [],
    routingMode: 'manual',
    intakeCapEnabled: false,
    conflictResolutionMode: 'crm-wins',
    immutableLoggingEnabled: false,
    anonymizationDays: 365,
  };
}

function timestamp(value: unknown): number | undefined {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function normalizeSettings(id: string, data: Record<string, unknown>): AgencySettings {
  return {
    ...defaults(typeof data.agencyId === 'string' ? data.agencyId : ''),
    ...data,
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    pipelineStages: Array.isArray(data.pipelineStages) ? data.pipelineStages.filter((stage): stage is string => typeof stage === 'string') : defaults().pipelineStages,
    customFields: Array.isArray(data.customFields) ? data.customFields : [],
    intakeCycles: Array.isArray(data.intakeCycles) ? data.intakeCycles as AgencySettings['intakeCycles'] : [],
    documentRules: Array.isArray(data.documentRules) ? data.documentRules as AgencySettings['documentRules'] : [],
    testScoreMapping: data.testScoreMapping && typeof data.testScoreMapping === 'object' ? data.testScoreMapping as Record<string, string> : {},
    defaultCommissionRate: typeof data.defaultCommissionRate === 'number' ? data.defaultCommissionRate : 0,
    communicationFallbackPriority: Array.isArray(data.communicationFallbackPriority)
      ? data.communicationFallbackPriority.filter((item): item is string => typeof item === 'string') : [],
    ...(timestamp(data.updatedAt) !== undefined ? { updatedAt: timestamp(data.updatedAt) } : {}),
  };
}

export async function getAgencySettings(identity: TrustedIdentity | null): Promise<AgencySettings> {
  if (!identity || !readRoles.has(identity.role)) return defaults();

  const localRecords = (await dbOps.getAll<AgencySettings>('settings'))
    .filter((settings) => settings.agencyId === identity.agencyId);
  const preferredId = settingsId(identity.agencyId);
  let settings = localRecords.find((record) => record.id === preferredId)
    || localRecords.find((record) => record.id === 'global_config')
    || defaults(identity.agencyId);

  if (typeof navigator === 'undefined' || !navigator.onLine) return settings;

  try {
    const snapshot = await getDocs(query(collection(db, 'settings'), where('agencyId', '==', identity.agencyId)));
    const records = snapshot.docs
      .map((document) => normalizeSettings(document.id, document.data()))
      .filter((record) => record.agencyId === identity.agencyId);
    const remote = records.find((record) => record.id === preferredId)
      || records.find((record) => record.id === 'global_config');
    if (remote && (remote.updatedAt || 0) >= (settings.updatedAt || 0)) {
      settings = remote;
      await dbOps.save('settings', remote, true);
    }
  } catch (error) {
    console.info('Using locally available agency settings:', error);
  }

  return settings;
}

export async function updateAgencySettings(
  identity: TrustedIdentity | null,
  updates: Partial<AgencySettings>,
): Promise<AgencySettings> {
  if (!identity || !writeRoles.has(identity.role)) throw new Error('Settings changes are unavailable to this account.');
  if (!updates || Object.keys(updates).some((key) => key === 'id' || key === 'agencyId')) {
    throw new Error('Settings agency ownership cannot be changed.');
  }
  if (Object.keys(updates).some((key) => !settingsFields.has(key as keyof AgencySettings))) {
    throw new Error('The requested settings fields are not supported.');
  }

  const current = await getAgencySettings(identity);
  const updated: AgencySettings = {
    ...current,
    ...updates,
    id: settingsId(identity.agencyId),
    agencyId: identity.agencyId,
    updatedAt: Date.now(),
  };
  await dbOps.save('settings', updated);
  return updated;
}
