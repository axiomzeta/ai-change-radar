#!/usr/bin/env python3
"""One-time Shopify setup for AI Change Radar (Phase B).

Creates the three tier products and the monthly subscription selling plan
in the My Store 7 shop, then prints the SHOPIFY_TIER_MAP JSON to paste into
the Vercel project's env (with SHOPIFY_STORE_DOMAIN).

Auth: stored Secure Vault credential via surrogate exchange (same pattern as
~/workspace/skills/shopify/bin/shopify_api.py). The real Admin API token never
appears in this process's arguments, files, or logs.

Usage:
    SHOPIFY_STORE_DOMAIN=<store>.myshopify.com \
    SHOPIFY_CONNECTOR=custom.shopify-radar \
    python3 scripts/shopify-setup.py [--check-only]

Required app scopes on the store's custom app:
    read_products, write_products, read_customers, write_customers,
    read_orders, write_orders

Tiers mirror lib/pricing.ts — keep the two in sync.
"""

import json
import os
import sys
import time
import urllib.error
import urllib.request

sys.path.insert(0, "/opt/hatch/skills/skill-creator/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

API_VERSION = "2025-10"
STORE_DOMAIN = os.environ.get("SHOPIFY_STORE_DOMAIN", "").strip()
CREDENTIAL_NAME = os.environ.get("SHOPIFY_CONNECTOR", "custom.shopify-radar").strip()

TIERS = [
    {"tier_id": "radar-5", "title": "AI Change Radar — Radar 5", "handle": "ai-change-radar-radar-5", "price": "29.00"},
    {"tier_id": "radar-15", "title": "AI Change Radar — Radar 15", "handle": "ai-change-radar-radar-15", "price": "79.00"},
    {"tier_id": "radar-all", "title": "AI Change Radar — Radar Unlimited", "handle": "ai-change-radar-radar-all", "price": "199.00"},
]

PLAN_GROUP_NAME = "AI Change Radar — monthly brief"


def api(path, payload):
    url = f"https://{STORE_DOMAIN}/admin/api/{API_VERSION}{path}"
    data = json.dumps(payload).encode("utf-8")
    last_exc = None
    for attempt in range(3):
        request = urllib.request.Request(url, data=data, method="POST")
        request.add_header("Accept", "application/json")
        request.add_header("Content-Type", "application/json")
        add_surrogate_to_request(request, CREDENTIAL_NAME, allowed_hosts=(STORE_DOMAIN,))
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                return read_json_response(response)
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"Shopify API POST {path} -> HTTP {exc.code}: {detail}")
        except (urllib.error.URLError, TimeoutError) as exc:
            last_exc = exc
            print(f"  (network timeout, retry {attempt + 1}/3)", file=sys.stderr)
            time.sleep(3)
    raise RuntimeError(f"Shopify API POST {path} failed after retries: {last_exc}")


def gql(query, variables=None):
    result = api("/graphql.json", {"query": query, "variables": variables or {}})
    if result.get("errors"):
        raise RuntimeError(f"GraphQL errors: {json.dumps(result['errors'])}")
    return result["data"]


def ensure_product(tier):
    found = gql(
        "query($q: String!) { products(first: 1, query: $q) { nodes { id variants(first: 1) { nodes { id } } } } }",
        {"q": f"handle:{tier['handle']}"},
    )["products"]["nodes"]
    if found:
        product = found[0]
        print(f"  exists: {tier['handle']} -> {product['id']}")
        return product["id"], product["variants"]["nodes"][0]["id"]

    created = gql(
        """mutation($input: ProductSetInput!) {
          productSet(input: $input) {
            product { id variants(first: 1) { nodes { id } } }
            userErrors { field message }
          }
        }""",
        {
            "input": {
                "title": tier["title"],
                "handle": tier["handle"],
                "status": "ACTIVE",
                "productType": "Subscription",
                "descriptionHtml": "<p>AI Change Radar weekly brief subscription.</p>",
                "productOptions": [{"name": "Plan", "values": [{"name": "Monthly"}]}],
                "variants": [
                    {"price": tier["price"], "optionValues": [{"optionName": "Plan", "name": "Monthly"}]}
                ],
            }
        },
    )["productSet"]
    if created["userErrors"]:
        raise RuntimeError(f"productSet {tier['handle']}: {json.dumps(created['userErrors'])}")
    product = created["product"]
    print(f"  created: {tier['handle']} -> {product['id']}")
    return product["id"], product["variants"]["nodes"][0]["id"]


def ensure_plan_group(product_ids):
    groups = gql(
        "query { sellingPlanGroups(first: 25) { nodes { id name sellingPlans(first: 5) { nodes { id name } } } } }"
    )["sellingPlanGroups"]["nodes"]
    for group in groups:
        if group["name"] == PLAN_GROUP_NAME:
            print(f"  plan group exists: {group['id']}")
            plan_id = group["sellingPlans"]["nodes"][0]["id"]
            gql(
                """mutation($id: ID!, $pids: [ID!]!) {
                  sellingPlanGroupAddProducts(id: $id, productIds: $pids) { userErrors { field message } }
                }""",
                {"id": group["id"], "pids": product_ids},
            )
            return plan_id

    created = gql(
        """mutation($input: SellingPlanGroupInput!) {
          sellingPlanGroupCreate(input: $input) {
            sellingPlanGroup { id sellingPlans(first: 1) { nodes { id } } }
            userErrors { field message }
          }
        }""",
        {
            "input": {
                "name": PLAN_GROUP_NAME,
                "merchantCode": "ai-change-radar-monthly",
                "options": ["Monthly"],
                "sellingPlansToCreate": [
                    {
                        "name": "Monthly subscription",
                        "options": ["Monthly"],
                        "category": "SUBSCRIPTION",
                        "billingPolicy": {"recurring": {"interval": "MONTH", "intervalCount": 1}},
                        "deliveryPolicy": {"recurring": {"interval": "MONTH", "intervalCount": 1}},
                    }
                ],
            }
        },
    )["sellingPlanGroupCreate"]
    if created["userErrors"]:
        raise RuntimeError(f"sellingPlanGroupCreate: {json.dumps(created['userErrors'])}")
    group = created["sellingPlanGroup"]
    plan_id = group["sellingPlans"]["nodes"][0]["id"]
    added = gql(
        """mutation($id: ID!, $pids: [ID!]!) {
          sellingPlanGroupAddProducts(id: $id, productIds: $pids) {
            sellingPlanGroup { id }
            userErrors { field message }
          }
        }""",
        {"id": group["id"], "pids": product_ids},
    )["sellingPlanGroupAddProducts"]
    if added["userErrors"]:
        raise RuntimeError(f"sellingPlanGroupAddProducts: {json.dumps(added['userErrors'])}")
    print(f"  plan group created: {group['id']} (plan {plan_id}), products attached")
    return plan_id


def main(argv):
    if not STORE_DOMAIN:
        sys.stderr.write("SHOPIFY_STORE_DOMAIN is not set (e.g. my-store-7.myshopify.com)\n")
        return 2
    check_only = "--check-only" in argv

    shop = gql("query { shop { name myshopifyDomain } }")["shop"]
    print(f"Connected: {shop['name']} ({shop['myshopifyDomain']})")
    if check_only:
        return 0

    print("Ensuring tier products…")
    tier_map = {}
    product_ids = []
    variant_by_tier = {}
    for tier in TIERS:
        product_id, variant_id = ensure_product(tier)
        product_ids.append(product_id)
        variant_by_tier[tier["tier_id"]] = variant_id

    print("Ensuring subscription selling plan…")
    plan_id = ensure_plan_group(product_ids)

    for tier in TIERS:
        tier_map[tier["tier_id"]] = {"variantId": variant_by_tier[tier["tier_id"]], "sellingPlanId": plan_id}

    print("\nSet these in the Vercel project env:")
    print(f"SHOPIFY_STORE_DOMAIN={STORE_DOMAIN}")
    print(f"SHOPIFY_TIER_MAP={json.dumps(tier_map)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
