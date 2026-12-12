"""Export the tested branch as an additive subdirectory of the existing Pages site.

Run from the branch checkout: python foundation/export_preview.py /path/to/main/preview/master-001
The stable root application and save schema are not modified by the export.
"""
from pathlib import Path
import shutil
import sys

source = Path(__file__).resolve().parent
destination = Path(sys.argv[1]).resolve()
destination.mkdir(parents=True, exist_ok=True)
template = (source.parent / "index.html").read_text()
if template.count('src="assets/worker-v093.js"') != 1:
    raise ValueError("Check the stable worker path before publishing")
template = template.replace('<head>', '<head><meta name="lwe-home" content="../../?v=093">', 1)
template = template.replace('src="assets/worker-v093.js"', 'src="../../assets/worker-v093.js"')
template = template.replace("get('scene')==='mill'", "get('scene')!=='legacy'", 1)
(destination / "index.html").write_text(template)
shutil.copytree(source, destination / "foundation", dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("*.py", "__pycache__", "*.md"))
