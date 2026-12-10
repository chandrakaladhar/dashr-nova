# Changelog

The chart's values are its public interface. Versioning:

- **Major**: a value renamed or removed, a dependency newly required, or a
  changed meaning for an existing value.
- **Minor**: a new optional value or optional dependency with a safe default.
- **Patch**: template fixes with no change to the values contract.

## 2.0.0

- **Removed `opa`** (`opa.enabled`, `opa.url`, `opa.policyPath`) and the
  `OPA_*` environment variables. Authorization and business rules are decided
  in the app (`src/lib/rules.ts`); there is no policy service. Remove `opa:`
  from your values; the chart ignores it.

## 1.0.0

- Explicit dependency contract: `database` (existingSecret or url),
  `temporal` (enabled, address, namespace), `opa` (enabled, url, policyPath).
- `values.schema.json`, install-time messages for missing dependencies,
  NOTES.txt dependency summary, `helm test` dependency check.
- Istio VirtualService is now off by default and requires host and gateway.
