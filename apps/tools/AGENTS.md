# tools

This workspace is `masseater.dev/tools`, a static page that introduces the owner's tools and maps how they use each other.

`pages/tools/index.html` is written by hand and is the only source of the list and of the relations. The links in a tool's "Uses" line are the packages it depends on. The script draws the curves and the "Used by" line from them, so change a relation only in that line.

When a tool is added, renamed or retired, edit its row and every "Uses" line that names it. Copy the findings at the top of the page and the code samples from real output and from the README of each package.

Never name a private repository on the page. Do not say what language a tool is written in, because that can change.

`DESIGN.md` fixes the colors, the fonts and the wording.
