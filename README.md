# App Privacy Report .ndjson: analyzer and field guide

Your iPhone can record which servers your apps contact and when they use your camera, location or photos. The export is an `.ndjson` file that is hard to read. This repo has two things:

1. A small analyzer that sorts the file by app. It runs in your browser or with Node.js, has no dependencies and sends nothing anywhere.
2. A plain explanation of every field in the file.

*Deutsch: [siehe unten](#deutsch)*

## Use it

**In the browser:** download this repo (Code, Download ZIP), unpack it, open `index.html` and choose your file. The page's security policy blocks every connection, so the report cannot leave your computer.

**In a terminal** (Node.js 18 or newer):

```
node analyze.js report.ndjson
```

With the made-up `sample.ndjson` in this repo you get:

```
com.example.weather: 2 domains, 1 flagged by Apple, used location 1x
  !    14  metrics.example.net (Example Metrics)
       52  api.example.com

com.example.reader: 1 domains, 0 flagged by Apple
        3  news.example.org  [opened by you, not by the app]
```

`!` marks domains the report itself identifies as possible trackers (`domainType` 1). The number is how often the app contacted the domain in the last seven days.

## Get the file from your iPhone

1. Settings, Privacy & Security, App Privacy Report. If it is off, turn it on and use your phone for a few days. It only records from then on.
2. Scroll down and tap Save App Activity (on some versions it is the share button at the top).
3. Save the file or send it to your computer with AirDrop.

Turning the report off deletes the recorded data on the iPhone, so export first.

## What the fields mean

Each line is one JSON record. There are two types.

**`"type": "networkActivity"`: an app contacted a server**

| Field | Meaning |
|---|---|
| `bundleID` | the app, by its technical name |
| `domain` | the server that was contacted |
| `domainOwner` | who the domain belongs to, if known |
| `domainType` | `1`: identified as possibly collecting information across apps and sites. `2`: not identified as such |
| `initiatedType` | `AppInitiated`: the app started the connection. `NonAppInitiated`: you did, for example on a web page opened inside the app |
| `context` | the website behind the contact, if there was one |
| `hits` | contacts with this domain in the last seven days |
| `firstTimeStamp`, `timeStamp` | first and latest contact |

**`"type": "access"`: an app used a sensor or your data**

| Field | Meaning |
|---|---|
| `accessor.identifier` | the app, by its technical name |
| `category` | `camera`, `microphone`, `location`, `photos`, `contacts`, `mediaLibrary` or `screenRecording` |
| `kind` | `intervalBegin` or `intervalEnd` |
| `identifier` | the same for the begin and the end of one use |
| `timeStamp` | when it happened |

One use of the camera is two lines. If you count lines, you count everything twice.

Source: Apple, [Inspecting app activity data](https://developer.apple.com/documentation/network/inspecting-app-activity-data) and [About App Privacy Report](https://support.apple.com/en-us/102188).

## What the file cannot tell you

- It names the server, not what was sent there. A crash report and an advertising profile look the same.
- `domainType` 2 does not mean harmless, only not identified.
- The file shows which apps you use and when. Treat it as private, and check whether a website uploads it before you use it there.

## Deutsch

Dieses kleine Werkzeug wertet den App-Datenschutzbericht vom iPhone aus: Es sortiert die `.ndjson`-Datei nach Apps und zeigt, welche Server sie kontaktiert haben und wann sie Kamera, Standort oder Fotos benutzt haben. Lade das Repo als ZIP herunter, öffne `index.html` und wähle deine Datei. Sie bleibt auf deinem Rechner.

Die Datei bekommst du unter Einstellungen, Datenschutz & Sicherheit, App-Datenschutzbericht. Wer den Bericht ausschaltet, löscht die Daten auf dem iPhone, also vorher sichern.

## About

Made by the developers of [AppXpose](https://appxpose.app), an app that shows which trackers are in your apps. Our [free report reader](https://appxpose.app/privacy-report-reader) also runs in the browser and uploads nothing. It additionally names the companies behind known tracker domains.

Tests: `node test.js`. License: [MIT](LICENSE). Mistakes and missing fields: please open an issue.
