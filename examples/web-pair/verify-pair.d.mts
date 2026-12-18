/** A matching fingerprint says nothing about the signature or the author. */
export type PairCode =
  | 'NEED_PAIR' | 'TOO_LARGE' | 'BAD_RECORD' | 'READ_ERROR'
  | 'NO_CRYPTO' | 'DIFFERENT_BYTES' | 'COMPARE_IN_VERIFY';

export type PairResult = {
  message: string;
} & (
  | { code: 'COMPARE_IN_VERIFY'; url: 'https://verify.humanorigin.io/' }
  | { code: Exclude<PairCode, 'COMPARE_IN_VERIFY'>; url: null }
);

export function checkPair(
  document: Blob | null | undefined,
  record: Blob | null | undefined,
  locale?: string
): Promise<PairResult>;
