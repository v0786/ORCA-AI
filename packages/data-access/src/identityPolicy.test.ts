import { describe, expect, it } from 'vitest';
import {
  canCreatePublicAccountType,
  deriveBusinessMembershipId,
  evaluateAccountAccess,
  requireRuntimeIdentity
} from './identityPolicy';

describe('identityPolicy', () => {
  it('allows public signup for partner and business only', () => {
    expect(canCreatePublicAccountType('partner')).toBe(true);
    expect(canCreatePublicAccountType('business')).toBe(true);
    expect(canCreatePublicAccountType('ops')).toBe(false);
  });

  it('blocks wrong app access even for active accounts', () => {
    expect(
      evaluateAccountAccess({ app: 'ops', accountType: 'partner', status: 'active' })
    ).toBe('wrong-app');
  });

  it('marks pending accounts as pending regardless of app type', () => {
    expect(
      evaluateAccountAccess({ app: 'business', accountType: 'business', status: 'pending' })
    ).toBe('pending');
  });

  it('marks suspended accounts as blocked', () => {
    expect(
      evaluateAccountAccess({ app: 'partner', accountType: 'partner', status: 'suspended' })
    ).toBe('blocked');
  });

  it('marks blocked accounts as blocked', () => {
    expect(
      evaluateAccountAccess({ app: 'partner', accountType: 'partner', status: 'blocked' })
    ).toBe('blocked');
  });

  it('allows matching active app/account type access', () => {
    expect(
      evaluateAccountAccess({ app: 'partner', accountType: 'partner', status: 'active' })
    ).toBe('allow');
  });

  it('requires non-empty runtime identity values', () => {
    expect(() => requireRuntimeIdentity('')).toThrow('Authenticated identity is required');
    expect(() => requireRuntimeIdentity('   ')).toThrow('Authenticated identity is required');
    expect(() => requireRuntimeIdentity(undefined)).toThrow('Authenticated identity is required');
  });

  it('creates deterministic business membership ids', () => {
    expect(deriveBusinessMembershipId('uid-1', 'business-1')).toBe('uid-1_business-1');
  });
});
