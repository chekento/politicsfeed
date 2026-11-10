#!/usr/bin/env python3
"""Conservative, explainable editorial signals from RSS title metadata.

This is NOT fact verification, event geolocation, machine learning, sentiment
inference or a political opinion score. It attaches literal place *mentions*
and forms high-threshold HEADLINE-SIMILARITY groups without declaring two
articles to describe the same real-world event.
"""
import datetime as dt
import hashlib
import re
import unicodedata

# Name-only gazetteer: stable reference identifiers, explicitly titled mentions.
# These ARE NOT validated coordinates, administrative jurisdiction of an event,
# or proof that a reported matter occurred in this location.
PLACES = (
    ("DE-SH", "Schleswig-Holstein", "federal_state"),
    ("DE-BY", "Bayern", "federal_state"),
    ("DE-BW", "Baden-Württemberg", "federal_state"),
    ("DE-BE", "Berlin", "federal_state"),
    ("DE-BB", "Brandenburg", "federal_state"),
    ("DE-HB", "Bremen", "federal_state"),
    ("DE-HH", "Hamburg", "federal_state"),
    ("DE-HE", "Hessen", "federal_state"),
    ("DE-MV", "Mecklenburg-Vorpommern", "federal_state"),
    ("DE-NI", "Niedersachsen", "federal_state"),
    ("DE-NW", "Nordrhein-Westfalen", "federal_state"),
    ("DE-RP", "Rheinland-Pfalz", "federal_state"),
    ("DE-SL", "Saarland", "federal_state"),
    ("DE-SN", "Sachsen", "federal_state"),
    ("DE-ST", "Sachsen-Anhalt", "federal_state"),
    ("DE-TH", "Thüringen", "federal_state"),
    ("pf:de:stormarn", "Kreis Stormarn", "district"),
    ("pf:de:ahrensburg", "Ahrensburg", "municipality"),
)

# Terms used only for comparing HEADLINE strings, not classifying politics.
STOPWORDS = {
    "der", "die", "das", "den", "dem", "des", "ein", "eine", "einer", "und",
    "oder", "ist", "mit", "auf", "bei", "zum", "zur", "für", "aus", "von",
    "nach", "über", "wie", "sich", "auch", "mehr", "neue", "neuen", "vor",
    "the", "and", "for", "from", "with", "over", "into", "this", "that",
    "will", "new", "are", "has", "have", "says", "said", "after", "their",
    "pour", "dans", "les", "une", "sur", "avec", "est", "des",
    "news", "politik", "politics", "regierung", "government",
}


def normalized(value):
    value = unicodedata.normalize("NFKC", str(value or "")).casefold()
    return re.sub(r"\s+", " ", value).strip()


def literal_mentions(title):
    """Match only full exact written place names with Unicode word boundaries."""
    name = normalized(title)
    out = []
    for geo_id, label, level in PLACES:
        if re.search(r"(?<![\w-])" + re.escape(normalized(label)) + r"(?![\w-])", name):
            out.append({
                "id": geo_id, "name": label, "level": level,
                "basis": "literal_headline_mention",
            })
    return out


def words(title):
    """Return distinct substantive tokens; not semantic or fuzzy text understanding."""
    tokens = re.findall(r"[^\W\d_][^\W_]*", normalized(title), flags=re.UNICODE)
    return frozenset(w for w in tokens if len(w) >= 4 and w not in STOPWORDS)


def similarity(a, b):
    """A high-threshold 2-headline Jaccard score, not event identity."""
    x, y = words(a), words(b)
    if min(len(x), len(y)) < 4:
        return 0
    return len(x & y) / len(x | y)


def compatible_dates(a, b, horizon_hours=48):
    try:
        da = dt.datetime.fromisoformat(a.replace("Z", "+00:00"))
        db = dt.datetime.fromisoformat(b.replace("Z", "+00:00"))
        if da.tzinfo is None or db.tzinfo is None:
            return False
        return abs((da - db).total_seconds()) <= horizon_hours * 3600
    except (TypeError, ValueError, AttributeError):
        return False


def group_headlines(articles, threshold=0.78):
    """Group clearly similar multi-source fresh titles without conflating events.

    Every new candidate must match every existing member; groups never grow by
    a loose transitive chain. Same-source links cannot masquerade as independent
    corroboration. Heuristic groups are optional UI aids, NOT event counts.
    """
    candidates = [
        item for item in articles
        if not item.get("stale") and item.get("published_at")
        and item.get("id") and item.get("source_id") and len(words(item.get("title"))) >= 4
    ]
    candidates.sort(key=lambda a: (a["published_at"], a["id"]))
    clusters = []
    for item in candidates:
        placed = False
        for cluster in clusters:
            if item["source_id"] in {m["source_id"] for m in cluster}:
                continue
            if all(compatible_dates(item["published_at"], member["published_at"])
                   and similarity(item["title"], member["title"]) >= threshold
                   for member in cluster):
                cluster.append(item)
                placed = True
                break
        if not placed:
            clusters.append([item])
    output = []
    for members in clusters:
        if len(members) < 2:
            continue
        ids = sorted(x["id"] for x in members)
        group_id = hashlib.sha256("|".join(ids).encode("utf-8")).hexdigest()[:16]
        output.append({
            "id": group_id,
            "article_ids": ids,
            "source_ids": sorted({x["source_id"] for x in members}),
            "count": len(ids),
            "label": "Ähnliche Überschriften – keine Ereignisbestätigung",
            "basis": "conservative_title_similarity",
            "minimum_similarity": threshold,
        })
    return sorted(output, key=lambda x: (-x["count"], x["id"]))


def enrich_articles(articles):
    """Return safe copies of titles with literal geographic *mentions* only."""
    enriched = []
    for article in articles:
        new = dict(article)
        new["geo_mentions"] = literal_mentions(article.get("title", ""))
        new["geo_basis"] = "title_only"
        new["source_scope_is_event_location"] = False
        enriched.append(new)
    return enriched
