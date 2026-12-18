'use client';

import { createElement, useCallback } from 'react';
import '../web-pair/humanorigin-pair-check.mjs';
import type { PairElement, PairStatus } from '../web-pair/humanorigin-pair-check.mjs';

export type { PairStatus };
export interface PairCheckProps {
  lang?: string;
  /** Display only. Never grant access, send data or approve anything from a match. */
  onStatus?: (code: PairStatus) => void;
}

/** One listener per component. This API never forwards a File or a DOM event. */
export function listenForPair(element: PairElement, onStatus: (code: PairStatus) => void) {
  const receive = (event: Event) => {
    if (event.target === element) onStatus(element.code);
  };
  element.addEventListener('humanorigin-pair', receive);
  return () => element.removeEventListener('humanorigin-pair', receive);
}

/** React 19 callback refs detach on unmount and when the listener changes. */
export function PairCheck({ lang, onStatus }: PairCheckProps) {
  const attach = useCallback((element: PairElement | null) => {
    if (element && onStatus) return listenForPair(element, onStatus);
  }, [onStatus]);
  return createElement('humanorigin-pair-check', { lang, ref: attach });
}
