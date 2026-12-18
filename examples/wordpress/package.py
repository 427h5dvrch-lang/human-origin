"""Build the three-file WordPress prototype. No downloads or build dependencies."""
from pathlib import Path
import hashlib
import sys
import zipfile


def build(target):
    here = Path(__file__).resolve().parent
    web = here.parent / "web-pair"
    files = {
        "humanorigin-local-pair.php": here / "humanorigin-local-pair.php",
        "assets/humanorigin-pair-check.mjs": web / "humanorigin-pair-check.mjs",
        "assets/verify-pair.mjs": web / "verify-pair.mjs",
    }
    payload = {}
    for entry, source in files.items():
        if source.is_symlink() or not source.is_file():
            raise ValueError(f"Expected a local source file: {source}")
        payload[entry] = source.read_bytes()
    if b"from './verify-pair.mjs'" not in payload["assets/humanorigin-pair-check.mjs"]:
        raise ValueError("Check the web component imports before packaging")
    if target.suffix.lower() != ".zip":
        raise ValueError("Choose a new .zip file")
    with zipfile.ZipFile(target, "x") as archive:
        for entry in sorted(payload):
            name = "humanorigin-local-pair/" + entry
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, payload[entry], compress_type=zipfile.ZIP_STORED)
    with zipfile.ZipFile(target) as archive:
        if archive.testzip() is not None or len(archive.infolist()) != len(payload):
            raise ValueError("Invalid archive")
        for entry, data in payload.items():
            if archive.read("humanorigin-local-pair/" + entry) != data:
                raise ValueError(f"Changed bytes: {entry}")
    print(hashlib.sha256(target.read_bytes()).hexdigest(), target)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("python3 package.py /path/to/new-prototype.zip")
    build(Path(sys.argv[1]))
