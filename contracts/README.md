# contracts

Typed boundaries between services. Both sides of a call import the contract from here. Never reach into another service's internals — speak the contract.

Changing a contract is a coordinated change: bump the version comment at the top of the file, update every caller, and call it out explicitly in the commit.

- `llm.contract.js` — request/response shape for `services/llm`.
