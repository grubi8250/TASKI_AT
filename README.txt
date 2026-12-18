SPAREPARTS 2.0 — Offline-PWA v0.3

ENTHALTEN
- Eigene dunkle Oberfläche mit den sechs Original-Kategorien.
- Fiktive Testmaschine (keine Herstellerdaten).
- Lokaler Import von ZIP-Maschinenpaketen des SpareParts Chrome-Exporters 0.4.
- Interaktive SVG- und Raster-Hotspots, Zoom, Liste und Artikel-Auswahl.
- Eigenständige WebGL2-3D-Darstellung, Drehen, Zoomen, Auswahl, Ausblenden/Zurücksetzen.
- Merkliste, PDF-Datei, Kopieren und Sicherung für Merkliste/Artikelnummern.
- Lokaler Bearbeitungsmodus (Bestätigung mit ÄNDERN, 10 Minuten; kein Login/Passwort).
  Originalnummern und Originalverknüpfungen bleiben gespeichert.

INSTALLATION
1. ZIP entpacken; alle Dateien aus dem Ordner SpareParts_2.0 in ein neues GitHub-Repository
   auf die oberste Ebene hochladen. KEINE Original-Katalogdaten hochladen.
2. Settings > Pages > Deploy from a branch > main > / (root) > Save.
3. GitHub zeigt den Link nach dem Bereitstellen in Settings > Pages an.
4. iPhone: URL in Safari öffnen > Teilen > Zum Home-Bildschirm.
   Android: URL in Chrome öffnen > Menü > App installieren / Zum Startbildschirm hinzufügen.
5. App einmal vollständig online laden; auf „Offline bereit“ warten.
6. Verwaltung öffnen, Testmaschine ausprobieren oder nach vorliegender Freigabe ein
   Maschinen-ZIP lokal auswählen. Das ZIP wird NICHT auf GitHub oder andere Server geladen.
7. Flugmodus aktivieren und App erneut öffnen, um Offline-Funktion zu testen.

IMPORT
Die erlaubten Maschinenpakete werden vollständig lokal in IndexedDB gespeichert.
Zum erneuten Import derselben Maschine die Ersatzabfrage bestätigen. Neue Maschinen
können jederzeit hinzugefügt und in die gewählte Kategorie einsortiert werden.
Eine Sicherung enthält nur Änderungen und Merkliste, keine Modelle/Zeichnungen.
Original-ZIP-Dateien aufheben. Speicher kann je nach Browser/OS gelöscht werden.
Import funktioniert je Gerät getrennt; keine automatische Cloud-Synchronisierung.

STATUS / EINSCHRÄNKUNGEN
Erster eigenständiger PWA-Prototyp; die echte Quanos-Datei wird hier nicht gebündelt,
weil keine Firmenfreigabe vorliegt. Vor Verwendung der Originaldaten die erforderliche
Freigabe einholen. Die fiktive Testmaschine ist nur ein Funktionsbeispiel.
WebGL2 nötig; falls 3D nicht unterstützt wird, 2D verwenden. Mehrere Medien je Baugruppe:
aktuell wird jeweils die erste SVG/3D-Datei bevorzugt. Unklare Modellpuffer werden nicht geraten.
Bei komplexen Modellen können Mobilgeräte an Speicher-/Leistungsgrenzen stoßen.
Keine echte App-Store-App; keine Bestellung oder Live-Serververbindung. 
Die Bedienung muss noch auf iOS und Android mit realen Geräten geprüft werden.

NEU IN VERSION 0.2
- Sechs Hauptkategorien wie im bereitgestellten Quanos-Screenshot. Bekannte
  Reihenfolgen innerhalb Einscheiben- und Scheuersaugmaschinen übernommen.
- Modellreihen und Unterordner werden erst bei importierten Maschinen angezeigt.
- Versionen (z.B. 900_2 und 900_1) bleiben separate Kataloge; _2 vor _1.
- Mehrfachauswahl im Dateiauswahldialog. Die ZIP-Dateien werden nacheinander
  geprüft und lokal gespeichert; Fehler werden je Datei angezeigt.
- Exporter 0.5 speichert Hauptkategorie und Ordnerpfad. Ältere Pakete (0.4) werden
  bei bekannten Katalognamen automatisch eingeordnet; sonst manuelle Auswahl.
- Manuelle Einordnung jederzeit unter Verwaltung > Einordnung ändern.
- Unbekannte Unterkategorien werden alphabetisch sortiert, bis die Originalreihenfolge
  bekannt ist. Die Quanos-Kategorien wurden anhand der bereitgestellten Bilder umgesetzt,
  nicht durch Abrufen des Katalogs.
- Update auf demselben GitHub-Pages-Link: alle Dateien dieses Pakets in dieselbe
  Repository-Wurzel hochladen und ersetzen. Neue taxonomy.js NICHT vergessen.
  App einmal schließen und erneut öffnen (ggf. nochmals aktualisieren). Lokale
  Browser-/App-Daten NICHT löschen. Datenbank und Schlüssel bleiben unverändert.
  Vor einem Update Original-ZIPs und Merkliste/Artikelnummernsicherung aufheben.

NEU IN VERSION 0.3
- Originale Übersichtsbilder aus lokal importierten Exporter-0.6-Paketen:
  Hauptkategorie, Modellreihe, Modellordner, einzelne Version und optional Baugruppe.
- Bilder werden lokal in der bestehenden IndexedDB gespeichert; kein Bildabruf
  vom Hersteller und kein Upload. Eine passende Kategorie-/Ordneraufnahme kann
  von mehreren installierten Maschinen gemeinsam angezeigt werden.
- Fehlende Bilder werden nicht durch erfundene Fotos ersetzt. Ältere Pakete
  bleiben verwendbar. Um Originalbilder zu ergänzen, neues Paket derselben
  Maschine importieren und Ersetzen bestätigen. Neue Pakete vorher sichern.
- Kategorie-/Ordnerbilder sind an den ursprünglichen Pfad gebunden, auch bei
  einer späteren manuellen Umordnung. Maschinenversion-/Baugruppenbilder
  bleiben bei derselben Maschine.
- Bildzuordnung und ZIP-Import mit künstlichen Testbildern geprüft.
  Live-Katalog und echte iOS-/Android-Geräte wurden nicht getestet.
- Update: alle Dateien dieses ZIPs in die gleiche GitHub-Repository-Wurzel
  hochladen/ersetzen. Keine Maschinenpakete dort hochladen.
