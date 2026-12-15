---
name: floci
description: Start the local cloud emulator (floci) and load its endpoints before running or testing anything that would call AWS, Azure, GCP or OCI. Use for "run against floci", "local AWS", or any code or test that touches cloud APIs.
---

# floci local cloud

Never run code or tests against a real cloud account. Use floci. Exceptions are Session Manager, S3 and ECR commands, where the profile to use is specified.

- Start the emulator you need: `floci start` (AWS), `floci az start`, `floci gcp start` or `floci oci start`.
- Load its endpoints in the same PowerShell command as the work, since env vars don't persist between calls: `floci env --shell=powershell | Out-String | Invoke-Expression` (or `floci az env`, `floci gcp env`, `floci oci env` with the same flag).
- State is disposable: `floci stop` then `floci start` gives a clean cloud.
