# Browser Checklist

Record `Pass`, `Fail`, or `Blocked` beside each check. Replace the sample values if your data differs.

| Check | Action | Expected Result | Result |
|---|---|---|---|
| Dashboard navigation | Open Dashboard, Catalog, and Customers from the navigation | Each page opens once with no console error | Not run |
| Catalog search | Search for `coffee` | Only matching items remain | Not run |
| Effective price | Open price details for an item | The dialog shows price list, amount, and effective dates | Not run |
| Customer name search | Search for `Northstar` | Northstar Coffee appears | Not run |
| Customer filters | Select a status and region | Every visible row matches both filters | Not run |
| Customer details | Open a customer detail action | The dialog shows identity, status, and billing address | Not run |
| Create validation | Submit the create dialog with a required field missing | A useful validation message appears and no customer is created | Not run |
| Keyboard access | Reach primary actions and close a dialog by keyboard | Focus remains visible and returns to a sensible control | Not run |
| Narrow layout | Repeat primary Catalog and Customer actions at narrow width | Controls remain usable without overlap or clipped text | Not run |
| Browser health | Review console and network activity after the workflows | No unexplained error, duplicate request, or failed request remains | Not run |

## Unresolved Defects

None recorded yet.

## Questions for HAR Analysis

Record any duplicate, slow, oversized, or unexplained request observed during browser verification.
