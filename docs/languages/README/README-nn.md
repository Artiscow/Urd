<p align="center">
  <img src="../../brand/urd-logo-turkis.svg" alt="Urd" width="220">
</p>

<h3 align="center">Ein gratis nettsidebyggjar med open kjeldekode. Rediger nettstaden din rett på sida.</h3>

<p align="center">
  Ikkje noko abonnement. Heile nettstaden, med editoren, ligg som filer i din eigen GitHub-konto.
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/Artiscow/Urd/tests.yml?branch=main&style=flat-square&label=testar" alt="Testar"></a>
  <a href="https://github.com/Artiscow/Urd/releases"><img src="https://img.shields.io/github/v/release/Artiscow/Urd?include_prereleases&style=flat-square&label=versjon&color=15b39a" alt="Siste versjon"></a>
  <a href="../../../LICENSE"><img src="https://img.shields.io/github/license/Artiscow/Urd?style=flat-square&label=lisens&color=15b39a" alt="MIT-lisens"></a>
</p>

<p align="center">
  <a href="../setup-publication/SETUP-nn.md"><strong>Kom i gang</strong></a> ·
  <a href="../user-guide/GUIDE-nn.md"><strong>Brukarrettleiing</strong></a> ·
  <a href="https://urd-web.pages.dev/"><strong>Dømenettstad</strong></a> ·
  <a href="../../ROADMAP.md"><strong>Vegkart</strong></a>
</p>

<p align="center">
  <a href="README-se.md">Sámegiella</a> ·
  <a href="../../../README.md">English</a> ·
  <a href="README-nb.md">Bokmål</a> ·
  <strong>Nynorsk</strong> ·
  <a href="README-tr.md">Türkçe</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../pictures/editor-dark.webp">
    <img src="../../pictures/editor-light.webp" alt="Editoren i Urd med framsida til ein roklubb open, i datamaskin- og mobilvising side om side">
  </picture>
</p>

Omsetjing av README. Hovudutgåva er på [engelsk](../../../README.md), og bileta viser editoren på engelsk.

> [!IMPORTANT]
> **Urd er under utvikling og er ikkje tilrådd til ordentleg bruk enno.** [Vegkartet](../../ROADMAP.md) (på engelsk) viser kor langt det er kome. Du kan sjå på ein [dømenettstad](https://urd-web.pages.dev/), sjå [kva som kjem i neste versjon](https://urdweb.pages.dev/), eller [prøve editoren på di eiga maskin](#prøv-det-på-di-eiga-maskin).

## Kva er Urd?

Med Urd redigerer du nettstaden på sjølve nettstaden. Legg til `/admin` i adressa og logg inn, så ser du sida slik dei besøkjande gjer, berre med eit adminpanel rundt, omtrent som i andre nettsidebyggjarar. Klikk på ein tekst for å endre han, dra blokker på plass, og publiser når du er klar.

Du set opp nettstaden éin gong, med ei rettleiing. Etter det arbeider du i editoren.

## Kva du kan lage

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../pictures/blocks-dark.webp">
  <img src="../../pictures/blocks-light.webp" alt="Sida til roklubben om båtane, med galleri, tabell og sitat, mellom panelet der du legg til blokker og innstillingane for galleriet">
</picture>

- **Sider bygde av blokker.** Tekst, bilete, galleri, video, tabellar, tidslinjer, vanlege spørsmål, skjema, kart og meir. Dra dei dit du vil ha dei, så festar dei seg til eit rutenett.
- **Ein mobilversjon av kvar side.** Urd ordnar han for deg, og du kan justere han for hand med begge versjonane framme.
- **Nyhende og andre samlingar.** Skriv ei nyhende éin gong, og vis ho på så mange sider du vil.
- **Din eigen utsjånad.** Vel fargar, skrifter og bakgrunnar, og utform menyen og botnteksten. Ein nettstad kan ha både ein lys og ein mørk utsjånad.
- **Plugins.** Ein plugin kan leggje til blokker, seksjonsmalar eller eit språk. Du kan [lage din eigen](../../../template/plugins/README.md) (på engelsk). Den svenske språkpakken som følgjer med Urd, er ein test og eit døme på ein plugin.

### Ein kalender med rundt 40 design

Ha arrangementa dine i Google Kalender, eller i ein annan kalender med ei offentleg iCal-adresse. Urd viser dei som ein månad, ei veke, ei liste, plakatar, billettar eller ei avgangstavle. [Kalenderrettleiinga](../calendar-guide/CALENDAR-nb.md) (på bokmål) viser kva tenester som verkar.

<img src="../../pictures/calendar-designs.webp" alt="Seks av designa til kalenderen: eit årshjul, eit program i art deco, ein månad, eit rutenett av kort, ei avgangstavle og billettar">

## Slik fungerer det

Du treng ein GitHub-konto og ein Cloudflare-konto, og gratisplanane held. Andre som skal redigere nettstaden, treng òg ein GitHub-konto.

1. **Lag nettstaden.** Opne [urd-template](https://github.com/Artiscow/urd-template) på GitHub og vel **Use this template**.
2. **Legg han ut på nett** med [oppsettsguiden](../setup-publication/SETUP-nn.md). Det gjer du berre éin gong.
3. **Rediger.** Gå til `/admin` på nettstaden din og logg inn med GitHub. Den første gongen spør Urd om namnet på nettstaden og to fargar.
4. **Publiser.** Endringane er ute på nettstaden etter omtrent eitt minutt. Kvar gong du publiserer, blir endringa lagra i repoet ditt som ein git-commit.
5. **Oppdater.** Når det kjem ein ny versjon av Urd, installerer du han frå editoren. Du ser først kva som blir endra, og filer du har redigert for hand, er merkte.

Førebels køyrer Urd-nettstader på Cloudflare Pages. Støtte for andre stader, som GitHub Pages, Netlify eller din eigen server, er planlagd i v0.9.

## Prøv det på di eiga maskin

Du treng Python 3, men ingen konto.

```bash
git clone https://github.com/Artiscow/Urd.git
cd Urd
python3 dev-server.py
```

Bruker du ikkje git, vel du **Code** og så **Download ZIP** øvst på [framsida til repoet](https://github.com/Artiscow/Urd), pakkar ut fila og køyrer `python3 dev-server.py` i den utpakka mappa.

Opne deretter `http://localhost:8000/admin/` og trykk **Hopp over** i velkomstvindauget. Dømenettstaden er for det meste på bokmål. Endringane dine blir lagra som utkast i nettlesaren. Publisering verkar berre på ein nettstad som ligg på nett, og kalendrar viser dømearrangement.

## Kva Urd lovar

<table>
  <tr>
    <td width="50%" valign="top"><h3>Du eig nettstaden din</h3>Sider, innstillingar og bilete er filer i ditt eige repo. Du kan lese dei, kopiere dei og ta dei med deg.</td>
    <td width="50%" valign="top"><h3>Oppdateringar øydelegg ikkje nettstaden</h3>Når ei blokk blir endra i ein ny versjon av Urd, blir innhaldet du alt har, gjort om så det passar. Dette er garantert frå v1.0.</td>
  </tr>
  <tr>
    <td valign="top"><h3>Ingenting å byggje</h3>Filene i repoet er dei filene nettlesaren lastar.</td>
    <td valign="top"><h3>Editoren viser den ekte sida</h3>Han køyrer den same koden som nettstaden dei besøkjande ser, så sida ser lik ut når ho er publisert.</td>
  </tr>
</table>

## Språk

Editoren er heilt omsett til britisk engelsk, bokmål og tyrkisk. Nynorsk og nordsamisk er omtrent ein fjerdedel ferdige, og resten blir vist på bokmål. Dei nordsamiske tekstane er maskinomsette og er ikkje kontrollerte av nokon med nordsamisk som morsmål enno. Svensk er planlagt som eit fullt støtta språk i v1.0.

Omsetjingane er vanlege tekstfiler, så du kan [forbetre ei av dei eller leggje til eit språk](../../../CONTRIBUTING.md#contributing-languages) (på engelsk) utan å byggje noko.

## Dokumentasjon

| For nettstadeigarar | For utviklarar | Prosjektet |
|---|---|---|
| [Set opp nettstaden](../setup-publication/SETUP-nn.md) | [Utvikling](../../DEVELOPMENT.md) | [Visjon](../../VISION.md) |
| [Brukarrettleiing](../user-guide/GUIDE-nn.md) | [Arkitektur](../../ARCHITECTURE.md) | [Vegkart](../../ROADMAP.md) |
| [Kalenderen (på bokmål)](../calendar-guide/CALENDAR-nb.md) | [Datamodellen](../../SCHEMA.md) | [Backlog](../../BACKLOG.md) |
| [Bilete frå ei delt mappe (på bokmål)](../setup-photos/PHOTOS-nb.md) | [Arkitekturavgjerder](../../adr/) | [Endringslogg](../../CHANGELOG.md) |
| [Rettleiingar på andre språk](../) | [Plugins](../../../template/plugins/README.md) | [Sjekkliste for manuell testing](../../TEST-ROUNDS.md) |
| | | [Samanlikning med andre byggjarar](../../comparison/README.md) |

Dokumenta for utviklarar og om prosjektet er på engelsk. Eldre innslag i backloggen, endringsloggen og testlista er på bokmål.

## Bidra

Feilmeldingar, omsetjingar og kode er velkomne. [CONTRIBUTING.md](../../../CONTRIBUTING.md) forklarer korleis (på engelsk).

## Namnet

> Urd er truleg den eldste av dei tre nornene i norrøn mytologi, som sit ved foten av Yggdrasil og avgjer skjebnen til æsene. Saman sit nornene og spinn skjebnetrådar eller ristar skjebnen inn i trestykke.
> Urd er verktøyet for å spinne og riste inn di eiga nettside ut frå rota til treet.

## Lisens

[MIT](../../../LICENSE)
