# Sicherheit & Datenschutz – Zenomix HR Platform

Dieses Dokument beschreibt die umgesetzten Maßnahmen sowie die Punkte, die vor
einem Produktivbetrieb **zwingend** noch serverseitig ergänzt werden müssen.

---

## ⚠️ Die wichtigste Einschränkung zuerst

Diese Anwendung ist derzeit eine **reine Frontend-Anwendung**. Alle Daten liegen
im Arbeitsspeicher des Browsers (`mockData.ts`).

Das bedeutet:

| Maßnahme im Frontend | Schützt die Oberfläche | Schützt die Daten |
| --- | --- | --- |
| Rollenprüfung (RBAC) | ✅ | ❌ |
| Feldmaskierung (IBAN, SV-Nr.) | ✅ | ❌ |
| Automatische Abmeldung | ✅ | teilweise |
| Anmeldesperre nach Fehlversuchen | ✅ | ❌ |

**Jeder Client-Code ist manipulierbar.** Ein Browser-Debugger hebelt jede
Frontend-Prüfung in Sekunden aus. Die hier umgesetzten Maßnahmen sind eine
notwendige, aber **nicht hinreichende** Schicht. Sobald echte Beschäftigtendaten
verarbeitet werden, muss jede Prüfung **serverseitig wiederholt** werden.

---

## 1. Umgesetzt in dieser Version

### 1.1 Externe Schriften entfernt (Abmahnrisiko beseitigt)

`index.html` lud Schriften von `fonts.googleapis.com`. Das überträgt bei jedem
Seitenaufruf die IP-Adresse der Beschäftigten an Google in die USA – ohne
Einwilligung und ohne Rechtsgrundlage.

Das **LG München I** hat das mit Urteil vom 20.01.2022 (Az. 3 O 17493/20) als
DSGVO-Verstoß gewertet und Schadenersatz zugesprochen. Seitdem gibt es dazu eine
anhaltende Abmahnwelle.

→ CDN entfernt, aktuell greifen Systemschriften.

**Schriften lokal einbinden** (empfohlen für einheitliches Erscheinungsbild):

```bash
mkdir -p public/fonts
# Inter und Tajawal von https://fonts.google.com herunterladen (SIL Open Font License)
# Die .woff2-Dateien nach public/fonts/ legen
```

Anschließend in `src/index.css` ganz oben ergänzen:

```css
@font-face {
  font-family: "Inter";
  src: url("/fonts/Inter-Variable.woff2") format("woff2-variations");
  font-weight: 300 800;
  font-display: swap;
}
@font-face {
  font-family: "Tajawal";
  src: url("/fonts/Tajawal-Regular.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
```

### 1.2 Externe Profilbilder entfernt

Die Avatare wurden von `images.unsplash.com` geladen – dieselbe Problematik wie
bei den Schriften. Sie werden jetzt lokal als SVG-Initialen erzeugt
(`src/utils/avatar.ts`). Die Content-Security-Policy erlaubt entsprechend keine
externen Bildquellen mehr (`img-src 'self' data: blob:`).

Damit stellt die Anwendung **keine einzige Anfrage an einen Drittanbieter** mehr.

### 1.3 Zugriffskontrolle (Art. 32 DSGVO)

- Rollenmodell in `src/routes.ts`: jede Route deklariert ihre zulässigen Rollen.
- Bereiche, für die keine Berechtigung besteht, werden **gar nicht erst in der
  Navigation angezeigt** – und beim direkten Aufruf über die URL abgefangen.
- Feldbezogene Maskierung in `src/security/privacy.ts`: ein Manager sieht keine
  IBAN, ein Kollege keine Sozialversicherungsnummer. Eigene Daten bleiben immer
  einsehbar (Art. 15 DSGVO).

### 1.4 Sitzungsverwaltung

- Automatische Abmeldung nach **15 Minuten Inaktivität**, mit Vorwarnung.
- Absolute Sitzungsdauer **8 Stunden**.
- Sitzungsdaten in `sessionStorage`, nicht in `localStorage` – sie überleben das
  Schließen des Browsers nicht.
- Sperre nach **5 Fehlversuchen** für 5 Minuten.
- Generische Fehlermeldungen: verraten nicht, ob eine E-Mail-Adresse existiert
  (User Enumeration).

### 1.5 Einwilligungen (Art. 6, 7 DSGVO)

- Granular pro Zweck, nicht pauschal.
- Keine vorangekreuzten Kästchen (EuGH C-673/17 – Planet49).
- "Nur notwendige" ist genauso prominent wie "Alle akzeptieren" – kein Dark
  Pattern, entsprechend den Vorgaben der Datenschutzkonferenz.
- Widerruf jederzeit unter *Datenschutz → Einwilligungen*.
- Version der Erklärung wird mitgespeichert (Nachweispflicht Art. 7 Abs. 1).

### 1.6 Standortdaten

Der ursprüngliche Code hatte hier ein ernstes Problem: Wenn die Standortabfrage
scheiterte, wurde stillschweigend die Firmenadresse eingesetzt **und
`verified: true` gesetzt**. Das ist faktisch eine Falschangabe in einem
Arbeitszeitnachweis.

Jetzt:

- Ohne Einwilligung wird die Geolocation-API **gar nicht aufgerufen**.
- Koordinaten werden auf 3 Nachkommastellen gerundet (~110-Meter-Raster) →
  Verifikation "war am Einsatzort" bleibt möglich, ein Bewegungsprofil nicht.
- Schlägt die Abfrage fehl, wird das ehrlich als "nicht erfasst" gespeichert.
- Geofence-Abgleich meldet ein echtes Ergebnis statt eines geschönten.

> **Betriebsrat beachten:** Die Einführung technischer Einrichtungen zur
> Verhaltens- oder Leistungskontrolle ist nach **§ 87 Abs. 1 Nr. 6 BetrVG**
> mitbestimmungspflichtig. Ohne Betriebsvereinbarung darf die Standorterfassung
> nicht aktiviert werden, auch nicht mit Einwilligung der Beschäftigten.

### 1.7 Eingabebereinigung

`src/security/sanitize.ts`:

- Entfernt Steuerzeichen und **bidirektionale Override-Zeichen**
  (Trojan-Source-Angriffe, CVE-2021-42574).
- Blockiert `javascript:`- und `data:`-URLs.
- Verhindert Pfad-Traversal in Dateinamen.
- IBAN-Prüfung inkl. Mod-97-Prüfsumme nach ISO 13616.

### 1.8 CSV-Formel-Injection

Alle Exporte (Zeiterfassung, Audit-Protokoll) neutralisieren Zellen, die mit
`=`, `+`, `-` oder `@` beginnen. Ohne diesen Schutz führt Excel den Inhalt als
Formel aus – ein bekannter Angriffsweg, um über einen manipulierten
Mitarbeiternamen Befehle auf dem Rechner der Personalabteilung auszuführen.

### 1.9 Protokollierung (Art. 30, 32 DSGVO)

`src/security/audit.ts` erfasst Anmeldungen, Fehlversuche, Rollenwechsel,
Zugriffe auf sensible Bereiche, Exporte und Einwilligungsänderungen – jeweils mit
Rechtsgrundlage. Einsehbar unter *Protokoll*, exportierbar als CSV.

### 1.10 Content-Security-Policy

Gesetzt in `index.html` und als Header im Vite-Dev-/Preview-Server.
`script-src` bleibt auf `'self'` – es gibt bewusst **kein** Inline-Skript.
Die Anwendung des Farbschemas erfolgt als erste Anweisung in `main.tsx` statt
als Inline-Skript, weil letzteres einen SHA-256-Hash in der CSP erfordert
hätte, der bei jeder Änderung am Skript lautlos bricht.

---

## 2. Vor dem Produktivbetrieb zwingend erforderlich

### 2.1 Backend mit echter Authentifizierung

```
Empfohlen: OpenID Connect über Keycloak (EU-Hosting, quelloffen)
```

- Passwort-Hashing mit **Argon2id** (niemals im Frontend).
- Sitzungs-Cookies: `httpOnly`, `Secure`, `SameSite=Strict`.
- **MFA/2FA** gemäß BSI-Grundschutz ORP.4.A3.
- Autorisierung bei **jedem** API-Aufruf erneut prüfen – nicht nur im UI.
- Mandantentrennung auf Datenbankebene (Row Level Security in PostgreSQL).

### 2.2 HTTP-Header am Webserver

`X-Frame-Options` und HSTS wirken als Meta-Tag **nicht**. Beispiel für nginx:

```nginx
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(self), camera=(), microphone=()" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'" always;
```

### 2.3 Revisionssichere Protokollierung

Das Client-Protokoll ist manipulierbar. Serverseitig nötig: append-only Tabelle
mit Datenbank-Triggern gegen `UPDATE`/`DELETE`, getrennte Aufbewahrung,
Löschung nach Fristablauf.

### 2.4 Entgeltabrechnung

Die Funktion `calculateGermanPayroll` ist ein **Näherungsmodell für die
Oberfläche**. Korrigiert wurden zwar mehrere echte Rechenfehler
(Beitragsbemessungsgrenzen fehlten, Soli-Freigrenze falsch angesetzt,
Kinderlosenzuschlag fehlte, erfundene Arbeitgeberpauschale), aber:

> **Niemals produktiv zur Lohnzahlung verwenden.** Eine rechtsverbindliche
> Abrechnung erfordert ein nach **§ 28b SGB IV** zertifiziertes Verfahren
> (ITSG-Zertifizierung) mit den amtlichen Programmablaufplänen des BMF sowie
> Anbindung an ELSTER und das Meldeverfahren der Sozialversicherung.

Empfehlung: Anbindung an ein bestehendes System (DATEV, Lexware, Personio).

### 2.5 Aufbewahrung und Löschung

Aktuell sind die Fristen in `src/security/policy.ts` nur dokumentiert. Ein
automatisierter Löschlauf muss serverseitig implementiert werden:

| Datenart | Frist | Grundlage |
| --- | --- | --- |
| Zeiterfassung | 2 Jahre | § 16 Abs. 2 ArbZG |
| Lohnunterlagen | 6 Jahre | § 257 HGB, GoBD |
| Bewerberdaten | 6 Monate | AGG-Klagefrist |
| Zugriffsprotokoll | 12 Monate | Art. 32 DSGVO |

### 2.6 Weitere organisatorische Pflichten

- **Verzeichnis von Verarbeitungstätigkeiten** (Art. 30) vollständig führen –
  die Anwendung zeigt nur einen Auszug.
- **Datenschutz-Folgenabschätzung** (Art. 35): bei systematischer Überwachung von
  Beschäftigten erforderlich.
- **AV-Verträge** (Art. 28) mit Hosting-Anbieter und allen Dienstleistern.
- **Betriebsvereinbarung** mit dem Betriebsrat (§ 87 BetrVG).
- **Impressum** in `LegalView.tsx` mit echten Registerdaten befüllen – die
  aktuellen Angaben sind Platzhalter, ein fehlerhaftes Impressum nach § 5 DDG
  ist abmahnfähig.
- **Meldeprozess für Datenpannen** (Art. 33): 72-Stunden-Frist.

---

## 3. Demo-Zugangsdaten

Diese existieren nur in der Demo und liegen im Client-Bundle – deshalb sind sie
bewusst offen dokumentiert:

| Rolle | E-Mail | Passwort |
| --- | --- | --- |
| Admin | `admin@zenomix.de` | `Zenomix#Demo2026` |
| Manager | `manager@zenomix.de` | `Zenomix#Demo2026` |
| Buchhalter | `buchhaltung@zenomix.de` | `Zenomix#Demo2026` |
| Mitarbeiter | `mitarbeiter@zenomix.de` | `Zenomix#Demo2026` |

**Vor dem Produktivbetrieb ersatzlos entfernen** (`src/context/AuthContext.tsx`).

---

## 4. Rechtsgrundlagen im Überblick

| Norm | Betrifft |
| --- | --- |
| Art. 5 DSGVO | Datenminimierung, Speicherbegrenzung |
| Art. 6, 7 DSGVO | Rechtsgrundlage, Einwilligung |
| Art. 25 DSGVO | Datenschutz durch Voreinstellung |
| Art. 30 DSGVO | Verarbeitungsverzeichnis |
| Art. 32 DSGVO | Zugriffskontrolle, Protokollierung |
| Art. 33 DSGVO | Meldung von Datenpannen |
| § 26 BDSG | Beschäftigtendatenschutz |
| § 87 Abs. 1 Nr. 6 BetrVG | Mitbestimmung bei technischer Überwachung |
| §§ 3–5, 16 ArbZG | Höchstarbeitszeit, Pausen, Ruhezeit, Aufzeichnung |
| § 5 DDG | Impressumspflicht |
| § 257 HGB, § 147 AO | Aufbewahrungsfristen |
| EuGH C-55/18 | Pflicht zur Arbeitszeiterfassung |
| BAG 1 ABR 22/21 | Umsetzung in deutsches Recht |
| LG München I 3 O 17493/20 | Google Fonts als DSGVO-Verstoß |

---

*Dieses Dokument ist eine technische Zusammenfassung und ersetzt keine
Rechtsberatung. Vor dem Livegang durch eine Fachanwältin oder einen Fachanwalt
für IT-Recht prüfen lassen.*
