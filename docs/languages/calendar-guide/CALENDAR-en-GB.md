# The calendar

[Norsk (bokmål)](CALENDAR-nb.md)

The canonical text: on a discrepancy this English text applies. The button and panel names below are the English admin texts; if your admin is set to another language, the names follow that language.

For you who own or edit a site built with Urd and want to show events on it. The **Calendar** block shows a calendar you keep somewhere else, in the calendar app you already use. You add and change events there, and the site follows by itself. Nothing is stored in Urd.

This guide covers what the calendar can do today. The general use of the editor is in the [user guide](../user-guide/GUIDE-en-GB.md).

**Contents:** [How it works](#how-it-works) · [Calendar services](#calendar-services) · [Allowing the calendar's host](#allowing-the-calendars-host) · [Adding your calendar](#adding-your-calendar) · [Designs](#designs) · [What is read from an event](#what-is-read-from-an-event) · [Meeting links](#meeting-links) · [Sign-up](#sign-up) · [Places and maps](#places-and-maps) · [Finding events](#finding-events) · [Times](#times) · [The event card](#the-event-card) · [Search engines](#search-engines) · [Phone, keyboard and print](#phone-keyboard-and-print) · [Privacy](#privacy) · [What the calendar cannot do](#what-the-calendar-cannot-do)

## How it works

Every calendar service can give a calendar an address that other programs can read, called an **iCal address** (it often ends in `.ics`, or starts with `webcal://`). You paste that address into the Calendar block, and the block reads the calendar every time the page is shown.

Two things follow from this:

- **The calendar must be public.** The site reads it without logging in, so anyone with the address can read it too. Keep a calendar of its own for what the site shows, apart from your private one.
- **A change takes a little while to show.** The site keeps what it read for about ten minutes, and some services update their iCal address only a few times a day.

## Calendar services

The calendar needs a service that can give a public iCal address. «Tested» means the service has been used with Urd; the others give a standard iCal address and are expected to work the same way. Every service but Google Calendar needs its host allowed first, see [Allowing the calendar's host](#allowing-the-calendars-host).

| Service | Who makes it | Price | Public iCal address | Tested |
|---|---|---|---|---|
| Google Calendar | Google, United States | free | yes | yes |
| Proton Calendar | Proton, Switzerland | free with one calendar; sharing and more calendars on the paid plans | yes | no |
| Fastmail | Fastmail, Australia | paid | yes | no |
| Nextcloud Calendar | open source, on a server of your own or a rented one | the software is free | yes | no |
| iCloud Calendar | Apple, United States | free with an Apple account | yes | no |
| Outlook | Microsoft, United States | free and paid | yes | no |
| Teamup | Teamup, Switzerland | free and paid | yes | no |
| Tuta Calendar | Tuta, Germany | free | **no** | |
| Spond | Spond, Norway | free | **no** | |

**Tuta Calendar** cannot share a calendar outside Tuta, because everything in it is encrypted for its own users only. **Spond** has no public address for a group's events; it only syncs them to the calendar on your own phone. Neither can be shown by the Calendar block today.

Where to find the address:

- **Google Calendar:** Settings, the calendar under «Settings for my calendars», «Access permissions for events»: tick «Make available to public». Then «Integrate calendar»: copy «Public address in iCal format». You may also paste only the calendar id (it looks like an e-mail address).
- **Proton Calendar:** Settings, All settings, Calendars, «Share with anyone», «Create link». Choose the full view, so titles and descriptions are included.
- **Fastmail:** Settings, Calendars, «Edit & share» on the calendar, «Publish», «Full event details».
- **Nextcloud Calendar:** the pencil beside the calendar, «Share link», copy the link and paste it as it is. The calendar block turns the link into the address of the calendar's iCal file by itself.
- **iCloud Calendar:** share the calendar and turn on «Public Calendar»; copy the link (it starts with `webcal://`).
- **Outlook:** Settings, Calendar, Shared calendars, «Publish a calendar»; copy the ICS link.
- **Teamup:** the calendar's iCalendar feeds.

## Allowing the calendar's host

The site fetches a calendar only from hosts it is set up to allow, so nobody can use it to fetch anything else on the web.
Google Calendar (`calendar.google.com`) is allowed from the start.
Every other service needs its host added once, in Cloudflare, before its calendar shows:

1. In Cloudflare, go to the site's project → **Settings** → **Variables and Secrets** → **Add**.
2. Add the variable `ICS_HOSTS` (type Text), with the host of the calendar's address as its value: the part between `https://` and the next `/`.
   For example `calendar.proton.me` for Proton Calendar, or `sky.example.org` for your own Nextcloud.
   Several hosts are divided by commas.
3. Deploy the site again; the variable takes effect from the next deploy.

Until the host is allowed, the editor shows «The calendar host … is not allowed» under the calendar, and visitors see the calendar as empty.
The setup guide lists the variable with the others: [Publishing setup](../setup-publication/SETUP-en-GB.md).

## Adding your calendar

1. Open the **Blocks** panel and add a **Calendar** block (or the section template «What is on»).
2. Select the block. In its menu, under **Sources**, paste the iCal address in the row; **Add calendar** gives a row for one more.
3. Choose the design under **Design**, and how many events are shown.

While no calendar is connected that answers, the block shows sample events in the editor, so you can see the design: before a source is pasted, and when its feed cannot be fetched, as on your own computer, where the site runs without its server functions and the feed is never fetched. Visitors never see the sample events. The calendar's bar has a button with a calendar on it («Examples») that shows or hides the example events at any time, so you can choose the design and the colours on them, and its tooltip says why a feed could not be fetched.

**Several calendars** can stand in one block. They are shown as one calendar, and an event that stands in two of them is shown once. Give each a **Name** and a colour: the name becomes the events' category, and the colour marks them.

**The site's calendars.** A calendar the site uses more than once is registered once, in the Site panel under Calendars: its address, a name (its chip and category everywhere), a colour, and settings that follow it into every block: a description (in the event card and as the chip's tooltip), extra colours for the text on the colour, the event box and the chip, its own web page («More about …» in the card), an organiser (in the card, and given to search engines as the event's organiser), and two switches: whether visitors can subscribe to it, and whether it stands in the calendar filter. In a block's Sources, tick the site's calendars the block shows; an address pasted into a block can be moved to the registry with «Save in the site's calendars», and the row «Calendars · Site › Site» opens the panel.

## Designs

**Choosing a design:** the Design tab of a calendar shows the design in use, and **See all** under it opens the gallery: every design with a picture, in groups, with a search on the name and a field **Show** that chooses a group. A press on a design shows it on the page at once and draws it large in the gallery with your own events, or with sample events while the calendar has none. **Cancel** puts back the design you had, and **Done** keeps the new one.

The calendar has 41 designs, grouped by what they show. A design is chosen when the block is added, and changed later under **Design** in the block's menu. The events are the same in every design.

| Shows | Designs |
|---|---|
| A list of what is coming | Plain, Timeline, Table, Programme booklet, Numbered programme, List on navy, Glass, Regular event, Departure board, Receipt, Seventies poster, Art deco |
| Cards | Poster wall, Tickets, Day carousel, Picture cards, Grid on cream, Bento, Index cards |
| The next event, with the ones after it | Billboard, Stacked cards, Noticeboard, Split card, Band, One line, Countdown ring, Dark glass, Coming up bento, Coming up on cream, Coming up on navy, Tear-off pad, Cinema marquee |
| An agenda day by day | Agenda, dark |
| A week | Week strip, Week plan, Calendar layers |
| A month | the plain month, Month with side panel, Overview on cream |
| A day | Day plan |
| A year | Year wheel, Heat map |

Where to find them:

- **The Blocks panel,** under **Events and places**: **Calendar** adds a calendar, and **All calendar designs …** opens the gallery with a picture of every design. Mark one and press **Add calendar**; on a phone, a press on the design adds it.
- **The block search** in the Blocks panel: type a view's or a design's name («Week strip»).
- **The + New block menu** in a section: the same two under **Events and places**, and the calendar lands in that section.
- **Section templates:** «What is on» as a list, cards, a month, a week or the next event.

A calendar is as tall as what it shows: its outline is fitted to its design, and again when you change the design, its settings or its width. Drag the handle in the outline's corner to make the calendar narrower or wider; a pull up or down stops at the edge of the calendar. **Size** in the menu makes the whole calendar, text included, smaller or larger.

Each design has its own colours, and some have settings of their own, in the block's menu.

**The words.** Every word a design writes follows the site's language, and is changed by clicking it in the preview: «Next event», «Later», the buttons, «all day», «Cancelled», and the words around a number, such as «In 3 days» or «Week 41». The number itself stays: it is marked while you write, and you write around it. A line a design brings with it, such as «A regular event» or «For whom: Open to everyone», disappears from the page when you empty it; in the editor it stays as a faint hint you can click and write in again. **Reset the texts** in the block's menu puts every word back, the removed lines too.

**The calendar's announcement.** Some of the «Coming up» designs can show a note beside the next event, switched on with **Show the calendar's announcement**. You write its heading and text under **Announcement** in the block's menu, or by clicking the note in the preview, where it shows a hint until then; a note without words is not shown on the page, and a reset of the texts keeps what you wrote. A text longer than the note holds stops after a few lines and gets **Read it all**, which opens the whole announcement in a card like an event's; in the editor you open that card by clicking the cut text of the selected calendar, and write the whole text there. It is separate from the announcement strip above the menu.

## What is read from an event

| In your calendar app | On the site |
|---|---|
| Title | the event's title |
| Start and end | the time, written with its end («18:00-21:00») |
| All day, or several days | «all day», or «until 6 Oct» |
| Place | the place, as a link to a map |
| Description | the description, with its addresses as links |
| A repeating event | every occurrence, marked as repeating with «Mark repeating events» on |
| A cancelled event | a struck title and «Cancelled», unless you hide them |
| A picture attached by address, or a link to a picture in the description | the event's picture |
| Categories | the event's category |

**Repeating events** are read with the common rules: every day, week, month or year, on given weekdays, «the second Tuesday», «the last Thursday of the month», in given months only, with single dates added or taken away, and with single occurrences moved or changed.

**Categories** come from the first of these that exists: the name you gave the calendar under Sources, the category the event has in your calendar app, or a title written as «Category: Title» («Meeting: AGM» has the category «Meeting» and the title «AGM»).

**Pictures** are fetched by the site itself and handed to the page, from hosts the site has been set up to allow. A picture from a host that is not allowed is left out; the set-up is described in [Pictures from a shared folder](../setup-photos/PHOTOS-en-GB.md) (the variable `PHOTO_HOSTS`).

**A formatted description** (bold, lists, links) is shown with its paragraphs, line breaks, lists, bold, italic, underline, quotes and links. Everything else in it, such as pictures, colours, forms and embedded content, is left out. A calendar is written by someone outside the site, so only what is known to be harmless is drawn.

## Meeting links

An event with a video meeting gets a **Join** button in its card.

The link is found in two ways:

- **The field your calendar app writes it in.** Google Calendar and Outlook put the meeting link in a field of their own when you add a meeting to an event.
- **A link in the event's address, place or description** to a service the calendar knows: Zoom, Microsoft Teams, Google Meet, Whereby, Webex, Proton Meet, kMeet (Infomaniak), Element Call and Jitsi on `meet.jit.si`.

**A server of your own** (Jitsi, Nextcloud Talk, BigBlueButton and the like) has an address only you know. Add it in the **Site** panel, at the foot of the **Calendars** group under **Own meeting addresses**, for example `meet.example.org`, with commas between several. A link to that address in an event then gives the Join button too.

The button shows where it leads when the pointer rests on it («meet.proton.me»), so a visitor can see the address before pressing. A link counts as a meeting link only when its address is exactly a known one, never because the name appears somewhere in a longer address.

## Sign-up

With **Show «Sign up» buttons** on, an event with a sign-up link gets a **Sign up** button in the list and in its card. The switch is off on a new calendar.

The sign-up link is the first of these that exists:

1. **A link on a line of the description that speaks of signing up,** registering or tickets, for example «Sign up: https://example.org/form» or «Tickets: https://example.org/tickets».
2. **The event's own address,** which event services such as Eventbrite, Luma and Mobilizon fill in with the event's page.

A link that merely stands in the description is not a sign-up; it stays a link in the text. A link to a picture or to a video meeting is never the sign-up.

The button leads to the page the organiser has chosen. The calendar itself takes no sign-ups, see [What the calendar cannot do](#what-the-calendar-cannot-do).

## Places and maps

The place of an event is a link to a map. Which map is your choice, in the **Site** panel under **Map service**. Each choice in the list says who makes the service, where they are from and what it does with a visitor's search.

| Service | Finds a venue by its name | Covers |
|---|---|---|
| OpenStreetMap (the default) | sometimes | the world |
| DuckDuckGo Maps | yes | the world |
| Brave Maps | yes | the world |
| HERE WeGo | yes | the world |
| Google Maps | yes | the world |
| Apple Maps | yes | the world |
| Norgeskart | no | Norway |
| FINN kart | yes | Norway |

It is a link only: nothing is loaded from the map service until a visitor presses the place.

**Pick the place from your calendar app's own search when it has one.** Google Calendar, Apple Calendar and Outlook suggest places as you type in the place field. Choose one of the suggestions, and the app fills in the venue's name and its full address. You need to do nothing more.

**Write the address by hand only when the app has no such search.** Then write the venue's name first and the address after it, with commas between: «The hall, Storgata 1, 7011 Trondheim».

Why the form matters:

- A map service that knows venues by name (see the table) is given the whole text.
- A map service that knows addresses only is given the address without the name in front, since the name would make its search fail.
- A place written as a name alone («The clubhouse») has no address, and no map can find it.

**Coordinates.** When your calendar app stores a point for the place, OpenStreetMap and Apple Maps open that exact point, which no search can miss.

## Finding events

Three tools help a visitor find an event. All are switches in the block's menu, and all are off on a new calendar:

- **Show calendar filter:** a button per calendar, shown when the events come from two or more. The buttons are the calendars' names, or the categories a feed carries, or titles written as «Meeting: AGM».
- **Show search field:** the visitor types, and only the events with those words in their title, place or description are left. A place is found by searching for it.
- **Show earlier events:** the events of the last 90 days that are over, folded under «Earlier» with their count. It is offered in the designs that count out what is coming, not in a month, week, day or year.

The tools work together: a search inside one calendar. They are drawn in the design's own colours and shapes, as is the card that opens at a press.

**Show view switcher** lets the visitor change between what is coming, the week and the month. Under the switch, **Week design** and **Month design** choose which design is drawn when a visitor presses the button: the week strip or one of the week designs, the plain month or one of the month designs. Without a choice, the month matches the calendar's look (the ApeironLF month on the ApeironLF designs).

**Show the description** appears on the designs with room for it in their rows (Programme booklet, Split card, Regular event, and the plain cards): **In the rows** writes the first line of the description under the event, **Only in the pop-up** leaves it to the pop-up that opens at a press, which always holds the whole description.

## Times

- **Time zone** (the **Site** panel): the clock every visitor sees the times on, for example `Europe/Oslo`. Without it, each visitor sees the times in their own time zone. A visitor in another zone is told which zone the times are in.
- **Clock** (the block): 24 hours, or 12 hours with am and pm. 24 hours is the default in every language.
- **The week starts** (the block): Monday or Sunday, or «Auto» for what the site's language uses.

## The event card

A press on an event opens its card over the calendar: the date and time, the place, the picture, the whole description, and the Join and Sign up buttons. The page can be scrolled as usual, and Escape, the close button or a press outside the card closes it.

**Add to calendar** in the card gives the visitor the event in their own calendar: to Google Calendar, or as a file for Apple Calendar, Outlook and the others. With «Show subscribe button» on it also offers the whole calendar as a subscription. Untick «Show Add to calendar» under Content to leave it out of the cards.

In the editor, the first press on a calendar selects it, and a press on one of its events opens the card. Its words («When», «Where», «Add to calendar») are then changed by clicking them, as in the calendar itself.

**Show subscribe button** puts a **Subscribe** button under the calendar, so visitors can follow the whole calendar in their own app.

**Mark repeating events** writes «Repeats» on an event that repeats, in the calendar and in its pop-up.

## Search engines

With **Tell search engines about the events** on (it is on unless you switch it off), the published page describes the events the calendar shows in a form search engines read: the name, the time, the place, a meeting link, and whether the event is cancelled. A search engine can then show an event with its date and place. Whether it does is up to the search engine.

Give every event a place with an address. An event without one is the kind search engines leave out most often.

## Phone, keyboard and print

- **On a phone, and wherever a calendar is narrower than 540 px** (a narrow column of a wide page), the designs with seven columns change: the days of a week stand under each other, and in a month every day is a button with a dot per event; a press lists that day's events. A design with a panel or an aside beside it lays them under each other when the calendar is narrower than 600 px. The calendar decides by its own width, so dragging it narrower in the editor shows the change at once.
- **A design that cannot be read on a phone** (Table and Heatmap) switches into the phone design there: one stacked list in the design's colours, with the date, time, title, place and sign-up of each event. It is on by default; untick «Phone design» in Content to show the design as it is. The other designs read as they are or lay their columns under each other.
- **With a keyboard** a month or a week is one stop for the Tab key. The arrow keys move between the days, Home and End go to the ends of the week, and PageUp and PageDown change the month or the week. Enter opens an event.
- **On paper** the design and the buttons are left out, and the events are printed as a plain list.

## Privacy

- **The visitor's browser never contacts your calendar service.** The site fetches the calendar itself and hands it to the page, and the events' pictures the same way.
- **A map, a meeting or a sign-up page is contacted only when the visitor presses its link.**
- **What is in a public calendar is public.** Do not put names, phone numbers or private notes in the events of a calendar the site shows.

## What the calendar cannot do

The block shows a calendar kept somewhere else, so three things are out of its reach:

- **Sign-up with a number of places and a waiting list.** Use a form or an event service, and put its link in the event.
- **Ticket sales.** The same: link to the service that sells them.
- **A map with all events on it.**

A calendar that needs a login cannot be shown either.
