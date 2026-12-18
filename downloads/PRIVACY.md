# Privacy in HumanOrigin for VS Code

The extension starts with observation off. It only observes the selected document during a session you explicitly agree to.

## What the proof contains

You choose where to save the evidence file, called a Record. It can include the following details.

- The file name, type, size and SHA-256 fingerprint. Starting with version 0.1.5, new Records omit folder names.
- Local edit times, positions, lengths of insertions and deletions, saves and the observation boundaries.
- Changes of editor focus and the number of events ignored in other documents.
- A session identifier, a test public key and a signature.

The Record does not include document text or the private key. The file name and timing information may be sensitive. The local VS Code output panel may show the path where you saved your Record.

## Before sharing

Inspect the file name and Record. Older versions could include a folder path. If any information is confidential, keep the files on your computer. Updating the extension leaves existing Records unchanged.

The extension does not upload your files. If you choose to open [Verify](https://verify.humanorigin.io/), the address contains no file data. Verify analyses selected files in your browser. The public page counts some views without including files.

To remove saved evidence, delete the Record files from the location you chose. You can uninstall the extension in VS Code.

[Français](CONFIDENTIALITE.md) · contact@humanorigin.io
