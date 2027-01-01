<p align="center">
  <img src="https://raw.githubusercontent.com/Artiscow/Urd/main/docs/brand/urd-logo-turkis.svg" alt="Urd" width="180">
</p>

<p align="center">
  <strong>Et nettsted du eier selv, med redigereren innebygd.</strong>
</p>

<p align="center">
  <a href="../README.md">🇬🇧 English</a> ·
  <strong>🇳🇴 Bokmål</strong> ·
  <a href="README-tr.md">🇹🇷 Türkçe</a>
</p>

<p align="center">
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/setup-publication/SETUP-nb.md"><strong>Oppsettsguide</strong></a> ·
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/user-guide/GUIDE-nb.md"><strong>Brukerveiledning</strong></a> ·
  <a href="https://github.com/Artiscow/Urd/blob/main/docs/languages/README/README-nb.md"><strong>Om Urd</strong></a>
</p>

# Urd

Dette er startpunktet for et nettsted laget med Urd. Lag en kopi av det på GitHub, og kopien **er** nettstedet ditt: sidene, bildene og redigereren du endrer dem med. Du åpner redigereren på `/admin` på ditt eget nettsted, klikker på siden og skriver, og trykker **Publiser**.

Det er ingen database å drifte og ikke noe abonnement på Urd. Alt er filer i et repo som er ditt.

> [!IMPORTANT]
> Urd er under utvikling og ikke klart for daglig bruk ennå. Prøv det gjerne, men vent med nettstedet du er avhengig av. [Se hvor langt det er kommet](https://github.com/Artiscow/Urd/blob/main/docs/ROADMAP.md) (på engelsk).

## Lag ditt eget nettsted

Du trenger en GitHub-konto og en Cloudflare-konto, og gratisplanene holder. Oppsettet gjøres én gang og tar rundt ti minutter.

1. **Lag din kopi.** Trykk **Use this template** øverst på [malens side på GitHub](https://github.com/Artiscow/urd-template), og så **Create a new repository**.
2. **Legg den på nett.** Koble kopien til Cloudflare Pages, og gi den nøklene som lar redigereren publisere. [Oppsettsguiden](https://github.com/Artiscow/Urd/blob/main/docs/languages/setup-publication/SETUP-nb.md) viser hvert steg.
3. **Åpne redigereren.** Gå til `/admin` på det nye nettstedet og logg inn med GitHub. Først spør den om navnet på nettstedet og to farger, som du kan endre senere.

Sidene i kopien er eksempler. Endre dem eller slett dem.

## Dette kan du gjøre i redigereren

- **Skrive rett på siden.** Det du ser mens du redigerer, er den ekte siden, slik besøkende får den.
- **Bygge med blokker:** tekst, bilder, gallerier, video, knapper, skjemaer, kart, tabeller, spørsmål og svar, og en kalender som leser den du allerede bruker.
- **Ordne mobilvisningen for seg,** uten å røre siden slik den er på PC.
- **Publisere når du er klar.** Fram til da er endringene utkast som besøkende ikke ser, og den siste publiseringen kan angres.

## Prøv det på din egen maskin

Du kan se deg rundt før du setter opp noe. Ha Python 3 installert, last ned filene, åpne en terminal i mappen deres og kjør:

```bash
python3 dev-server.py
```

På Windows kan kommandoen være `py dev-server.py`. Åpne så `http://localhost:8000/` for nettstedet og `http://localhost:8000/admin/` for redigereren, som ikke krever innlogging her. Publisering og kalendere fra andre tjenester må vente til nettstedet er på nett. Legg til `--lan` i kommandoen for å se nettstedet på en telefon på samme Wi-Fi.

## Dette ligger i repoet

| Mappe eller fil | Hva den inneholder | Hvem den tilhører |
|---|---|---|
| `content/` | Sidene, temaet, menyen og samlingene dine | Deg |
| `media/` | Bildene og filene du laster opp | Deg |
| `plugins/` | Utvidelser, som språkpakker | Deg |
| `admin/`, `assets/`, `functions/` | Redigereren, motoren som tegner sidene, og innloggingen og publiseringen | Urd |
| `kontakt/`, `shop/` og lignende | Adressen til hver side, laget når du publiserer | Lages for deg |

Redigereren skriver filene dine for deg, så du trenger aldri å åpne dem. La Urds filer være som de er: en oppdatering erstatter dem.

## Oppdatere Urd

Når en ny versjon er ute, åpner du **Innstillinger** og så **Oppdatering** i redigereren. Der ser du hva som endres før noe skrives, og sidene og bildene dine blir ikke rørt. Har du redigert en av Urds egne filer, som denne README-en, sier oppdateringen fra, og **Behold min** beholder din versjon. I `_headers`, sikkerhetsreglene til nettstedet, beholdes det du har lagt til; har du endret filen på andre måter, viser oppdateringen hva du skal føre inn for hånd.

## Plugins

En plugin er en mappe i `plugins/`, som slås på under **Nettsted** og så **Plugins** i redigereren. Den svenske språkpakken følger med Urd. Andre finner du på GitHub under emnet [`urd-plugin`](https://github.com/topics/urd-plugin), og [plugin-guiden](../plugins/README.md) (på engelsk) viser hvordan du lager en. En plugin kjører med full tilgang til nettstedet ditt, så legg bare til dem du stoler på.

## Hjelp og tilbakemeldinger

Er det noe som ikke virker, eller har du en idé? [Opprett en sak i hovedrepoet](https://github.com/Artiscow/Urd/issues), der Urd utvikles. Denne malen fylles derfra ved hver utgivelse, så endringer gjort direkte her blir overskrevet.

## Lisens

Urd er gratis og har åpen kildekode. Urds egne filer, og eksempelsidene du starter med, er under MIT-lisensen, i [URD-LICENSE.md](../URD-LICENSE.md), sammen med merknaden for tredjepartskoden i redigereren. Det du legger til eller endrer selv, er ditt, og lisensen dekker det ikke.
