<p align="center">
  <img src="docs/brand/urd-logo-turkis.svg" alt="Urd" width="220">
</p>

<h3 align="center">A free, open source website builder. Edit your site right on the page.</h3>

<p align="center">
  No subscription. The whole site, editor included, is kept as files in your own GitHub account.
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/Artiscow/Urd/tests.yml?branch=main&style=flat-square&label=tests" alt="Tests"></a>
  <a href="https://github.com/Artiscow/Urd/releases"><img src="https://img.shields.io/github/v/release/Artiscow/Urd?include_prereleases&style=flat-square&label=release&color=15b39a" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Artiscow/Urd?style=flat-square&label=licence&color=15b39a" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="docs/languages/setup-publication/SETUP-en-GB.md"><strong>Get started</strong></a> ·
  <a href="docs/languages/user-guide/GUIDE-en-GB.md"><strong>User guide</strong></a> ·
  <a href="https://urd-web.pages.dev/"><strong>Example site</strong></a> ·
  <a href="docs/ROADMAP.md"><strong>Roadmap</strong></a>
</p>

<p align="center">
  <a href="docs/languages/README/README-se.md">Sámegiella</a> ·
  <strong>English</strong> ·
  <a href="docs/languages/README/README-nb.md">Bokmål</a> ·
  <a href="docs/languages/README/README-nn.md">Nynorsk</a> ·
  <a href="docs/languages/README/README-tr.md">Türkçe</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/editor-dark.webp">
    <img src="docs/pictures/editor-light.webp" alt="The Urd editor with a rowing club's front page open, in the desktop and the phone view side by side">
  </picture>
</p>

> [!IMPORTANT]
> **Urd is under development and is not recommended for proper use yet.** The [roadmap](docs/ROADMAP.md) shows how far it has come. You can look at an [example site](https://urd-web.pages.dev/), see [what is coming in the next release](https://urdweb.pages.dev/), or [try the editor on your own computer](#try-it-on-your-own-computer).


## What is Urd?

With Urd you edit your website on the website itself. Add `/admin` to its address, log in, and you see the page as your visitors do, just with an admin panel around it, similar to other website builders. Click any text to change it, drag blocks into place, and publish when you are ready.

You set the site up once, following a guide. After that, you work in the editor.

## What you can build

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/blocks-dark.webp">
  <img src="docs/pictures/blocks-light.webp" alt="The rowing club's page about its boats, with a gallery, a table and a quote, between the Add panel and the gallery's settings">
</picture>

- **Pages made of blocks.** Text, pictures, galleries, video, tables, timelines, FAQs, forms, maps and more. Drag them where you want them, and they snap to a grid.
- **A phone version of every page.** Urd arranges it for you, and you can adjust it by hand with both versions in view.
- **News and other collections.** Write a news item once and show it on as many pages as you like.
- **Your own look.** Choose colours, fonts and backgrounds, and design the menu and the footer. A site can have both a light and a dark look.
- **Plugins.** A plugin can add blocks, section templates or a language. You can [build your own](template/plugins/README.md). The Swedish language pack that comes with Urd is a test and an example of a plugin. 

### A calendar with around 40 designs

Keep your events in Google Calendar, or any other calendar with a public iCal address. Urd shows them as a month, a week, a list, posters, tickets or a departure board. The [calendar guide](docs/languages/calendar-guide/CALENDAR-en-GB.md) lists the services that work.

<img src="docs/pictures/calendar-designs.webp" alt="Six of the calendar's designs: a year wheel, an art deco programme, a month, a grid of cards, a departure board and tickets">

## How it works

You need a GitHub account and a Cloudflare account, and the free plans are enough. Anyone else who will edit the site needs a GitHub account too.

1. **Create your site.** Open [urd-template](https://github.com/Artiscow/urd-template) on GitHub and choose **Use this template**.
2. **Put it online** with the [setup guide](docs/languages/setup-publication/SETUP-en-GB.md). You only do this once.
3. **Edit it.** Go to `/admin` on your site and log in with GitHub. The first time, Urd asks for the site's name and two colours.
4. **Publish.** Your changes are on the site about a minute later. Every time you publish, the change is saved in your repository as a git commit.
5. **Update.** When there is a new version of Urd, you install it from the editor. You see what will change first, and files you have edited by hand are marked.

Urd sites run on Cloudflare Pages for now. Support for other hosts, such as GitHub Pages, Netlify or your own server, is planned for v0.9.

## Try it on your own computer

You need Python 3, but no account.

```bash
git clone https://github.com/Artiscow/Urd.git
cd Urd
python3 dev-server.py
```

If you do not use git, choose **Code** and then **Download ZIP** at the top of this page, unpack the file, and run `python3 dev-server.py` in the unpacked folder.

Then open `http://localhost:8000/admin/` and press **Skip** in the welcome window. The example site is mostly in Norwegian. Your changes are saved as drafts in your browser. Publishing only works on a site that is online, and calendars show sample events.

## What Urd promises

<table>
  <tr>
    <td width="50%" valign="top"><h3>You own your site</h3>Pages, settings and pictures are files in your own repository. You can read them, copy them and take them with you.</td>
    <td width="50%" valign="top"><h3>Updates do not break your site</h3>When a block changes in a new version of Urd, the content you already have is converted to match. This is guaranteed from v1.0.</td>
  </tr>
  <tr>
    <td valign="top"><h3>Nothing to build</h3>The files in your repository are the files the browser loads.</td>
    <td valign="top"><h3>The editor shows the real page</h3>It runs the same code as the site your visitors see, so the page looks the same once it is published.</td>
  </tr>
</table>

## Languages

The editor is fully translated into British English, Norwegian bokmål and Turkish. Norwegian nynorsk and Northern Sámi are about a quarter done, and the rest shows in bokmål. The Northern Sámi texts are machine translated and have not been checked by a native speaker yet. Swedish is planned as a fully supported language in v1.0.

The translations are plain text files, so you can [improve one or add a language](CONTRIBUTING.md#contributing-languages) without building anything.

## Documentation

| For site owners | For developers | The project |
|---|---|---|
| [Set up your site](docs/languages/setup-publication/SETUP-en-GB.md) | [Development](docs/DEVELOPMENT.md) | [Vision](docs/VISION.md) |
| [User guide](docs/languages/user-guide/GUIDE-en-GB.md) | [Architecture](docs/ARCHITECTURE.md) | [Roadmap](docs/ROADMAP.md) |
| [The calendar](docs/languages/calendar-guide/CALENDAR-en-GB.md) | [The data model](docs/SCHEMA.md) | [Backlog](docs/BACKLOG.md) |
| [Pictures from a shared folder](docs/languages/setup-photos/PHOTOS-en-GB.md) | [Architecture decisions](docs/adr/) | [Changelog](docs/CHANGELOG.md) |
| [Guides in other languages](docs/languages/) | [Plugins](template/plugins/README.md) | [Manual test checklist](docs/TEST-ROUNDS.md) |
| | | [Comparison with other builders](docs/comparison/README.md) |

Older entries in the backlog, the changelog and the test checklist are in Norwegian.

## Contributing

Bug reports, translations and code are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how.

## The name

> In Norse mythology Urd is said to be the eldest of the three norns who sit at the foot of Yggdrasil and decide the fates of the gods. Together the norns sit and spin threads of fate, or carve fate into pieces of wood.
> Urd is the tool for spinning and carving your own website out from the root of the tree.

**Pronunciation:** *Urd* [ʉːɖ], roughly **oord**.

## Licence

[MIT](LICENSE)
