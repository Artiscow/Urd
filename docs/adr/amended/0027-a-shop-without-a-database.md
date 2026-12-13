# Amendments to ADR-0027: A shop without a database: variants, published stock, shipping tables, discount codes and MVA on the payment layer

The earlier wording of [ADR-0027](../0027-a-shop-without-a-database.md), newest first. Each section names an amendment and holds the wording it replaced: the decisions that changed.

## Until 2026-12-13

Decisions 2, 4, 9 and 11 amended 13 December 2026 (a visitor's personal data is never kept by the site; an order store, stock counted on a sale, customer accounts, abandoned-cart emails, and the subscriptions, gift cards, reviews, bookings and downloads that keep state come only in a server version of Urd). Their wording before:

2. **The catalogue is the only truth.** Everything a price depends on (the variant's price, the shipping rule, the code, the MVA setting) is published content. The function recomputes the total from it and rejects anything else. There is no order store: the provider's portal is the order list (ADR-0020 decision 4 holds).

4. **Stock is published availability.** The owner publishes a count per variant, or marks it untracked. The cart and the function refuse lines beyond the count, a count at 0 shows «sold out» and cannot be ordered, and a threshold may show «few left». The payment is reserved when the order is placed and captured only when the owner ships; an order that cannot be filled is cancelled, which releases the reservation with nothing charged. The count is lowered by the owner when publishing, never by the function.
   - Rejected: a commit to git per sale. It needs a write credential in a callback nobody signs in to, two orders race, and each sale costs a build against the monthly quota.
   - Rejected: the host's key-value store, SQL database or durable objects. They are a database, against the vision, and an eventually consistent store can oversell anyway.

9. **Notices and confirmations.** The provider's webhook reaches the function, which checks the signature and stores nothing. Where the owner sets up the optional email Worker (a second small function beside the site, possible only with the domain's DNS at the host), the function forwards a notice through it to the owner's verified address; otherwise the owner reads the orders in the provider's portal. The buyer's confirmation comes from the provider's receipt, and whether that counts as a durable medium is checked when the provider is chosen; the shop template adds a printable order confirmation with the withdrawal form for the parcel. Functions never log personal data.

11. **Not taken, each for its reason:**
    - customer accounts: login and buyer data outside git;
    - subscriptions and recurring payments: provider agreements and state;
    - gift cards and store credit: balances are state;
    - several currencies and markets: one price list in NOK for a Norwegian audience;
    - point of sale: hardware, and a till falls under kassasystemlova;
    - abandoned-cart emails: stored carts and email to the buyer;
    - product reviews: storage and moderation;
    - B2B catalogues: accounts;
    - digital downloads: a public repo holds no private files;
    - refunds through Urd: the provider's portal handles them.
