# Releasing TOC Skills

TOC Skills uses Semantic Versioning, Keep a Changelog, annotated Git tags, and GitHub Releases. It is installed from GitHub; npm is used for maintainer commands, not as the package distribution channel.

## Version sources

- `package.json` contains the current released version.
- `CHANGELOG.md` contains released version history and the next `Unreleased` changes.
- Annotated tags named `v<major>.<minor>.<patch>` identify releases from the next release onward.
- `.github/workflows/release.yml` validates a pushed version tag and publishes its matching changelog section as the GitHub Release notes.

The `data.json` schema version is an independent artifact contract. A package release does not automatically change the schema version.

## Recording changes

Add every user-visible or maintainer-visible change to `CHANGELOG.md` under `Unreleased` in the same pull request or commit:

- `Added` for new capabilities.
- `Changed` for behavior or contract changes.
- `Deprecated` for supported features scheduled for removal.
- `Removed` for removed capabilities.
- `Fixed` for bug fixes.
- `Security` for security fixes.

Pure formatting and typo-only changes may omit a changelog entry. Keep one concise bullet per observable change; commit history remains the detailed audit trail.

## Choosing the bump

While the project is below `1.0.0`:

- `patch`: compatible bug fixes, documentation corrections, or maintainer-only improvements.
- `minor`: new skills, new observable workflow behavior, or a breaking pre-1.0 contract change that is clearly called out in the changelog.
- `major`: the first stable `1.0.0` release, then incompatible public contract changes after 1.0.

## Release procedure

Start from a clean, synchronized `main` branch with all intended changes already recorded under `Unreleased`.

1. Bump the version and move `Unreleased` entries into a dated release section:

   ```bash
   npm run version:bump -- minor
   ```

   Use `patch`, `minor`, or `major`.

2. Inspect `package.json` and `CHANGELOG.md`, then run the full release gate:

   ```bash
   npm run release:check
   ```

3. Commit the release preparation:

   ```bash
   git add package.json CHANGELOG.md
   git commit -m "chore(release): prepare v<version>"
   ```

4. Create the annotated tag and push the commit and tag:

   ```bash
   git tag -a v<version> -m "v<version>"
   git push origin main
   git push origin v<version>
   ```

The tag workflow verifies that the tag matches `package.json`, reruns the repository checks, extracts the matching changelog section, and creates the GitHub Release. A failed workflow means the release is incomplete; correct the release commit and publish a new version rather than moving an already published tag.

## Local commands

```bash
npm run version:check
npm run version:bump -- patch
npm run release:check
npm run release:notes
```
