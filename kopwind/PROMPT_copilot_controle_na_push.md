# Prompt voor Claude Copilot: controle na de push van 14 december 2026 (alleen lezen)

Gemaakt 14 december 2026. Gebruik deze prompt pas nadat Martijn de drie repo's heeft gepusht: Kopwind (kanhetvandaag v3.41.0 "Bora"), naardefensie (ronde 60 en 61) en zurtruppe (ronde 58 en 59), en nadat Vercel alle drie de deployments heeft afgerond (meestal binnen tien minuten). Plak alles vanaf de streep in Claude in Chrome, ingelogd op Vercel.

Waarom: kanhetvandaag zat boven de Hobby-grens van 200.000 ISR Writes en de OG-afbeelding per check gaf bij elke aanroep een fout. Versie 3.41.0 lost beide op. naardefensie en zurtruppe hebben sinds deze rondes een echte 404-status in plaats van een vangnet. Deze controle laat zien of alles live goed staat en of er nog ergens foutmeldingen zijn.

---

Je controleert drie Vercel-projecten en drie live sites, en levert wat je ziet letterlijk aan. Je verandert niets.

## Wat je niet doet

- Niets veranderen: geen redeploy, geen rollback, geen instellingen, geen omgevingsvariabelen, geen domeinen, geen upgrade of proefperiode, geen Spend Management, geen projecten pauzeren of verwijderen.
- Geen waarden van omgevingsvariabelen, API-sleutels, tokens of geheimen lezen of overnemen. Staat er in een logregel iets dat op een sleutel of token lijkt, vervang het dan door [weggelaten].
- Niet samenvatten en niet schatten. Staat iets er niet, schrijf "geen gegevens". Lukt een stap niet, schrijf in één regel wat je zag en ga door.

## Werkwijze

- Doe de hele taak in één doorloop, zonder tussenvragen. Wacht nergens op bevestiging.
- Werk in één nieuw tabblad en sluit het aan het eind.
- Neem teksten, getallen, statussen en foutmeldingen letterlijk over.
- Verifieer binnen deze taak, zie onderdeel 6. Schrijf nooit dat iets later nog gecontroleerd wordt of dat een volgende run het zal bevestigen.

## 1. Deployments

Voor de projecten kanhetvandaag, naardefensie en zurtruppede:

- De laatste productiedeployment: status (bijvoorbeeld Ready of Error), tijdstip, commitbericht en commit-hash.
- Is de status niet Ready: de laatste 40 regels van het buildlog, letterlijk.
- Bij kanhetvandaag ook: zoek in het buildlog naar de regel met "Generating static pages" en neem die over, en neem elke regel over met "warn" of "Error".

## 2. kanhetvandaag live

Open elk adres hieronder in het tabblad en noteer per adres of de pagina laadt en wat er gevraagd wordt:

1. https://www.kanhetvandaag.nl/terrasweer/amsterdam : staat er direct onder de kop een blok met een tekst die begint met "Berekend op"? Neem die zin letterlijk over.
2. https://www.kanhetvandaag.nl/terrasweer/zwolle : laadt de pagina, en werkt de check op de pagina (er verschijnt een oordeel na een paar seconden)? Een blok "Berekend op" hoort hier niet te staan; noteer of het er wel of niet staat.
3. https://www.kanhetvandaag.nl/terrasweer/opengraph-image : verschijnt er een afbeelding met de vraag van de check in gele letters? Ja of nee, en wat er staat.
4. https://www.kanhetvandaag.nl/hoeveel-dagen-tot-kerst : het aantal dagen dat de pagina noemt, en de datum van vandaag.
5. https://www.kanhetvandaag.nl/welke-week-is-het : het weeknummer dat de pagina noemt.
6. https://www.kanhetvandaag.nl/changelog : staat bovenaan versie 3.41.0 met de naam Bora?

## 3. kanhetvandaag in Vercel

- Observability, Functions, periode zoals Vercel die toont (noteer de periode): de totale Invocations en Error Rate, en elke route met een Error Rate boven 0 procent met Invocations en Error Rate. Staat /[tool]/opengraph-image er nog in, noteer dat.
- Observability, Logs (of Runtime Logs), filter op niveau Error, periode sinds de nieuwe deployment: per foutmelding de route, het tijdstip en de tekst van de melding, maximaal 15. Geen fouten: schrijf dat.
- Observability, ISR (tabblad Overview of Paths, wat er is), periode zoals Vercel die toont: Read Units, Write Units en "Time-based Revalidations".
- Usage van het team: ISR Writes en de limiet, letterlijk, en de waarde voor kanhetvandaag als er een uitsplitsing per project is.

## 4. naardefensie en zurtruppe live

Noteer per adres of het laadt en, waar gevraagd, wat je ziet:

1. https://naardefensie.nl/voor-ouders en https://zurtruppe.de/fuer-eltern : laadt de pagina met een kop?
2. https://naardefensie.nl/bestaat-niet-test en https://zurtruppe.de/gibt-es-nicht-test : verschijnt de pagina "niet gevonden" van de site zelf? Noteer wat je op de pagina ziet.
3. https://naardefensie.nl/wachtlijst : op welk adres kom je uit?
4. https://naardefensie.nl/luchtverkeersleiding : staat in de tekst dat de radarverkeersleiding op 25 november 2026 naar LVNL is overgegaan?

## 5. reeks: de dagelijkse melding

In het project reeks faalde de functie /api/push/dagelijks bij de laatste run. Alleen lezen:

- Observability, Logs, filter op /api/push/dagelijks: van de laatste drie aanroepen het tijdstip, de statuscode en de tekst van de foutmelding, letterlijk (geheimen vervangen door [weggelaten]).
- Settings, Environment Variables: alleen de namen, en of CRON_SECRET en de VAPID-namen erbij staan.

## 6. Controle binnen deze taak

- Open aan het eind de deploymentpagina van kanhetvandaag opnieuw en controleer of de status nog dezelfde is.
- Open adres 2.1 opnieuw en controleer of de zin "Berekend op" hetzelfde is of een nieuwer tijdstip heeft.
- Zet onder het verslag "Gecontroleerd" met wat je opnieuw opende en of het klopte, en "Niet gelukt" met elk onderdeel dat niet lukte en de reden.

## Vorm

Markdown, kop per onderdeel, tabellen voor lijsten. Geen inleiding, geen conclusie, geen advies.
