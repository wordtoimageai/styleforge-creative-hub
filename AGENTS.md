# Architecture Rules

- Anonymous storefront analytics must not change tenant totals until verified, because public events are forgeable; brand API keys remain server-side.
- Paid image generation must verify a real signed-in user in code, and try-on instructions must come from server-owned category templates, because both use privileged AI capabilities.
- Edge Functions must use the typed Lovable AI Gateway SDK for model calls, because it owns model contracts, credentials, and safe retries.