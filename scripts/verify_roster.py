#!/usr/bin/env python3
import os
import re
import urllib.parse
from PIL import Image

def extract_name(src):
    decoded = urllib.parse.unquote(src)
    match = re.search(r'R6S_(.+?)_', decoded)
    return match.group(1) if match else ""

def verify():
    # 1. Parse script.js
    with open("script.js", "r", encoding="utf-8") as f:
        content = f.read()

    att_match = re.search(r'const attackers = \[(.*?)\];', content, re.DOTALL)
    def_match = re.search(r'const defenders = \[(.*?)\];', content, re.DOTALL)

    attackers = [line.strip().strip('",') for line in att_match.group(1).splitlines() if line.strip() and not line.strip().startswith('//')]
    defenders = [line.strip().strip('",') for line in def_match.group(1).splitlines() if line.strip() and not line.strip().startswith('//')]

    print(f"[1/4] Parsed script.js: {len(attackers)} attackers, {len(defenders)} defenders")
    assert len(attackers) == 39, f"Expected 39 attackers, got {len(attackers)}"
    assert len(defenders) == 39, f"Expected 39 defenders, got {len(defenders)}"

    # 2. Check files on disk
    print("[2/4] Verifying files on disk...")
    for a in attackers:
        assert os.path.exists(a), f"Missing attacker file: {a}"
        im = Image.open(a)
        assert im.format == 'PNG', f"Not a PNG: {a}"
    for d in defenders:
        assert os.path.exists(d), f"Missing defender file: {d}"
        im = Image.open(d)
        assert im.format == 'PNG', f"Not a PNG: {d}"
    print("  -> All 78 operator badge files exist and are valid PNGs")

    # 3. Check name extraction
    print("[3/4] Verifying name extraction...")
    for a in attackers:
        name = extract_name(a)
        assert name and name != "Unknown", f"Extraction failed for attacker: {a}"
    for d in defenders:
        name = extract_name(d)
        assert name and name != "Unknown", f"Extraction failed for defender: {d}"
    print("  -> All 78 names extract cleanly")

    # 4. Check gallery directory parity
    disk_att = os.listdir("gallery/attackers")
    disk_def = os.listdir("gallery/defenders")
    assert len(disk_att) == 39, f"Expected 39 attacker files in gallery, found {len(disk_att)}"
    assert len(disk_def) == 39, f"Expected 39 defender files in gallery, found {len(disk_def)}"
    print("[4/4] Gallery directory parity verified (39/39)")

    print("\nSUCCESS: All roster integrity checks passed!")

if __name__ == "__main__":
    verify()
