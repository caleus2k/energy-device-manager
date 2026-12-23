# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Local packaging checks; not official HACS/Hassfest validation."""
import json
import re
import struct
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "energy_device_manager"
COMPONENT = ROOT / "custom_components" / DOMAIN


class PackagingTests(unittest.TestCase):
    def json_file(self, path):
        return json.loads(path.read_text(encoding="utf-8"))

    def test_exactly_one_integration(self):
        dirs = {p.name for p in (ROOT / "custom_components").iterdir()
                if p.is_dir() and not p.name.startswith((".", "__"))}
        self.assertEqual(dirs, {DOMAIN})
        for name in ("__init__.py", "config_flow.py", "engine.py", "runtime.py",
                     "strings.json", "translations/de.json", "translations/en.json",
                     "static/logic.js", "static/panel.js"):
            self.assertTrue((COMPONENT / name).is_file(), name)

    def test_hacs_metadata(self):
        meta = self.json_file(ROOT / "hacs.json")
        self.assertEqual(meta["name"], "Energy Device Manager")
        self.assertEqual(meta["homeassistant"], "2026.11.1")
        self.assertIs(meta["hide_default_branch"], True)
        self.assertFalse(meta.get("content_in_root", False))
        self.assertFalse(meta.get("zip_release", False))

    def test_integration_manifest(self):
        manifest = self.json_file(COMPONENT / "manifest.json")
        self.assertEqual(manifest["domain"], DOMAIN)
        self.assertEqual(manifest["name"], "Energy Device Manager")
        self.assertTrue(manifest["config_flow"])
        self.assertEqual(manifest["codeowners"], ["@caleus2k"])
        base = "https://github.com/caleus2k/energy-device-manager"
        self.assertEqual(manifest["documentation"], base + "#readme")
        self.assertEqual(manifest["issue_tracker"], base + "/issues")
        self.assertEqual(manifest["requirements"], [])

    def test_release_versions_agree(self):
        version = self.json_file(COMPONENT / "manifest.json")["version"]
        package = self.json_file(ROOT / "package.json")
        self.assertEqual(package["version"], version)
        init = (COMPONENT / "__init__.py").read_text(encoding="utf-8")
        self.assertIn(f"/energy_device_manager_assets/{version}", init)
        panel = (COMPONENT / "static/panel.js").read_text(encoding="utf-8")
        self.assertIn("Beta " + version, panel)
        expected = re.search(r'webcomponent_name="([^"]+)"', init)[1]
        self.assertIn(f'customElements.define("{expected}",', panel)

    def test_local_brand_png_dimensions(self):
        for name, size in (("icon.png", 256), ("icon@2x.png", 512)):
            data = (COMPONENT / "brand" / name).read_bytes()
            self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n")
            self.assertEqual(data[12:16], b"IHDR")
            self.assertEqual(struct.unpack(">II", data[16:24]), (size, size))
            self.assertEqual(data[25], 6)

    def test_distribution_license_files(self):
        for name in ("LICENSE", "NOTICE", "licenses/MIT-legacy.txt"):
            self.assertEqual((ROOT / name).read_bytes(),
                             (COMPONENT / name).read_bytes(), name)
        self.assertEqual(self.json_file(ROOT / "package.json")["license"], "Apache-2.0")
        self.assertIn("Caleus2k", (ROOT / "NOTICE").read_text())
        self.assertEqual((ROOT / "LICENSE").read_bytes(),
                         (ROOT / "licenses/Apache-2.0.txt").read_bytes())


if __name__ == "__main__":
    unittest.main()
