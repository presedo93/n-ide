"""Install a pixel art theme for Herdr's program icons."""

import argparse
import colorsys
import json
import os
import re
from pathlib import Path
from tempfile import NamedTemporaryFile

COLORS = {
    "k": "161426", "w": "fff8dd", "y": "ffe264", "g": "d78a2c",
    "o": "f45626", "d": "692e27", "r": "c62946", "f": "ffc38b",
    "s": "d78261", "p": "453040", "b": "866049", "h": "e4f4ff",
    "t": "93b1ca", "a": "506480", "c": "67e6ec", "u": "3684cf",
    "v": "9468e7", "l": "77cf70", "m": "267258", "i": "ff94bb",
    "e": "ff942d", "n": "48438a", "j": "bb95fa", "z": "33afa1",
}
SHIFTS = (0, 160, 310, 75, 210, 25, 265, 115)


def rotate(color, degrees):
    hue, saturation, value = colorsys.rgb_to_hsv(*bytes.fromhex(color))
    rgb = colorsys.hsv_to_rgb((hue + degrees / 360) % 1, saturation, value)
    return bytes(round(channel) for channel in rgb).hex()


def render(rows, shift):
    paths = []
    for token, color in COLORS.items():
        runs = []
        for y, row in enumerate(rows, (16 - len(rows)) // 2):
            for match in re.finditer(token + "+", row):
                width = len(match[0])
                runs.append(f"M{match.start()} {y}h{width}v1h-{width}z")
        if runs:
            if token not in "kwfs":
                color = rotate(color, shift)
            paths.append(f'<path fill="#{color}" d="{"".join(runs)}"/>')
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" '
            'viewBox="0 0 16 16">' + "".join(paths) + "</svg>")


def icons(theme):
    source = Path(__file__).with_name(theme + ".txt")
    result = {}
    for block in source.read_text().strip().split("\n\n"):
        header, *rows = block.splitlines()
        name, keys = header.split(" | ")
        if not 1 <= len(rows) <= 16 or any(
            len(row) != 16 or set(row) - COLORS.keys() - {"."} for row in rows
        ):
            raise ValueError(f"Invalid pixel grid for {name}")
        for index, key in enumerate(keys.split()):
            if not re.fullmatch(r"[A-Za-z0-9-]+", key) or key in result:
                raise ValueError(f"Invalid or duplicate program ID: {key}")
            result[key] = render(rows, SHIFTS[index])
    return result


def install(home, theme):
    config = home / "programs.json"
    if config.is_symlink():
        raise ValueError(f"Refusing to replace symlink: {config}")
    original = config.read_bytes() if config.exists() else None
    data = json.loads(original) if original is not None else {}
    if not isinstance(data, dict) or not isinstance(data.setdefault("programs", {}), dict):
        raise ValueError("Expected a programs.json object with a programs object")

    folder = home / "n-ide-icons" / f"{theme}-full"
    assets = icons(theme)
    for key in assets:
        entry = data["programs"].setdefault(key, {})
        if not isinstance(entry, dict):
            raise ValueError(f"Invalid program entry: {key}")
        entry.update(icon=f"n-ide-icons/{folder.name}/{key}.svg", tint=False)

    if folder.parent.is_symlink() or folder.is_symlink():
        raise ValueError(f"Refusing to install through a symlink: {folder}")
    folder.mkdir(parents=True, exist_ok=True)
    for key, svg in assets.items():
        path = folder / f"{key}.svg"
        if path.is_symlink() or (path.exists() and path.read_text() != svg):
            raise ValueError(f"Existing icon differs. Move it aside first: {path}")
        if not path.exists():
            with path.open("x") as output:
                output.write(svg)

    updated = (json.dumps(data, indent=2, ensure_ascii=False) + "\n").encode()
    if updated == original:
        return
    if original is not None:
        with NamedTemporaryFile(dir=home, prefix="programs.backup-", delete=False) as backup:
            backup.write(original)
        print(f"Previous configuration saved to {backup.name}")
    with NamedTemporaryFile(dir=home, delete=False) as temp:
        temp.write(updated)
    os.replace(temp.name, config)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("theme", choices=("lotr", "star-wars", "pokemon", "digimon"))
    args = parser.parse_args()
    root = Path(os.environ.get("HERDR_APP_HOME") or Path.home() / ".config/herdr-app")
    try:
        install(root, args.theme)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(f"Installed {args.theme} in {root}")
