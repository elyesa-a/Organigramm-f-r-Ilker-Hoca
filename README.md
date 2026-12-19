# HAYAT – Organisationsplattform für İlker Hocam

Interne Web-Plattform zur zentralen Übersicht und Verwaltung aller Verantwortungsbereiche
von İlker Hocam in der **Hicret Camii** und der **EduLern gGmbH**. Die Oberfläche ist
vollständig auf Türkisch.

## Funktionen (Version 0.1)

| Bereich | Inhalt |
| --- | --- |
| **Ana Sayfa** | Dashboard: Bugünkü Programlar, Yaklaşan Etkinlikler, Açık Görevler, Son Güncellemeler, Schnellzugriff auf das Organigramm |
| **Organizasyon Şeması** | Vollständige Hierarchie (52 Bereiche), auf-/zuklappbar, Suche, Kennzahlen je Bereich |
| **Detailansicht** (`/alan/:id`) | Etkinlikler · Görevler · Belgeler · Notlar · Bilgiler – anlegen, bearbeiten, löschen; optional inkl. Unterbereiche |
| **Takvim** | Monatsansicht (Desktop mit Terminen, Smartphone mit Punkten + Tagesliste), Filter nach Organisation |
| **Yönetim** | Zwei Nutzer (beide Lese- und Schreibrechte), Datensicherung (JSON Export/Import), Beispieldaten, Systemstatus |

Responsive für Desktop, Tablet und Smartphone; auf dem Smartphone ist alles ohne
horizontales Scrollen erreichbar, Bedienelemente sind mindestens 44 px groß.

## Entwicklung

```bash
npm install
npm run dev       # lokale Entwicklung
npm run build     # Typprüfung + Produktionsbuild nach dist/
npm run preview   # Build lokal ansehen
```

Der Build ist statisch (Hash-Routing, relative Pfade) und kann auf jedem Webspace
oder GitHub Pages betrieben werden.

## Architektur

```
src/
  data/orgStructure.ts   Organisationsstruktur (stabile IDs = spätere Fremdschlüssel)
  data/seed.ts           Beispieldaten und die zwei Nutzer
  types.ts               Datenmodell (Area, EventItem, TaskItem, DocumentItem, NoteItem, InfoItem, ActivityEntry, User)
  services/
    repository.ts        Interface DataRepository – einzige Schnittstelle der UI zu Daten
    localRepository.ts   V1: Speicherung im Browser (localStorage)
    apiRepository.ts     Vorbereitet: REST-Anbindung für eine Datenbank
    auth.ts              Interface AuthService + LocalAuthService (Nutzerauswahl ohne Passwort)
    index.ts             Auswahl der Implementierung über VITE_DATA_BACKEND
  context/               React-Kontexte für Daten und Anmeldung
  components/, pages/    Oberfläche
  styles/global.css      Gestaltungssystem (Farben je Organisation über CSS-Variablen)
```

### Nächste Schritte: Datenbank, Login, dauerhafte Speicherung

1. **Datenbank/API** bereitstellen (z. B. Supabase/PostgreSQL oder eigener Server) mit den
   Endpunkten, die in `src/services/apiRepository.ts` dokumentiert sind.
2. `.env` anlegen (siehe `.env.example`): `VITE_DATA_BACKEND=api`, `VITE_API_URL=…`.
3. **Authentifizierung**: `LocalAuthService` durch einen echten Anbieter ersetzen, der
   `AuthService` erfüllt und ein Token für die API liefert.
4. **Dateiupload** für Belgeler (derzeit Titel + Link).

Bis dahin liegen die Daten nur im Browser des jeweiligen Geräts. Unter *Yönetim* lässt
sich ein JSON-Backup herunterladen und auf einem anderen Gerät wieder einspielen.
