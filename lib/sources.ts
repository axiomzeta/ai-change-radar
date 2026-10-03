import { VENDORS } from "./vendors";
import type { ChangeKind } from "./radar";

/**
 * Flattened watch-list derived from the vendor registry: one entry per
 * public page the radar pipeline checks. Status pages are excluded — they
 * report incidents, not product/pricing/security changes.
 */
export interface SourceCheck {
  vendorId: string;
  vendorName: string;
  kind: ChangeKind;
  url: string;
  label: string;
}

const KIND_BY_SOURCE: Record<string, ChangeKind> = {
  changelog: "product",
  pricing: "pricing",
  security: "security",
};

export const SOURCE_CHECKS: SourceCheck[] = VENDORS.flatMap((vendor) =>
  Object.entries(vendor.sources)
    .filter(([key]) => key in KIND_BY_SOURCE)
    .map(([key, url]) => ({
      vendorId: vendor.id,
      vendorName: vendor.name,
      kind: KIND_BY_SOURCE[key],
      url: url as string,
      label: `${vendor.name} ${key} page`,
    })),
);
