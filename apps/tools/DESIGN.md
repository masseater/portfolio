# Design of the tools page

The page looks like a linter's report. It opens with real findings, and the map below it is a list whose rows are joined by curves.

## Color

| Token      | Light     | Dark      | Use                                           |
| ---------- | --------- | --------- | --------------------------------------------- |
| `--ground` | `#f2f4f0` | `#121813` | Page background                               |
| `--raised` | `#fbfcfa` | `#1a221c` | The map and the code samples                  |
| `--ink`    | `#17201a` | `#e7ece5` | Text and curves                               |
| `--quiet`  | `#55635a` | `#a0ada2` | Descriptions and labels                       |
| `--line`   | `#d3dad1` | `#2f3a31` | Rules between rows                            |
| `--signal` | `#b92f1c` | `#ff8166` | Findings, and what the chosen tool depends on |

`--signal` is the only accent. A dashed line in `--ink` marks the tools that use the chosen one, so the two directions differ without color.

## Type

- Archivo Variable sets headings and text. Headings are narrowed with `font-stretch`.
- Commit Mono sets code, file names and commands.

## Wording

- Headings name what the reader gets, without commas or parentheses.
- Rows say what a tool does in one short line.
- Numbers and findings are measured, never invented.

## Motion

Only opacity and scrolling move, and only under `prefers-reduced-motion: no-preference`.
