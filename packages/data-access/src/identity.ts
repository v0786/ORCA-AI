import type {
  BusinessLocationRecord,
  BusinessMembershipRecord,
  BusinessStatus,
  OrcaAccountRecord,
  OrcaAccountType,
  OpsActorRecord,
  PartnerRecord
} from '@orca/domain';
import { COLLECTIONS } from '@orca/domain';
import {
  canCreatePublicAccountType,
  deriveBusinessMembershipId,
  evaluateAccountAccess,
  type OrcaApp
} from './identityPolicy';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { getOrcaFirestore } from '@orca/firebase';

export type IdentityErrorCode =
  | 'account-not-found'
  | 'account-type-mismatch'
  | 'account-pending'
  | 'account-suspended'
  | 'account-blocked'
  | 'partner-profile-missing'
  | 'business-membership-missing'
  | 'ops-access-denied'
  | 'ops-signup-forbidden';

export class OrcaIdentityError extends Error {
  readonly code: IdentityErrorCode;

  constructor(code: IdentityErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export interface PartnerIdentityContext {
  app: 'partner';
  account: OrcaAccountRecord;
  partnerId: string;
}

export interface BusinessIdentityContext {
  app: 'business';
  account: OrcaAccountRecord;
  businessId: string;
  locationIds: string[];
  membershipId: string;
  actorId: string;
}

export interface OpsIdentityContext {
  app: 'ops';
  account: OrcaAccountRecord;
  opsActorId: string;
}

export type OrcaIdentityContext =
  | PartnerIdentityContext
  | BusinessIdentityContext
  | OpsIdentityContext;

function nowIso(): string {
  return new Date().toISOString();
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function assertAccountCanAccessApp(account: OrcaAccountRecord, app: OrcaApp) {
  const decision = evaluateAccountAccess({
    app,
    accountType: account.accountType,
    status: account.status
  });

  if (decision === 'pending') {
    throw new OrcaIdentityError('account-pending', 'Account is pending activation.');
  }

  if (decision === 'blocked') {
    throw new OrcaIdentityError('account-blocked', 'Account is blocked.');
  }

  if (decision === 'wrong-app') {
    throw new OrcaIdentityError(
      'account-type-mismatch',
      'Account is not authorized for this ORCA application.'
    );
  }
}

async function loadAccountByUid(firebaseUid: string): Promise<OrcaAccountRecord> {
  const db = getOrcaFirestore();
  const snapshot = await getDoc(doc(db, COLLECTIONS.accounts, firebaseUid));

  if (!snapshot.exists()) {
    throw new OrcaIdentityError('account-not-found', 'ORCA account profile was not found.');
  }

  return snapshot.data() as OrcaAccountRecord;
}

export async function touchAccountLastLogin(firebaseUid: string) {
  const db = getOrcaFirestore();
  await updateDoc(doc(db, COLLECTIONS.accounts, firebaseUid), {
    lastLoginAt: nowIso(),
    updatedAt: nowIso()
  });
}

export async function bootstrapPartnerAccount(params: {
  firebaseUid: string;
  email: string;
  displayName: string;
}) {
  const db = getOrcaFirestore();
  const accountRef = doc(db, COLLECTIONS.accounts, params.firebaseUid);
  const partnerRef = doc(db, COLLECTIONS.partners, params.firebaseUid);
  const now = nowIso();

  const existingAccount = await getDoc(accountRef);
  if (!existingAccount.exists()) {
    const account: OrcaAccountRecord = {
      accountId: params.firebaseUid,
      firebaseUid: params.firebaseUid,
      email: params.email,
      emailNormalized: normalizeEmail(params.email),
      displayName: params.displayName,
      accountType: 'partner',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now
    };
    await setDoc(accountRef, account);
  }

  const existingPartner = await getDoc(partnerRef);
  if (!existingPartner.exists()) {
    const partner: PartnerRecord = {
      partnerId: params.firebaseUid,
      accountId: params.firebaseUid,
      displayName: params.displayName,
      primaryRole: 'steward',
      status: 'active',
      verificationStatus: 'pending',
      createdAt: now,
      updatedAt: now
    };
    await setDoc(partnerRef, partner);
  }

  await touchAccountLastLogin(params.firebaseUid);
  return resolvePartnerIdentity(params.firebaseUid);
}

export async function bootstrapBusinessAccount(params: {
  firebaseUid: string;
  email: string;
  displayName: string;
}) {
  const db = getOrcaFirestore();
  const accountRef = doc(db, COLLECTIONS.accounts, params.firebaseUid);
  const now = nowIso();

  const existingAccount = await getDoc(accountRef);
  if (!existingAccount.exists()) {
    const account: OrcaAccountRecord = {
      accountId: params.firebaseUid,
      firebaseUid: params.firebaseUid,
      email: params.email,
      emailNormalized: normalizeEmail(params.email),
      displayName: params.displayName,
      accountType: 'business',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now
    };
    await setDoc(accountRef, account);
  }

  const businessId = `business_${params.firebaseUid}`;
  const locationId = `location_${params.firebaseUid}`;
  const membershipId = deriveBusinessMembershipId(params.firebaseUid, businessId);

  const businessRef = doc(db, COLLECTIONS.businesses, businessId);
  const locationRef = doc(db, COLLECTIONS.businessLocations, locationId);
  const membershipRef = doc(db, COLLECTIONS.businessMemberships, membershipId);

  const businessSnapshot = await getDoc(businessRef);
  if (!businessSnapshot.exists()) {
    const business: {
      businessId: string;
      legalName: string;
      displayName: string;
      status: BusinessStatus;
      createdAt: string;
      updatedAt: string;
    } = {
      businessId,
      legalName: `${params.displayName} Hospitality`,
      displayName: params.displayName,
      status: 'pending_review',
      createdAt: now,
      updatedAt: now
    };
    await setDoc(businessRef, business);
  }

  const locationSnapshot = await getDoc(locationRef);
  if (!locationSnapshot.exists()) {
    const location: BusinessLocationRecord = {
      locationId,
      businessId,
      name: `${params.displayName} Primary Location`,
      address: 'Onboarding pending address',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      timezone: 'Asia/Kolkata',
      status: 'active',
      createdAt: now,
      updatedAt: now
    };
    await setDoc(locationRef, location);
  }

  const membershipSnapshot = await getDoc(membershipRef);
  if (!membershipSnapshot.exists()) {
    const membership: BusinessMembershipRecord = {
      membershipId,
      accountId: params.firebaseUid,
      businessId,
      locationIds: [locationId],
      role: 'owner',
      status: 'active',
      createdAt: now,
      updatedAt: now
    };
    await setDoc(membershipRef, membership);
  }

  await touchAccountLastLogin(params.firebaseUid);
  return resolveBusinessIdentity(params.firebaseUid);
}

export async function bootstrapAccount(params: {
  app: OrcaApp;
  firebaseUid: string;
  email: string;
  displayName: string;
}) {
  if (!canCreatePublicAccountType(params.app)) {
    throw new OrcaIdentityError(
      'ops-signup-forbidden',
      'Ops account creation is not allowed from public signup.'
    );
  }

  if (params.app === 'partner') {
    return bootstrapPartnerAccount(params);
  }

  return bootstrapBusinessAccount(params);
}

export async function resolvePartnerIdentity(firebaseUid: string): Promise<PartnerIdentityContext> {
  const db = getOrcaFirestore();
  const account = await loadAccountByUid(firebaseUid);
  assertAccountCanAccessApp(account, 'partner');

  const partnerSnapshot = await getDoc(doc(db, COLLECTIONS.partners, firebaseUid));
  if (!partnerSnapshot.exists()) {
    throw new OrcaIdentityError('partner-profile-missing', 'Partner profile is missing.');
  }

  return {
    app: 'partner',
    account,
    partnerId: firebaseUid
  };
}

export async function resolveBusinessIdentity(
  firebaseUid: string
): Promise<BusinessIdentityContext> {
  const db = getOrcaFirestore();
  const account = await loadAccountByUid(firebaseUid);
  assertAccountCanAccessApp(account, 'business');

  const membershipsQuery = query(
    collection(db, COLLECTIONS.businessMemberships),
    where('accountId', '==', firebaseUid),
    where('status', '==', 'active'),
    limit(1)
  );

  const membershipsSnapshot = await getDocs(membershipsQuery);
  if (membershipsSnapshot.empty) {
    throw new OrcaIdentityError(
      'business-membership-missing',
      'No active business membership found for this account.'
    );
  }

  const membership = membershipsSnapshot.docs[0].data() as BusinessMembershipRecord;

  return {
    app: 'business',
    account,
    businessId: membership.businessId,
    locationIds: membership.locationIds,
    membershipId: membership.membershipId,
    actorId: account.accountId
  };
}

export async function resolveOpsIdentity(firebaseUid: string): Promise<OpsIdentityContext> {
  const db = getOrcaFirestore();
  const account = await loadAccountByUid(firebaseUid);
  assertAccountCanAccessApp(account, 'ops');

  const opsSnapshot = await getDoc(doc(db, COLLECTIONS.opsActors, firebaseUid));
  if (!opsSnapshot.exists()) {
    throw new OrcaIdentityError('ops-access-denied', 'Ops access is not provisioned for this account.');
  }

  const opsActor = opsSnapshot.data() as OpsActorRecord;
  if (opsActor.status !== 'active') {
    throw new OrcaIdentityError('ops-access-denied', 'Ops access is not active for this account.');
  }

  return {
    app: 'ops',
    account,
    opsActorId: opsActor.opsActorId
  };
}

export async function resolveIdentityForApp(
  app: OrcaApp,
  firebaseUid: string
): Promise<OrcaIdentityContext> {
  if (app === 'partner') {
    return resolvePartnerIdentity(firebaseUid);
  }

  if (app === 'business') {
    return resolveBusinessIdentity(firebaseUid);
  }

  return resolveOpsIdentity(firebaseUid);
}

export function toPublicAuthErrorMessage(error: unknown): string {
  if (error instanceof OrcaIdentityError) {
    switch (error.code) {
      case 'account-not-found':
        return 'Your ORCA account profile is missing. Please complete onboarding.';
      case 'account-type-mismatch':
        return 'This account is not authorized for this application.';
      case 'account-pending':
        return 'Your account is pending activation.';
      case 'account-suspended':
        return 'Your account is suspended. Please contact support.';
      case 'account-blocked':
        return 'Your account is blocked. Please contact support.';
      case 'partner-profile-missing':
        return 'Partner profile was not found for this account.';
      case 'business-membership-missing':
        return 'No active business access found for this account.';
      case 'ops-access-denied':
        return 'Ops access is not enabled for this account.';
      case 'ops-signup-forbidden':
        return 'Ops signup is not allowed from public registration.';
      default:
        return 'Authentication failed due to account policy.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Authentication failed. Please try again.';
}

export async function getAccountByFirebaseUid(firebaseUid: string): Promise<OrcaAccountRecord | null> {
  const db = getOrcaFirestore();
  const accountSnapshot = await getDoc(doc(db, COLLECTIONS.accounts, firebaseUid));
  if (!accountSnapshot.exists()) {
    return null;
  }

  return accountSnapshot.data() as OrcaAccountRecord;
}

export async function createOpsActorForBootstrap(params: {
  firebaseUid: string;
  email: string;
  displayName: string;
}) {
  const db = getOrcaFirestore();
  const now = nowIso();
  const accountRef = doc(db, COLLECTIONS.accounts, params.firebaseUid);
  const opsActorRef = doc(db, COLLECTIONS.opsActors, params.firebaseUid);

  await setDoc(
    accountRef,
    {
      accountId: params.firebaseUid,
      firebaseUid: params.firebaseUid,
      email: params.email,
      emailNormalized: normalizeEmail(params.email),
      displayName: params.displayName,
      accountType: 'ops',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
      seededBy: 'manual-bootstrap',
      seededAt: serverTimestamp()
    },
    { merge: true }
  );

  await setDoc(
    opsActorRef,
    {
      opsActorId: params.firebaseUid,
      accountId: params.firebaseUid,
      status: 'active',
      createdAt: now,
      updatedAt: now
    },
    { merge: true }
  );
}
