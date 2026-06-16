const { readFileSync, writeFileSync, existsSync } = require('fs');
const { join } = require('path');

const files = [
    'src/app/not-found.tsx',
    'src/app/login/page.tsx',
    'src/app/signup/page.tsx',
    'src/components/GlobalErrorBoundary.tsx',
    'src/app/dashboard/page.tsx',
    'src/components/layout/NotificationDropdown.tsx',
    'src/components/settings/EditStaffDialog.tsx',
    'src/components/settings/AddStaffDialog.tsx',
    'src/components/settings/CSVImportWizard.tsx',
    'src/components/settings/DataMigrationHub.tsx',
    'src/components/students/DocumentChecklist.tsx',
    'src/components/students/StudentApplications.tsx',
    'src/components/students/StudentTasks.tsx',
    'src/components/students/StudentDocuments.tsx',
    'src/components/discovery/SchoolReviewDrawer.tsx',
    'src/components/institutions/AddSchoolDialog.tsx',
    'src/app/dashboard/applications/page.tsx',
    'src/app/dashboard/documents/page.tsx',
    'src/app/dashboard/services/page.tsx',
    'src/app/dashboard/messages/page.tsx',
    'src/app/dashboard/profile/page.tsx',
    'src/app/apply/page.tsx',
    'src/hooks/useStudents.ts',
];

const replacements = [
    ['Node Not Found', 'Record Not Found'],
    ['basechan crm Terminal Error 404', 'basechan crm Portal Error 404'],
    ['The Profile or operational node you are looking for does not exist in the current terminal session.', 'The record you are looking for does not exist in this session.'],
    ['Return to Terminal', 'Return to Portal'],
    ['basechan crm Protected Terminal', 'basechan crm Secure Portal'],
    ['console.error("basechan crm Terminal Anomaly Detected:', 'console.error("basechan crm Portal Anomaly Detected:'],
    ['Terminal Interrupted', 'Portal Interrupted'],
    ['An anomaly was detected in the terminal stream.', 'An anomaly was detected in the portal.'],
    ['basechan crm Resilience Terminal v1.0', 'basechan crm Resilience Portal v1.0'],
    ['Synchronizing Terminal...', 'Syncing Portal...'],
    ['Initializing Identity Node', 'Initializing Identity Record'],
    ['Refresh Terminal', 'Refresh Portal'],
    ['Authorized User Terminal', 'Authorized Portal User'],
    ['Terminal Control', 'Portal Control'],
    ['Terminal Quiet', 'Portal Quiet'],
    ['Authorized Transmission Node', 'Authorized Transmission Record'],
    ['Terminal username is required', 'Portal username is required'],
    ['Identity Node', 'Identity Record'],
    ['"Disabled" features remain visible in the sidebar but are greyed out. "Hidden" features are completely removed from the user\'s terminal UI.', '"Disabled" features remain visible in the sidebar but are greyed out. "Hidden" features are completely removed from the user\'s portal interface.'],
    ['Universal Data Migration Terminal', 'Universal Data Migration Portal'],
    ['CRM Migration Node', 'CRM Migration Hub'],
    ['Universal migration terminal for CSV and Excel manifests.', 'Universal migration portal for CSV and Excel manifests.'],
    ['Successfully synchronized ${importedCount} lead nodes. ${errorCount} records were dismissed due to invalid metadata.', 'Successfully synchronized ${importedCount} lead records. ${errorCount} records were dismissed due to invalid metadata.'],
    ['The migration node failed to package the registry.', 'The migration process failed to package the registry.'],
    ['Parses a manifest and synchronizes it with the active database node.', 'Parses a manifest and synchronizes it with the active database record.'],
    ['Synchronized ${totalImported} records with the new project node.', 'Synchronized ${totalImported} records with the new project record.'],
    ['Migration & Backup Node', 'Migration & Backup Hub'],
    ['records will be synchronized with the active Firestore node immediately.', 'records will be synchronized with the active Firestore record immediately.'],
    ['Only PDF transmissions are authorized for this node.', 'Only PDF transmissions are authorized for this record.'],
    ['Document Verification Node', 'Document Verification Record'],
    ['authorized student identity node', 'authorized student identity record'],
    ['Application node purged.', 'Application record removed.'],
    ['No active directives for this node.', 'No active directives for this record.'],
    ['Targeted credentials requested by the operations node.', 'Targeted credentials requested by the operations record.'],
    ['No assets have been committed to this registry node.', 'No assets have been committed to this registry record.'],
    ['Node Authorized', 'Record Authorized'],
    ['Duplicate Node Detected', 'Duplicate Record Detected'],
    ['Saving this node will create a linked Profile.', 'Saving this record will create a linked Profile.'],
    ['Discard Node', 'Discard Record'],
    ['Initialize Partner Node', 'Initialize Partner Record'],
    ['Authorize Institution Node', 'Authorize Institution Record'],
    ['Student Application Management Terminal', 'Student Application Management Portal'],
    ['Registry Node Not Found', 'Registry Record Not Found'],
    ['Your application Profile is not yet linked to this identity node.', 'Your application Profile is not yet linked to this identity record.'],
    ['Student Document Vault Terminal', 'Student Document Vault Portal'],
    ['Secure Node Not Initialized', 'Secure Record Not Initialized'],
    ['Your identity node does not have a linked document registry.', 'Your identity record does not have a linked document registry.'],
    ['Encryption Node Active', 'Encryption Record Active'],
    ['Authorized by basechan crm Registry Security Node', 'Authorized by basechan crm Registry Security Record'],
    ['Restoring Entry Node...', 'Restoring Entry Record...'],
    ['Logged in via terminal', 'Logged in via portal'],
    ['Messages via WhatsApp or Email are simulated for this terminal session.', 'Messages via WhatsApp or Email are simulated for this portal session.'],
    ['Unified Message Terminal for Students & Staff.', 'Unified Message Portal for Students & Staff.'],
    ['Student Support Services Terminal', 'Student Support Services Portal'],
    ['Your ${type.toLowerCase()} assistance node has been initialized.', 'Your ${type.toLowerCase()} assistance record has been initialized.'],
    ['Could not establish service node.', 'Could not establish service record.'],
    ['Authorized Personnel Node', 'Authorized Personnel Record'],
    ['Logistical Support Terminal', 'Logistical Support Portal'],
    ['Monthly Budget Node', 'Monthly Budget Record'],
    ['Travel & Logistics Node', 'Travel & Logistics Record'],
    ['Active Support Nodes', 'Active Support Records'],
    ['Terminal History', 'Portal History'],
    ['Student Registry Terminal', 'Student Registry Portal'],
];

const root = process.cwd();
for (const file of files) {
  const path = join(root, file);
  if (!existsSync(path)) {
    console.warn('MISSING', file);
    continue;
  }
  let text = readFileSync(path, 'utf8');
  let newText = text;
  for (const [oldText, newTextValue] of replacements) {
    newText = newText.split(oldText).join(newTextValue);
  }
  if (newText !== text) {
    writeFileSync(path, newText, 'utf8');
    console.log('UPDATED', file);
  }
}
