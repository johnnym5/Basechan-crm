# Initial Admin Access

The client intentionally does not grant privileged roles from editable profile fields. The first administrator therefore needs active Firebase Auth custom claims before the CRM can open staff routes or read agency data.

This one-time bootstrap uses the local Firebase Admin SDK against the `basechan-crm` project. It does not deploy Cloud Functions or require Blaze services. It is limited to the verified, enabled account `ithub@basechaninternational.com` and the `basechan-crm` agency.

## 1. Refresh local credentials

In PowerShell, authenticate Application Default Credentials with the Google account that has Firebase Authentication Admin permission on `basechan-crm`:

```powershell
gcloud auth application-default login
```

The active gcloud account may show a different default project; the commands below explicitly select `basechan-crm` for this operation.

## 2. Preview the exact account

From the repository root:

```powershell
$env:GCLOUD_PROJECT = "basechan-crm"
$env:BASECHAN_AGENCY_ID = "basechan-crm"
npm run security:provision-initial-admin
```

The default mode is read-only. It prints the target email, UID, role, agency, and mode. It refuses unverified, disabled, or non-designated accounts.

## 3. Apply claims

Only after the preview identifies the expected account and agency:

```powershell
npm run security:provision-initial-admin -- --apply
```

Then sign out of the CRM and sign in again so Firebase issues a fresh ID token containing the claims. The login page and Firestore rules both require these claims; changing only the browser UI would not grant usable or secure CRM access.

To provision the configured company-domain staff accounts later, first run `npm run security:provision-company-access` without `--apply` and review the summary. Its apply mode affects all verified, eligible company-domain accounts, so it is intentionally separate from this single-account bootstrap.

## Partner agents

Partner agent addresses added in Admin Center also need trusted claims after they have created and verified their Firebase Auth account. With the same credentials and project environment, preview active whitelist entries using:

```powershell
npm run security:provision-partner-agents
```

The preview counts eligible verified accounts, addresses that have not registered yet, unverified accounts, and active-role/agency conflicts. It never prints partner emails or claim contents. After reviewing the counts, apply claims with:

```powershell
npm run security:provision-partner-agents -- --apply
```

Only exact, active whitelist documents whose document ID matches the email are considered. Existing active identities in a different role or agency are not overwritten. New partners must sign out and back in after provisioning to receive their agent claims.
