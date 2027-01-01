<p align="center">
  <img src="https://raw.githubusercontent.com/Artiscow/Urd/main/docs/brand/urd-logo-turkis.svg" alt="Urd" width="180">
</p>

<p align="center">
  <strong>A website you own, with its own editor built in.</strong>
</p>

<p align="center">
  <strong>🇬🇧 English</strong> ·
  <a href="readme/README-nb.md">🇳🇴 Bokmål</a> ·
  <a href="readme/README-tr.md">🇹🇷 Türkçe</a>
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/setup-publication/SETUP-en-GB.md"><strong>Setup guide</strong></a> ·
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/user-guide/GUIDE-en-GB.md"><strong>User guide</strong></a> ·
  <a href="https://github.com/Artiscow/Urd"><strong>About Urd</strong></a>
</p>

# Urd

This is the starting point for a website made with Urd. Make a copy of it on GitHub, and the copy **is** your website: the pages, the pictures, and the editor you change them with. You open the editor at `/admin` on your own site, click on the page and type, and press **Publish**.

There is no database to run and no subscription to Urd. Everything is files in a repository that belongs to you.

> [!IMPORTANT]
> Urd is under development and not ready for everyday use yet. Try it out, but wait with the site you depend on. [See how far it has come](https://github.com/Artiscow/Urd/blob/main/docs/ROADMAP.md).

## Start your own site

You need a GitHub account and a Cloudflare account; the free plans are enough. You set it up once, and it takes about ten minutes.

1. **Make your copy.** Press **Use this template** at the top of [the template's page on GitHub](https://github.com/Artiscow/urd-template), then **Create a new repository**.
2. **Put it online.** Connect the copy to Cloudflare Pages, and give it the keys that let the editor publish. The [setup guide](https://github.com/Artiscow/Urd/blob/main/docs/languages/setup-publication/SETUP-en-GB.md) shows every step.
3. **Open the editor.** Go to `/admin` on your new site and log in with GitHub. It first asks for the site's name and two colours, which you can change later.

The pages in the copy are examples. Change them or delete them.

## What you can do in the editor

- **Write on the page itself.** What you see while you edit is the real page, as visitors get it.
- **Build with blocks:** text, pictures, galleries, video, buttons, forms, maps, tables, questions and answers, and a calendar that reads the one you already keep.
- **Arrange the phone view on its own,** without touching the page on a computer.
- **Publish when you are ready.** Until then your changes are drafts that visitors do not see, and the last publish can be undone.

## Try it on your own computer

You can look around before you set anything up. With Python 3 installed, download the files, open a terminal in their folder and run:

```bash
python3 dev-server.py
```

On Windows the command may be `py dev-server.py`. Then open `http://localhost:8000/` for the site and `http://localhost:8000/admin/` for the editor, which needs no login here. Publishing and calendars from other services wait until the site is online. Add `--lan` to the command to see the site on a phone on the same Wi-Fi.

## What is in the repository

| Folder or file | What it holds | Whose it is |
|---|---|---|
| `content/` | Your pages, theme, menu and collections | Yours |
| `media/` | The pictures and files you upload | Yours |
| `plugins/` | Extensions, such as language packs | Yours |
| `admin/`, `assets/`, `functions/` | The editor, the engine that draws the pages, and the sign-in and publishing | Urd's |
| `kontakt/`, `shop/` and the like | The address of each page, made when you publish | Made for you |

The editor writes your files for you, so you never have to open them. Leave Urd's files as they are: an update replaces them.

## Updating Urd

When a new version is out, open **Settings** and then **Updates** in the editor. It shows what will change before anything is written, and your pages and pictures are left alone. If you have edited one of Urd's own files, such as this README, the update says so, and **Keep mine** keeps your version. In `_headers`, the site's security rules, what you have added is kept; if you have changed the file in other ways, the update shows what to copy in by hand.

## Plugins

A plugin is a folder in `plugins/`, switched on under **Site** and then **Plugins** in the editor. The Swedish language pack comes with Urd. Others can be found on GitHub under the topic [`urd-plugin`](https://github.com/topics/urd-plugin), and [the plugin guide](plugins/README.md) shows how to make one. A plugin runs with full access to your site, so add only those you trust.

## Help and feedback

Something not working, or an idea? [Open an issue in the main repository](https://github.com/Artiscow/Urd/issues), where Urd is developed. This template is filled from there at each release, so changes made here directly are overwritten.

## License

Urd is free and open source. Its own files, and the example pages it starts you with, are under the MIT License, in [URD-LICENSE.md](URD-LICENSE.md), with the notice for the third-party code in the editor. What you add or change yourself is yours, and the license does not cover it.
