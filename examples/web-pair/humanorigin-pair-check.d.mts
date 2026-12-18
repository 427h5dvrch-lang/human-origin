import type { PairCode } from './verify-pair.mjs';

export type PairStatus = PairCode | 'CHECKING';
export type PairEvent = CustomEvent<Readonly<{ code: PairStatus }>>;
export interface PairElement extends HTMLElement {
  readonly code: PairStatus;
  reset(): void;
}

export function createPairSession(
  update: (code: PairStatus) => void
): (
  file: File | Blob | null | undefined,
  record: File | Blob | null | undefined
) => Promise<void>;
