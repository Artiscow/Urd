# links-model.js

The full text of the longer comments in the engine's `links-model.js`, in the file's order, under the name each one explains: a declaration by its name, a comment inside a function by the names around it and the code it stands before. The code keeps a short version of each in its place.

## The module

The site's links (site.links, from 0.7.0.52): the owner's own addresses,
each with an icon from the library or an own image, registered once in the admin's Site panel and drawn by the
footer, the menu's tools and the links block. Pure and node-tested; the
DOM is built where each is drawn.

## `linkEntry`

One link, validated: an icon from the library or an own image, a label
and a safe address (http(s), mailto, tel, or a path or anchor of the site,
the block href's rule). Null when it cannot be drawn. The label falls back to
the icon's name in the page's language, or to the address for a link with an own image, so every link has an
accessible name. The names stand in the site's dictionaries (`icon.*`), since the picker's own are the admin's,
which a visitor's page never loads; a brand (Facebook, YouTube) has none there, its name being the same in every language.

## `blockLinks`

The links a links block draws: the site's (unless the block leaves them
all out with `useSite: false`, or some of them by id in `hidden`) followed
by the block's own, so an extra link that belongs to one block alone never
shuts the site's out.

## `linkIconHtml`

The link's picture as markup: the library's drawn SVG when the link has an icon, else the own image
(its source, which linkEntry has found safe, quoted for the attribute), loaded lazily, with an empty alt, since the
link carries the name.

## `liftFooterSocial`

The site migration 4 -> 5: the footer's social links that have an icon (footer.social, the
icon and the address) join the site's links, after those already there, and the footer field is dropped. They
get no label of their own, since the footer had none: `linkEntry` names them by the icon, in the page's language. Pure: the file is cloned.
