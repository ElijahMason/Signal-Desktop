// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import { memo, useCallback, useEffect, useRef, type JSX } from 'react';
import { useSelector } from 'react-redux';

import { LockScreen } from '../../components/LockScreen.dom.tsx';
import { getIntl } from '../selectors/user.std.ts';
import { getItems } from '../selectors/items.dom.ts';
import { getApp } from '../selectors/app.std.ts';
import { getIsLocked } from '../selectors/lockScreen.std.ts';
import { useLockScreenActions } from '../ducks/lockScreen.std.ts';
import { AppViewType } from '../../types/app.std.ts';
import { APP_LOCK_TIMEOUT_MS } from '../../util/appLock.std.ts';
import { verifyAppLockPin } from '../../util/appLock.node.ts';

const ACTIVITY_EVENTS = [
  'mousedown',
  'mousemove',
  'keydown',
  'wheel',
  'touchstart',
  'click',
] as const;

export const SmartLockScreen = memo(
  function SmartLockScreen(): JSX.Element | null {
    const i18n = useSelector(getIntl);
    const isLocked = useSelector(getIsLocked);
    const items = useSelector(getItems);
    const appState = useSelector(getApp);
    const { lock, unlock } = useLockScreenActions();

    const pinHash = items.appLockPinHash;
    const isEnabled = Boolean(items.appLockEnabled) && Boolean(pinHash);
    const isInbox = appState.appView === AppViewType.Inbox;
    const isActive = isEnabled && isInbox;

    // Lock immediately the first time we reach the inbox with the lock enabled, so
    // that a freshly launched (or reloaded) app always requires the PIN.
    const hasHandledInboxEntry = useRef(false);
    useEffect(() => {
      if (!isInbox || hasHandledInboxEntry.current) {
        return;
      }
      hasHandledInboxEntry.current = true;
      if (isEnabled) {
        lock();
      }
    }, [isInbox, isEnabled, lock]);

    // Inactivity auto-lock timer. Runs only while the app is unlocked, the lock is
    // enabled, and we're in the inbox.
    useEffect(() => {
      if (!isActive || isLocked) {
        return undefined;
      }

      let timeout: ReturnType<typeof setTimeout> | undefined;
      const reset = () => {
        if (timeout != null) {
          clearTimeout(timeout);
        }
        timeout = setTimeout(() => {
          lock();
        }, APP_LOCK_TIMEOUT_MS);
      };

      ACTIVITY_EVENTS.forEach(eventName => {
        document.addEventListener(eventName, reset, true);
      });
      reset();

      return () => {
        if (timeout != null) {
          clearTimeout(timeout);
        }
        ACTIVITY_EVENTS.forEach(eventName => {
          document.removeEventListener(eventName, reset, true);
        });
      };
    }, [isActive, isLocked, lock]);

    // While locked, prevent global keyboard shortcuts from reaching the rest of
    // the app (which is hidden behind the overlay). The lock screen's own inputs
    // are explicitly allowed.
    useEffect(() => {
      if (!isLocked) {
        return undefined;
      }

      const onKeyDownCapture = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement | null;
        if (target && target.closest('.LockScreen')) {
          return;
        }
        event.stopImmediatePropagation();
        event.preventDefault();
      };

      window.addEventListener('keydown', onKeyDownCapture, true);
      return () => {
        window.removeEventListener('keydown', onKeyDownCapture, true);
      };
    }, [isLocked]);

    const onSubmitPin = useCallback(
      (pin: string): boolean => {
        if (verifyAppLockPin(pin, pinHash)) {
          unlock();
          return true;
        }
        return false;
      },
      [pinHash, unlock]
    );

    if (!isLocked) {
      return null;
    }

    return <LockScreen i18n={i18n} onSubmitPin={onSubmitPin} />;
  }
);
