---
name: uebergabe
description: Schreibt eine kompakte Übergabe, mit der ein neuer Chat ohne Vorwissen weiterarbeiten kann, und spart so Token. Immer verwenden bei „Übergabe“, „Handover“, „neuer Chat“, „Chat zusammenfassen und woanders weitermachen“, „Themen in eigene Chats aufteilen“ oder wenn ein Chat zu lang oder zu teuer wird. Nicht für normale Zusammenfassungen von Texten oder Dokumenten.
---

# Übergabe

Der neue Chat kennt nichts von diesem hier. Alles, was er wissen muss, steht in der Übergabe, und alles andere kostet bei jeder Antwort Token. Ziel ist deshalb höchstens eine Seite je Thema, in der Sprache der Person.

## Ablauf

1. **Themen klären.** Hat der Chat mehrere Themen, bekommt jedes eine eigene Übergabe. Nenne vorher, welche sich schlecht trennen lassen, etwa weil sie dieselbe Datei ändern, und was dagegen hilft. Fehlt eine Aufteilung, schlage eine mit kurzen Chat-Namen vor.
2. **Verlauf durchgehen.** Suche vor allem die Nachrichten der Person nach Wünschen ab, die nie erledigt, beantwortet oder verworfen wurden. Die gehen beim Chatwechsel sonst verloren. Wurde der Chat schon gekürzt, sag dazu, dass ältere Stellen fehlen können.
3. **Dateien prüfen.** Ein neuer Chat startet oft auf einem leeren Rechner. Prüfe, ob alles Nötige an einem Ort liegt, den er erreicht, etwa in einem Repo oder einem geteilten Dokument. Was nur hier liegt, nennst du und bietest an, es zu sichern.
4. **Schreiben** nach der Vorlage unten.
5. **Ausgeben.** Gibt es ein Projekt-Repo, lege die Übergaben dort unter `uebergaben/` ab, sofern die Person das möchte. Sonst gib jede als Codeblock zum Kopieren aus. Lege neue Chats nur an, wenn die Person es will.

## Vorlage

```markdown
# Übergabe: <Name des neuen Chats>
**Ziel:** <ein bis zwei Sätze>
**Stand (<Datum>):** <was fertig ist, was getestet ist und was nicht>
**Entschieden:** <Entscheidungen mit kurzem Grund, auch Verworfenes>
**Dateien und Links:** <Pfad oder Link – wozu>
**So wird gearbeitet:** <Regeln der Person, Befehle zum Bauen und Prüfen>
**Vorsicht:** <Fallen, die schon Zeit gekostet haben>
**Offen:** <Aufgaben und Fragen, wichtigste zuerst>
**Nächster Schritt:** <genau einer>
```

Leere Abschnitte weglassen.

## Worauf es ankommt

- Trenne Geprüftes von Vermutetem. Der neue Chat kann es nicht nachsehen und hält sonst alles für sicher.
- Verweise auf Dateien, statt ihren Inhalt abzuschreiben. Nur was nirgends steht, gehört in den Text.
- Beschreibe das Ergebnis, nicht den Weg dorthin. Gescheiterte Versuche nur, wenn der neue Chat sie sonst wiederholen würde.
- Nimm Regeln der Person wörtlich auf, zum Beispiel „erst diskutieren, dann umsetzen“.
- Schreibe nie Passwörter, Schlüssel oder private Daten hinein, sondern nur, dass sie gebraucht werden.

Schließe mit einem Satz dazu, was untergegangen ist, und dem Hinweis, wie die Person den neuen Chat startet.
