# Security policy

Komodo is not yet production hardened. Do not expose the development stack to the public internet.

Please disclose vulnerabilities privately to the maintainers. Include the affected version, reproduction steps, impact, and a suggested mitigation when possible.

The agent runner must be isolated from the control plane in hosted deployments. Workspaces are untrusted input. Network access, credentials, filesystem mounts, subprocesses, and render resources require explicit policy boundaries.
