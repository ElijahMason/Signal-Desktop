// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import { assert } from 'chai';

import { hashAppLockPin, verifyAppLockPin } from '../../util/appLock.node.ts';
import { isValidAppLockPin } from '../../util/appLock.std.ts';

describe('appLock', () => {
  describe('hashAppLockPin', () => {
    it('produces a versioned salt:digest string', () => {
      const hash = hashAppLockPin('1234');
      const parts = hash.split(':');
      assert.lengthOf(parts, 3);
      assert.strictEqual(parts[0], 'v1');
      assert.isNotEmpty(parts[1]);
      assert.isNotEmpty(parts[2]);
    });

    it('never stores the plaintext PIN', () => {
      const hash = hashAppLockPin('5678');
      assert.notInclude(hash, '5678');
    });

    it('uses a random salt so the same PIN hashes differently', () => {
      assert.notStrictEqual(hashAppLockPin('1234'), hashAppLockPin('1234'));
    });
  });

  describe('verifyAppLockPin', () => {
    it('returns true for the correct PIN', () => {
      const hash = hashAppLockPin('246810');
      assert.isTrue(verifyAppLockPin('246810', hash));
    });

    it('returns false for an incorrect PIN', () => {
      const hash = hashAppLockPin('246810');
      assert.isFalse(verifyAppLockPin('000000', hash));
    });

    it('returns false when there is no stored hash', () => {
      assert.isFalse(verifyAppLockPin('1234', undefined));
      assert.isFalse(verifyAppLockPin('1234', ''));
    });

    it('returns false for a malformed stored hash', () => {
      assert.isFalse(verifyAppLockPin('1234', 'not-a-valid-hash'));
      assert.isFalse(verifyAppLockPin('1234', 'v1:onlyonepart'));
      assert.isFalse(verifyAppLockPin('1234', 'v2:abcd:ef01'));
    });
  });

  describe('isValidAppLockPin', () => {
    it('requires at least the minimum length', () => {
      assert.isFalse(isValidAppLockPin('1'));
      assert.isFalse(isValidAppLockPin('123'));
      assert.isFalse(isValidAppLockPin('   '));
      assert.isTrue(isValidAppLockPin('1234'));
      assert.isTrue(isValidAppLockPin('123456'));
    });
  });
});
