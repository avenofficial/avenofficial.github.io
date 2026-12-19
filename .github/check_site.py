"""Check static assets and compare public downloads with GitHub release metadata."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import os
import json
import re
import sys

root = Path(__file__).resolve().parents[1]
origin = "https://avenofficial.github.io/"
ids = {}
links = []
downloads = set()
cards = {}
errors = []


class Page(HTMLParser):
    card = None
    reading = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            if a["id"] in ids[path]:
                errors.append(f"{path}: duplicate id {a['id']}")
            ids[path].add(a["id"])
        for attr in ("src", "href", "poster", "data-zip", "data-dmg"):
            if a.get(attr):
                links.append((path, a[attr]))
        if "data-page" in a:
            links.append((path, "/assets/images/v3-" + a["data-page"] + ".webp"))
        if "data-zip" in a:
            if not a.get("data-dmg") or a["data-zip"].split("Mac-")[-1][:-4] != a["data-dmg"].split("Mac-")[-1][:-4]:
                errors.append(f"{path}: Mac architecture mismatch")
        if "data-version" in a:
            self.card = a
            a["hash"] = ""
        if self.card and tag == "a" and ".exe" in a.get("href", ""):
            cards[a["href"]] = self.card
        if "data-installer-hash" in a:
            self.reading = True

    def handle_data(self, data):
        if self.reading:
            self.card["hash"] += data.strip().lower()

    def handle_endtag(self, tag):
        if tag == "article":
            self.card = None
        if tag == "code":
            self.reading = False


for file in root.rglob("*.html"):
    path = file.relative_to(root).as_posix()
    ids[path] = set()
    Page().feed(file.read_text(encoding="utf-8-sig"))
for file in root.glob("assets/css/*.css"):
    for ref in re.findall(r"""url\(['"]?([^'")]+)""", file.read_text(encoding="utf-8-sig")):
        links.append((file.relative_to(root).as_posix(), ref))

for source, ref in links:
    url = urlsplit(urljoin(origin + source, ref))
    if url.hostname == "github.com" and "/releases/download/" in url.path:
        downloads.add(ref)
    if url.hostname != "avenofficial.github.io":
        continue
    target = url.path.lstrip("/") + ("index.html" if url.path.endswith("/") else "")
    resource = root / target
    if (not resource.is_file() or resource.stat().st_size == 0
            or (url.fragment and url.fragment not in ids.get(target, set()))):
        errors.append(f"{source}: broken reference {ref}")

if len(cards) < 2 or len(downloads) < 6:
    errors.append("Missing Windows or Mac download options")
releases = {}
for link in sorted(downloads):
    repo, asset = urlsplit(link).path.split("/releases/download/")
    tag, name = asset.split("/")
    if name.endswith(".exe") and (link not in cards or tag != "v" + cards[link]["data-version"]):
        errors.append(f"Unlisted or mislabeled installer {link}")
    if "--offline" in sys.argv:
        continue
    api = "https://api.github.com/repos" + repo + "/releases/tags/" + tag
    if api not in releases:
        request = Request(api)
        if token := os.getenv("AVEN_CI_TOKEN"):
            request.add_header("Authorization", "Bearer " + token)
        with urlopen(request, timeout=25) as response:
            releases[api] = {a["browser_download_url"]: a for a in json.load(response)["assets"]}
    item = releases[api].get(link)
    if not item or item["state"] != "uploaded":
        errors.append(f"Missing release asset {link}")
    elif link in cards:
        card = cards[link]
        if str(item["size"]) != card["data-size"] or item["digest"] != "sha256:" + card["hash"]:
            errors.append(f"Release size or checksum changed for {link}")
print(f"{len(ids)} pages, {len(links)} references, {len(downloads)} download URLs")
if errors:
    sys.exit("\n".join(errors))
