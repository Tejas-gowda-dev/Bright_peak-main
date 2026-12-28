import { lazy, type ComponentType } from 'react';

/** React.lazy for a named export, plus preload() to fetch the code ahead of rendering */
export function lazyWithPreload<K extends string, P>(
  load: () => Promise<Record<K, ComponentType<P>>>,
  name: K
) {
  const loadDefault = () => load().then((m) => ({ default: m[name] }));
  return Object.assign(lazy(loadDefault), { preload: loadDefault });
}
