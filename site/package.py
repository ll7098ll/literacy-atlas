"""Assemble the static release and check a clean offline copy."""
import json
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
files = json.loads((root / "site/release.json").read_text(encoding="utf-8"))
assert files == ["index.html", "[별책5] 국어과 교육과정.pdf"]
archive = root / "문해력-도감.zip"
with ZipFile(archive, "w", compression=ZIP_DEFLATED) as output:
    for name in files:
        output.write(root / name, name)
with ZipFile(archive) as package, tempfile.TemporaryDirectory() as clean:
    assert package.testzip() is None and package.namelist() == files
    package.extractall(clean)
    html = (Path(clean) / "index.html").read_text(encoding="utf-8")
    for name in files:
        assert (Path(clean) / name).read_bytes() == (root / name).read_bytes()
        if name.endswith(".pdf"):
            assert name in html
print(archive.name, len(files), "files", archive.stat().st_size, "bytes")

