# After v1.0

The items after v1.0, in the horizon, listed in [BACKLOG.md](../BACKLOG.md).

## Full editing in both the desktop and the phone canvases

- [ ] **Full editing in both the desktop and the phone canvases** (decided 19 November 2026, weighing 0.7.36.1; [comparison/ELEMENTS.md](../comparison/ELEMENTS.md#open) E14): the owner selects, drags and types in blocks on the phone canvas while the desktop canvas stays in view beside it, and the two canvases share one selection and one undo history. The editor today assumes one preview frame, one selection, one set of toolbars on the canvas and one view throughout, and with two canvases every edit would be drawn twice. The live phone of 0.7.36.1 is the first half of the work.
  Exists today: the live phone beside the desktop canvas, which follows every change after a short pause and opens a pressed block in the phone view but edits nothing itself (`shell/LivePhone.svelte`, `lib/scroll-map.js`; 0.7.36.1); one undo history over every draft (`state/history.svelte.js`).
  Needs: v0.8's finer patch protocol in the preview, which sends the preview a targeted patch for one block or attribute instead of drawing the section again at every change ([v0.8/other.md](v0.8/other.md#a-finer-patch-protocol-in-the-preview)).
  Done when: in a side-by-side view of the two canvases, the owner selects a block, drags it and types in it on either canvas, and sees the other canvas follow within a second; one selection and one undo history span both canvases.

## Import from an existing site

- [ ] Import from an existing site: a wizard brings an existing site's texts and images into new Urd pages. The pilot site that the v1.0 gate asks for, an existing site recreated with Urd and then run on it, is rebuilt by hand, which also tests the editor. The item is moved forward only if the dress rehearsal of v0.9 (a real site set up by following the setup guide alone and built through admin alone) or the pilot shows the need (11 October 2026).
  Exists today: no import of another site's pages; a collection imported from a CSV file (`collections-csv.js`), which reads other platforms' exports with 0.7.43.9.25.
  Needs: nothing first.
  Drawing: its place only, named in the sheet «Import and export: what goes in» on «Urd admin, the agreed design», page «Content and Site».
  Done when: the owner runs the wizard on an existing site and finds that site's page texts and pictures in new Urd pages.

## The order side of the shop: only in a server version of Urd

- [ ] **The order side of the shop: only in a server version of Urd** ([ADR-0027](../adr/0027-a-shop-without-a-database.md); [comparison/FEATURES.md](../comparison/FEATURES.md#6-commerce), the rows marked «Not taken: gateway-free core»): an order list in the admin with each order's status, refunds and cancellations from the admin, an order marked paid by hand when the buyer pays by the payment instructions (the ways to pay without a provider that the checkout shows, such as a bank account), customer accounts, and abandoned-basket mail, a reminder to a buyer who left a basket without ordering, all need a store: a place where the site keeps the orders it receives, and with them each buyer's name, address, phone number and email address. Decided 13 December 2026: a store that keeps a buyer's personal data is never built in Urd as it is, and the order side is built only in a server version of Urd. Urd as it is keeps a site in a repository and publishes it as files, so it has no safe place for that data, and anything kept there leaks: a buyer's personal data never goes into a site's repository, its published files or the admin's drafts. Stock that counts down on a sale and a basket held for a few minutes need a server function to work properly, so they wait for the server version too, while SHOP-3 keeps the published stock. Until a server version exists, each provider's portal stays the order list. What the server version holds, decided 12 and 13 December 2026 in round 5 of the admin's redesign: a store each site chooses, none for a site without a shop, holding at the least the orders, their lines, the prices charged, the shipping, the totals, the buyer's contact and address, and the state with its times. Shop's «Orders» tab lists every order, whichever provider took the payment, an order paid by bank transfer waiting as «Not paid yet» until it is marked paid there. Built on the store: an order status page for the buyer with the shipment's tracking, which shows the steps and what was bought and never the buyer's name, address or phone number; orders written in the admin with «New order» and paid through a link; the orders exported; and later back-in-stock waitlists, product reviews, gift card balances, download links, membership fees paid each period and bookings of a time, the kinds of product the window «What kind of product is it?» marks «Server version only». The privacy page says what the store keeps, where and for how long; an order is erased or made anonymous by itself when the keeping period set in Legal ends, and one buyer is erased by hand on request. A role «Can handle orders» sees the Orders tab without publishing. Mail about an abandoned basket goes only to a buyer who ticked consent in the checkout, built with the newsletter's tick. Stock counted on a sale rises again on a return, a basket holds its items for a few minutes with a countdown, the stock a page shows is asked for as the page loads, and alerts come for low or no stock.
  Exists today: a shop without a database, where each provider's portal is the order list (ADR-0027); the providers' webhooks, which check a delivery and store nothing (`template/functions/api/pay/vipps/webhook.js`, `template/functions/api/pay/stripe/webhook.js`, `template/functions/api/pay/paypal/webhook.js`); the checkout's payment instructions (`blocks/checkout.js`); no store for orders and no Orders panel.
  Needs: a server version of Urd.
  Drawing: «Urd admin, the agreed design», page «Content and Site», SP4.4 (Shop and its orders, under its warning «Only in a server version of Urd») and SP3.4 (the kinds marked «Server version only»), with the sheet «The shop, its store and the kinds of product».
  Done when: ADR-0027 records that the order side, and everything else that keeps a buyer's personal data, is built only in a server version of Urd; and after a test order through each provider, a search of the site's repository and its published files finds no buyer's name, address, phone number or email address.

## Shop extensions

- [ ] Shop extensions on top of the v1.1 shop (the research round of 25 August 2026; the audit of 22 October 2026): bundles, a limit on an order's value, pre-orders and backorders, cart links, upsells, item questions, paid add-ons and a brand field. A product's least and most quantity per basket line already stand (0.7.10.26). Back-in-stock alerts keep the buyers' addresses, so they come only with the order side, in a server version of Urd ([ADR-0027](../adr/0027-a-shop-without-a-database.md) decision 11).
  Done when: the steps below are delivered.
  - [ ] Bundles, pre-orders and backorders, upsells and a brand field, each weighed: bundles, products assembled from other products; pre-orders, sold before a product is released; backorders, sold while it is out of stock; upsells; and a brand or maker field on products, filtered like a category. Pre-orders and backorders reserve the payment at the order and capture (take) it when the goods ship, with a deposit up front as a choice.
    Exists today: a product's fields, its sizes and colours, and the buyer's quantity within the product's least and most (`blocks/product.js`, `shop.js`, `quantityProblems` in `template/functions/_lib/order.js`; 0.7.10.26); no bundles, pre-orders, backorders, upsells or brand field.
    Needs: the v1.1 shop ([v1.1-shop.md](v1.1-shop.md)).
    Done when: each extension is built on the v1.1 shop or recorded here as not taken with the reason.
  - [ ] Item questions, paid add-ons, an order-value limit and cart links: a product asks the buyer for choices and short answers when it is added to the basket (an engraving, a name on a shirt). A product can have paid add-ons, priced by the shop function, the server code that computes the order's total from the published prices. The shop can set a minimum or maximum order value. A cart link carries the basket, a discount code (SHOP-5) and prefilled buyer details to whoever opens it.
    Exists today: the basket kept in the visitor's browser (`shop.js`, `blocks/cart.js`), and the order total the payment functions compute from the published prices (`orderAmountMinor` in `template/functions/_lib/order.js`); no item questions, add-ons, order-value limit or cart link.
    Needs: the v1.1 shop ([v1.1-shop.md](v1.1-shop.md)), with its discount codes (SHOP-5) for the code a cart link carries.
    Done when: once built, a buyer answers a product's engraving question and the answer stands in the order; a buyer picks an add-on and its price is added to the total the function computes; an order below the minimum value is refused with a message; and a visitor who opens a cart link finds the basket, the code and the buyer's details filled in.

## Multilingual content

- [ ] Multilingual content: a site holds its pages in several languages (nb, nn and en variants, that is Norwegian Bokmål, Norwegian Nynorsk and English), each page under its language's address. The migration contract, by which an Urd update brings a built site's data along to every new format, lets it come at any time.
  Done when: the steps below are delivered.
  - [ ] Pages in each language (the audit of 22 October 2026): each language has a URL prefix, and each page a slug, the page's own part of its address, per language. Each page has a language. The menu, the footer, the SEO fields and an image with its alt text are set per language, and a block or a page can be shown in some languages only. `<link rel="alternate" hreflang>` goes in each page's head, since the publishing guard, which checks every file a publish writes, refuses a sitemap that declares the XHTML namespace, unless the guard takes `xhtml:link` alone in a sitemap (found 20 November 2026 in the review of 0.7.37.2.2).
    Exists today: one language per site, `site.lang` (`schema/site.schema.json`), which sets the engine's texts and the document's `lang` (`i18n.js`, `urd.js`); one address per page in the page register (`site.pages`); the head's SEO tags (`seo.js`); the sitemap written at publishing (`buildSitemapXml` in `feeds.js`) and the guard's `isAllowedXml` (`template/functions/_lib/guard.js`), which refuses a sitemap that declares the XHTML namespace; no `hreflang` anywhere.
    Needs: nothing first.
    Done when: the owner publishes a site in two languages and finds each page under its language's prefix and slug, with `hreflang` links between them.
  - [ ] The language switcher and a suggested language: a switcher in the menu bar lists the site's languages as links with `lang` and `hreflang`, each language named in itself, that is in its own language. A language is suggested from the browser's language, and the visitor is never sent to it by a forced redirect.
    Exists today: no language switcher; the menu bar it would stand in (`nav.js`, `nav-model.js`).
    Needs: nothing first.
    Done when: a visitor sees each language in the switcher named in itself, and choosing one keeps the visitor on the same page; a suggested language never sends the visitor to it by itself.
  - [ ] The translation state and translating: a list of pages shows each page's translation state and marks a stale translation, and a page and its translation are edited side by side. A page can also be translated through the site owner's own agent, the AI agent client the owner runs, which reads and edits the site's content through Urd's local MCP server; the translation follows do-not-translate rules, uses a translation memory, and is reviewed before publishing.
    Exists today: the list of pages in the «Pages» panel (`panels/PagesPanel.svelte`); no translation state.
    Needs: the MCP server's write tools of v0.9 ([v0.9.md](v0.9.md#the-mcp-servers-write-tools)) for a page translated through the owner's agent.
    Done when: a stale translation is marked in the page list.
  - [ ] Right-to-left layouts: the page and each block can set `dir`, base.css is laid out with logical CSS properties instead of physical left and right ones, and the menu and the drawers are mirrored.
    Exists today: `template/assets/styles/base.css`, laid out mostly with physical left and right properties; nothing sets `dir`.
    Needs: nothing first.
    Done when: a visitor opens a page in a right-to-left language and sees the menu and the layout mirrored.

## Concurrency view in admin

- [ ] Concurrency view in admin: editors see who is editing which page right now («Kari is editing Home now»). The conflict warning of v0.5 covers what matters most until then.
  Exists today: the conflict check before a publish, which warns when another publish since the load touched the same files (`checkConflict` in `state/updater.svelte.js`, over `template/functions/api/github/latest.js`).
  Needs: real-time infrastructure beyond static hosting and functions.
  Done when: with two editors signed in to the same site's admin, each sees the other's name beside the page the other is editing.

## A gallery site of community templates and plugins

- [ ] A gallery site of community templates and plugins (urd.dev): community templates and plugins found in one place, a plugin from the gallery installed into `plugins/` from admin, and a check for newer versions of installed plugins (the audit of 22 October 2026).
  Exists today: the «Plugins» panel, which lists the installed plugins and those found in the repo's `plugins/` with their CSP needs, and adds one by id (`panels/PluginsPanel.svelte`, `state/plugins.svelte.js`, `template/functions/api/github/plugins.js`); a manifest's `version` and `requiresEngine` (`schema/plugin.schema.json`); nothing installs a plugin from outside the repo.
  Needs: a community.
  Done when: a plugin found in the gallery is installed from admin into `plugins/` and loads after publishing, and an installed plugin with a newer version in the gallery is flagged in the Plugins panel.

## A GitLab or Gitea adapter for the publishing layer

- [ ] A GitLab or Gitea adapter for the publishing layer (ADR-0003): publishing, and updates, for a site whose repo is not on GitHub.
  Done when: the steps below are delivered.
  - [ ] Publishing through GitLab or Gitea: the sign-in, the saved drafts and the publish against a repo on GitLab or Gitea, beside GitHub.
    Exists today: publishing through GitHub alone: the sign-in, the commit and the saved drafts in `template/functions/api/github/`, over `template/functions/_lib/github.js` and `template/functions/_lib/auth.js`.
    Needs: nothing first.
    Done when: an owner whose site's repo is on GitLab or Gitea signs in to admin and publishes a change, which lands as a commit in that repo.
  - [ ] Updates for a site whose repo is not on GitHub: how the updater sends or fetches an update through another service (GitLab, or an organisation's own server).
    Exists today: the updater, which reads a release from the template repo on GitHub and commits it to the site's repo there (`template/functions/api/github/update.js`, `template/functions/_lib/update-plan.js`).
    Needs: nothing first.
    Done when: a site whose repo is on GitLab or on an organisation's own server is offered a new Urd release and gets it applied, as a site on GitHub is.

## External media storage (Cloudflare R2) as a plugin

- [ ] External media storage (Cloudflare R2) as a plugin for picture-heavy sites: the plugin keeps the site's media in a bucket on Cloudflare R2, outside the repo. The media library of 0.7.43.9.9 shows what `media/` holds and how large each file is, with «Almost full» near the size that calls for outside storage, and so whether the repo's size makes the plugin needed before v1.0; the media library draws the plugin's place only (decided 12 December 2026). The responsive pictures of v0.8 add files, since each picture is stored in a few widths so a phone fetches a smaller one.
  Exists today: pictures compressed in the editor and published into the repo's `media/` (`state/media.svelte.js`), each file listed with its size by `template/functions/api/github/media.js`; the plugin layer (`plugins.js`, `template/plugins/README.md`); no storage outside the repo.
  Needs: nothing first.
  Drawing: its place only, on «Urd admin, the agreed design», page «Content and Site», MD3.6 («Outside storage», dashed).
  Done when: on a site with the plugin set up, a picture uploaded in admin is stored in the R2 bucket instead of the repo's `media/`, and the published page shows it.

## Own functions beside Urd's

- [ ] Own functions beside Urd's (the audit of every Has row, 22 October 2026): the owner or a plugin adds Pages Functions, the small server functions Cloudflare Pages runs beside the site, in a user path under `functions/`. A user path is one that `template/urd.json` gives to the site rather than to Urd, so the updater never touches it; publishing leaves this one alone too. The functions' URL prefix is reserved as a slug, so no page can take that address.
  Done when: the steps below are delivered.
  - [ ] The user path under `functions/`: the path is classified as a user path in urd.json and the guard, publishing and the updater leave it alone, and the setup guide gets a recipe for setting the secrets such a function needs, the keys kept in the host's settings rather than in the repo.
    Exists today: all of `functions/**` is Urd-owned in `template/urd.json` and in the guard's mirror (`template/functions/_lib/guard.js`), which `tests/guard.test.mjs` holds identical and uses to classify every file in `template/`; the setup guide (`docs/languages/setup-publication/SETUP-en-GB.md`).
    Needs: nothing first.
    Done when: the owner adds a function under the user path and it answers on the deployed site; after an Urd update its file is byte-identical; and the contract test, which holds urd.json and the guard to the same ownership classes, classifies the path.
  - [ ] Its URL prefix reserved as a slug: the functions' URL prefix joins the reserved slugs, the addresses no page may take, in both the publishing guard and the editor's reserved slugs. Since this is a reservation after v1, the updater needs a clean-up path for a site that already has a page at that address.
    Exists today: the reserved slugs, `admin`, `api`, `assets`, `content`, `media`, `plugins`, `functions` and `readme`, in the guard (`template/functions/_lib/guard.js`) and in the editor (`state/site.svelte.js`); the update plan (`template/functions/_lib/update-plan.js`), with no clean-up path for a page at a newly reserved address.
    Needs: nothing first.
    Done when: the owner gives a page the reserved address and the editor refuses it; on a site that already has a page there, the update tells the owner how to move the page before the update applies.

## A PR per draft, deploy previews and open authoring

- [ ] A PR per draft, deploy previews and open authoring ([comparison/CODE.md](../comparison/CODE.md#open) T79, the Decap model): each draft is kept as a branch, and publishing it is a merge; each draft gets a preview address; and a contributor without write access to the repo sends changes through a fork and a pull request (PR). The Decap model is named after the git-backed builder Decap, whose editorial workflow turns every unpublished entry into a pull request that is reviewed and approved, and publishes by merging it. The item serves the v1.0 goal of a site kept without a developer, with several contributors. It may be pulled earlier, to v0.9 or v1.0, if the dress rehearsal of v0.9 or the pilot site of the v1.0 gate shows that several editors need a review before publishing (11 October 2026).
  Done when: the steps below are delivered.
  - [ ] A PR per draft: a draft kept as a branch of its own with a pull request, and publishing as its merge.
    Exists today: the saved drafts on one branch, `urd-drafts`, its commits skipped by the host's build (ADR-0032; `template/functions/_lib/drafts.js`, `template/functions/api/github/drafts.js`); publishing as one commit to the site's branch (`template/functions/api/github/commit.js`).
    Needs: the publishing through GitHub (ADR-0003), in place today.
    Done when: a draft saved for review stands as a branch with an open pull request, and publishing it merges that pull request.
  - [ ] Deploy previews: Cloudflare Pages builds each draft at a preview address of its own, and the draft carries a commit status, the result of that build reported on its commit.
    Exists today: no preview of a draft outside the admin; the drafts branch's commits carry the host's skip marker, which makes Cloudflare Pages skip building them (`template/functions/_lib/drafts.js`).
    Needs: the publishing through GitHub (ADR-0003), in place today.
    Done when: each draft branch has a preview address; the owner opens it and sees the draft's pages as they would publish, and the branch's pull request shows the build's commit status.
  - [ ] Open authoring: a contributor without write access proposes a change through a fork and a pull request.
    Exists today: publishing only for a signed-in GitHub user on the site's list of allowed logins (`requirePublisher` in `template/functions/_lib/auth.js`).
    Needs: the publishing through GitHub (ADR-0003), in place today.
    Done when: a contributor without write access to the repo edits a page in admin and sends it as a pull request from a fork, which the owner merges to publish it.

## Synced global blocks

- [ ] Synced global blocks (source study 11 October 2026; the audit of 22 October 2026): one block or section is used on several pages and edited once. Each use is stored as `{ref, overrides}`, a reference to the original and the fields the use sets for itself, and a use can be detached, which turns it into an independent copy. Only fields the original names can be overridden. Today a template, one of the owner's saved blocks or sections, is inserted as an independent copy.
  Done when: the steps below are delivered.
  - [ ] A synced block: one block is used on several pages as `{ref, overrides}` with detach. Only named fields can be overridden in a use, and style fields with a few fixed choices can be among them. Each use can choose one of the synced block's variants, and the owner edits the synced original in place from any of its uses.
    Exists today: the owner's templates, each insertion a deep copy with new ids (`templates-model.js`, `state/templates.svelte.js`, `template/content/maler.json`); nothing synced.
    Needs: nothing first.
    Done when: the owner edits a block synced on three pages once and sees it change on all three; a use with an overridden field keeps its own value; and a use the owner has detached stops following the edits.
  - [ ] A synced section, the site footer among them: a whole section is used on several pages the same way, so the footer can hold text, images and any block. A synced section can have slots, placeholders where each use puts its own blocks, each slot limited to the block types it may hold. A synced block can stand inside a synced section, its fields bound to the section's.
    Exists today: the site footer built from `site.footer` in fixed parts, the brand, the columns, the social links and the baseline (`footer.js`, `footer-model.js`, `panels/FooterPanel.svelte`); a section template inserted as an independent copy (`cloneSectionForInsert` in `templates-model.js`).
    Needs: nothing first.
    Done when: the owner makes a synced section the footer and sees it as the footer on every page.
  - [ ] The uses list: a synced block lists the pages that use it, and each entry leads to that use. The list is built like the one under «Link name» (0.7.27.7), which shows the links that point at a spot, a section or block the owner has named so a link can point at it.
    Exists today: the links that point at a spot, listed under «Link name», each leading to its block or panel (`spotLinks` in `anchor-model.js`, `lib/AnchorField.svelte`; 0.7.27.7), read from the spot's own page, the menu and the footer only, where a uses list reads every page; no list of a block's uses.
    Needs: nothing first.
    Done when: for a block synced on three pages, the owner sees the uses list name the three pages, and each name leads to that page's use.

## A menu built freely

- [ ] A menu built freely: a menu of any look, in any place on the page and with its own behaviour, laid out in the editor from its own parts.
  Exists today: the one site menu, built from the page register and `site.nav` in its layouts and styles (`nav.js`, `nav-model.js`, `panels/NavPanel.svelte`, `panels/nav/`).
  Needs: the second menu at the bottom or the side of the page in v0.8 ER-G ([v0.8/ER.md](v0.8/ER.md)), its first step.
  Done when: the owner lays out a menu in the editor from its own parts and places it anywhere on the page; a visitor can use it by the keyboard and on touch; and after an Urd update the menu still stands and can be used.

## Folding phones

- [ ] **Folding phones** ([ADR-0041](../adr/0041-the-admins-layout-follows-the-window.md) decision 10; [comparison/CODE.md](../comparison/CODE.md#open) T119): a folding phone half open with the fold across, as a small laptop, takes the admin's phone layout (decided 16 December 2026). The item is worded by what the browser reports, the viewport's segments (the Viewport Segments API), never by a browser's name, and where the browser reports no segments the window's rule alone holds ([ADR-0011](../adr/0011-native-css-first.md)).
  Exists today: nothing reads the fold.
  Needs: «The layout by window» in 0.7.43.1 The shell ([BACKLOG.md](../BACKLOG.md)); its drawing; the gate of the Viewport Segments API passed ([watch-list.md](watch-list.md); [comparison/CODE.md](../comparison/CODE.md)).
  Drawing: to be drawn when the item comes, on «Urd admin, the agreed design», page «The shell», in the row of «The admin's layout by window: what goes in».
  Done when: on a folding phone half open with the fold across, or in a browser's device toolbar reporting two segments one above the other, the owner sees the phone layout, laid out as its drawing shows it; a browser that reports no segments shows the layout of the window's rule.

## As the items stood until 7 December 2026

The text of this file before its items were written as steps of about one commit each, word for word, for the detail a step leaves out:

- **Full editing in both the desktop and the phone canvases** (decided 19 November 2026, weighing 0.7.36.1): select, drag and type on the phone while the desktop stays in view, as in Webflow's breakpoint canvas and Figma Sites ([comparison/ELEMENTS.md](../comparison/ELEMENTS.md#open) E14). The editor assumes one frame, one selection, one set of bars and one view in about 112 places, every edit would draw twice, and v0.8's finer patch protocol in the preview comes first; 0.7.36.1's live phone is the first half of the work.
  Done when: in a side-by-side view, a block is selected, dragged and typed in on either canvas, the other following within a second, with one selection and one undo history across both.

- Import from an existing site (a wizard that fetches the text and the images). The pilot in the v1.0 gate is rebuilt by hand, which also tests the editor; moved forward only if the dress rehearsal or the pilot shows the need (11 October 2026). From the audit of 22 October 2026: products from another shop platform's CSV export mapped onto a product collection.
  Done when: the wizard brings an existing site's page texts and pictures into new Urd pages; and a product CSV exported from the common shop platforms imports into a product collection with names, prices and pictures mapped, listing the rows it cannot map.

- **The order side of the shop, a decision to make** (recorded 23 October 2026 from the question of what a whole store is): an order list with status, refunds and cancellations from the admin, an order marked paid by hand for the payment instructions, stock that counts down on a sale, customer accounts and abandoned-basket mail. Every one of them needs somewhere to keep orders, and [ADR-0027](../adr/0027-a-shop-without-a-database.md) decided the shop has none: the provider's portal is the order list, and the owner captures, refunds and reads orders there ([comparison/FEATURES.md](../comparison/FEATURES.md#6-commerce), the rows marked «Not taken: gateway-free core»). The item opens only if ADR-0027 is reopened; the store would be a Cloudflare KV or D1 binding beside the site's functions, which the host's free plan allows, written by the providers' webhooks and read by an Orders panel. The decision weighs the owner's work in three portals against a store the site must then keep, back up and expose.
  Done when: the decision is recorded in ADR-0027 (kept, or amended with the store named), and if amended, an order paid through any provider stands in an Orders panel within a minute with its lines, the buyer and the status, the owner marks a payment-instruction order paid there, and a product's stock falls with each paid order.

- Shop extensions from the research round of 25 August 2026 (parity with Wix, not ApeironLF's needs): a variant matrix with a price per variant and stock; categories and tags with related products. Narrowed 19 October 2026: the price and stock per variant moved to v1.1 the shop (SHOP-2, SHOP-3), and categories and tags are v0.8 AR-3; what stays here is bundles, minimum and maximum quantities, pre-orders, cart links and upsells. Narrowed again 22 October 2026: related products moved to the v0.8 Product permalinks, and back-in-stock alerts are struck as not taken, since a restock notice needs the buyers' addresses stored, which ADR-0027 rules out. From the audit of 22 October 2026: item modifiers (choices and short questions asked when a product is added to the basket, such as an engraving or a name on a shirt); paid add-ons on a product, priced by the shop function; a minimum or maximum order value beside the quantity limits; backorders beside the pre-orders, reserved at order and captured on shipping, with a deposit up front as a choice; a brand or maker field on products, filtered like a category; a discount code (SHOP-5) and prefilled buyer details carried in a cart link.
  Done when: each extension is built on the v1.1 shop or recorded here as not taken with the reason; built, a product with an engraving question carries the answer into the order, an add-on adds its price to the function's total, an order below the minimum value is refused with a message, and a cart link fills the basket, the code and the buyer's details.

- Multilingual content (nb, nn and en variants; the migration contract lets it come at any time). From the audit of 22 October 2026: a language switcher in the menu bar (links with `lang` and `hreflang`, each language named in itself), with `<link rel="alternate" hreflang>` in the head; a URL prefix and a slug per language; a language per page; the menu, the footer and the SEO fields per language; a language suggested from the browser's language, never a forced redirect; a block or a page shown in some languages only; an image and its alt text per language; right-to-left layouts (`dir` on the page and per block, logical CSS properties in base.css, a mirrored menu and drawers); a list of pages with their translation state, a mark on a stale translation, and side-by-side editing; a page translated through the site owner's own agent with the MCP write tools of v0.9, with do-not-translate rules, a translation memory and a review before publishing.
  Found 20 November 2026 (review of 0.7.37.2.2): the publishing guard refuses a sitemap that declares the XHTML namespace (`isAllowedXml`), so `hreflang` goes in each page's head, or the guard takes `xhtml:link` alone in a sitemap.
  Done when: a site in two languages publishes each page under its language's prefix and slug with `hreflang` links between them; the switcher names each language in itself and keeps the visitor on the same page; a suggested language never redirects by itself; a stale translation is marked in the page list; and a right-to-left language mirrors the menu and the layout.

- Samtidighetsvisning i admin («Kari redigerer Hjem nå») - krever sanntidsinfra utover statisk+functions; konfliktvarselet i v0.5 dekker det viktigste

- A gallery site of community templates and plugins (urd.dev; it assumes a community). From the audit of 22 October 2026: a plugin from the gallery installed into `plugins/` from admin, and a check for newer versions of installed plugins.
  Done when: a plugin found in the gallery is installed from admin into `plugins/` and loads after publishing, and an installed plugin with a newer version in the gallery is flagged in the Plugins panel.

- A GitLab or Gitea adapter for the publishing layer (see ADR-0003), and updates for a site whose repo is not on GitHub: how the updater sends or fetches an update through another service (GitLab, or an own server such as NTNU's server folders for organisations)

- Ekstern medialagring (Cloudflare R2) som plugin for bildetunge sider; the media library panel of 0.7.45.9 shows whether the repo's size makes it needed before v1.0 (noted 11 October 2026, since the responsive pictures add files)

- Own functions beside Urd's (new item 22 October 2026, from the audit of every Has row): a user path under `functions/` where the owner or a plugin adds Pages Functions that publishing and the updater never touch, classified in urd.json and the guard, with its URL prefix reserved as a slug in both the publishing guard and the editor's reserved slugs, a clean-up path in the updater for a site that already has a page at that address (a reservation after v1), and a recipe in the setup guide for the secrets.
  Done when: a function added under the user path answers on a deployed site, survives an Urd update byte-identical, and the contract test classifies the path; the editor refuses a page at the reserved address, and the update tells a site that already has one how to move it before it applies.

- A PR per draft, deploy previews and open authoring ([comparison/CODE.md](../comparison/CODE.md#open) T79, the Decap model): drafts as branches, publishing as a merge, a preview URL per draft through Cloudflare Pages and a commit status, and contributions through a fork and a PR without write access. It builds on the publishing through GitHub (ADR-0003) and serves the v1.0 goal of a site kept without a developer, with several contributors; it may be pulled earlier if needed. Moved forward to v0.9 or v1.0 if the dress rehearsal or the pilot shows that several editors need a review before publishing (11 October 2026) Noted 11 October 2026: Framer 3.0 has branches with previews on its Pro plan, Webflow only on Enterprise.

- Synced global blocks: one block used on several pages and edited once, as `{ref, overrides}` with detach, where only named fields can be overridden (GrapesJS symbols, Gutenberg pattern overrides, Webflow components; source study 11 October 2026). Today a template is an independent copy. From the audit of 22 October 2026: a whole section used on several pages the same way, among them a synced section as the site footer, so the footer can hold text, images and any block; variants of a synced block chosen per use; style fields with a few fixed choices among the fields a use may override; slots in a synced section, with the block types each may hold; a synced block inside a synced section, its fields bound to the section's; the synced original edited in place from any of its uses; a list of the pages that use a synced block, leading to each (like the uses list of 0.7.27.7).
  Done when: a block synced on three pages changes on all three after one edit, a use with an overridden field keeps its own value, and a detached use stops following; a synced section serves as the footer on every page; and the uses list names the three pages and leads to each.

- A menu built freely: any look, any place on the page and its own behaviour; the second menu at the bottom or the side in v0.8 ER-G is its first step.
  Done when: a menu laid out in the editor from its own parts stands anywhere on the page, works by the keyboard and on touch, and survives an Urd update.
