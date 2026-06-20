// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import { useCallback, useState, type JSX } from 'react';

import type { LocalizerType } from '../types/Util.std.ts';
import { Modal } from './Modal.dom.tsx';
import { Button, ButtonVariant } from './Button.dom.tsx';
import {
  APP_LOCK_MIN_PIN_LENGTH,
  isValidAppLockPin,
} from '../util/appLock.std.ts';

export type PropsType = {
  i18n: LocalizerType;
  onClose: () => void;
  onSubmit: (pin: string) => void;
};

type ErrorType = 'too-short' | 'mismatch' | undefined;

export function AppLockSetupModal({
  i18n,
  onClose,
  onSubmit,
}: PropsType): JSX.Element {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<ErrorType>(undefined);

  const handleSave = useCallback(() => {
    if (!isValidAppLockPin(pin)) {
      setError('too-short');
      return;
    }
    if (pin !== confirmPin) {
      setError('mismatch');
      return;
    }
    onSubmit(pin);
    onClose();
  }, [pin, confirmPin, onSubmit, onClose]);

  let errorMessage: string | undefined;
  if (error === 'too-short') {
    errorMessage = i18n('icu:AppLockSetupModal__error--too-short', {
      minLength: APP_LOCK_MIN_PIN_LENGTH,
    });
  } else if (error === 'mismatch') {
    errorMessage = i18n('icu:AppLockSetupModal__error--mismatch');
  }

  return (
    <Modal
      modalName="AppLockSetupModal"
      moduleClassName="AppLockSetupModal"
      i18n={i18n}
      title={i18n('icu:AppLockSetupModal__title')}
      hasXButton
      onClose={onClose}
      modalFooter={
        <>
          <Button variant={ButtonVariant.Secondary} onClick={onClose}>
            {i18n('icu:cancel')}
          </Button>
          <Button
            variant={ButtonVariant.Primary}
            onClick={handleSave}
            disabled={pin.length === 0 || confirmPin.length === 0}
          >
            {i18n('icu:AppLockSetupModal__save')}
          </Button>
        </>
      }
    >
      <p className="AppLockSetupModal__description">
        {i18n('icu:AppLockSetupModal__description')}
      </p>
      <input
        className="AppLockSetupModal__input"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        aria-label={i18n('icu:AppLockSetupModal__pin-placeholder')}
        placeholder={i18n('icu:AppLockSetupModal__pin-placeholder')}
        value={pin}
        onChange={event => {
          setError(undefined);
          setPin(event.target.value);
        }}
      />
      <input
        className="AppLockSetupModal__input"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        aria-label={i18n('icu:AppLockSetupModal__confirm-placeholder')}
        placeholder={i18n('icu:AppLockSetupModal__confirm-placeholder')}
        value={confirmPin}
        onChange={event => {
          setError(undefined);
          setConfirmPin(event.target.value);
        }}
        onKeyDown={event => {
          if (event.key === 'Enter') {
            handleSave();
          }
        }}
      />
      {errorMessage != null ? (
        <div className="AppLockSetupModal__error" role="alert">
          {errorMessage}
        </div>
      ) : null}
    </Modal>
  );
}
