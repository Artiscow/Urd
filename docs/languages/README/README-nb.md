<p align="center">
  <img src="../../brand/urd-logo-turkis.svg" alt="Urd" width="220">
</p>

<h3 align="center">En gratis nettsidebygger med åpen kildekode. Rediger nettstedet ditt rett på siden.</h3>

<p align="center">
  Ikke noe abonnement. Hele nettstedet, med editoren, ligger som filer i din egen GitHub-konto.
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/actions/workflows/tests.yml"><img src="https://img.shields.io/github/actions/workflow/status/Artiscow/Urd/tests.yml?branch=main&style=flat-square&label=tester" alt="Tester"></a>
  <a href="https://github.com/Artiscow/Urd/releases"><img src="https://img.shields.io/github/v/release/Artiscow/Urd?include_prereleases&style=flat-square&label=versjon&color=15b39a" alt="Siste versjon"></a>
  <a href="../../../LICENSE"><img src="https://img.shields.io/github/license/Artiscow/Urd?style=flat-square&label=lisens&color=15b39a" alt="MIT-lisens"></a>
</p>

<p align="center">
  <a href="../setup-publication/SETUP-nb.md"><strong>Kom i gang</strong></a> ·
  <a href="../user-guide/GUIDE-nb.md"><strong>Brukerveiledning</strong></a> ·
  <a href="https://urd-web.pages.dev/"><strong>Eksempelnettsted</strong></a> ·
  <a href="../../ROADMAP.md"><strong>Veikart</strong></a>
</p>

<p align="center">
  <a href="README-se.md">Sámegiella</a> ·
  <a href="../../../README.md">English</a> ·
  <strong>Bokmål</strong> ·
  <a href="README-nn.md">Nynorsk</a> ·
  <a href="README-tr.md">Türkçe</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../pictures/editor-dark.webp">
    <img src="../../pictures/editor-light.webp" alt="Editoren i Urd med forsiden til en roklubb åpen, i datamaskin- og mobilvisning side om side">
  </picture>
</p>

Norsk utgave av README. Hovedutgaven er på [engelsk](../../../README.md), og bildene viser editoren på engelsk.

> [!IMPORTANT]
> **Urd er under utvikling og anbefales ikke til ordentlig bruk ennå.** [Veikartet](../../ROADMAP.md) (på engelsk) viser hvor langt det er kommet. Du kan se på et [eksempelnettsted](https://urd-web.pages.dev/), se [hva som kommer i neste versjon](https://urdweb.pages.dev/), eller [prøve editoren på din egen maskin](#prøv-det-på-din-egen-maskin).

## Hva er Urd?

Med Urd redigerer du nettstedet på selve nettstedet. Legg til `/admin` i adressen og logg inn, så ser du siden slik de besøkende gjør, bare med et adminpanel rundt, omtrent som i andre nettsidebyggere. Klikk på en tekst for å endre den, dra blokker på plass, og publiser når du er klar.

Du setter opp nettstedet én gang, med en veiledning. Etter det jobber du i editoren.

## Hva du kan lage

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../pictures/blocks-dark.webp">
  <img src="../../pictures/blocks-light.webp" alt="Roklubbens side om båtene, med galleri, tabell og sitat, mellom panelet Legg til og innstillingene for galleriet">
</picture>

- **Sider bygd av blokker.** Tekst, bilder, gallerier, video, tabeller, tidslinjer, vanlige spørsmål, skjemaer, kart og mer. Dra dem dit du vil ha dem, så fester de seg til et rutenett.
- **En mobilversjon av hver side.** Urd ordner den for deg, og du kan justere den for hånd med begge versjonene framme.
- **Nyheter og andre samlinger.** Skriv en nyhet én gang, og vis den på så mange sider du vil.
- **Ditt eget utseende.** Velg farger, skrifter og bakgrunner, og utform menyen og bunnteksten. Et nettsted kan ha både et lyst og et mørkt utseende.
- **Plugins.** En plugin kan legge til blokker, seksjonsmaler eller et språk. Du kan [lage din egen](../../../template/plugins/README.md) (på engelsk). Den svenske språkpakken som følger med Urd, er en test og et eksempel på en plugin.

### En kalender med rundt 40 design

Ha arrangementene dine i Google Kalender, eller i en annen kalender med en offentlig iCal-adresse. Urd viser dem som en måned, en uke, en liste, plakater, billetter eller en avgangstavle. [Kalenderveiledningen](../calendar-guide/CALENDAR-nb.md) viser hvilke tjenester som virker.

<img src="../../pictures/calendar-designs.webp" alt="Seks av kalenderens design: et årshjul, et program i art deco, en måned, et rutenett av kort, en avgangstavle og billetter">

## Slik fungerer det

Du trenger en GitHub-konto og en Cloudflare-konto, og gratisplanene holder. Andre som skal redigere nettstedet, trenger også en GitHub-konto.

1. **Lag nettstedet.** Åpne [urd-template](https://github.com/Artiscow/urd-template) på GitHub og velg **Use this template**.
2. **Legg det ut på nett** med [oppsettsguiden](../setup-publication/SETUP-nb.md). Det gjør du bare én gang.
3. **Rediger.** Gå til `/admin` på nettstedet ditt og logg inn med GitHub. Den første gangen spør Urd om navnet på nettstedet og to farger.
4. **Publiser.** Endringene er ute på nettstedet etter omtrent ett minutt. Hver gang du publiserer, lagres endringen i repoet ditt som en git-commit.
5. **Oppdater.** Når det kommer en ny versjon av Urd, installerer du den fra editoren. Du ser først hva som blir endret, og filer du har redigert for hånd, er merket.

Foreløpig kjører Urd-nettsteder på Cloudflare Pages. Støtte for andre steder, som GitHub Pages, Netlify eller din egen server, er planlagt i v0.9.

## Prøv det på din egen maskin

Du trenger Python 3, men ingen konto.

```bash
git clone https://github.com/Artiscow/Urd.git
cd Urd
python3 dev-server.py
```

Bruker du ikke git, velger du **Code** og så **Download ZIP** øverst på [repoets forside](https://github.com/Artiscow/Urd), pakker ut filen og kjører `python3 dev-server.py` i den utpakkede mappen.

Åpne deretter `http://localhost:8000/admin/` og trykk **Hopp over** i velkomstvinduet. Endringene dine lagres som utkast i nettleseren. Publisering virker bare på et nettsted som ligger på nett, og kalendere viser eksempelarrangementer.

## Hva Urd lover

<table>
  <tr>
    <td width="50%" valign="top"><h3>Du eier nettstedet ditt</h3>Sider, innstillinger og bilder er filer i ditt eget repo. Du kan lese dem, kopiere dem og ta dem med deg.</td>
    <td width="50%" valign="top"><h3>Oppdateringer ødelegger ikke nettstedet</h3>Når en blokk endres i en ny versjon av Urd, blir innholdet du allerede har, gjort om så det passer. Dette er garantert fra v1.0.</td>
  </tr>
  <tr>
    <td valign="top"><h3>Ingenting å bygge</h3>Filene i repoet er de filene nettleseren laster.</td>
    <td valign="top"><h3>Editoren viser den ekte siden</h3>Den kjører den samme koden som nettstedet de besøkende ser, så siden ser lik ut når den er publisert.</td>
  </tr>
</table>

## Språk

Editoren er helt oversatt til britisk engelsk, bokmål og tyrkisk. Nynorsk og nordsamisk er omtrent en fjerdedel ferdig, og resten vises på bokmål. De nordsamiske tekstene er maskinoversatt og er ikke kontrollert av noen med nordsamisk som morsmål ennå. Svensk er planlagt som et fullt støttet språk i v1.0.

Oversettelsene er vanlige tekstfiler, så du kan [forbedre en av dem eller legge til et språk](../../../CONTRIBUTING.md#contributing-languages) (på engelsk) uten å bygge noe.

## Dokumentasjon

| For nettstedseiere | For utviklere | Prosjektet |
|---|---|---|
| [Sett opp nettstedet](../setup-publication/SETUP-nb.md) | [Utvikling](../../DEVELOPMENT.md) | [Visjon](../../VISION.md) |
| [Brukerveiledning](../user-guide/GUIDE-nb.md) | [Arkitektur](../../ARCHITECTURE.md) | [Veikart](../../ROADMAP.md) |
| [Kalenderen](../calendar-guide/CALENDAR-nb.md) | [Datamodellen](../../SCHEMA.md) | [Backlog](../../BACKLOG.md) |
| [Bilder fra en delt mappe](../setup-photos/PHOTOS-nb.md) | [Arkitekturbeslutninger](../../adr/) | [Endringslogg](../../CHANGELOG.md) |
| [Veiledninger på andre språk](../) | [Plugins](../../../template/plugins/README.md) | [Sjekkliste for manuell testing](../../TEST-ROUNDS.md) |
| | | [Sammenligning med andre byggere](../../comparison/README.md) |

Dokumentene for utviklere og om prosjektet er på engelsk. Eldre innslag i backloggen, endringsloggen og testlisten er på norsk.

## Bidra

Feilmeldinger, oversettelser og kode er velkomne. [CONTRIBUTING.md](../../../CONTRIBUTING.md) forklarer hvordan (på engelsk).

## Navnet

> Urd er trolig den eldste av de tre nornene i norrøn mytologi, som sitter ved foten av Yggdrasil og bestemmer æsenes skjebner. Sammen sitter nornene og spinner skjebnetråder eller risser skjebnen inn i trestykker.
> Urd er verktøyet for å spinne og risse inn din egen nettside ut fra treets rot.

## Lisens

[MIT](../../../LICENSE)
