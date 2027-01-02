# Brukarrettleiing

[Sámegiella](GUIDE-se.md) · [🇬🇧 English](GUIDE-en-GB.md) · [🇳🇴 Bokmål](GUIDE-nb.md) · **🇳🇴 Nynorsk** · [🇹🇷 Türkçe](GUIDE-tr.md)

Omsetjing av GUIDE-nb.md. Den engelske teksten (GUIDE-en-GB.md) er kanonisk og gjeld ved avvik. Knappe- og panelnamna under er dei nynorske admin-tekstane; står adminen på eit anna språk, følgjer namna det språket.

For deg som eig eller redigerer ei side bygd med Urd. Ingen kode, ingen git-kunnskap nødvendig: alt skjer i nettlesaren på di eiga side.

> Urd er under utvikling. Rettleiinga dekkjer det som finst i dag og
> blir utvida etter kvart; ei full opprydding er planlagd mot v0.9.

**Innhald:** [Kom i gang](#kom-i-gang) · [Editoren](#editoren) · [Redigere innhald](#redigere-innhald) · [Eigenskapar-panelet](#eigenskapar-panelet) · [Seksjonar](#seksjonar) · [Grid (hjelpelinjer)](#grid-hjelpelinjer) · [Mobil](#mobil) · [Sider, meny og tema](#sider-meny-og-tema) · [Utkast og publisering](#utkast-og-publisering) · [Historikk og angring av publisering](#historikk-og-angring-av-publisering) · [Første gong](#første-gong)

## Kom i gang

1. Gå til `/admin` på sida di (til dømes `disida.pages.dev/admin`).
2. Trykk **Logg inn med GitHub**. Editoren opnar når GitHub-brukarnamnet ditt står på lista til nettstaden over dei som kan publisere; elles seier vindauget at kontoen ikkje har tilgang. Går innlogginga ut medan du arbeider, blir editoren ståande open med utkasta dine, og ei linje nedst fører deg til GitHub for å logge inn igjen.
3. Alt du endrar blir lagra som **utkast** i nettlesaren din med ein gong. Ingenting blir synleg for besøkjande før du trykkjer **Publiser**.

## Editoren

Skjermen har tre delar:

- **Topplinja**: vel side, byt mellom desktop- og mobilvising (PC- og telefonikona), og publiser.
- **Panelveljaren til venstre**, gruppert etter arbeidsflyt: Sider, Blokker, Eigenskapar og Grid (byggje sida), Tema, Nav og Footer (nettstaden), og Historikk. Klikk for å opne eit panel; klikk igjen, eller trykk Escape, for å lukke.
- **Admin-tema**: nedtrekket ved sida av Urd-logoen byter editoren sitt eige fargetema (sju variantar). Det påverkar aldri nettsida di.
- **Førehandsvisinga**: den ekte sida di. Det du ser er det besøkjande får.

**Rein vising** (oppe til høgre) skjuler alle verktøya så du ser sida heilt utan editor-rammer. Klikk **Rediger**-knappen for å kome tilbake.

## Redigere innhald

- **Skrive tekst**: klikk i ei tekstblokk og skriv rett inn i sida.
- **Flytte ei blokk**: ta tak i ho og dra. Blokka snappar til hjelpelinjene (sjå Grid under).
- **Endre storleik**: dra i handtaket i hjørnet av blokka.
- **Verktøylinja over vald blokk**:
  - ⠿ flytt (dra)
  - lag-pilene (pil mot strek, opp/ned) legg blokka heilt framfor eller bakarst (når blokker overlappar). NB: medan du redigerer blir blokka du peikar på eller har markert alltid vist øvst, så handtaka kan nåast - den EKTE rekkjefølgja ser du i Rein vising og på den publiserte sida
  - telefonikonet: mobil-synlegheit (pynt), sjå under
  - × slett blokka
- **Rotere**: dra i den vesle ⟳-sirkelen i det øvre høgre hjørnet av blokka (snappar til 15°-steg; hald Shift for fri vinkel). Nøyaktig gradtal kan òg setjast i Eigenskapar.
- **Tastatur på markert blokk**: piltastane flyttar eitt grid-steg (Shift = 1 px), Delete slettar, Esc avmarkerer, Ctrl+D dupliserer, Ctrl+Alt+C og Ctrl+Alt+V kopierer og limer inn stilen til blokka, Ctrl+Shift+↑ og ↓ legg henne øvst eller nedst, Shift+F10 opnar høgreklikkmenyen til blokka (høgreklikk på tom seksjonsflate opnar menyen til seksjonen).
- **Tastatur i blokkmenyen**: 1, 2 og 3 vel Innhald, Design og Plassering, / går til søket, Esc lukkar kortet.
- **Snappelinjer**: når du dreg ei blokk nær kanten eller midten av ei anna blokk, blir ei linje vist mellom dei to og blokka snappar på plass; når avstanden til ein nabo blir lik avstanden mellom to naboar, blir avstandane viste som band med talet i. Linjene gjeld òg seksjonen du dreg blokka over. Hald Shift for å flytte rett bortover eller rett nedover, og Ctrl (Cmd på Mac) for heilt fri plassering utan rutenett og linjer.
- **Angre**: Ctrl+Z (og Ctrl+Shift+Z for å gjenta) verkar på alt: flytting, storleik, tekst, sletting, seksjonar og grid. Pila ved sida av angreknappane opnar ei liste over dei siste endringane dine, kvar med namn etter kva ho endra, som «Flyttet Hero» eller «Pris på Sjokoladekake»; hald musa over ei, og blokka eller seksjonen ho endra får ei ramme på sida; eit trykk på ho tek deg tilbake til ho og viser deg blokka, også når ho er på ei anna side, og **Før disse endringene** nedst angrar alle. Når du har publisert alt, viser ei linje i lista, som «Publisert 12:40», kor langt: alt under ho er ute på sida, og det som står over ho, var ikkje med i den publiseringa. Når du har angra eller gjenteke noko, viser sida deg blokka det gjaldt, og ei linje nedst på sida seier kva som vart gjort, som «Angra: Flyttet Hero», med ein knapp som tek det tilbake.

### Leggje til blokker

Opne **Blokker**-panelet og klikk blokka du vil ha; ho blir lagd midt i synsfeltet, i seksjonen du sist klikka i. Typane:

- **Tekst**: vanleg tekst rett på sida.
- **Tekstboks**: tekst i eit kort med bakgrunnsfarge og avrunda hjørne, fint til hjelpetekstar og informasjonsboksar.
- **Knapp**: lenkje til ei anna side eller ekstern adresse.
- **Bilete**: last opp frå maskina. Biletet blir komprimert automatisk.
- **Video**: lim inn ei YouTube- eller Vimeo-lenkje i Eigenskapar. Innbyggjinga er personvennleg, og videoen blir spela på den publiserte sida (i editoren markerer klikket berre blokka).
- **Samling**: viser innlegga frå ei samling (sjå Samlingar-panelet) som kort, liste eller år-gruppert arkiv.
- **Ikon**: eit teikn eller ein emoji i valfri storleik og temafarge. I Eigenskapar opnar teiknknappen ein meny med hundrevis av teikn og emojiar (med dei nyleg brukte øvst), og nedst i menyen kan du laste opp eit eige ikon-bilete som blir vist i staden for teiknet.
- **Former**: strek, pil, sirkel, rektangel og trekant til dekorasjon.

I editoren blir lenkjer og knappar aldri utløyste når du klikkar på dei - klikket markerer blokka. Test lenkjene via **Sjå sida ↗**.

### Kva tyder telefonikonet (pynt)?

Knappen viser om blokka blir med til mobil. På mobil blir innhaldet stabla automatisk i éin kolonne, og der blir pynt hoppa over: ein skrå strek eller pil som ligg fint bak teksten på desktop blir berre rot midt i ein mobilkolonne.

- Telefon = blokka er innhald og blir vist på mobil.
- Overstrøken telefon (gul knapp) = blokka er pynt (dekor) og blir skjult i automatisk mobil-layout.

Klikk for å byte. Nye former og ikon frå Blokker-panelet startar som pynt (ikon frå seksjonsmalane er innhald og blir viste på mobil). (Har du handjustert mobil-layouten i seksjonen, plasserer du uansett alt sjølv; da tyder flagget ingenting der.)

## Eigenskapar-panelet

Klikk på ei blokk og opne **Eigenskapar** for å finjustere ho med tal og val i staden for dra-og-slepp:

- Alle blokker: nøyaktig posisjon og storleik, lag (kva som ligg framfor), rotasjon og mobil-synlegheit (pynt).
- Tekst: justering og tekstboks av/på. Knapp: tekst, kvar han går og stil. Bilete: byt bilete, beskriving, tilskjering, avrunding og lenkje. Form: type, farge frå temaet, tjukkleik og fylt/kantlinje.
- Klikkar du i ein seksjon (utan blokk vald) viser panelet minstehøgda, eige grid, bakgrunn og animasjon til seksjonen.

**Fargar**: fargeveljarane viser temafargane dine som prikkar - vel du ein av dei, blir feltet KOPLA til temaet og følgjer med når du endrar paletten i Tema-panelet (kopla felt blir viste med ring). Vel du fritt i flata eller skriv ein hex- eller RGB-verdi, er fargen frikopla, og du kan gjere han gjennomsiktig med glidaren under kulørane. Dei siste frie fargane dine ligg under **Nylege**, og med plussknappen ved **Lagra** byggjer du din eigen faste palett (opptil 12; × på ein prikk fjernar han).

**Bilete**: i Eigenskapar kan du setje fokuspunkt (kva del av biletet som blir halde på når det blir skore til) og justere lysstyrke, kontrast og metting - utan at sjølve biletfila blir endra.

**Nettstadikon**: i Tema-panelet lastar du opp eit bilete og redigerer det i ikon-editoren: dra biletet for å velje utsnitt, zoom, juster lysstyrke/kontrast/metting eller gråtone, og **Bruk** lagar eit kvadratisk 128px-ikon som blir vist i nettlesarfana. Blyantknappen opnar editoren på nytt; kryssknappen fjernar ikonet (da blir Urd-merket brukt).

**Bakgrunnar**: bakgrunnen til ein seksjon er bygd av lag som kan stablast: farge, gradient (kan animerast), glød, bilete og korn. Legg til, fjern og sorter lag i Eigenskapar til seksjonen; kvart lag har sine eigne kontrollar.

**Animasjonar**: blokker og seksjonar kan gli eller tone inn når besøkjande scrollar til dei (og «løft ved peikar» for hover-effekt). Blir valt i Eigenskapar. Førehandsvisinga i editoren viser slutt-tilstanden; sjølve animasjonen blir spela på den publiserte sida. Besøkjande som har skrudd av animasjonar i systemet sitt (redusert rørsle) får innhaldet utan animasjon.

**Formatere tekst**: klikk i ei tekstblokk (eller i tittel/tekst i eit samlingsinnlegg), så står tekstverktøya i ei stripe over sida: nivå, skrift, storleik, linjeavstand og bokstavavstand, feit, kursiv, understrek, gjennomstreking, senka og heva skrift, tekstfarge, utheving, lenkje, justering, lister, innrykk, sitat og fjern formatering. Fargen og uthevinga opnar heile fargeveljaren, med fargane til temaet først, og «Fjern utheving» står øvst i han når orda er utheva. Når stripa har liten plass, blir orda i ho til teikn, og verktøya som blir brukte minst, står i menyen «⋯» mot enden. Tekst heilt øvst på sida glir ned, så stripa aldri dekkjer linja du skriv. Pila i enden av stripa faldar ho saman til ei lita fane under topplinja; trykk på fana for å få ho tilbake.

**Set inn** i stripa set noko inn etter linja du står i: eit bilete, ein tabell, ei linje, eit spesialteikn, eller kva som helst anna blokk med «Ei blokk…». Eit bilete, ein tabell eller ei anna blokk deler teksten der, og éi angring samlar han igjen. På telefon står verktøya i ein boks ved teksten. Font og grunnstorleik for heile feltet blir sett i Eigenskapar. Verktøya blir lukka ved klikk kvar som helst utanfor feltet.

**Hjelp til ei blokk**: blokker med spesialfunksjonar (som Samling og Kalender) har **Hjelp** i menyen sin, rett over **Slett**: høgreklikk på blokka, eller trykk ⋮ på linja over henne. Då opnar det seg eit hjelpekort som forklarar alle funksjonane; kortet blir ståande til du klikkar ein annan stad.

**Redigere bilete**: dobbeltklikk eit bilete i ei biletblokk (eller klikk eit samlingsbilete) for bileteditoren: byt/fjern bilete, dra fokuspunktet for å styre utsnittet, zoom inn mot fokuspunktet for å skjere til, vel form på ramma (brei, kvadrat, portrett eller rund), juster lysstyrke/kontrast/metting (med gråtone-snarval og nullstilling), tilpassing, avrunding, beskriving (blir lesen av skjermlesarar og vist når biletet ikkje kan lastast) og lenkje. Medan editoren er open ligg eit svakt tredelingsgitter over biletet (som i kamera), så du ser midten og tredjedelane medan du komponerer. Alt er ikkje-destruktivt: originalbiletet blir aldri rørt.

## Seksjonar

Sida er bygd av seksjonar oppå kvarandre. Peik på grensa mellom to seksjonar for å få **+ Ny seksjon**: han opnar eit galleri av ferdige seksjonsmalar, grupperte med ei kort beskriving per mal. Alle malane er startpunkt: etter innsetjing redigerer du blokkene fritt som elles, og fargane følgjer temaet ditt.

- **Grunnleggjande**: tom seksjon, hero (venstrestilt eller sentrert med to knappar), bilete, kontakt og enkel footer-seksjon.
- **Kort og lister**: funksjonskort med ikon, nyheitskort, arrangement med datobrikker og påmeldingsknapp, team/styret, FAQ, steg-for-steg, hovudoppslag (éi stor sak + to små) og produkt/merch (peik **Kjøp**-knappen på ei betalingslenkje, til dømes Vipps, i Eigenskapar).
- **Framheving**: CTA-banner («Bli medlem»), sitat, statistikk-tal, sponsorrad i gråtone og medlemskap med prisnivå.

Verktøylinja oppe til høgre i ein seksjon (blir vist når du peikar på han):

- **+ kort / + rad / + person …**: seksjonar laga frå malar med gjentakande element (funksjonskort, nyheiter, arrangement, team, FAQ, steg, produkt, statistikk, sponsorar, bilete) har ein eigen pluss-knapp som legg til eitt element til, ferdig plassert i neste ledige rute. Seksjonen veks ved behov, og Ctrl+Z angrar heile elementet under eitt.
- ↑ / ↓ flytt seksjonen opp eller ned på sida
- ⤓ tilpass høgda til innhaldet
- × slett seksjonen

Du kan òg dra i nederkanten av seksjonen for å justere høgda fritt, eller dra rett i **+ Ny seksjon**-knappen på grensa mellom to seksjonar (klikk opnar framleis menyen; dra flyttar grensa). Blokker kan medvite henge utover seksjonskanten; ingenting blir klipt.

## Grid (hjelpelinjer)

**Grid**-panelet styrer rutenettet blokker snappar til når du dreg dei. Gridet blir vist i førehandsvisinga så lenge panelet er ope.

- **Rutestorleik**: kor tett rutenettet er.
- **Snapp til grid**: skru av for å plassere heilt fritt. Hald Ctrl (Cmd på Mac) medan du dreg for å overstyre snappinga mellombels.
- Ein seksjon kan få sitt eige grid, uavhengig av resten av sida.

Gridet er berre eit hjelpemiddel ved redigering: å endre det flyttar aldri noko innhald, og besøkjande ser det aldri.

## Mobil

Besøkjande på mobil får automatisk innhaldet i éin kolonne, i naturleg lesarrekkjefølgje. Du treng vanlegvis ikkje gjere noko.

- **Telefonikonet i topplinja** viser sida slik ho blir på mobil.
- Vil du finjustere, dra i blokkene i mobilvisinga: seksjonen går da over til **manuell mobil-layout**, der du plasserer alt sjølv. ↺ på seksjonen tek han tilbake til automatikken.
- **Mobil-tilsyn**: endrar du noko på desktop i ein seksjon som er handjustert for mobil, blir seksjonen markert gul og topplinja seier ifrå («1 seksjon treng mobil-tilsyn»). Det tyder berre: ta ein kikk i mobilvisinga og sjå at alt framleis ser bra ut, og kvitter med ✓.

## Sider, meny og tema

- **Sider**-panelet: opprett ei ny side (skriv namnet og trykk Enter), gi sider nytt namn eller ny adresse, eller slett dei med ×. Framsida kan ikkje slettast eller flyttast. Nye sider blir automatisk lagde i menyen og blir synlege for besøkjande først når du publiserer.
- **Nav**-panelet: menyen øvst på sida. Endre tekst, vel kva side (eller ekstern adresse) kvart punkt går til, flytt med ↑/↓, fjern med ×. Logoen kan vere tekst, eit opplasta bilete eller begge delar (med storleik og rekkjefølgje), og fungerer alltid som «Heim»-knapp. Menypunkta kan stå til høgre, midtstilte eller til venstre. Under Utsjånad styrer du bakgrunnsfargen og dekkevna til menyen (0 = gjennomsiktig meny over hero-en), tekstfarge og «Klistrete meny» (om menyen følgjer med når besøkjande blar nedover).
- **Nettstadikon**: nedst i Tema-panelet lastar du opp ikonet som blir vist i nettlesarfana og bokmerke (firkanta bilete er tilrådd).
- **Samlingar**-panelet: lister av innlegg (nyheiter, oppslag, publikasjonar) som bur som data og blir viste av Samling-blokker. Opprett ei samling, skriv innlegg (tittel, dato, tekst, bilete, lenkje), og legg ei Samling-blokk på sida (eller bruk seksjonsmalane «Nyheiter (samling)», «Oppslagstavle» og «Publikasjonsarkiv»). Å leggje til ei nyheit er da å SKRIVE eit innlegg - alle visingane følgjer med automatisk. Eigenskapane til blokka vel samling, vising (kort/liste/arkiv per år), tal og sortering.
- **Plugins**-panelet: utvidingar som gir Urd nye blokker og seksjonsmalar. Panelet viser pluginane i plugins/-mappa til repoet; skru av og på med brytaren, og publiser som vanleg. Aktive plugins verkar umiddelbart i førehandsvisinga (besøkjande får dei etter publisering), og blokkene til pluginen dukkar opp i **+ Ny blokk**-menyen i seksjonane. Den eine pluginen som følgjer med er den svenske språkpakken; kalender, skjema og kart er kjerneblokker (sjå under) og treng ingen plugin. Ein plugin er kode som køyrer som ein del av nettstaden og editoren, med alle rettane du har der: medan du er innlogga kan han endre utkasta dine og publisere til nettstaden, og han køyrer på sidene til dei besøkjande. Skru berre på pluginar frå ei kjelde du stolar på.
- Fana **Tilgang** under **Nettstad**: kven som kan publisere, når kvar av dei sist gjorde det, og kven som eig repoet. Ho berre viser; lista blir endra hos Cloudflare og på GitHub, etter dei tre stega i fana. Korleis nettstaden blir overlaten til andre, står i [oppsettsrettleiinga](../setup-publication/SETUP-nn.md#overlate-nettstaden-til-andre).

  Kalender-blokka ligg i Blokker-panelet («Kalender: Liste», «Kort», «Månad» og «Neste», eller seksjonsmalen «Kva skjer»). Vel blokka og lim inn iCal-adressa eller Google-kalender-id-en til kalenderen under Kjelder i Eigenskapar (éi per linje). Der vel du også vising (Liste, Kort, Månad eller «Neste») og tal. Titlar på forma «Kategori: Tittel» gir filtrerbare kategori-chips, ei påmeldingslenkje i beskrivinga blir ein **Meld deg på**-knapp, og **Abonner**-knappen lèt besøkjande følgje kalenderen i sin eigen app.

  Skjema-blokka (og «Kontaktskjema»-malen) ligg i Blokker-panelet: vel blokka, så stiller du inn mottakar, felt og sendemåte i Eigenskapar. Standard er at skjemaet opnar e-postklienten til den besøkjande med ein ferdig e-post (ingen oppsett). Vil du heller sende til eit eige endepunkt (Apps Script eller ein eigen funksjon), vel «Eksternt endepunkt» og lim inn adressa; da må du opne connect-src for den verten i _headers (blokka forklarar linja). Eit Google Apps Script treng to vertar der, `script.google.com` og `script.googleusercontent.com`: med berre den første kjem meldinga fram, men den besøkjande får beskjed om at ho ikkje vart send. Felta kan leggjast til, endrast og fjernast.

  Kart-blokka (og «Finn oss»-malen) ligg i Blokker-panelet: vel blokka og skriv i feltet «Stad» i Eigenskapar ei adresse (t.d. «Storgata 1, Oslo»), koordinatar (som «59.913, 10.739») eller lim inn ei OpenStreetMap-lenkje, og still «Zoom» og «Høgd». Adressesøket slår opp staden via OpenStreetMap når du klikkar «Søk». Kartet er OpenStreetMaps eiga innbygging utan sporing, og Urds standard _headers tillèt det, så det verkar ut av boksen. (På ein annan host må «frame-src https://www.openstreetmap.org» liggje i _headers; blokka seier frå dersom kartet er blokkert.)
- **Footer**-panelet: bunnteksten som blir vist nedst på alle sider. Skru han på, skriv linjene (éi per linje) og vel justering - han blir redigert éin stad og gjeld heile nettstaden.
- **Tema**-panelet: fargane og fontane heile sida byggjer på. Endrar du aksentfargen, følgjer knappar, lenkjer og markeringar med overalt.

## Utkast og publisering

- Alt du gjer blir lagra som utkast i nettlesaren din, òg på tvers av sider. «Upubliserte endringar» i topplinja viser at du har noko upublisert.
- **Publiser** legg alle utkasta ut på sida. Det tek omtrent eitt minutt før endringane er synlege for besøkjande.
- **Forkast utkast** slettar utkasta og tek deg tilbake til slik sida er publisert. Knappen spør «Sikker?» (raud) før han gjer det; klikk ein gong til for å forkaste, eller kvar som helst elles for å avbryte.
- **Sjå sida ↗** opnar den publiserte sida i ny fane.

Publisering krev at GitHub-brukaren din har fått tilgang av sideeigaren (sjå [oppsettsrettleiinga](../setup-publication/SETUP-nn.md)).

Er de fleire som redigerer, seier editoren ifrå dersom nokon andre har publisert endringar i dei same delane sidan du byrja å endre dei, og lèt deg velje om du vil publisere likevel eller sjå på endringane først.

## Historikk og angring av publisering

**Historikk**-panelet viser dei siste publiseringane: kva som blei endra, av kven og når. **↩ Angre siste publisering** rullar sida tilbake til slik ho var før førre publisering. Angringa er sjølv ei publisering, så ingenting blir sletta frå historikken, og du kan angre angringa. Etter ei angring lastar du admin på nytt (etter ~1 minutt) før du redigerer vidare, editoren seier ifrå.

(Ctrl+Z angrar utkast i nettlesaren FØR du publiserer; Historikk-panelet angrar det som allereie er publisert.)

## Første gong

Opnar du admin på ei heilt fersk side, får du ein kort vegvisar: namnet på sida og to fargar. Alt han set kan endrast seinare i Tema- og Nav-panela.
