# Domain Map

## Workshop Product

Codex Enterprise Workshop

## Audience

Enterprise software developers, leads, architects, and enablement teams who need a practical way to adopt Codex in disciplined delivery environments.

## Promise

Learners practice how to use Codex to move from unclear work to reviewed, verified, reusable engineering output.

## Sample Application Domain

The sample app is a compact order-management system used only as the learning vehicle. The business domain gives learners realistic language, data relationships, UI flows, API contracts, and verification surfaces without turning the course into order-management training.

## Current Capabilities

- Items
- Price Lists
- Price List Lines
- Effective Price lookup
- Currency reference lookup
- Country reference lookup
- Shipping Method reference lookup

## Planned Course Capabilities

- Customers
- Order Headers
- Order Lines
- Submit Order
- Order Confirmation
- Approval Thresholds

## Current Business Terms

| Term | Meaning | Current Source Of Truth |
|---|---|---|
| Item | Sellable catalog entry with SKU, name, and active flag. | `sample-app/backend/src/main/resources/schema.sql` |
| Price List | Named pricing set in one currency. | `sample-app/backend/src/main/resources/schema.sql` |
| Price List Line | Item price for a date range within a price list. | `sample-app/backend/src/main/resources/schema.sql` |
| Effective Price | The one active price for an item, price list, and as-of date. | `sample-app/backend/src/main/java/com/codexenterprise/workshop/catalog/CatalogRepository.java` |
| Currency | Distinct currency code currently used by a price list. | `sample-app/backend/src/main/java/com/codexenterprise/workshop/reference/CurrencyRepository.java` |
| Country | Active country code and display name used by customer addresses. | `sample-app/backend/src/main/resources/schema.sql` |
| Shipping Method | Active shipping method code and display name for later order flow. | `sample-app/backend/src/main/resources/schema.sql` |

## Non-Capabilities Today

The current starter app does not yet include customers, order submission, inventory, payment, authentication, authorization, tax, fulfillment, external integrations, or production deployment. Later labs add selected behavior only when it serves the Codex learning objective.

## Core Learning Outcomes

- Create useful repository context.
- Turn requirements into a bounded worklist.
- Ask Codex to implement against existing patterns.
- Verify API, UI, and data behavior.
- Review diffs with engineering judgment.
- Package repeatable workflows as skills and plugins.

## Map Quality Rule

A domain map is a compact set of claims about business meaning and current scope. It is not automatically trusted because it is well written. Learners must sample important claims against source code, runtime behavior, tests, or product decisions before relying on them.
