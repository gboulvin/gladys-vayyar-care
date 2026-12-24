# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-05

## [1.1.0] - 2026-12-05

### Added

- First version of the Vayyar Care integration, created from the Gladys JavaScript template.
- Cloud connection to a Vayyar Care account: one device per sensor (fall alert, presence, battery) and a connection test action.
- Scene triggers `fall_detected` and `sensor_offline`, scene action `refresh_sensors` and the `care_status` dashboard widget.
- Manifest descriptions, documentation and cover image for Vayyar Care, in English, French, German and Spanish.

### Changed

- Updated the SDK check: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template demo devices, Open-Meteo weather example, and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-vayyar-care/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-vayyar-care/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-vayyar-care/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/gboulvin/gladys-vayyar-care/releases/tag/v1.1.0
