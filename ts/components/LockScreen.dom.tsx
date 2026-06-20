// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import { useCallback, useRef, useState, type JSX } from 'react';
import { createPortal } from 'react-dom';

import type { LocalizerType } from '../types/Util.std.ts';
import { TitlebarDragArea } from './TitlebarDragArea.dom.tsx';

export type PropsType = {
  i18n: LocalizerType;
  // Returns true if the PIN was correct (and the app has been unlocked).
  onSubmitPin: (pin: string) => boolean;
};

export function LockScreen({ i18n, onSubmitPin }: PropsType): JSX.Element {
  const [pin, setPin] = useState('');
  const [hasError, setHasError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();

      if (pin.length === 0) {
        return;
      }

      const unlocked = onSubmitPin(pin);
      if (!unlocked) {
        setHasError(true);
        setPin('');
        inputRef.current?.focus();
      }
    },
    [pin, onSubmitPin]
  );

  return createPortal(
    <div className="LockScreen" role="dialog" aria-modal="true">
      <TitlebarDragArea />
      <form className="LockScreen__card" onSubmit={handleSubmit}>
        <div className="module-splash-screen__logo module-splash-screen__logo--128 LockScreen__logo" />
        <h1 className="LockScreen__title">{i18n('icu:LockScreen__title')}</h1>
        <p className="LockScreen__subtitle">
          {i18n('icu:LockScreen__subtitle')}
        </p>
        <input
          autoFocus
          ref={inputRef}
          className="LockScreen__input"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label={i18n('icu:LockScreen__input__placeholder')}
          placeholder={i18n('icu:LockScreen__input__placeholder')}
          value={pin}
          onChange={event => {
            setHasError(false);
            setPin(event.target.value);
          }}
        />
        {hasError ? (
          <div className="LockScreen__error" role="alert">
            {i18n('icu:LockScreen__error')}
          </div>
        ) : null}
        <button
          type="submit"
          className="LockScreen__button"
          disabled={pin.length === 0}
        >
          {i18n('icu:LockScreen__unlock')}
        </button>
      </form>
    </div>,
    document.body
  );
}
