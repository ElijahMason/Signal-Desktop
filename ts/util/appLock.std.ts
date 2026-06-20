// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

// How long the app can stay idle (no user interaction) before it locks itself.
export const APP_LOCK_TIMEOUT_MS = 60 * 1000;

// Minimum number of digits/characters required for a local PIN.
export const APP_LOCK_MIN_PIN_LENGTH = 4;

export function isValidAppLockPin(pin: string): boolean {
  return pin.trim().length >= APP_LOCK_MIN_PIN_LENGTH;
}
