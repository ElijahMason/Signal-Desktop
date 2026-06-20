// Copyright 2026 Signal Messenger, LLC
// SPDX-License-Identifier: AGPL-3.0-only

import type { StateType } from '../reducer.preload.ts';

export const getIsLocked = (state: StateType): boolean =>
  state.lockScreen.isLocked;
