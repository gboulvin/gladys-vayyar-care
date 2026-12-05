# Vayyar Care

Sturzerkennung ohne Kamera mit den Radarsensoren von Vayyar Care.

## Installation

Öffne in Gladys **Integrationen**, dann den Store für externe Integrationen, suche **Vayyar Care** und klicke auf **Installieren**.

## Konfiguration

Öffne den Tab **Konfiguration** und gib E-Mail und Passwort deines Vayyar-Care-Kontos ein. Die Adresse der Cloud-API und das Aktualisierungsintervall (mindestens eine Minute) können unverändert bleiben. **Verbindung testen** prüft deine Zugangsdaten.

## Verwendung

Jeder Sensor des Kontos wird zu einem Gerät mit **Sturzalarm**, **Anwesenheit** und **Batteriestand**. Die Integration nutzt ausschließlich die Vayyar-Cloud, keine lokale Verbindung.

## Szenen und Dashboards

- Auslöser: **Sturz erkannt** (einmal pro Alarm) und **Sensor offline**, nach Sensor filterbar, mit dem Raum als Variable.
- Aktion: **Sensoren aktualisieren**, liefert die Sensoranzahl, ob ein Sturzalarm aktiv ist und die Anzahl Offline-Sensoren.
- Widget: **Sensorstatus** zeigt jeden Sensor (Sturz, offline, alles in Ordnung) mit einer Aktualisieren-Schaltfläche.

## Hilfe

Fragen oder Probleme? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-vayyar-care/issues). Dies ist kein Medizinprodukt: Verlasse dich nie allein darauf, wenn es um die Sicherheit einer Person geht.
