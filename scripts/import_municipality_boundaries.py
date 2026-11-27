"""Build the offline municipality layer from a reviewed BKG VG250 GeoPackage."""
import argparse
from collections import defaultdict
from datetime import date, datetime
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data/geo/germany-municipalities"
SOURCE = "https://daten.gdz.bkg.bund.de/produkte/vg/vg250_ebenen_0101/aktuell/vg250_01-01.utm32s.gpkg.ebenen.zip"
SHA256 = "6b096eb4862b4eafda9294e425fb5a6d0e7773eb5815a4d4edc78b639ec2728f"
SCALE = 10000


def encode_ring(ring):
    """Encode longitude-first coordinate deltas with signed 5-bit groups."""
    points = []
    for lon, lat in ring:
        point = (round(lon * SCALE), round(lat * SCALE))
        if not points or points[-1] != point:
            points.append(point)
    if len(points) < 4 or points[0] != points[-1]:
        return None
    area = sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(points, points[1:]))
    if not area:
        return None
    encoded = []
    previous = [0, 0]
    for point in points:
        for axis, value in enumerate(point):
            delta = value - previous[axis]
            previous[axis] = value
            remainder = (delta << 1) ^ (delta >> 31)
            while remainder >= 32:
                encoded.append(chr(63 + 32 + (remainder & 31)))
                remainder >>= 5
            encoded.append(chr(63 + remainder))
    return "".join(encoded)


def convert(archive, directory, digest, retrieved_on):
    with archive.open("rb") as source:
        if hashlib.file_digest(source, "sha256").hexdigest() != digest:
            raise ValueError("BKG archive checksum differs from the reviewed edition")
    with ZipFile(archive) as package, tempfile.TemporaryDirectory() as temp:
        gpkg = Path(temp) / "municipalities.gpkg"
        with package.open("vg250_ebenen_0101/DE_VG250.gpkg") as source, gpkg.open("wb") as target:
            shutil.copyfileobj(source, target)
        edition = datetime.strptime(package.read("dokumentation/aktualitaet.txt").decode().strip(), "%d.%m.%Y").date()
        if retrieved_on < edition:
            raise ValueError("Retrieval date predates the BKG edition")
        # GF=4 retains the land polygons and the actual coastline. The source CRS is in metres.
        raw = subprocess.check_output([
            "ogr2ogr", "-f", "GeoJSON", "-t_srs", "OGC:CRS84", "-simplify", "65",
            "-lco", "COORDINATE_PRECISION=4", "-where", "GF=4", "-select", "AGS",
            "/vsistdout/", str(gpkg), "vg250_gem",
        ])

    expected = {n["official_code"] for n in directory["nodes"] if n["level"] == "municipality"}
    remaining = set(expected)
    by_state = defaultdict(dict)
    for feature in json.loads(raw)["features"]:
        code = feature["properties"]["AGS"]
        if code not in expected:
            continue
        if code not in remaining:
            raise ValueError(f"Duplicate municipality geometry: {code}")
        remaining.remove(code)
        geometry = feature["geometry"]
        if geometry["type"] == "Polygon":
            polygons = [geometry["coordinates"]]
        elif geometry["type"] == "MultiPolygon":
            polygons = geometry["coordinates"]
        else:
            raise ValueError(f"Unexpected municipality geometry: {code}")
        shapes = []
        for polygon in polygons:
            rings = [encode_ring(ring) for ring in polygon]
            if rings[0]:
                shapes.append([ring for ring in rings if ring])
        if not shapes:
            raise ValueError(f"Simplification removed every polygon for municipality: {code}")
        by_state[code[:2]][code] = shapes
    if remaining:
        raise ValueError(f"Municipalities without official geometry: {sorted(remaining)}")
    return {
        state: {"schema": 1, "state": state, "edition": edition.isoformat(),
                "retrieved_on": retrieved_on.isoformat(), "source_sha256": digest,
                "geometries": dict(sorted(shapes.items()))}
        for state, shapes in sorted(by_state.items())
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog="Reviewed BKG archive: " + SOURCE)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--sha256", default=SHA256)
    parser.add_argument("--retrieved-on", type=date.fromisoformat, required=True)
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args()
    directory = json.loads((ROOT / "config/regions.json").read_text())
    states = convert(args.archive, directory, args.sha256, args.retrieved_on)
    args.output.mkdir(parents=True, exist_ok=True)
    for state, data in states.items():
        write_json(args.output / f"{state}.json", data)
    example = next(iter(states.values()))
    metadata = {key: example[key] for key in ("edition", "retrieved_on", "source_sha256")}
    write_json(args.output.with_suffix(".meta.json"), metadata, indent=2)
    print(f"{sum(len(s['geometries']) for s in states.values())} municipalities in {len(states)} state files")


def write_json(target, data, indent=None):
    with tempfile.NamedTemporaryFile("w", dir=target.parent, encoding="utf-8", delete=False) as temp:
        json.dump(data, temp, indent=indent, separators=(",", ":") if indent is None else None)
        temp.write("\n")
    path = Path(temp.name)
    path.chmod(0o644)
    path.replace(target)


if __name__ == "__main__":
    main()
