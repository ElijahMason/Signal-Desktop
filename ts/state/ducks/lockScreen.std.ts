// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import type { ReadonlyDeep } from 'type-fest';
import type { BoundActionCreatorsMapObject } from '../../hooks/useBoundActions.std.ts';
import { useBoundActions } from '../../hooks/useBoundActions.std.ts';

// State

export type LockScreenStateType = ReadonlyDeep<{
  isLocked: boolean;
}>;

// Actions

const LOCK = 'lockScreen/LOCK';
const UNLOCK = 'lockScreen/UNLOCK';

type LockActionType = ReadonlyDeep<{
  type: typeof LOCK;
}>;

type UnlockActionType = ReadonlyDeep<{
  type: typeof UNLOCK;
}>;

export type LockScreenActionType = ReadonlyDeep<
  LockActionType | UnlockActionType
>;

// Action Creators

function lock(): LockActionType {
  return { type: LOCK };
}

function unlock(): UnlockActionType {
  return { type: UNLOCK };
}

export const actions = {
  lock,
  unlock,
};

export const useLockScreenActions = (): BoundActionCreatorsMapObject<
  typeof actions
> => useBoundActions(actions);

// Reducer

export function getEmptyState(): LockScreenStateType {
  return {
    isLocked: false,
  };
}

export function reducer(
  state: Readonly<LockScreenStateType> = getEmptyState(),
  action: Readonly<LockScreenActionType>
): LockScreenStateType {
  if (action.type === LOCK) {
    if (state.isLocked) {
      return state;
    }
    return { ...state, isLocked: true };
  }

  if (action.type === UNLOCK) {
    if (!state.isLocked) {
      return state;
    }
    return { ...state, isLocked: false };
  }

  return state;
}
