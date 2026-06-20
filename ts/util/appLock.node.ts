// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import * as Bytes from '../Bytes.std.ts';
import {
  constantTimeEqual,
  getRandomBytes,
  hmacSha256,
} from '../Crypto.node.ts';

const SALT_LENGTH = 16;
const HASH_VERSION = 'v1';

// Local PIN lock is a UI-only gate that sits on top of the already
// SQLCipher-encrypted item store. We still never persist the PIN in plaintext:
// it is stored as a salted HMAC-SHA256 digest so the raw PIN cannot be read back
// from disk.
export function hashAppLockPin(pin: string): string {
  const salt = getRandomBytes(SALT_LENGTH);
  const digest = hmacSha256(salt, Bytes.fromString(pin));
  return `${HASH_VERSION}:${Bytes.toHex(salt)}:${Bytes.toHex(digest)}`;
}

export function verifyAppLockPin(
  pin: string,
  storedHash: string | undefined
): boolean {
  if (!storedHash) {
    return false;
  }

  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== HASH_VERSION) {
    return false;
  }

  const saltHex = parts[1];
  const digestHex = parts[2];
  if (saltHex == null || digestHex == null) {
    return false;
  }

  let salt: Uint8Array<ArrayBuffer>;
  let expectedDigest: Uint8Array<ArrayBuffer>;
  try {
    salt = Bytes.fromHex(saltHex);
    expectedDigest = Bytes.fromHex(digestHex);
  } catch {
    return false;
  }

  const actualDigest = hmacSha256(salt, Bytes.fromString(pin));
  return constantTimeEqual(actualDigest, expectedDigest);
}
