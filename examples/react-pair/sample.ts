// Deliberately incomplete fields for a local example. No valid signature.
export const sampleRecord = new Blob([JSON.stringify({
  schema: 'ho-evidence/1.0',
  process_evidence: { adapter: 'vscode-text-document' },
  artifact: {
    size_bytes: 5,
    sha256: '25aeadb0f215fe7bf84a0a4cefc1c3029fc30b65dede33d00f55f9d9fad27cca'
  },
  signature: { signature_b64: 'fictional-example-not-a-signature' }
})]);
