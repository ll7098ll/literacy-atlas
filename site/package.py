"""Assemble the static release and check a clean offline copy."""
import json
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
files = json.loads((root / "site/release.json").read_text(encoding="utf-8"))
assert files == ["index.html", "[별책5] 국어과 교육과정.pdf"]
archive = root / "문해력-도감.zip"
with ZipFile(archive, "w") as output:
    for name in files:
        # A checkout or rebuild changes mtimes. Keep ZIP metadata stable across runners.
        entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        output.writestr(entry, (root / name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=6)
with ZipFile(archive) as package, tempfile.TemporaryDirectory() as clean:
    assert package.testzip() is None and package.namelist() == files
    package.extractall(clean)
    html = (Path(clean) / "index.html").read_text(encoding="utf-8")
    for name in files:
        assert (Path(clean) / name).read_bytes() == (root / name).read_bytes()
        if name.endswith(".pdf"):
            assert name in html
print(archive.name, len(files), "files", archive.stat().st_size, "bytes")

