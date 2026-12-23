# Amendments to ADR-0032: Saved drafts on a branch of their own

The earlier wording of [ADR-0032](../0032-saved-drafts-on-a-branch-of-their-own.md), newest first. Each section names an amendment and holds the wording it replaced: the whole ADR as it stood, for the amendments made until 27 November 2026, and the decisions that changed, for those made since.

## Until 2026-12-23

Decision 3 amended 23 December 2026 (the Drafts window one list of what is saved for another device, the ticks and the save in the Publish menu, a saved draft opened with no question first, and an earlier publish restored into the drafts; decided 21 to 23 December 2026 in round 7 of the admin's redesign).

## ADR-0032: Saved drafts on a branch of their own

Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026. Decisions 1 and 3 amended 16 December 2026 (a suggestion kept with its draft, with its notes, its comments and a denial's note, and a contributor's «Save» where «Publish» stands; decided 15 and 16 December 2026 in the news round of the admin's redesign), earlier text in [amended/](0032-saved-drafts-on-a-branch-of-their-own.md).

3. **A saved draft comes into this browser only when it is opened, and nothing is merged inside a part.** The drafts stand in a window of their own, Drafts, opened from the save state in the top bar and from «Drafts» in the Publish menu; Save leaves the top bar for those who can publish, and Publish stays; a contributor, who never publishes, has «Save» where «Publish» stands, its menu built as the Publish menu is, «Save to drafts» saving the ticked parts and «Suggest publishing» suggesting them (BACKLOG 0.7.43.9.5). Its three tabs say where each change stands: in this browser alone, saved, or live. Every saved draft stands in the Saved tab with a picture of a page, who saved it, from which browser and when, and the owner's note on the save; it is opened here by choice, as one undo step, after a question where this browser holds its own unsaved changes to the part, and is looked at in the canvas before that. A saved draft this browser has not seen is told by the yellow mark on the save state and on «Drafts» in the Publish menu, and by a line in the status bar, as the admin loads and as its browser tab comes back into view. A part this browser holds exactly as it is saved, whose saved copy has left the branch (published or discarded elsewhere), leaves this browser too. A save writes the parts ticked in this browser, the unticked kept for later, with an optional note in the owner's words and the name the owner gave this browser; it asks before it writes over a saved part newer than the one this browser last saw. Ctrl+S saves the ticked parts without a window, and autosave every few minutes is a choice kept per browser; neither writes over a part saved elsewhere since, which waits for the owner in Drafts.

The addendum of 12 November 2026 ended: «The ticks stand on the rows of the Publish menu and History as well as in the Drafts window, and decide a publish as they decide a save.»

## Until 2026-12-16

Decisions 1 and 3 amended 16 December 2026 (a suggestion kept with its draft, with its notes, its comments and a denial's note, and a contributor's «Save» where «Publish» stands; decided 15 and 16 December 2026 in the news round of the admin's redesign).

## ADR-0032: Saved drafts on a branch of their own

Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026. Decision 1 amended a second time 13 December 2026 (one entry of a collection published alone, the Publish menu opening a collection into its changed entries; decided 12 December 2026 in round 5 of the admin's redesign), earlier text in [amended/](0032-saved-drafts-on-a-branch-of-their-own.md).

1. **Saved drafts live on one branch of their own, `urd-drafts`.** It holds an index and one file per part (a page, the site settings, the collections' list, a collection, the templates, the plugins, the redirects), and one file per login with that person's own Urd settings ([ADR-0030](../0030-admin-designs.md) decision 2), written and read only through a function for a signed-in person on the site's lists: one who may publish, or one who may contribute, who saves drafts and opens them but never publishes (BACKLOG 0.7.45.5). Every commit on it begins with the skip marker, so it is never built or deployed, never reaches the live site and never stands in History. The site's branch is never written by a save, and the branch is made the first time something is saved. A collection stays one part on the branch, while the Publish menu opens it into its changed entries, each ticked or not, with the collection's own settings a row of their own: a publish of the ticked entries writes the collection's file with their changes alone, and the others wait; a contributor's suggested entry stands as one such row (BACKLOG 0.7.45.23). One branch serves the whole site; a branch per draft, published as a merge, waits for the work after v1.0.

3. **A saved draft comes into this browser only when it is opened, and nothing is merged inside a part.** The drafts stand in a window of their own, Drafts, opened from the save state in the top bar and from «Drafts» in the Publish menu; Save leaves the top bar, and Publish stays. Its three tabs say where each change stands: in this browser alone, saved, or live. Every saved draft stands in the Saved tab with a picture of a page, who saved it, from which browser and when, and the owner's note on the save; it is opened here by choice, as one undo step, after a question where this browser holds its own unsaved changes to the part, and is looked at in the canvas before that. A saved draft this browser has not seen is told by the yellow mark on the save state and on «Drafts» in the Publish menu, and by a line in the status bar, as the admin loads and as its browser tab comes back into view. A part this browser holds exactly as it is saved, whose saved copy has left the branch (published or discarded elsewhere), leaves this browser too. A save writes the parts ticked in this browser, the unticked kept for later, with an optional note in the owner's words and the name the owner gave this browser; it asks before it writes over a saved part newer than the one this browser last saw. Ctrl+S saves the ticked parts without a window, and autosave every few minutes is a choice kept per browser; neither writes over a part saved elsewhere since, which waits for the owner in Drafts.

## Until 2026-12-13

Decision 1 amended a second time 13 December 2026 (one entry of a collection published alone, the Publish menu opening a collection into its changed entries; decided 12 December 2026 in round 5 of the admin's redesign).

## ADR-0032: Saved drafts on a branch of their own

Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026. Decision 1 amended 12 December 2026 (a file per login with the person's own Urd settings, and the saved drafts opened to those who can contribute; decided 11 and 12 December 2026 in round 4 of the admin's redesign), earlier text in [amended/](0032-saved-drafts-on-a-branch-of-their-own.md).

1. **Saved drafts live on one branch of their own, `urd-drafts`.** It holds an index and one file per part (a page, the site settings, the collections' list, a collection, the templates, the plugins, the redirects), and one file per login with that person's own Urd settings ([ADR-0030](../0030-admin-designs.md) decision 2), written and read only through a function for a signed-in person on the site's lists: one who may publish, or one who may contribute, who saves drafts and opens them but never publishes (BACKLOG 0.7.45.5). Every commit on it begins with the skip marker, so it is never built or deployed, never reaches the live site and never stands in History. The site's branch is never written by a save, and the branch is made the first time something is saved. One branch serves the whole site; a branch per draft, published as a merge, waits for the work after v1.0.

## Until 2026-12-12

Decision 1 amended 12 December 2026 (a file per login with the person's own Urd settings, and the saved drafts opened to those who can contribute; decided 11 and 12 December 2026 in round 4 of the admin's redesign).

## ADR-0032: Saved drafts on a branch of their own

Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026. Decision 3 amended a second time on 4 December 2026 (the Drafts window opened from the save state and from «Drafts» in the Publish menu, its mark on both, the System section of panel tabs being gone with the shell's rail of destinations, BACKLOG 0.7.43.1), earlier text in [amended/](0032-saved-drafts-on-a-branch-of-their-own.md).

1. **Saved drafts live on one branch of their own, `urd-drafts`.** It holds an index and one file per part (a page, the site settings, the collections' list, a collection, the templates, the plugins, the redirects), written and read only through a function for the signed-in owner who may publish. Every commit on it begins with the skip marker, so it is never built or deployed, never reaches the live site and never stands in History. The site's branch is never written by a save, and the branch is made the first time something is saved. One branch serves the whole site; a branch per draft, published as a merge, waits for the work after v1.0.

## Until 2026-12-04

Decision 3 amended a second time 4 December 2026 (the Drafts window opened from the save state and from «Drafts» in the Publish menu, its mark on both).

## ADR-0032: Saved drafts on a branch of their own

Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026. Decision 3 amended on 12 November 2026 (the saved drafts stand in the Drafts window opened from the System section, Save leaves the top bar, a save carries the owner's note and the browser's name, and autosave is a choice per browser; chosen on the «Drafts Panel» canvas as H2a), earlier text in [amended/](0032-saved-drafts-on-a-branch-of-their-own.md).

3. **A saved draft comes into this browser only when it is opened, and nothing is merged inside a part.** The drafts stand in a window of their own, Drafts, opened from a tab first in the System section beside History and Updates; Save leaves the top bar, and Publish stays. Its three tabs say where each change stands: in this browser alone, saved, or live. Every saved draft stands in the Saved tab with a picture of a page, who saved it, from which browser and when, and the owner's note on the save; it is opened here by choice, as one undo step, after a question where this browser holds its own unsaved changes to the part, and is looked at in the canvas before that. A saved draft this browser has not seen is told by a dot on the Drafts tab and a line in the status bar, as the admin loads and as its tab comes back into view. A part this browser holds exactly as it is saved, whose saved copy has left the branch (published or discarded elsewhere), leaves this browser too. A save writes the parts ticked in this browser, the unticked kept for later, with an optional note in the owner's words and the name the owner gave this browser; it asks before it writes over a saved part newer than the one this browser last saw. Ctrl+S saves the ticked parts without a window, and autosave every few minutes is a choice kept per browser; neither writes over a part saved elsewhere since, which waits for the owner in Drafts.

## Until 2026-11-12

Decision 3 amended on 12 November 2026 (the saved drafts stand in the Drafts window opened from the System section, Save leaves the top bar, a save carries the owner's note and the browser's name, and autosave is a choice per browser; chosen on the «Drafts Panel» canvas as H2a).

### ADR-0032: Saved drafts on a branch of their own

Date: 11 November 2026
Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026. Decision 3 amended later on 11 November 2026 (a saved draft is opened by choice from the Saved menu, never taken in by itself), earlier text in [amended/](0032-saved-drafts-on-a-branch-of-their-own.md#until-2026-11-11).

#### Context

A draft lives only in the browser that made it: another device cannot go on with the work, a browser cleared loses whatever is not published, and Publish sends the whole draft at once, so a part that is not ready holds back everything else. The «Not Published Yet» canvas chose Save beside Publish, each with its own count (Save what only this browser holds, Publish everything not live), the list of changes in bands by where each change stands (in this browser, saved, live), and a sheet whose ticks decide what goes while a part is marked for later.

Every commit to the site's branch is deployed (the repo is the website, [ADR-0004](../0004-monorepo-with-template-folder.md)), so a saved draft written there would be served on the live site with the next publish, would stand in History as a publish, and would use one of the host's builds. Cloudflare Pages skips the build of a commit whose message begins with `[CF-Pages-Skip]` (or `[CI Skip]` and its variants), on any branch, and a project builds every branch by default.

#### Decision

1. **Saved drafts live on one branch of their own, `urd-drafts`.** It holds an index and one file per part (a page, the site settings, the collections' list, a collection, the templates, the plugins, the redirects), written and read only through a function for the signed-in owner who may publish. Every commit on it begins with the skip marker, so it is never built or deployed, never reaches the live site and never stands in History. The site's branch is never written by a save, and the branch is made the first time something is saved. One branch serves the whole site; a branch per draft, published as a merge, waits for the work after v1.0.
2. **A page that is not live yet, kept back while the site settings go out, goes out hidden.** Its entry in the published site file is marked hidden, so the menu, the sitemap and its address leave it out, as for every hidden page. Publishing a page that is not live ticks the site settings with it, since its entry lives there. A page that is live can be kept back freely: its live version stays. A collection that is not live and the collections' list are tied the same way.
3. **A saved draft comes into this browser only when it is opened, and nothing is merged inside a part.** Every saved draft stands in the Saved menu under Save, with who saved it and when, a picture of a page and a live preview apart from the canvas; it is opened here by choice, as one undo step, after a question where this browser holds its own unsaved changes to the part. A saved draft this browser has not seen is told by a dot on Save and a line in the status bar, as the admin loads and as its tab comes back into view. A part this browser holds exactly as it is saved, whose saved copy has left the branch (published or discarded elsewhere), leaves this browser too. Save asks before it writes over a saved part newer than the one this browser last saw.
4. **Save keeps one saved state of the work, with no names.** The named points the undo list plans are the undo list's own and stay in the browser; several named drafts side by side wait for the branch per draft.

#### Consequences

- The branch's index and part files are the editor's own and nothing in `template/` reads them, so they are described in ARCHITECTURE.md, not in the site's data contract. A part file holds the browser's stored draft texts as they are, so a part opened on another device is written where a reload would read it.
- Publish sends only what this browser holds, so a saved draft never goes live from a device that has not opened it.
- On a public repo the saved drafts can be read by anyone, as everything in the repo can; the guide says so. A host project that builds preview branches would serve them at a preview address if a commit lacked the marker, so the setup guide also leaves `urd-drafts` out of the project's preview branches.
- The function makes few calls per save (the content travels inside the tree, as the updater's commit does), keeping well within a free host's limit on calls per request; a part too large for that is refused with its reason.
- Publishing takes a set of parts instead of all of them, and builds the site file it publishes from the draft with the kept-back pages that are not live marked hidden.
- A site with no publishing layer (the local server) has nothing to save to, and Save says so, as Publish does.

## Until 2026-11-11

Decision 3 amended later on 11 November 2026 (a saved draft is opened by choice from the Saved menu, never taken in by itself).

### ADR-0032: Saved drafts on a branch of their own

Date: 11 November 2026
Status: Accepted. Builds on publishing through GitHub ([ADR-0003](../0003-publishing-via-github-oauth-and-pages-functions.md)), whose functions write the repo for the signed-in owner, and on the drafts kept in the browser since v0.2. The two-button form was chosen on the «Not Published Yet» canvas on 8 November 2026 (BACKLOG 0.7.35), and the four open questions were answered on 11 November 2026.

#### Context

A draft lives only in the browser that made it: another device cannot go on with the work, a browser cleared loses whatever is not published, and Publish sends the whole draft at once, so a part that is not ready holds back everything else. The «Not Published Yet» canvas chose Save beside Publish, each with its own count (Save what only this browser holds, Publish everything not live), the list of changes in bands by where each change stands (in this browser, saved, live), and a sheet whose ticks decide what goes while a part is marked for later.

Every commit to the site's branch is deployed (the repo is the website, [ADR-0004](../0004-monorepo-with-template-folder.md)), so a saved draft written there would be served on the live site with the next publish, would stand in History as a publish, and would use one of the host's builds. Cloudflare Pages skips the build of a commit whose message begins with `[CF-Pages-Skip]` (or `[CI Skip]` and its variants), on any branch, and a project builds every branch by default.

#### Decision

1. **Saved drafts live on one branch of their own, `urd-drafts`.** It holds an index and one file per part (a page, the site settings, the collections' list, a collection, the templates, the plugins, the redirects), written and read only through a function for the signed-in owner who may publish. Every commit on it begins with the skip marker, so it is never built or deployed, never reaches the live site and never stands in History. The site's branch is never written by a save, and the branch is made the first time something is saved. One branch serves the whole site; a branch per draft, published as a merge, waits for the work after v1.0.
2. **A page that is not live yet, kept back while the site settings go out, goes out hidden.** Its entry in the published site file is marked hidden, so the menu, the sitemap and its address leave it out, as for every hidden page. Publishing a page that is not live ticks the site settings with it, since its entry lives there. A page that is live can be kept back freely: its live version stays. A collection that is not live and the collections' list are tied the same way.
3. **A saved draft meets this browser's drafts part by part, and nothing is merged inside a part.** A part saved elsewhere and not changed here is taken in as the editor loads. Where this browser holds the same part and it differs, this browser's stays, and the part says it was saved on another device, when, with a way to use the saved one. Save asks before it writes over a saved part newer than the one this browser last saw.
4. **Save keeps one saved state of the work, with no names.** The named points the undo list plans are the undo list's own and stay in the browser; several named drafts side by side wait for the branch per draft.

#### Consequences

- The branch's index and part files are the editor's own and nothing in `template/` reads them, so they are described in ARCHITECTURE.md, not in the site's data contract. A part file holds the browser's stored draft texts as they are, so a part taken in on another device is written where a reload would read it.
- On a public repo the saved drafts can be read by anyone, as everything in the repo can; the guide says so. A host project that builds preview branches would serve them at a preview address if a commit lacked the marker, so the setup guide also leaves `urd-drafts` out of the project's preview branches.
- The function makes few calls per save (the content travels inside the tree, as the updater's commit does), keeping well within a free host's limit on calls per request; a part too large for that is refused with its reason.
- Publishing takes a set of parts instead of all of them, and builds the site file it publishes from the draft with the kept-back pages that are not live marked hidden.
- A site with no publishing layer (the local server) has nothing to save to, and Save says so, as Publish does.
