'use client';

import * as React from 'react';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useHasHydrated(): boolean {
  return React.useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
