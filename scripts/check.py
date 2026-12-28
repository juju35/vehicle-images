#!/usr/bin/env python3
"""Check the catalogue: every drawing listed once, safe, light enough, and able to take another paint."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_FILE = 30_000  # bytes, one drawing
MAX_REPO = 40_000_000  # bytes, the whole repository: jsDelivr refuses more than 50 MB
HEX = re.compile(r"[0-9a-f]{6}")
SLUG = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
FORBIDDEN = {"script", "image", "foreignObject", "style", "a", "animate", "set", "iframe"}
TONES = [(1, 0), (0.98, 5.1), (0.93, 17.85), (0.89, 0), (0.75, 63.75), (0.7, 76.5), (0.64, 0), (0.53, 119.85), (0.51, 0)]


def tone(paint, a, b):
    """The colour of one tone (light, shade…) of a paint: a * channel + b, rounded."""
    return "#" + "".join(f"{max(0, min(255, int(a * int(paint[i : i + 2], 16) + b + 0.5))):02x}" for i in (0, 2, 4))


def check_drawing(path, paint):
    text = path.read_text(encoding="utf-8")
    size = len(text.encode())
    if size > MAX_FILE:
        yield f"{size} bytes, more than {MAX_FILE}"
    try:
        root = ET.fromstring(text)
    except ET.ParseError as error:
        yield f"not valid XML: {error}"
        return
    if not root.get("viewBox"):
        yield "no viewBox"
    if root.get("preserveAspectRatio") != "xMidYMax meet":
        yield "preserveAspectRatio must be xMidYMax meet: the wheels stand at the bottom of the box a card gives it"
    if root.get("data-paint") != paint:
        yield f"data-paint is {root.get('data-paint')}, cars.json says {paint}"
    for node in root.iter():
        name = node.tag.split("}")[-1]
        if name in FORBIDDEN:
            yield f"<{name}> is not allowed"
        for key, value in node.attrib.items():
            key = key.split("}")[-1]
            if key.lower().startswith("on") or (key == "href" and not value.startswith("#")):
                yield f"attribute {key} is not allowed"
    own = root.get("data-tones")
    tones = [tuple(map(float, pair.split(","))) for pair in own.split()] if own else TONES
    if not any(tone(paint, a, b) in text for a, b in tones):
        yield "no tone of its paint in the drawing: another colour would change nothing"


def main():
    errors = []
    cars = json.loads((ROOT / "cars.json").read_text(encoding="utf-8"))["cars"]
    ids = [car["id"] for car in cars]
    files = {path.stem for path in (ROOT / "cars").glob("*.svg")}
    errors += [f"cars.json: {i} listed twice" for i in sorted({i for i in ids if ids.count(i) > 1})]
    errors += [f"cars/{i}.svg: missing" for i in sorted(set(ids) - files)]
    errors += [f"cars/{i}.svg: not in cars.json" for i in sorted(files - set(ids))]
    errors += [f"cars/{p.name}: only .svg files here" for p in (ROOT / "cars").iterdir() if p.suffix != ".svg"]
    for car in cars:
        where = f"cars.json, {car['id']}"
        if not SLUG.fullmatch(car["id"]):
            errors.append(f"{where}: the id is not a plain slug")
        if not car.get("brand") or not car.get("model"):
            errors.append(f"{where}: brand and model are needed")
        names = [name.lower() for name, _ in car["colors"]]
        if not names or len(set(names)) != len(names):
            errors.append(f"{where}: no colour, or the same name twice")
        errors += [f"{where}: {name} has no valid hex code" for name, code in car["colors"] if not HEX.fullmatch(code)]
        if car["paint"] not in {code for _, code in car["colors"]}:
            errors.append(f"{where}: its paint is not one of its colours")
        path = ROOT / "cars" / f"{car['id']}.svg"
        if path.exists():
            errors += [f"cars/{path.name}: {error}" for error in check_drawing(path, car["paint"])]
    size = sum(p.stat().st_size for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.relative_to(ROOT).parts)
    if size > MAX_REPO:
        errors.append(f"the repository is {size / 1e6:.0f} MB, more than {MAX_REPO / 1e6:.0f} MB")
    for error in errors:
        print(f"::error::{error}")
    print(f"{len(cars)} cars, {sum(len(car['colors']) for car in cars)} colours, {size / 1e6:.1f} MB: {len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
