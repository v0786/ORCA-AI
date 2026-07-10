import { describe, expect, it } from 'vitest';
import { OrcaIdentityError, bootstrapAccount, toPublicAuthErrorMessage } from './identity';

describe('identity auth guards', () => {
  it('forbids public ops signup bootstrap', async () => {
    await expect(
      bootstrapAccount({
        app: 'ops',
        firebaseUid: 'uid-ops',
        email: 'ops@example.com',
        displayName: 'Ops User'
      })
    ).rejects.toMatchObject({ code: 'ops-signup-forbidden' });
  });

  it('maps identity errors to safe user-facing messages', () => {
    const error = new OrcaIdentityError('account-type-mismatch', 'Internal mismatch detail');
    expect(toPublicAuthErrorMessage(error)).toBe(
      'This account is not authorized for this application.'
    );
  });
});
