import type { OrcaAccountStatus, OrcaAccountType } from '@orca/domain';

export type OrcaApp = 'partner' | 'business' | 'ops';

export type AccessDecision = 'allow' | 'wrong-app' | 'pending' | 'blocked';

export function canCreatePublicAccountType(accountType: OrcaAccountType): boolean {
  return accountType === 'partner' || accountType === 'business';
}

export function evaluateAccountAccess(params: {
  app: OrcaApp;
  accountType: OrcaAccountType;
  status: OrcaAccountStatus;
}): AccessDecision {
  if (params.status === 'pending') {
    return 'pending';
  }

  if (params.status === 'suspended' || params.status === 'blocked') {
    return 'blocked';
  }

  if (params.accountType !== params.app) {
    return 'wrong-app';
  }

  return 'allow';
}

export function requireRuntimeIdentity(identity: string | undefined | null): string {
  const value = identity?.trim() ?? '';
  if (value === '') {
    throw new Error('Authenticated identity is required for runtime operations.');
  }

  return value;
}

export function deriveBusinessMembershipId(accountId: string, businessId: string): string {
  return `${accountId}_${businessId}`;
}
