import json
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import TemporaryDirectory

from install import install


class IconTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.config = self.home / "programs.json"

    def test_switch_and_reapply(self):
        themes = {}
        for theme in ("lotr", "star-wars"):
            install(self.home, theme)
            entries = json.loads(self.config.read_text())["programs"]
            self.assertEqual(len(entries), 124)
            self.assertTrue({"shell", "codex", "claude", "R"} <= entries.keys())
            themes[theme] = {}
            for key, entry in entries.items():
                self.assertEqual(entry["icon"], f"n-ide-icons/{theme}/{key}.svg")
                self.assertIs(entry["tint"], False)
                svg = (self.home / entry["icon"]).read_text()
                self.assertEqual(ET.fromstring(svg).get("viewBox"), "0 0 14 14")
                themes[theme][key] = svg
            self.assertEqual(len(set(themes[theme].values())), 124)
            install(self.home, theme)
        self.assertEqual(themes["lotr"].keys(), themes["star-wars"].keys())
        self.assertTrue(all(themes["lotr"][k] != v for k, v in themes["star-wars"].items()))
        self.assertEqual(len(list(self.home.glob("programs.backup-*"))), 1)

    def test_preserve_local_settings(self):
        original = {
            "shells": ["xonsh"],
            "programs": {"codex": {"run": ["custom"], "tint": True}, "other": {"icon": "a.svg"}},
        }
        self.config.write_text(json.dumps(original))
        install(self.home, "lotr")
        backup, = self.home.glob("programs.backup-*")
        self.assertEqual(json.loads(backup.read_text()), original)
        updated = json.loads(self.config.read_text())
        self.assertEqual(updated["shells"], ["xonsh"])
        self.assertEqual(updated["programs"]["codex"]["run"], ["custom"])
        self.assertEqual(updated["programs"]["other"], {"icon": "a.svg"})

    def test_reject_invalid_settings(self):
        for text in ("{", "null", '{"programs":[]}', '{"programs":{"shell":null}}'):
            self.config.write_text(text)
            with self.assertRaises(ValueError):
                install(self.home, "lotr")
            self.assertEqual(self.config.read_text(), text)

    def test_protect_local_files(self):
        self.config.symlink_to(self.home / "missing")
        with self.assertRaises(ValueError):
            install(self.home, "lotr")
        self.assertTrue(self.config.is_symlink())
        self.config.unlink()
        install(self.home, "lotr")
        icon = self.home / "n-ide-icons/lotr/codex.svg"
        icon.write_text("custom")
        with self.assertRaises(ValueError):
            install(self.home, "lotr")
        self.assertEqual(icon.read_text(), "custom")
