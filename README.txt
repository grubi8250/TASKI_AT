SPAREPARTS 2.0 — Offline-PWA v0.4.23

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


NEU IN VERSION 0.4
- Das ursprüngliche orange TASKI-App-Symbol aus der ersten SpareParts-App
  wurde wiederverwendet. Für Android gibt es zusätzlich ein maskierbares Symbol.
  Hinweis: Die App bleibt ein privater, nicht offizieller Prototyp. Ein bereits
  installiertes Home-Bildschirm-Symbol kann je nach Betriebssystem zunächst
  unverändert bleiben.
- Die Oberfläche verwendet eine responsive Darstellung ohne eigenen Seitenzoom.
  Pinch, Verschieben und Zoomtasten für die 2D-Zeichnung bzw. das 3D-Modell
  bleiben verfügbar. Betriebssystem-/Browser-Barrierefreiheitszoom kann weiterhin
  zulässig sein. Unterschiedliche Displaygrößen und Querformat werden unterstützt.
- Zeichnungen werden in den verfügbaren Bildbereich eingepasst. Bei SVG werden
  übermäßige freie Seitenränder, soweit zuverlässig bestimmbar, automatisch
  verkleinert. Originalkoordinaten und Verknüpfungen bleiben unverändert.
- Unterbaugruppen: Auswahl des verknüpften Artikels in 2D, 3D oder Liste zeigt
  zunächst den kompletten Artikel (Zur Merkliste/Kopieren), anschließend die
  zugehörigen Unterbaugruppen bzw. deren Einzelteile. Ein Zurück-Button führt
  zur übergeordneten Ebene. Nicht eindeutig zugeordnete Unterbaugruppen bleiben
  als „Weitere Baugruppen“ erreichbar. Die Zuordnung benutzt zuerst den
  vorhandenen Katalog-Knoten, andernfalls die einmalig vorkommende, exakt
  passende Originalartikelnummer im Namen der Unterbaugruppe (keine Schätzung).
- Ist ein 3D-Modell vorhanden, wird 3D standardmäßig geöffnet. Bei Ladefehler
  wird, wenn verfügbar, automatisch 2D angezeigt. Manueller Wechsel bleibt.
- Die Merkliste hat für jede Position „Nr. kopieren“. Es wird nur die aktuell
  gültige Artikelnummer in die Zwischenablage kopiert (auch nach Änderung).
  Die bisherigen Funktionen PDF, gesamte Liste kopieren und Mengen bleiben.
- Die fiktive Testmaschine enthält eine zusätzliche Unterbaugruppe zum Testen.

UPDATE
Alle Dateien aus dem Ordner SpareParts_2.0 in dieselbe GitHub-Repository-Wurzel
hochladen/ersetzen. Keine Original-Katalogpakete in GitHub hochladen.
Chrome-Exporter 0.6 kann unverändert weiterverwendet werden.
App online vollständig öffnen, danach schließen und erneut öffnen. In der
Verwaltung steht Version 0.4. Wenn das alte Symbol angezeigt wird, kann die
App-Plattform ihr Icon zwischenspeichern. Vor einem eventuellen Neuinstallieren
die Original-Maschinen-ZIPs aufheben und unter Verwaltung die Änderungen/
Merkliste sichern. App-/Browser-Daten nicht löschen; der lokale Datenbestand
kann bei einer Neuinstallation verloren gehen.
Die bestehende IndexedDB und die localStorage-Schlüssel bleiben identisch;
ein Update am selben Ursprung sollte importierte Maschinen und persönliche
Daten erhalten.

TEST
Die Navigations-, 3D-Standard/Fallback-, Kopier-, Bild-/ZIP-Importlogik und
SVG-Einpassungsberechnung wurden mit synthetischen Testdaten in einem
simulierten Browser getestet. Keine aktuelle WebGL-/Safari-/Android-
Geräteprüfung oder Prüfung mit einem echten Quanos-Maschinenpaket in dieser
Version. Bei unbekannten SVG-Strukturen kann weiterhin manuelles Zoomen
erforderlich sein. Original-Maschinenpakete sind nicht enthalten.


KORREKTUR VERSION 0.4.1
- Die Maschinenstartseite ist wieder wie v0.3: Maschinenbild (wenn vorhanden)
  und Liste der Hauptbaugruppen. Auf dieser Seite wird keine 2D-/3D-Zeichnung
  automatisch geöffnet.
- Erst nach Auswahl einer Hauptbaugruppe wird die Zeichnung/3D-Ansicht
  angezeigt. 3D bleibt bevorzugt, sofern vorhanden.
- Alle Unterbaugruppen innerhalb einer Baugruppe sind im standardmäßig
  geschlossenen Feld „Unterbaugruppen“ direkt unter der Zeichnung erreichbar.
  Auch tiefer verschachtelte Gruppen können direkt ausgewählt werden.
  Die Reihenfolge und die Original-Katalogstruktur bleiben erhalten.
  Die Artikeldetails und Ersatzteilliste bleiben unabhängig davon.
- Die Einpassung versucht zusätzlich, leere Ränder zu erkennen. Über
  „Gesamtansicht“ ist jederzeit die unveränderte Gesamtzeichnung erreichbar.
- Das App-Symbol entspricht pixelgenau dem orangefarbenen TASKI-Logo der
  ersten Version. Für iOS ist ein neues, explizites 180-Pixel-Symbol hinterlegt.
  Ein bereits installiertes Symbol kann weiterhin von iOS zwischengespeichert
  sein. Bei erneutem Hinzufügen zum Home-Bildschirm kann die neue Grafik
  übernommen werden; vor einem Entfernen der alten Installation unbedingt
  die persönlichen Daten sichern und die Maschinen-ZIPs aufheben.
- Import-Datenbank, Exporter 0.6 und bisherige Funktionen bleiben kompatibel.
- Geprüft mit synthetischen Testdaten: Startseite auch bei vorhandener
  Wurzelzeichnung, geschlossenes Feld unter der Zeichnung, direkter Sprung
  in tiefe Untergruppen, Zurück, 3D-Fallback, Kopieren und Import.
  Die reale Darstellung auf iPhone/Android und Quanos-Daten ist noch zu testen.


KORREKTUR VERSION 0.4.2
- Maschinenstartseite ausschließlich Hauptbaugruppenliste (kein Gesamtmodell,
  kein großes Übersichtsbild). Bilder auf den Katalogkarten bleiben erhalten.
- Jede Baugruppe öffnet ausschließlich ihren eigenen importierten Datensatz.
  Eine identische Wurzelzeichnung bzw. ein identisches Wurzelmodell wird nicht
  als Baugruppenansicht verwendet. Wenn eine eigene Datei fehlt, wird dies
  angezeigt, statt eine Maschinenübersicht als Ersatz zu verwenden.
- Unterbaugruppen auswählen: geschlossenes Aufklappfeld direkt unter der
  Zeichnung mit allen nachgeordneten Ebenen in Katalogreihenfolge.
- Aktualisierung des Offline-Caches auf v0.4.2, damit alte App-Dateien nicht
  mehr mit dem neuen Stand vermischt werden. Alle Dateien in dasselbe
  Repository hochladen. Unter Verwaltung Version 0.4.2 kontrollieren.
- Datenbank und persönliche Speicher-Schlüssel bleiben unverändert.
  Maschinen-ZIPs müssen bei einem normalen Update nicht erneut importiert werden.
- Originaldaten werden nicht mitgeliefert.


NEU IN VERSION 0.4.3
- Ausgewähltes Ersatzteil zeigt die verbaute Menge laut importierter
  Ersatzteilliste, unabhängig von der Merkliste. PC wird als Stück, M als m
  dargestellt. Dezimalmengen bleiben erhalten; fehlende Werte werden als
  nicht angegeben ausgewiesen.
- Bedienoberfläche ca. 85 % der bisherigen Größe: Schrift, Abstände,
  Schaltflächen und Listen kompakter. Eingabefelder bleiben bei 16 px,
  um automatischen iOS-Eingabezoom zu vermeiden. Schaltflächen bleiben
  gut antippbar; die 2D-/3D-Fläche, Kamera und Zoomfunktion bleiben gleich.
- Update wie bisher: alle App-Dateien in derselben Repository-Wurzel
  ersetzen. Unter Verwaltung Version 0.4.3 kontrollieren. Datenbank,
  Maschinenpakete, Merkliste und Nummernänderungen bleiben kompatibel.


NEU IN VERSION 0.4.4
- Globale Ersatzteilsuche auf der Katalogstartseite. Alle lokal importierten
  Katalogversionen und Baugruppen werden nach Artikelnummer, alter und
  aktualisierter Nummer sowie Bezeichnung durchsucht. Auch Teilbegriffe.
- Jede Fundstelle zeigt die Maschine und Baugruppe; gleiche Artikel in
  unterschiedlichen Gruppen bzw. Versionen bleiben separat sichtbar.
- Antippen öffnet direkt die Fundstelle, wählt das Ersatzteil aus und hebt
  vorhandene Originalverknüpfungen in der Zeichnung hervor. Ohne solche
  Verknüpfungen bleibt die Position in der Ersatzteilliste markiert.
- Suchergebnisse können über den Zurück-Button wieder aufgerufen werden.
- Treffer werden in Blöcken zu 60 angezeigt, weitere sind per Button abrufbar.
- Die Suche benötigt weder Internet noch einen neuen Maschinenimport.
  Die normale Maschinenübersicht bleibt weiterhin eine Baugruppenliste.
- Update: alle App-Dateien in derselben GitHub-Repository-Wurzel ersetzen.
  Verwaltung muss Version 0.4.4 anzeigen.

NEU IN VERSION 0.4.5
- Hinweise aus usedIn in Ersatzteilliste und ausgewähltem Ersatzteil.
  Option/Optional wird als Optional dargestellt. Unmarkierte Positionen
  derselben benannten Teilefamilie mit einer ausdrücklich optionalen
  Variante werden als Standard angezeigt (gewünschte Zuordnungsregel).
  Andere Originalhinweise bleiben unverändert. Kein neuer Import nötig.
- 3D: Zwei Finger verschieben und zoomen; ein Finger dreht; Einpassen
  setzt auch Verschiebung zurück. Am PC: Umschalt+Maus ziehen.
- Bei eindeutiger einzelner Rastergrafik wird die höchstaufgelöste
  vorhandene Bildvariante gewählt, ohne die Hotspot-Geometrie zu ändern.
- Update wie bisher auf demselben Ursprung. Datenbank-Schlüssel und
  Merkliste unverändert. Verwaltung muss Version 0.4.5 zeigen.

NEU IN VERSION 0.4.6
- Nur explizite Kataloghinweise anzeigen. Leere Felder bleiben leer;
  keine automatische Standard-Zuordnung mehr. Kein neuer Import nötig.
- Verwaltung muss Version 0.4.6 zeigen.

NEU IN VERSION 0.4.7
- Lamellen: eigene Übersicht mit mehreren Saugdüsen je importierter
  Maschine, Artikeln aus dem Katalog und individuellen Hinweisen.
  Bearbeiten freigeben, danach hinzufügen/ändern/löschen; Verlassen
  der Übersicht sperrt Bearbeitung. Löschen nur nach Bestätigung.
- Merkliste und beliebige benannte Bestelllisten getrennt. Detailansicht
  besitzt eigene Buttons für beide Ziele; Listen-Plus öffnet Zielwahl.
  Menge, Notizen, Kopieren/Verschieben, Archiv, PDF und Listenexport.
- Beide neuen Datenbereiche werden lokal unabhängig von Katalogen
  gespeichert; vorhandene Merkliste und Kataloge bleiben unverändert.
  Separate JSON-Sicherungen im jeweiligen Bereich. Import fügt Einträge
  hinzu (auch bereits vorhandene); vor Import bitte Sicherung anlegen.
- Version 0.4.7 über dieselbe Repository-Wurzel aktualisieren.
  Kein erneuter Maschinenimport, kein neues Chrome-Plugin.

NEU IN VERSION 0.4.8
- 2D: Wenn mehrere Stücklistenzeilen im Export dieselbe Positions-ID
  haben, zeigt Antippen der Zeichnungsposition alle zugehörigen Artikel
  in Katalogreihenfolge, mit Menge, Originalhinweis und Einzelaktionen.
  Auch bei 3D werden Zeilen mit derselben expliziten Modellverknüpfung
  gemeinsam angezeigt. Tippen in der Ersatzteilliste bleibt Einzelauswahl.
  Keine automatische Klassifizierung oder Zuordnung aufgrund des Namens.
- Lamellen: Artikel können direkt unter der Maschine gespeichert werden,
  auch ohne Saugdüse. Saugdüsen bleiben optional und bestehende Listen
  unverändert. Sicherung/Import unterstützt alte und neue Einträge.
- Version 0.4.8, gleiches Repository, kein neuer Maschinenimport nötig.

NEU IN VERSION 0.4.9
- Mehrfachauswahl: Artikel ohne Kataloghinweis zuerst, sonstige Hinweise
  danach, ausdrücklich optionale Artikel zuletzt. Innerhalb jeder Gruppe
  bleibt die Katalogreihenfolge erhalten. Die Ersatzteilliste bleibt unverändert.
- Kein neuer Import, keine Plugin-Änderung. Verwaltung: Version 0.4.9.

NEU IN VERSION 0.4.10
- Lamellen und komplette Saugdüsen aus beliebigen installierten Katalogen auswählen; Baugruppenfilter und optionale Suche.
- Manuelle Artikel mit optionalem Herkunftsmodell und Hinweis; bearbeitbar, exportierbar und in Merk-/Bestelllisten nutzbar.
- Bestehende Saugdüsen-Gruppen und Speicherstruktur bleiben erhalten.
- Update am gleichen Ursprung; kein neuer Maschinenimport und keine Plugin-Änderung erforderlich.


NEU IN VERSION 0.4.11
- Lamellenübersicht: Reihenfolge ändern ganz unten; Maschinen mit Pfeilen verschieben.
- Jede Verschiebung wird sofort lokal gespeichert; Reihenfolge speichern beendet den Sortiermodus.
- Export und Import behalten die Array-Reihenfolge bei; neue Maschinen werden angehängt.

0.4.12: KV-PDFs lokal in IndexedDB (separate KV-Sicherung), Android Share Target, App-Link teilen, Ordner-/Mehrfachimport mit Fortschritt und identischen Paketen überspringen. PDF-Druck über PDF-Viewer, Teilen mit Download-Fallback. Ordnerauswahl und Share Target geräteabhängig. Keine Outlook-Anbindung. PDF-Limit 100 MB je Datei. Keine praktischen Mobilgerätetests.

0.4.13: Katalogliste und Importbericht eingeklappt; einzelne DB-Abfragen statt getAll, inkrementeller Import, weniger Deflate-Kopien, Abbruch zwischen Paketen, Diagnose und Nutzdaten-Größen. Keine DB-Migration. Erneute Dateiauswahl zur Wiederaufnahme. iOS-Dateiauswahl bleibt systemabhängig.

0.4.14: Maschinen- und Versionslisten ohne Titelbilder; Startseiten-Kategoriebilder unverändert. Experimenteller PDF-Zwischenablageimport (nur vom Browser freigegebene PDF-Dateien), normaler Dateiimport bleibt verfügbar. Keine DB-Migration.

0.4.15: Lokale Zwischenablage-Diagnose für KV-PDFs; keine Änderung der Datenbank.

0.4.18: Experimentellen PDF-Zwischenablageimport, Diagnose und Drag & Drop entfernt. Normaler PDF-Import und KV-Verwaltung bleiben erhalten.

0.4.19: Pfadanzeige entfernt. Navigation auf allen Katalogebenen mit Zurück links und Home rechts (nicht sticky). Suchtreffer: Zurück zur Suche, Home zur Kategorieauswahl. Kein automatisches Scrollen der Seite bei Teileauswahl; Zeichnungsgröße unverändert. Keine Datenbankänderung.

0.4.20: Testweise 80% UI-Schrift und Schaltflächen statt 85%. Keine Größenänderungen bei Zeichnungen, Modellen und Bildern; Eingabefelder bleiben bei 16px und Sortierpfeile bei 44px Trefferfläche. Keine Datenbankänderung.

0.4.21: Kopfzeile innerhalb des Katalogs ausgeblendet (Startseite und andere Register unverändert). System-Sicherheitsabstand oben bleibt. Zoom-Plus/Minus in 2D und 3D auf Touchgeräten ausgeblendet; Desktop-Tasten, Gesten, Einpassen, Alle anzeigen und übrige Funktionen bleiben. Keine Änderung der Viewergröße oder Datenbank.

0.4.22: Baugruppen auf Tablet-Touchscreens im Hoch- und Querformat einspaltig wie auf dem Smartphone (Zeichnung, Bedienelemente, Unterbaugruppen, Ersatzteildetails und Ersatzteilliste untereinander). Automatische Anpassung über Fenstergröße und Touch-Eingabe; Smartphone- und Desktop-Layout ansonsten unverändert. Keine Änderung der lokalen Datenbank.

0.4.23: Maschinenimport nur noch über Verwaltung. Unter Installierte Kataloge können alle importierten Maschinenpakete mit Sicherheitsabfrage auf einmal gelöscht werden; Merklisten, PDFs, Lamellen, Bestelllisten und Artikelnummernänderungen bleiben erhalten. Testmaschine (falls aktiviert) separat entfernbar. Keine Änderung der Datenbankstruktur.
