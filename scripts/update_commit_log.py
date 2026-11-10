#!/usr/bin/env python3
"""Generate full per-commit Git audit log; no network/API use."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "COMMIT-LOG.md"


def shell(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True, encoding="utf-8")


def escape(value):
    return str(value).replace("|", "\\|").replace("\n", " ").replace("\r", "").replace(chr(96), "\\" + chr(96))


def parse(text):
    events = []
    for row in text.splitlines():
        if row.startswith("COMMIT\t"):
            fields = row.split("\t", 3)
            if len(fields) == 4:
                events.append({"sha": fields[1], "date": fields[2], "subject": fields[3], "files": []})
        elif events and "\t" in row:
            fields = row.split("\t")
            if fields[0].strip()[:1] in ("A", "M", "D", "R", "C") and len(fields) >= 2:
                events[-1]["files"].append((fields[0].strip(), fields[-1]))
    return events


def build(events):
    tick = chr(96)
    doc = [
        "# PoliticsFeed — vollständige Git-Änderungshistorie",
        "",
        "> Automatisch generiert aus dem Git-Verlauf; jeder Commit einschließlich kleinster Code-, Daten- und Dokumentationsänderungen ist mit Diff-Link und Dateien gelistet.",
        "> Der automatisierte Commit, der dieses Dokument publiziert, erscheint auf Grund seiner Selbstreferenz erst bei der nächsten Aktualisierung.",
        "",
        "Anzahl dokumentierter Commits: **" + str(len(events)) + "**",
        "",
        "Versionserläuterungen: [CHANGELOG.md](../CHANGELOG.md) · Fortschritt: [STATUS.md](STATUS.md)",
        "",
    ]
    for e in events:
        sha = e["sha"]
        doc += [
            "## " + escape(e["date"]) + " · " + tick + sha[:12] + tick,
            "",
            "**Commit:** " + escape(e["subject"]),
            "",
            "[Diff und vollständige Git-Informationen](https://github.com/chekento/politicsfeed/commit/" + sha + ")",
            "",
        ]
        if e["files"]:
            doc += ["| Änderung | Pfad |", "|:--|:--|"]
            for status, filename in e["files"]:
                doc.append("| " + escape(status) + " | " + tick + escape(filename) + tick + " |")
        else:
            doc.append("_Keine Dateiliste im Git-Log._")
        doc.append("")
    return "\n".join(doc)


if __name__ == "__main__":
    records = parse(shell("log", "--pretty=format:COMMIT%x09%H%x09%aI%x09%s", "--name-status", "--no-renames", "HEAD"))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(build(records), encoding="utf-8")
    print("Commit log entries:", len(records))
