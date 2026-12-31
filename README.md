# Framekeep · Google Takeout checker for Google Photos

[Google Photos backup guide](https://liresenti.github.io/framekeep-google-takeout-checker/) · [简体中文](README.zh-CN.md) · [Download Framekeep.html](https://github.com/Liresenti/framekeep-google-takeout-checker/releases/latest/download/Framekeep.html) · [All releases](https://github.com/Liresenti/framekeep-google-takeout-checker/releases)

Moved Google Photos to a hard drive or NAS? **Compare the original Google Takeout ZIPs with your new folder and extract only the photos and videos you choose.** Framekeep reads the archives directly, so you can check a migration without unpacking the entire export first.

One offline HTML file for desktop Chrome or Edge. No account, server, analytics or uploads. The scan reads your selections without changing them.

## Try it in a minute

1. [Download the HTML file](https://github.com/Liresenti/framekeep-google-takeout-checker/releases/latest/download/Framekeep.html) and open it locally in desktop Chrome or Edge. You can disconnect from the internet.
2. Click **Try a sample library**. Two synthetic ZIPs contain nine media entries, including a duplicate.
3. Click **Unmatched** → **Export originals**. Open the new ZIP to find `Window.jpg` and `Film.jfif` from separate archives, a candidate JSON sidecar and a manifest. No personal files are needed.

![Sample check of eight unique Google Photos originals with four exact matches, two unmatched items and two needing review](outputs/Sample-report.png)

## How to verify a Google Photos backup on a NAS

Select **all independent ZIPs from one Takeout export**. Check the number against the export email, including the last part. Mount the NAS locally and choose the folder containing the original media. For an Immich migration, use an accessible folder of originals. Framekeep cannot query the Immich database or check a remote account.

Click **Compare**. Both sides must be read, so disk and network speeds matter. Open any result to inspect paths and hashes.

| Result | What to do |
| --- | --- |
| Exact match | A byte-identical copy exists, even under a new name. Matching uses SHA-256 and groups identical source copies. |
| Unmatched | Check for edits or conversions before concluding a file is missing. These items start selected. |
| Needs review | Inspect same-name conflicts and JPEGs that match only after skipping some metadata. These start unselected. |
| Read error | Check the archive, disk or permissions and retry. An incomplete scan cannot verify the backup. |

### How do I extract only the missing originals?

Review the selection across all pages, then click **Export originals**. Extract the new ZIP to an empty folder, verify the files, import them manually and scan again. Each original gets a separate directory. The manifest records its source, status and SHA-256. A CSV report is available separately.

### Why are my photo counts different?

Albums may repeat identical bytes. A destination may rename, edit or transcode a file. A JSON sidecar adds a file without adding a photo. Framekeep checks content coverage, so one identical destination file can cover several source copies.

### Are Google Takeout JSON files preserved?

A unique, unencrypted sidecar under 4 MiB can accompany an original even across ZIPs. It must share the same archive-relative path with `.json` or `.supplemental-metadata.json` appended. Ambiguous or truncated names need manual review. Framekeep does not write metadata back to your photos.

## Limits and privacy

- **Keep your backups.** A match cannot establish cloud export completeness, album membership, valid dates, file decodability or image quality. Never delete originals solely on the strength of a report.
- Common photo, RAW and video extensions are checked. See [the extension list and matching logic](work/engine.js). Encrypted archives, split ZIP volumes and TGZ files are unsupported.
- Allow a new save destination for exports over 256 MiB. Keep the tab open. Closing it discards progress. The file index uses memory. Real NAS performance, multi-GB ZIP64 archives and TB-scale libraries have not been verified.
- The browser may say “upload” when granting folder access. The offline tool does not send files anywhere. Cloud placeholders may trigger downloads by the operating system.
- Reports and export manifests contain private paths. [Report problems](https://github.com/Liresenti/framekeep-google-takeout-checker/issues/new/choose) using synthetic examples and counts only.

## Build and test

Use Node.js 26, npm, Python 3 and desktop Google Chrome. Run in a clean checkout. Tests create synthetic files in `work/fixtures` and replace test outputs in `work`.

```sh
cd work
npm ci
npm run build
npm test
```

The build outputs [outputs/Framekeep.html](outputs/Framekeep.html). Tests cover offline operation, duplicate content, renamed files, damaged and missing ZIPs, cancellation, pagination and export verification. The 258 MiB stream test uses a simulated file sink. See [contributing](CONTRIBUTING.md).

## License

Framekeep source is available under the [Mozilla Public License 2.0](LICENSE). Bundled dependencies retain their [own licenses](THIRD_PARTY_NOTICES.txt). This independent project is unaffiliated with Google and Immich.
