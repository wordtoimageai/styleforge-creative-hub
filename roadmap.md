# Tracking Relay

## Generation Workflow

- [ ] Move image calls onto the typed AI Gateway SDK and improve identity-preserving prompts.
- [ ] Preserve the uploaded photo and offer a deliberate retry after credit-related failures.
- [ ] Run focused tests and verify the failure and recovery screens; real image output requires available credits.

- [x] Confirm the public storefront does not have a safe source for brand API keys.
- [x] Add a server-side Worker relay limited to approved event types.
- [x] Record Buy-button and successful Studio generation events through the relay.
- [x] Test the relay and generation-event mapping; run the requested security scan.
- [ ] After Cloudflare access is authorized, inspect KV and DNS, confirm the exact deployment changes, deploy the Worker, and verify a signed-in try-on.

## Selected Security Findings

- [x] Require a signed-in, non-anonymous user before paid image generation; deploy and verify the protected function.
- [x] Select try-on instructions only from server-owned category templates; verify caller-supplied instructions are ignored.
- [x] Test the fixes and update only the selected finding statuses.