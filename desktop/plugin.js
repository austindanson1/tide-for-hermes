// Tide for Hermes Desktop. Source and rebuild instructions in README.md.

import { createElement as h, useLayoutEffect, useRef } from 'react'

import { atom, Button, COMPOSER_AREAS, ListRow, SegmentedControl, SESSION_ROW_AREAS, THEMES_AREA, ToggleRow, useTheme, useValue } from '@hermes/plugin-sdk'

const themeCSS = "/* This sheet is owned by the Tide theme via Hermes' customCSS. It is removed on switch.\n   Do not apply window backing to transparent HUD, pet, or dictation overlay windows. */\n:root {\n  --tide-ink: #192337;\n  --tide-body: #27364a;\n  --tide-label: #435873;\n  --tide-muted: #586c85;\n  --tide-edge: #34558024;\n  --tide-glass: #ffffff92;\n  --tide-rim: #ffffffed;\n  --tide-haze: #e6f1fc;\n  --tide-key: #1e66c6;\n  --tide-inner: #ffffff63;\n  --tide-shade: #254a7119;\n  --tide-base: #f3f7fc;\n  --tide-rail: #e6edf6;\n  --tide-panel: #f8fbff;\n  --tide-wing: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNDQgMTI4IiBmaWxsPSJub25lIj4KPGRlZnM+CiAgPGxpbmVhckdyYWRpZW50IGlkPSJhIiB4MT0iMzAiIHkxPSIyMiIgeDI9IjEwNCIgeTI9IjEwMSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgPHN0b3Agc3RvcC1jb2xvcj0iI2UyZmZmZiIvPjxzdG9wIG9mZnNldD0iLjEzIiBzdG9wLWNvbG9yPSIjOGZmOWZmIi8+PHN0b3Agb2Zmc2V0PSIuMzUiIHN0b3AtY29sb3I9IiMyNmM5ZWEiLz4KICAgIDxzdG9wIG9mZnNldD0iLjY1IiBzdG9wLWNvbG9yPSIjNDE2NWNmIi8+PHN0b3Agb2Zmc2V0PSIuODciIHN0b3AtY29sb3I9IiM5ZTliZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmY0ZmYiLz4KICA8L2xpbmVhckdyYWRpZW50PgogIDxsaW5lYXJHcmFkaWVudCBpZD0iYiIgeDE9IjEwNSIgeTE9IjIwIiB4Mj0iMTciIHkyPSIxMTAiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj4KICAgIDxzdG9wIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9Ii4xOCIgc3RvcC1jb2xvcj0iIzc5ZGFmYSIvPjxzdG9wIG9mZnNldD0iLjQ3IiBzdG9wLWNvbG9yPSIjMjU4NmVkIi8+CiAgICA8c3RvcCBvZmZzZXQ9Ii43MSIgc3RvcC1jb2xvcj0iIzc4NmRlZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZkYmJlNiIvPgogIDwvbGluZWFyR3JhZGllbnQ+CiAgPGxpbmVhckdyYWRpZW50IGlkPSJjIiB4MT0iNTIiIHkxPSIzNyIgeDI9IjY3IiB5Mj0iMTE0IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CiAgICA8c3RvcCBzdG9wLWNvbG9yPSIjMGM1YmE2Ii8+PHN0b3Agb2Zmc2V0PSIuMzIiIHN0b3AtY29sb3I9IiMxMzIzNjIiLz48c3RvcCBvZmZzZXQ9Ii41NyIgc3RvcC1jb2xvcj0iIzQ3OGZmOCIvPgogICAgPHN0b3Agb2Zmc2V0PSIuNzYiIHN0b3AtY29sb3I9IiM0YTM2YWQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNjOTliZjciLz4KICA8L2xpbmVhckdyYWRpZW50PgogIDxsaW5lYXJHcmFkaWVudCBpZD0iZCIgeDE9IjI4IiB5MT0iMzUiIHgyPSIxMTciIHkyPSI2OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgPHN0b3Agc3RvcC1jb2xvcj0iI2ZmZiIvPjxzdG9wIG9mZnNldD0iLjMiIHN0b3AtY29sb3I9IiM5YWY1ZmYiIHN0b3Atb3BhY2l0eT0iLjE5Ii8+PHN0b3Agb2Zmc2V0PSIuNiIgc3RvcC1jb2xvcj0iI2Q1ZThmZiIgc3RvcC1vcGFjaXR5PSIuOSIvPjxzdG9wIG9mZnNldD0iLjc0IiBzdG9wLWNvbG9yPSIjYTdiMWZmIiBzdG9wLW9wYWNpdHk9Ii4xNiIvPjxzdG9wIG9mZnNldD0iLjk4IiBzdG9wLWNvbG9yPSIjZmZlOWZmIi8+CiAgPC9saW5lYXJHcmFkaWVudD4KICA8bGluZWFyR3JhZGllbnQgaWQ9ImUiIHgxPSI1MCIgeTE9IjM4IiB4Mj0iNzgiIHkyPSI5MyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgPHN0b3Agc3RvcC1jb2xvcj0iI2ZmZiIgc3RvcC1vcGFjaXR5PSIuODIiLz48c3RvcCBvZmZzZXQ9Ii40NSIgc3RvcC1jb2xvcj0iIzhhZGFmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIuNjkiIHN0b3AtY29sb3I9IiM5MWIyZmYiLz48c3RvcCBvZmZzZXQ9Ii45IiBzdG9wLWNvbG9yPSIjZDZiOGZlIiBzdG9wLW9wYWNpdHk9Ii4yNiIvPgogIDwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPHBhdGggZD0iTTQ0IDc2QzU0IDc5IDcxIDgyIDg3IDc3Qzc2IDk1IDQ2IDEwMyAyOSAxMTlDMzIgMTAzIDM3IDg5IDQ0IDc2WiIgZmlsbD0idXJsKCNjKSIgc3Ryb2tlPSJ1cmwoI2QpIiBzdHJva2Utd2lkdGg9IjEuNCIvPgo8cGF0aCBkPSJNNDQgNzdRNTIgODcgODIgODBRNDkgOTEgMjkgMTE5QzMyIDEwMiAzNiA4OSA0NCA3N1oiIGZpbGw9InVybCgjYikiLz4KPHBhdGggZD0iTTIzIDUzQzQ5IDU4IDc0IDQwIDExOSAzN0MxMDQgODEgNTYgOTQgMjMgNTNaIiBmaWxsPSJ1cmwoI2MpIiBzdHJva2U9InVybCgjZCkiIHN0cm9rZS13aWR0aD0iMS4zIi8+CjxwYXRoIGQ9Ik0yMyA1M0M1MSA2OSA4NSA0OCAxMTkgMzdDOTEgNTggNzcgODYgNDAgNjlRMjkgNjMgMjMgNTNaIiBmaWxsPSJ1cmwoI2EpIi8+CjxwYXRoIGQ9Ik0yNSA1NFE1NSA3MiAxMTAgNDNDODMgNjIgNTkgODQgMjUgNTRaIiBmaWxsPSJ1cmwoI2UpIi8+CjxwYXRoIGQ9Ik0xMiAyNUM1MyAzNyA4NyAxMSAxMzIgMTBDMTEwIDU4IDQwIDgzIDEyIDI1WiIgZmlsbD0idXJsKCNjKSIvPgo8cGF0aCBkPSJNMTIgMjVDNTMgMzcgODcgMTEgMTMyIDEwQzk1IDIwIDgyIDUyIDQzIDU0UTIzIDQ5IDEyIDI1WiIgZmlsbD0idXJsKCNhKSIvPgo8cGF0aCBkPSJNMTIgMjVDNjYgNDAgODMgMTAgMTMyIDEwQzkzIDE1IDczIDQwIDM3IDM4UTE1IDMyIDEyIDI1WiIgZmlsbD0idXJsKCNlKSIvPgo8cGF0aCBkPSJNMTggMzRDNjggNjkgOTIgMTggMTMyIDEwQzExNyA0MyA1MCA4NSAxOCAzNFoiIGZpbGw9InVybCgjYikiIGZpbGwtb3BhY2l0eT0iLjU3Ii8+CjxwYXRoIGQ9Ik0xMiAyNUM1MyAzNyA4NyAxMSAxMzIgMTBDMTEwIDU4IDQwIDgzIDEyIDI1Wk0xOSAzNEM2MyA2NyAxMDMgMTQgMTMxIDExTTI3IDU4QzY3IDg4IDkwIDU3IDExMiA0N00zMiAxMDhMNDIgODMiIHN0cm9rZT0idXJsKCNkKSIgc3Ryb2tlLXdpZHRoPSIxLjU1IiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHBhdGggZD0iTTIxIDI4UTQzIDMzIDc0IDIzTTk1IDIzUTEwNiAxNyAxMjMgMTNNODMgNTVROTUgNTEgMTA3IDQwIiBzdHJva2U9IndoaXRlIiBzdHJva2Utb3BhY2l0eT0iLjg4IiBzdHJva2Utd2lkdGg9IjEuMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+Cjwvc3ZnPg==\");\n  --tide-orbit: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ii0yMTggLTE1NCA0MzYgMzA4IiBmaWxsPSJub25lIj48ZyBzdHJva2U9IiM3MTlkY2UiIHN0cm9rZS13aWR0aD0iLjgiIG9wYWNpdHk9Ii42NiI+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMy43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoNy41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxMS4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDE4Ljc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyMi41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyNi4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzApIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDMzLjc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgzNy41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg0MS4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoNDUpIiBkPSJNMCAtMTI2djciIG9wYWNpdHk9IjAuNzYiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg0OC43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoNTIuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoNTYuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDYwKSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg2My43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoNjcuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoNzEuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg3OC43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoODIuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoODYuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDkzLjc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg5Ny41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxMDEuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDEwNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTA4Ljc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxMTIuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTE2LjI1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxMjApIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDEyMy43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTI3LjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDEzMS4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTM1KSIgZD0iTTAgLTEyNnY3IiBvcGFjaXR5PSIwLjc2Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTM4Ljc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxNDIuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTQ2LjI1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxNTApIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDE1My43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTU3LjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDE2MS4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTY1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxNjguNzUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDE3Mi41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxNzYuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDE4My43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTg3LjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDE5MS4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTk1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxOTguNzUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDIwMi41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyMDYuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDIxMCkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjEzLjc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyMTcuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjIxLjI1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyMjUpIiBkPSJNMCAtMTI2djciIG9wYWNpdHk9IjAuNzYiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyMjguNzUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDIzMi41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyMzYuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI0MCkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjQzLjc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyNDcuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjUxLjI1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyNTUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI1OC43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjYyLjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI2Ni4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjczLjc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyNzcuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjgxLjI1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgyODUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI4OC43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMjkyLjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI5Ni4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzAwKSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgzMDMuNzUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDMwNy41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgzMTEuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDMxNSkiIGQ9Ik0wIC0xMjZ2NyIgb3BhY2l0eT0iMC43NiIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDMxOC43NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzIyLjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDMyNi4yNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzMwKSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgzMzMuNzUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDMzNy41KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgzNDEuMjUpIiBkPSJNMCAtMTI2djIuNSIgb3BhY2l0eT0iMC40NCIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDM0NSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzQ4Ljc1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgzNTIuNSkiIGQ9Ik0wIC0xMjZ2Mi41IiBvcGFjaXR5PSIwLjQ0Ii8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzU2LjI1KSIgZD0iTTAgLTEyNnYyLjUiIG9wYWNpdHk9IjAuNDQiLz48Y2lyY2xlIHI9IjExMiIgb3BhY2l0eT0iLjQ0Ii8+PGNpcmNsZSByPSI5NCIgc3Ryb2tlLWRhc2hhcnJheT0iMTAgMTggMSA0IDEgNSA0OCAzNSIgb3BhY2l0eT0iLjQzIi8+PHBhdGggZD0iTS0yMTQgMEgtOTNNOTMgMEgyMTRNMCAtMTQ3Vi0xMDZNMCAxMDZWMTQ3IiBvcGFjaXR5PSIuNDMiLz48cGF0aCBkPSJNLTE0MSAwbDUgLTUgNSA1IC01IDV6IE0xMzEgMGw1IC01IDUgNSAtNSA1eiBNMCAtMTQwbDUgNSAtNSA1IC01IC01eiBNMCAxMzBsNSA1IC01IDUgLTUgLTV6IiBmaWxsPSIjODNiOWVkIiBvcGFjaXR5PSIuNyIvPjxlbGxpcHNlIHJ4PSIxNzIiIHJ5PSI3OSIgdHJhbnNmb3JtPSJyb3RhdGUoLTIzKSIgb3BhY2l0eT0iLjMyIi8+PHBhdGggZD0iTS05OSAtNTJBMTEyIDExMiAwIDAgMS0zMSAtMTA4TTQyIDEwNEExMTIgMTEyIDAgMCAwIDg3IDcwIiBzdHJva2U9IiM3YmM3ZmYiIHN0cm9rZS13aWR0aD0iMS44Ii8+PGNpcmNsZSBjeD0iMTI1IiBjeT0iLTkyIiByPSIyIiBmaWxsPSIjOTFlOWZhIi8+PGNpcmNsZSBjeD0iLTEyNiIgY3k9IjkyIiByPSIyLjMiIGZpbGw9IiNhZTk4ZmMiLz48L2c+PC9zdmc+\");\n  --tide-chosen: var(--tide-selection, #60c2fa);\n  --tide-pool: color-mix(in srgb, var(--tide-chosen) 18%, transparent);\n  --tide-field:\n    radial-gradient(ellipse 68% 78% at 4% 0%, var(--tide-pool), transparent 86%),\n    radial-gradient(ellipse 60% 69% at 105% 5%, #dcbef74a, transparent 88%),\n    radial-gradient(ellipse 69% 43% at 101% 100%, #9a96f652, transparent),\n    radial-gradient(ellipse 62% 37% at 0% 104%, #6bd9f957, transparent),\n    linear-gradient(133deg,#eef5fc 2%,#f8fbff 40%,#eff3ff);\n  --tide-focus: 0 0 0 3px color-mix(in srgb,var(--dt-ring) 23%,transparent);\n  --tide-band: 24%;\n  --tide-falloff: 10%;\n  --tide-current: 41%;\n  --tide-mark: #0f223380;\n  --tide-cast: #5381aa1f;\n  --tide-well: linear-gradient(120deg, #fffffffa, #f2f7ffeb);\n  --tide-sheen: linear-gradient(136deg, #ffffff, #ffffff92 35%, #98c2dd6e 62%, #baa4f187 92%, #ffffff);\n  --tide-send: linear-gradient(163deg, #66baff, #2879dc 48%, #204ab9 90%);\n  --tide-send-ink: white;\n  --tide-bubble: linear-gradient(144deg, #f9fdffeb, #deebffe3);\n  --tide-ray: #399cd8;\n  --tide-gold: #ffc471;\n  --tide-floor: #5177dc;\n  --tide-glow: #8cbdff52;\n  --tide-edge-bright: #4075a958;\n  --radius-scalar: .92;\n}\n:root[data-hermes-mode=\"dark\"] {\n  --tide-ink: #f0f5ff;\n  --tide-body: #dce5f1;\n  --tide-label: #bfccdd;\n  --tide-muted: #a0aec2;\n  --tide-edge: #bbdaf222;\n  --tide-glass: #e6f2ff0c;\n  --tide-rim: #e4f7ff31;\n  --tide-haze: #1c2d3b;\n  --tide-key: #8be8fa;\n  --tide-inner: #caecff0c;\n  --tide-shade: #050a1399;\n  --tide-base: #0e131b;\n  --tide-rail: #151b24;\n  --tide-panel: #1b2330;\n  --tide-pool: color-mix(in srgb, var(--tide-chosen) 10.5%, transparent);\n  --tide-field:\n    radial-gradient(ellipse 61% 70% at 3% 1%, var(--tide-pool), transparent 87%),\n    radial-gradient(ellipse 50% 80% at 104% 0%, #8262c420, transparent 96%),\n    radial-gradient(ellipse 65% 38% at 100% 106%, #685fc341, transparent),\n    radial-gradient(ellipse 58% 41% at -9% 108%, #227d9c4b, transparent),\n    linear-gradient(135deg,#111a24,#10141d 49%,#121826);\n  --tide-band: 17%;\n  --tide-falloff: 3.6%;\n  --tide-current: 33%;\n  --tide-mark: #f5fcff90;\n  --tide-cast: #03091291;\n  --tide-well: linear-gradient(122deg, #293b49de, #1d2837ed 55%, #22293feb);\n  --tide-sheen: linear-gradient(134deg, #e3fbffc9, #91efff52 19%, #b4cafa30 54%, #c3a0fb75 91%, #f5e5ff88);\n  --tide-send: linear-gradient(152deg,#dcffff 6%,#7ce7fc 63%,#77a9f5);\n  --tide-send-ink: #0d2034;\n  --tide-bubble: linear-gradient(143deg,#293b4aec,#213144e6);\n  --tide-ray: #83f0ff;\n  --tide-gold: #ffdc9d;\n  --tide-floor: #5dafff;\n  --tide-glow: #427ed33f;\n  --tide-edge-bright: #99d6fc4a;\n}\n:root[data-tide-strength=\"low\"] { --tide-band: 9%; --tide-falloff: 1%; --tide-current: 23%; }\n:root[data-tide-strength=\"vivid\"] { --tide-band: 33%; --tide-falloff: 14%; --tide-current: 47%; }\n:root[data-hermes-mode=\"dark\"][data-tide-strength=\"vivid\"] { --tide-band: 26%; --tide-falloff: 11%; --tide-current: 38%; }\n/* Hermes' native glass reset is important in base. Match that layer for full coverage. */\n@layer base {\n  :root[data-hermes-theme]:has([data-slot=\"sidebar-wrapper\"]),\n  :root[data-hermes-theme]:has([data-slot=\"sidebar-wrapper\"]) body,\n  :root[data-hermes-theme][data-hermes-mode] [data-slot=\"sidebar-wrapper\"] {\n    background: var(--tide-base) !important;\n  }\n}\n:root [data-slot=\"sidebar-wrapper\"] {\n  --ui-sidebar-surface-background: var(--tide-rail);\n  --ui-chat-surface-background: var(--tide-base);\n  --ui-editor-surface-background: var(--tide-base);\n  --ui-text-primary: var(--tide-ink);\n  --ui-text-secondary: var(--tide-body);\n  --ui-text-tertiary: var(--tide-muted);\n  --ui-text-quaternary: color-mix(in srgb, var(--tide-muted) 83%, var(--tide-rail));\n  --sidebar-edge-border: var(--tide-edge);\n  --ui-control-hover-background: var(--tide-glass);\n  --ui-row-hover-background: var(--tide-glass);\n  --ui-row-active-background: var(--tide-haze);\n  --ui-control-active-background: var(--tide-haze);\n  --ui-stroke-secondary: var(--tide-edge);\n  --ui-stroke-primary: var(--tide-edge-bright);\n  -webkit-font-smoothing: antialiased;\n}\n[data-titlebar-cluster] button { border-radius: .48rem; color: var(--tide-muted); }\n[data-titlebar-cluster] button:hover { color: var(--tide-ink); }\n[data-panel-header]::after { content: \"\"; position: absolute; pointer-events: none; inset: auto 0 0; height: 1px; background: var(--tide-edge); z-index: 2; }\n[data-tree-group=\"grp-sessions\"] [data-panel-header] { background: var(--tide-rail); }\n[data-slot=\"pane-tab\"] .uppercase { text-overflow: ellipsis; text-transform: none; font-size: .775rem; letter-spacing: -.005em; }\n[data-slot=\"pane-tab\"]:not([data-vertical]) { color: var(--tide-muted); background: transparent; }\n[data-slot=\"pane-tab\"][data-active=true] {\n  color: var(--tide-ink);\n  background: linear-gradient(0deg, color-mix(in srgb, var(--tide-chosen) 13%, transparent), transparent);\n  border-color: transparent;\n  box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--tide-chosen) 75%, var(--tide-ink));\n}\n[data-slot=\"pane-tab\"][data-active=true] .pane-tab-content .truncate { text-overflow: ellipsis; font-weight: 590; }\n[data-slot=\"pane-tab\"][data-active=true] .pane-tab-content .absolute[class*=\"bottom-0\"] { opacity: 0; }\n[data-slot=\"statusbar\"] { min-height: 1.55rem; box-shadow: inset 0 1px var(--tide-edge); background: var(--tide-rail); }\n[data-slot=\"statusbar\"] button { color: var(--tide-muted); }\n[data-slot=\"profile-rail\"] { border-block-start: 1px solid var(--tide-edge); padding-block: .43rem .29rem; }\n[data-slot=\"profile-rail\"] button { border-radius: .5rem; }\n[data-slot=\"profile-rail\"] button[aria-pressed=true] { background: var(--tide-glass); box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge); }\n:is([data-slot=\"dropdown-menu-content\"],[data-slot=\"context-menu-content\"],[data-slot=\"popover-content\"],[data-slot=\"command-dialog\"]) {\n  border-radius: 1rem;\n  box-shadow: inset 0 1px var(--tide-rim), 0 12px 36px -9px var(--tide-shade), 0 0 0 1px var(--tide-edge);\n  background-color: var(--tide-panel);\n}\n:is([data-slot=\"dropdown-menu-item\"],[data-slot=\"context-menu-item\"],[data-slot=\"command-item\"]) { border-radius: .6rem; }\n:is([data-slot=\"dropdown-menu-item\"],[data-slot=\"context-menu-item\"])[data-highlighted] { background-color: var(--tide-haze); }\n[data-slot=\"dialog-content\"]:not([data-state=\"closed\"]) { border-radius: 1.25rem; }\n[data-panel-header] [data-slot=\"pane-tab\"]:not([data-vertical]) { background: transparent; box-shadow: none; border: none; padding-inline: .2rem; }\n[data-panel-header] [data-slot=\"pane-tab\"] .pane-tab-content { position: relative; }\n[data-panel-header] [data-slot=\"pane-tab\"][data-active=\"true\"] .pane-tab-content {\n  border-radius: .6rem;\n  background: linear-gradient(115deg, var(--tide-pool), var(--tide-glass));\n  box-shadow: inset 0 1px 0 var(--tide-rim), inset 0 0 0 1px var(--tide-edge);\n  height: calc(100% - .48rem);\n  align-self: center;\n}\n[data-panel-header] [data-slot=\"pane-tab\"]:not([data-active=\"true\"]):hover .pane-tab-content { background-color: var(--tide-glass); border-radius: .6rem; height: calc(100% - .48rem); align-self: center; }\n[data-titlebar-cluster] button:hover { background: var(--tide-glass); }\n\n[data-overlay-surface] [data-glass-raised]:has([data-tour=\"overlay-nav\"]) {\n  border-radius: 1.42rem;\n  border: 1px solid var(--tide-edge);\n  background: radial-gradient(ellipse 93% 45% at 8% -13%, var(--tide-pool), transparent), var(--tide-base);\n  box-shadow: inset 0 1px var(--tide-rim), 0 30px 80px -19px var(--tide-shade);\n  --ui-sidebar-surface-background: var(--tide-rail);\n  --ui-row-active-background: var(--tide-haze);\n  --ui-row-hover-background: var(--tide-glass);\n  --ui-control-hover-background: var(--tide-glass);\n  --ui-text-primary: var(--tide-ink);\n  --ui-text-secondary: var(--tide-body);\n  --ui-text-tertiary: var(--tide-muted);\n}\n[data-tour=\"overlay-nav\"] { box-shadow: inset -1px 0 var(--tide-edge); }\n[data-tour=\"overlay-nav\"] [aria-current=\"page\"] { border-radius: .7rem; background: linear-gradient(100deg, var(--tide-pool), var(--tide-glass)); box-shadow: inset 0 1px var(--tide-rim); }\n\n/* Sidebar. Tints sit underneath Hermes' real leads, titles, action menus and badges. */\n[data-tour=\"sessions-sidebar\"] {\n  background: radial-gradient(ellipse 130% 28% at 2% 0%, color-mix(in srgb, var(--tide-key) 5%, transparent), transparent), var(--tide-rail);\n  border-color: var(--tide-edge);\n}\n[data-tour=\"sessions-sidebar\"] [data-sidebar=\"menu-button\"] {\n  border-radius: .7rem;\n  font-size: .845rem;\n  color: var(--tide-body);\n  font-weight: 465;\n  gap: .65rem;\n  min-height: 1.875rem;\n  padding-inline: .7rem;\n  position: relative;\n}\n[data-sidebar=\"menu-button\"]:is(:hover,[data-active=true]) { background-color: var(--tide-glass); }\n[data-tour=\"sessions-sidebar\"] [data-sidebar=\"menu-button\"]:has([data-tour=\"sidebar-nav-new-session\"]) {\n  min-height: 2.38rem;\n  border-radius: .86rem;\n  margin-block: .1rem .25rem;\n  color: var(--tide-ink);\n  font-weight: 580;\n  background: radial-gradient(70% 120% at 8% -25%, var(--tide-pool), transparent), linear-gradient(151deg,var(--tide-glass), transparent), var(--tide-glass);\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge), 0 5px 12px -10px var(--tide-shade);\n}\n[data-sidebar=\"menu-button\"]:has([data-tour=\"sidebar-nav-new-session\"]) .codicon-robot {\n  color: transparent;\n  background: var(--tide-wing) center / contain no-repeat;\n  width: 1.15rem;\n  height: 1.08rem;\n}\n[data-sidebar=\"menu-button\"] [data-slot=\"kbd\"] { background: transparent; border: 0; box-shadow: none; padding: 0; font-family: inherit; font-size: .725rem; }\n[data-tour=\"sessions-sidebar\"] div:has(> input[type=text][placeholder]) {\n  border-radius: .7rem;\n  background-color: color-mix(in srgb, var(--tide-base) 60%, transparent);\n  border: 1px solid var(--tide-edge);\n  padding-inline: .62rem;\n  color: var(--tide-muted);\n  min-width: 100%;\n  margin-bottom: .22rem;\n  opacity: 1;\n}\n[data-tour=\"sessions-sidebar\"] input::placeholder { color: var(--tide-muted); }\n[data-tour=\"sessions-sidebar\"] div:has(> input:focus-visible) { box-shadow: var(--tide-focus); }\n[data-sessions-mode] button[aria-expanded] > .uppercase {\n  color: var(--tide-label);\n  font-size: .685rem;\n  letter-spacing: .115em;\n  font-weight: 640;\n}\n[data-sessions-mode] button[aria-expanded] > .uppercase .dither {\n  background: var(--tide-muted);\n  height: 2px;\n  border-radius: 2px;\n  opacity: .6;\n}\n[data-sessions-mode] [data-session-pin-drop]:not(:has([data-tide-track])) { padding-bottom: .1rem; }\n[data-sessions-mode] [data-sessions-project] [data-slot=\"row-button\"][aria-label] > span {\n  font-size: .84375rem;\n  font-weight: 595;\n  color: var(--tide-ink);\n}\n[data-sessions-mode] [data-sessions-project] [data-row-actions] button:has(.codicon-add) { opacity: .8; color: var(--tide-label); }\n[data-sessions-mode] [data-sessions-project] [data-row-actions] button:hover { opacity: 1; }\n[data-sessions-mode] [data-sessions-project] [data-slot=\"row-button\"]:has(.codicon-ellipsis) { opacity: .8; }\n[data-sessions-mode] .row-hover:has([data-tide-track]) {\n  --ui-row-hover-background: transparent;\n  --ui-row-active-background: transparent;\n  isolation: isolate;\n  min-height: 1.875rem;\n  border-radius: .62rem;\n}\n[data-sessions-mode] .row-hover:has([data-tide-track]):not([data-glass-opaque]) { background-color: transparent; }\n[data-sessions-mode] .row-hover:has([data-tide-track]) .hover-marquee { color: var(--tide-body); }\n[data-sessions-mode] .row-hover:has([data-tide-selected]) .hover-marquee { color: var(--tide-ink); font-weight: 610; }\n[data-sessions-mode] .row-hover:has([data-tide-track]) [data-slot=\"row-button\"]:focus-visible { box-shadow: none; outline: none; }\n[data-sessions-mode] .row-hover:has([data-tide-track]):has([data-slot=\"row-button\"]:focus-visible) {\n  outline: 2px solid var(--tide-key);\n  outline-offset: -2px;\n}\n@property --tide-tint { syntax: \"<color>\"; inherits: false; initial-value: #78d8fa; }\n[data-tide-track] {\n  --tide-stripe: color-mix(in srgb, var(--tide-tint) 73%, #244167);\n  --tide-start: var(--tide-band);\n  --tide-end: var(--tide-falloff);\n  position: absolute;\n  pointer-events: none;\n  user-select: none;\n  inset: 0;\n  z-index: -1;\n  border-radius: .63rem;\n  color: var(--tide-tint);\n  background: linear-gradient(100deg,color-mix(in srgb,currentColor var(--tide-start),transparent),color-mix(in srgb,currentColor var(--tide-end),transparent) 99%);\n  box-shadow: inset 0 1px var(--tide-inner);\n}\n:root[data-hermes-mode=\"dark\"] [data-tide-track] { --tide-stripe: var(--tide-tint); }\n[data-tide-track]::before {\n  content: \"\";\n  position: absolute;\n  inset-inline-start: .12rem;\n  top: 50%;\n  height: 53%;\n  max-height: 2.375rem;\n  transform: translateY(-50%);\n  width: .22rem;\n  background: var(--tide-stripe);\n  box-shadow: inset 0 1px #ffffff56, 0 0 7px color-mix(in srgb,currentColor 21%,transparent);\n  border-radius: .5rem;\n}\n.row-hover:hover [data-tide-track] { --tide-start: calc(var(--tide-band) + 6%); --tide-end: calc(var(--tide-falloff) + 5%); }\n[data-tide-track][data-tide-selected] {\n  --tide-start: var(--tide-current);\n  --tide-end: calc(var(--tide-current) * .55);\n  background: radial-gradient(75% 170% at 10% -56%, var(--tide-rim), transparent),\n    linear-gradient(102deg, color-mix(in srgb,currentColor var(--tide-start),transparent), color-mix(in srgb,currentColor var(--tide-end),transparent));\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 -1px var(--tide-inner), inset 0 0 0 1px color-mix(in srgb, currentColor 44%, var(--tide-edge)), 0 4px 11px -6px var(--tide-shade);\n}\n[data-tide-track][data-tide-selected]::before {\n  width: .28rem;\n  height: 69%;\n  box-shadow: inset 0 1px #ffffff70, 0 0 10px color-mix(in srgb,currentColor 48%,transparent);\n}\n[data-tide-glint] {\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  opacity: 0;\n  background: radial-gradient(98% 110% at 4% 70%,color-mix(in srgb,currentColor 50%,transparent),transparent);\n}\n@media (max-height: 780px) {\n  [data-sessions-mode] .row-hover:has([data-tide-track]) { min-height: 1.68rem; }\n  [data-tour=\"sessions-sidebar\"] [data-sidebar=\"menu-button\"] { min-height: 1.65rem; }\n}\n@media (forced-colors: active) {\n  [data-tide-track][data-tide-selected] { outline: 2px solid Highlight; outline-offset: -2px; }\n}\n[data-sessions-mode] [data-sessions-project] .row-hover [data-tide-track] { inset-inline-start: -.3rem; }\n[data-sessions-mode] .row-hover:has([data-tide-track]) .session-row-tail { font-variant-numeric: tabular-nums; }\n[data-sessions-mode] .row-hover [data-row-actions] time { color: var(--tide-label); }\n[data-sessions-mode] .row-hover:has([data-tide-track]) .hover-marquee { font-size: .835rem; }\n[data-tour=\"sessions-sidebar\"] [data-sidebar=\"menu-button\"] [data-slot=\"kbd-group\"] { gap: .15rem; color: var(--tide-muted); opacity: 1; }\n[data-tour=\"sessions-sidebar\"] [data-sidebar=\"menu-button\"] kbd { width: auto; min-width: 0; }\n\n/* Prefer the host's font scale, panels, sticky prompts and virtual transcript window. */\n[data-chat-surface] {\n  container: tide-pane / inline-size;\n  --message-text-indent: .68rem;\n  --conversation-turn-gap: .975rem;\n  --conversation-text-base-size: .925rem;\n  --conversation-caption-base-size: .8rem;\n  --conversation-tool-base-size: .78rem;\n  --paragraph-gap: .9rem;\n  --dt-line-height: 1.59;\n  --conversation-scaffold-text: var(--tide-label);\n  --conversation-scaffold-meta: var(--tide-muted);\n  --sticky-human-top: .625rem;\n}\n:root[data-tide-width=\"reading\"] [data-chat-surface] { --composer-width: 50rem; }\n:root[data-tide-width=\"wide\"] [data-chat-surface] { --composer-width: 66rem; }\n[data-slot=\"composer-bounds\"] {\n  background: var(--tide-field);\n  container-type: inline-size;\n  container-name: tide-pane;\n}\n[data-slot=\"aui_thread-content\"]:not(:has([data-slot=\"aui_intro\"])) { padding-block-start: clamp(1rem, 5.5vh, 4.75rem); }\n[data-slot=\"aui_user-bubble-actions\"]:not(:has([contenteditable=\"true\"],textarea,[data-slot*=\"attachment\"],[data-slot*=\"todo\"])) {\n  width: fit-content;\n  max-width: min(90%, 43rem);\n  margin-inline-start: auto;\n}\n[data-slot=\"aui_user-message-root\"] .composer-human-message {\n  color: var(--tide-ink);\n  padding: .79rem 1.24rem;\n  border: 1px solid var(--dt-user-bubble-border);\n  border-radius: 1.28rem 1.28rem .45rem 1.28rem;\n  background: radial-gradient(95% 140% at 90% -58%,var(--tide-pool),transparent), var(--tide-bubble);\n  box-shadow: inset 0 1px var(--tide-rim), 0 7px 18px -13px var(--tide-shade);\n  backdrop-filter: blur(18px);\n  max-width: 100%;\n  line-height: 1.48;\n}\n[data-slot=\"aui_user-message-root\"] .composer-human-message:hover { border-color: var(--tide-edge-bright); }\n[data-slot=\"aui_user-bubble-actions\"] .sticky-human-clamp { padding-inline-end: 0; }\n[data-slot=\"aui_user-bubble-actions\"] .composer-human-message + div.absolute { border-radius: .65rem; }\n[data-slot=\"aui_response-group\"] { --scaffold-block-gap: .72rem; }\n[data-slot=\"aui_response-group\"]::before {\n  content: \"\";\n  display: block;\n  flex: 0 0 auto;\n  margin-inline-start: var(--message-text-indent);\n  width: 1.68rem;\n  height: 1.5rem;\n  background: center / contain no-repeat var(--tide-wing);\n  filter: drop-shadow(0 3px 5px var(--tide-glow));\n}\n[data-slot=\"aui_assistant-message-content\"] .aui-md {\n  color: var(--tide-body);\n  letter-spacing: -.012em;\n  font-weight: 405;\n}\n[data-slot=\"aui_assistant-message-content\"] :is(h1,h2,h3,[data-streamdown=\"strong\"]) { color: var(--tide-ink); font-weight: 595; }\n[data-slot=\"aui_assistant-message-content\"] :is(h1,h2,h3) { letter-spacing: -.026em; line-height: 1.29; }\n[data-slot=\"aui_assistant-message-content\"] h2 { font-size: 1.3em; }\n[data-slot=\"aui_assistant-message-content\"] :is(pre,code,table) { letter-spacing: normal; }\n[data-slot=\"aui_assistant-message-content\"] pre { border-radius: .95rem; }\n[data-slot=\"aui_assistant-message-content\"] a { text-decoration-thickness: 1px; text-underline-offset: .2em; }\n[data-slot=\"aui_msg-actions\"] .aui-message-actions-desktop { gap: .15rem; }\n[data-slot=\"aui_msg-actions\"] .aui-message-actions-desktop button:not(:disabled) {\n  border-radius: .48rem;\n  width: 1.5rem;\n  height: 1.5rem;\n  color: var(--tide-muted);\n  opacity: .93;\n}\n[data-slot=\"aui_msg-actions\"] .aui-message-actions-desktop button:not(:disabled):hover {\n  color: var(--tide-ink);\n  background: var(--tide-glass);\n  box-shadow: inset 0 0 0 1px var(--tide-edge);\n  opacity: 1;\n}\n[data-slot=\"aui_msg-actions\"]:has(button:focus-visible) { opacity: 1; }\n:root[data-hermes-mode] [data-slot=\"aui_thinking-disclosure\"] {\n  --conversation-scaffold-text: var(--tide-label);\n  --conversation-scaffold-meta: var(--tide-muted);\n  color: var(--tide-label) !important;\n  opacity: 1 !important;\n}\n[data-slot=\"aui_intro\"] { position: relative; isolation: isolate; }\n[data-slot=\"aui_intro\"]::before {\n  content: \"\";\n  width: min(29rem, 92cqi, 46vh);\n  height: min(18rem, 59cqi, 30vh);\n  display: block;\n  position: relative;\n  background:\n    var(--tide-wing) center / auto 43% no-repeat,\n    var(--tide-orbit) center / contain no-repeat,\n    radial-gradient(ellipse 43% 52% at center, var(--tide-glow), transparent);\n  filter: drop-shadow(0 7px 11px var(--tide-glow));\n}\n[data-slot=\"aui_intro\"] .wordmark.fit-text {\n  display: block;\n  font-family: var(--dt-font-sans, -apple-system, system-ui, sans-serif);\n  line-height: 1.13;\n  font-weight: 590;\n  letter-spacing: .205em;\n  width: 100% !important;\n  margin: .44rem auto .8rem;\n  color: var(--tide-ink);\n  mix-blend-mode: normal;\n}\n[data-slot=\"aui_intro\"] .wordmark.fit-text > span:not([aria-hidden]) { container-type: normal; display: block; }\n[data-slot=\"aui_intro\"] .wordmark.fit-text > span:not([aria-hidden]) > span { font-size: clamp(1.05rem,3.6cqi,2.125rem); }\n[data-slot=\"aui_intro\"] .wordmark.fit-text > [aria-hidden] { display: none; }\n[data-slot=\"aui_intro\"] p:last-child:not(.wordmark) { color: var(--tide-label); max-width: 29rem; font-size: .95rem; line-height: 1.55; text-wrap: balance; letter-spacing: -.006em; }\n@container tide-pane (width < 39rem) {\n  [data-slot=\"aui_thread-content\"] { padding-inline: 1rem; }\n  [data-slot=\"aui_user-bubble-actions\"]:not(:has(textarea)) { max-width: 96%; }\n  [data-slot=\"aui_intro\"] .wordmark.fit-text { letter-spacing: .13em; }\n  [data-slot=\"aui_intro\"] p:last-child:not(.wordmark) { font-size: .85rem; }\n}\n@media (max-height: 660px) {\n  [data-slot=\"aui_intro\"]::before { height: 19vh; }\n  [data-slot=\"aui_intro\"] .wordmark.fit-text > span:not([aria-hidden]) > span { font-size: 1.22rem; }\n  [data-chat-surface] { --conversation-turn-gap: .75rem; }\n}\n[data-slot=\"aui_intro\"] { translate: 0 -2vh; }\n[data-slot=\"aui_response-group\"]:last-of-type [data-slot=\"aui_msg-actions\"]:not(:empty) { opacity: .8; pointer-events: auto; }\n[data-slot=\"aui_response-group\"]:hover [data-slot=\"aui_msg-actions\"] { opacity: 1; }\n\n/* All inputs remain Hermes controls. Its measured dock still supplies transcript clearance. */\n[data-chat-surface] [data-slot=\"composer-dock\"]:not([data-popped-out]) {\n  --composer-control-size: 2rem;\n  --composer-control-primary-size: 2.125rem;\n  --composer-voice-menu-size: 1.125rem;\n  --composer-surface-pad-y: .72rem;\n  --composer-surface-pad-x: .825rem;\n  --composer-control-gap: .43rem;\n  --composer-row-gap: .54rem;\n  --composer-input-min-height: 2.1rem;\n  --composer-shell-pad-block-end: 1.05rem;\n  --composer-fill: var(--tide-panel);\n  --tide-radius: 1.66rem;\n}\n/* A shallow glass foot. Reflected light stays next to the actual input, even when\n   the composer grows, docks in a split pane, or changes width. No background image. */\n:root[data-tide-refraction] [data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] > div:has(> [data-slot=\"composer-surface\"]) {\n  --ray: var(--tide-ray);\n  --floor: color-mix(in srgb, var(--tide-chosen) 65%, var(--tide-floor));\n  --charge: .68;\n}\n:root[data-tide-refraction] [data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] > div:has(> [data-slot=\"composer-surface\"] :is(:focus-visible,button[aria-pressed=true])) {\n  --charge: 1;\n}\n:root[data-tide-refraction] [data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] > div:has(:is([data-slot=\"fan-menu-anchor\"] > button[aria-pressed=true],[data-dictating])) {\n  --ray: #ff716f;\n  --floor: #fb6c82;\n}\n/* Light collecting against the near edge and returning to the surface below. */\n:root[data-tide-refraction] [data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] > div:has(> [data-slot=\"composer-surface\"])::before {\n  content: \"\";\n  position: absolute;\n  inset: .5rem 0 -.2rem;\n  border-radius: var(--tide-radius);\n  box-shadow: 0 2px 3px -2px var(--tide-cast),\n    0 8px 12px -7px color-mix(in srgb, var(--floor) 47%, transparent),\n    inset 0 -1px 1px var(--tide-rim), inset 0 -3px 4px var(--tide-inner);\n  background:\n    radial-gradient(ellipse 10% .35rem at 9% 100%, white, var(--ray) 31%, transparent),\n    radial-gradient(ellipse 7% .32rem at 88% 100%, #fffbdf, var(--tide-gold) 37%, transparent),\n    linear-gradient(90deg, var(--tide-shade), var(--floor) 12%, var(--tide-inner) 38%, var(--tide-edge) 65%, var(--floor) 93%, var(--tide-shade));\n  mask-image: linear-gradient(to bottom, transparent calc(100% - 2.5rem), #000 calc(100% - .42rem));\n  opacity: var(--charge);\n  pointer-events: none;\n}\n:root[data-tide-refraction] [data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] > div:has(> [data-slot=\"composer-surface\"])::after {\n  content: \"\";\n  position: absolute;\n  bottom: -1.38rem;\n  height: 2rem;\n  inset-inline: -8%;\n  mask-image: linear-gradient(to right, transparent, black 15%, black 85%, transparent);\n  opacity: var(--charge);\n  pointer-events: none;\n  background:\n    radial-gradient(ellipse 8% 15% at 16% 47%, color-mix(in srgb, var(--ray) 64%, transparent), transparent),\n    radial-gradient(ellipse 17% 38% at 16% 47%, color-mix(in srgb, var(--floor) 42%, transparent), transparent),\n    radial-gradient(ellipse 6% 17% at 82% 47%, color-mix(in srgb, var(--tide-gold) 45%, transparent), transparent),\n    radial-gradient(ellipse 16% 39% at 82% 47%, color-mix(in srgb, var(--floor) 51%, transparent), transparent);\n  filter: blur(2px);\n}\n[data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] {\n  border-radius: var(--tide-radius,1.6rem);\n}\n[data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-root\"] > .pointer-events-none {\n  background: transparent !important;\n}\n[data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-surface\"] {\n  border: 1px solid transparent !important;\n  background: radial-gradient(ellipse 80% 165% at 4% -42%,var(--tide-pool), transparent 75%), var(--tide-well);\n  box-shadow: inset 0 1px 0 var(--tide-rim), inset 0 -1px 0 var(--tide-inner),\n    0 12px 32px -12px var(--tide-cast), 0 2px 7px -3px var(--tide-shade);\n  backdrop-filter: blur(20px) saturate(1.28);\n}\n[data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-surface\"] > [aria-hidden=true].absolute.inset-0 { background: transparent; }\n[data-slot=\"composer-surface\"]::before {\n  content: \"\";\n  pointer-events: none;\n  position: absolute;\n  inset: 0;\n  z-index: 5;\n  padding: 1px;\n  border-radius: inherit;\n  background:\n    radial-gradient(ellipse 13rem 7rem at var(--tide-lens-x,24%) var(--tide-lens-y,0%), #fff, #ccffff88 28%, transparent 88%),\n    var(--tide-sheen);\n  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\n  mask-composite: exclude;\n}\n[data-slot=\"composer-surface\"]::after {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  left: 0;\n  border-radius: inherit;\n  width: 100%;\n  height: 100%;\n  z-index: 0;\n  opacity: .56;\n  background:\n    radial-gradient(ellipse 9rem 1.75rem at var(--tide-lens-x,24%) 0%, color-mix(in srgb,var(--tide-rim) 72%, transparent), transparent),\n    radial-gradient(ellipse 16rem 6rem at var(--tide-lens-x,24%) var(--tide-lens-y,0%), var(--tide-inner), transparent);\n  pointer-events: none;\n}\n[data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-surface\"]:has([data-slot=\"composer-rich-input\"]:focus-visible) {\n  border-color: color-mix(in srgb,var(--tide-key) 29%,transparent) !important;\n  box-shadow: inset 0 1px 0 var(--tide-rim), 0 0 0 2px color-mix(in srgb,var(--tide-key) 9%,transparent), 0 13px 34px -12px var(--tide-cast);\n}\n[data-slot=\"composer-surface\"]:focus-within::after { opacity: 1; }\n[data-slot=\"composer-fade\"] button { border-radius: 3rem; }\n[data-slot=\"composer-rich-input\"] { caret-color: var(--tide-key); color: var(--tide-ink); line-height: 1.5; }\n[data-slot=\"composer-fade\"] :is([data-tour=\"model-pill\"],[aria-haspopup=\"menu\"][data-size=\"default\"]) { color: var(--tide-label); font-size: .8rem; font-weight: 490; }\n[data-slot=\"composer-fade\"] button[data-size=\"icon\"][data-variant=\"ghost\"]:not([aria-pressed=\"true\"]) {\n  color: var(--tide-label);\n  background: var(--tide-glass);\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge);\n}\n[data-slot=\"composer-fade\"] button[data-variant=\"default\"]:is([data-size=\"icon\"],[type=\"submit\"]) {\n  background: var(--tide-send);\n  color: var(--tide-send-ink);\n  box-shadow: inset 0 1px #ffffffb8, inset 0 -2px 4px #1368b049, 0 2px 9px var(--tide-glow);\n}\n[data-slot=\"composer-fade\"] button[data-size=\"icon\"] :is(svg,.codicon) { width: 1.05rem; height: 1.05rem; font-size: 1.05rem; }\n[data-slot=\"composer-status-stack\"] > div { border-radius: 1.2rem 1.2rem .4rem .4rem; border-color: var(--tide-edge); }\n[data-slot=\"composer-surface\"]:has(:is([data-slot=\"fan-menu-anchor\"] > button[aria-pressed=true],[data-dictating])) {\n  --tide-sheen: linear-gradient(102deg,#ffbc91,#ff848d,#e84274,#ffa583);\n}\n@container tide-pane (width >= 35rem) {\n  [data-slot=\"composer-dock\"]:not([data-popped-out]) [data-slot=\"composer-fade\"] > .grid[class*=\"grid-template-areas\"] {\n    grid-template-areas: \"input input\" \"menu controls\";\n    grid-template-columns: auto minmax(0, 1fr);\n    align-items: center;\n    gap: var(--composer-row-gap);\n  }\n  [data-slot=\"composer-fade\"] > .grid > [class*=\"grid-area:input\"] { padding: .23rem .5rem .1rem; }\n  [data-slot=\"composer-fade\"] > .grid > [class*=\"grid-area:menu\"] { translate: none; align-self: center; }\n}\n@container tide-pane (width < 35rem) {\n  [data-chat-surface] [data-slot=\"composer-dock\"]:not([data-popped-out]) {\n    --composer-control-size: 1.65rem; --composer-control-primary-size: 1.78rem;\n    --composer-control-gap: .21rem; --composer-surface-pad-x: .55rem;\n    --composer-surface-pad-y: .45rem; --tide-radius: 1.23rem;\n  }\n}\n@media (max-height: 680px) {\n  [data-chat-surface] [data-slot=\"composer-dock\"]:not([data-popped-out]) {\n    --composer-input-min-height: 1.55rem; --composer-surface-pad-y: .46rem;\n    --composer-row-gap: .25rem; --composer-shell-pad-block-end: .56rem;\n  }\n}\n[data-slot=\"composer-fade\"] button[type=\"submit\"] .codicon { font-size: 1.14rem; }\n[data-slot=\"composer-fade\"] button[data-size=\"icon\"] .codicon-mic { font-size: 1.1rem; }\n[data-slot=\"composer-fade\"] button[data-size=\"icon\"] .codicon-chevron-up { font-size: .58rem; width: .68rem; height: .68rem; inset-inline-end: -.1rem; top: .06rem; }\n[data-slot=\"composer-fade\"] button[aria-haspopup=\"menu\"][data-size=\"default\"] { padding-inline: .5rem; }\n\n[data-slot=\"composer-fade\"] [data-tour=\"model-pill\"]:has(> svg:only-child) {\n  border-radius: 50%;\n  padding: 0;\n  background: var(--tide-glass);\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge);\n}\n[data-slot=\"composer-fade\"] [data-slot=\"fan-menu-anchor\"] > button[aria-pressed=true] {\n  color: var(--tide-ink);\n  background: color-mix(in srgb,#fc798d 29%,var(--tide-panel));\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px #fc798dad;\n}\n\n/* v1.1 introduced Portal alongside Classic. Keep Portal's native navigation,\n   agents, editable cards, responsive tool layout, scroll measurements & drop zones. */\n:root[data-shell=\"portal\"][data-hermes-theme] {\n  --portal-font-display: var(--dt-font-sans,-apple-system,system-ui,sans-serif);\n  --portal-font-body: var(--dt-font-sans,-apple-system,system-ui,sans-serif);\n  --portal-sidebar-panel-background: var(--tide-rail);\n  --portal-composer-fill: var(--tide-panel);\n}\n:root[data-shell=\"portal\"] [data-slot=\"global-nav\"] {\n  background: linear-gradient(156deg, var(--tide-pool), transparent 26%), var(--tide-base);\n}\n:root[data-shell=\"portal\"] .portal-nav-brand {\n  font: 610 .94rem/1.25 var(--portal-font-display);\n  letter-spacing: -.025em;\n  color: var(--tide-ink);\n}\n:root[data-shell=\"portal\"] .portal-nav-wing-badge { background: transparent; box-shadow: none; }\n:root[data-shell=\"portal\"] .portal-nav-wing-badge .portal-nav-wing-glyph {\n  background: var(--tide-wing) center / contain no-repeat;\n  mask-image: none !important;\n  width: 100%;\n  height: 100%;\n  transform: translate(-50%,-50%);\n}\n:root[data-shell=\"portal\"] .portal-nav-row,\n:root[data-shell=\"portal\"] .portal-project-row {\n  position: relative;\n  border-radius: .65rem;\n  color: var(--tide-body);\n}\n:root[data-shell=\"portal\"] .portal-nav-row[aria-current=\"page\"] {\n  background: linear-gradient(110deg,var(--tide-pool), var(--tide-glass)), var(--tide-glass);\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge);\n  color: var(--tide-ink);\n}\n:root[data-shell=\"portal\"] .portal-sidebar {\n  --portal-sidebar-chat-ink: var(--tide-body);\n  --portal-sidebar-row-ink: var(--tide-body);\n  --portal-sidebar-row-selected-ink: var(--tide-ink);\n  --portal-sidebar-meta: var(--tide-muted);\n  --portal-sidebar-chat-radius: .7rem;\n  background: radial-gradient(ellipse 116% 22% at 7% -5%, var(--tide-pool), transparent), var(--tide-rail);\n}\n:root[data-shell=\"portal\"] .portal-sidebar-wordmark {\n  font: 610 1.28rem/1.55 var(--portal-font-display);\n  letter-spacing: -.035em;\n  color: var(--tide-ink);\n}\n:root[data-shell=\"portal\"] .portal-sidebar .portal-new-session {\n  background: radial-gradient(ellipse at top left, var(--tide-pool), transparent), var(--tide-glass);\n  border-radius: .88rem;\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge), 0 6px 13px -10px var(--tide-shade);\n}\n:root[data-shell=\"portal\"] .portal-sidebar .portal-new-session > button { border-radius: inherit; background: transparent; color: var(--tide-ink); }\n:root[data-shell=\"portal\"] .portal-sidebar .portal-new-session > button:hover { background-color: var(--tide-glass); }\n:root[data-shell=\"portal\"] .portal-sidebar .portal-new-session-label { font-weight: 580; }\n:root[data-shell=\"portal\"] .portal-sidebar [data-slot=\"agent-heading\"] {\n  border-radius: 1rem; --portal-sidebar-agent-texture-opacity: 0;\n  --portal-sidebar-agent-fill-open: linear-gradient(125deg,var(--tide-pool),var(--tide-glass));\n  --portal-sidebar-agent-rule-open: var(--tide-edge-bright);\n}\n:root[data-shell=\"portal\"] .portal-project-name { color: var(--tide-ink); font-weight: 580; }\n.portal-session-row [data-tide-track] { inset-block: 1.5px; }\n.portal-session-row:hover [data-tide-track] { --tide-start: calc(var(--tide-band) + 7%); --tide-end: calc(var(--tide-falloff) + 5%); }\n.portal-session-row:has([data-tide-track])[aria-current=\"page\"]::after { background: transparent; box-shadow: none; }\n.portal-session-row:has([data-tide-track]) .portal-session-title { color: var(--tide-body); }\n.portal-session-row:has([data-tide-selected]) .portal-session-title { color: var(--tide-ink); font-weight: 610; }\n:root[data-shell=\"portal\"][data-tide-width=\"reading\"] [data-chat-surface] { --portal-conversation-width: 50rem; }\n:root[data-shell=\"portal\"][data-tide-width=\"wide\"] [data-chat-surface] { --portal-conversation-width: 66rem; }\n:root[data-shell=\"portal\"] [data-chat-surface] [data-slot=\"aui_thread-content\"] { padding-block-start: clamp(1.5rem,4.6vh,4rem); }\n:root[data-shell=\"portal\"] [data-chat-surface] [data-slot=\"aui_assistant-message-content\"] .aui-md {\n  font-size: calc(.97rem * var(--chat-text-scale,1));\n  letter-spacing: -.012em;\n  color: var(--tide-body);\n  line-height: 1.6;\n}\n:root[data-shell=\"portal\"] [data-chat-surface] [data-slot=\"aui_assistant-message-content\"] .aui-md :is(h1,h2,h3) {\n  font-weight: 600;\n  font-size: 1.26em;\n  line-height: 1.36;\n  letter-spacing: -.03em;\n}\n:root[data-shell=\"portal\"] [data-chat-surface] [data-slot=\"aui_user-bubble-actions\"] .composer-human-message {\n  padding: .8rem 1.1rem;\n  border-radius: 1.25rem 1.25rem .45rem 1.25rem;\n  background: radial-gradient(95% 140% at 90% -58%,var(--tide-pool),transparent), var(--tide-bubble);\n  border: 1px solid var(--tide-edge);\n}\n:root[data-shell=\"portal\"] [data-chat-surface] [data-slot=\"composer-dock\"][data-redesigned-composer]:not([data-popped-out])::before {\n  background: transparent;\n}\n:root[data-shell=\"portal\"] [data-slot=\"composer-dock\"][data-redesigned-composer]:not([data-popped-out]) :is([data-slot=\"composer-root\"],.portal-composer-shell,[data-slot=\"composer-surface\"]) {\n  border-radius: var(--tide-radius);\n}\n:root[data-shell=\"portal\"] [data-slot=\"composer-dock\"][data-redesigned-composer]:not([data-popped-out]) [data-slot=\"composer-surface\"] {\n  border: 1px solid transparent;\n  box-shadow: inset 0 1px var(--tide-rim), 0 12px 32px -12px var(--tide-cast), 0 2px 7px -3px var(--tide-shade);\n}\n:root[data-shell=\"portal\"] [data-slot=\"composer-surface\"] > .portal-composer-edge { opacity: 0 !important; }\n:root[data-shell=\"portal\"] [data-portal-composer] [data-slot=\"portal-composer-body\"] { padding-inline: .42rem; }\n:root[data-shell=\"portal\"] [data-portal-composer] :is(.portal-composer-trail,.portal-composer-add,.portal-composer-voice) button {\n  border-radius: 2rem !important;\n}\n:root[data-shell=\"portal\"] [data-portal-composer] .portal-composer-trail button[data-variant=\"default\"]:enabled {\n  background: var(--tide-send) !important;\n  color: var(--tide-send-ink) !important;\n  box-shadow: inset 0 1px #ffffffb8, 0 2px 9px var(--tide-glow);\n}\n@container chat-stage (min-height: 37rem) and (min-width: 27rem) {\n  :root[data-shell=\"portal\"] [data-chat-landing=\"true\"]:not([data-chat-empty-owned]) [data-redesigned-composer]:not([data-popped-out]) [data-slot=\"composer-root\"]:has(.portal-composer-body[data-empty]:not([data-dictating],[data-voice-active]))::before {\n    content: \"\";\n    pointer-events: none;\n    position: absolute;\n    bottom: calc(100% + 1.45rem);\n    left: 50%;\n    translate: -50% 0;\n    height: min(14rem, 25cqh);\n    width: min(24rem, 82cqw);\n    background: var(--tide-wing) center / auto 44% no-repeat, var(--tide-orbit) center / contain no-repeat, radial-gradient(ellipse 43% 52% at center, var(--tide-glow), transparent);\n    filter: drop-shadow(0 5px 10px var(--tide-glow));\n  }\n}\n:root[data-shell=\"portal\"] [data-slot=\"portal-composer-voice\"]:has(.portal-composer-voice-toggle) {\n  background: var(--tide-glass);\n  border-radius: 2rem;\n  box-shadow: inset 0 1px var(--tide-rim), inset 0 0 0 1px var(--tide-edge);\n}\n:root[data-shell=\"portal\"] [data-portal-composer] .portal-composer-voice button[data-variant=\"ghost\"]:not([aria-pressed=\"true\"]) {\n  background: transparent;\n  box-shadow: none;\n}\n:root[data-shell=\"portal\"] [data-portal-composer] .portal-composer-voice button[data-variant=\"ghost\"]:hover {\n  background: var(--tide-glass);\n}\n:root[data-shell=\"portal\"] [data-chat-surface]:not([data-chat-empty-owned]) [data-chat-empty-host]:empty::before,\n:root:not([data-shell=\"portal\"]) [data-slot=\"aui_thread-content\"] > .grid > .items-center[class*=\"--composer-measured-height\"]:empty::before {\n  content: \"\";\n  pointer-events: none;\n  margin-bottom: min(23vh,14rem);\n  height: min(17rem, 31vh);\n  width: min(27rem, 74cqw);\n  background: var(--tide-wing) center / auto 44% no-repeat, var(--tide-orbit) center / contain no-repeat, radial-gradient(ellipse 43% 52% at center, var(--tide-glow), transparent);\n  filter: drop-shadow(0 5px 10px var(--tide-glow));\n}\n:root[data-shell=\"portal\"] [data-panel-header] [data-slot=\"pane-tab\"][data-active=\"true\"] { background: transparent; box-shadow: none; }\n:root[data-shell=\"portal\"] [data-panel-header] [data-slot=\"pane-tab\"] .pane-tab-content { height: calc(100% - .25rem); }\n\n/* Carry the same light through the small fade below a pinned prompt. */\n:root[data-shell=\"portal\"] [data-chat-surface] [data-slot=\"aui_sticky-prompt-edge\"] {\n  height: 1.18rem;\n  background: var(--tide-field);\n  background-size: 100% 100vh;\n  background-position: 0 calc(var(--sticky-prompt-edge) * -1px);\n  mask-image: linear-gradient(to bottom, black, transparent);\n}\n\n/* No looping animation while idle. The oscillator only touches the pressed control. */\n:is([data-tide-track], [data-sidebar=\"menu-button\"], .portal-nav-row,.portal-project-row)::after {\n  position: absolute;\n  content: \"\";\n  pointer-events: none;\n  inset: 0;\n  border-radius: inherit;\n  background: linear-gradient(121deg, var(--tide-rim), var(--tide-inner));\n  opacity: 0;\n}\n@property --tide-lens-x { syntax: \"<percentage>\"; inherits: true; initial-value: 24%; }\n@property --tide-lens-y { syntax: \"<percentage>\"; inherits: true; initial-value: 0%; }\n@media (prefers-reduced-motion: no-preference) {\n  :root[data-tide-motion=\"fluid\"][data-tide-refraction] [data-slot=\"composer-surface\"]::before,\n  :root[data-tide-motion=\"fluid\"][data-tide-refraction] [data-slot=\"composer-surface\"]::after {\n    transition: --tide-lens-x 440ms cubic-bezier(.21,1.22,.34,1), --tide-lens-y .32s ease, opacity .25s ease;\n  }\n  :root[data-tide-motion=\"fluid\"][data-tide-refraction] [data-slot=\"composer-surface\"]:hover::before,\n  :root[data-tide-motion=\"fluid\"][data-tide-refraction] [data-slot=\"composer-surface\"]:hover::after {\n    transition-duration: 125ms, 100ms, .2s;\n  }\n  :root:not([data-tide-motion=\"off\"]) [data-tide-track] {\n    transition: --tide-tint 320ms cubic-bezier(.2,.72,.24,1), box-shadow 210ms ease;\n  }\n  :root:not([data-tide-motion=\"off\"]) [data-slot=\"composer-surface\"]::after { transition: opacity .25s ease; }\n  :root:not([data-tide-motion=\"off\"]) [data-slot=\"composer-root\"] > div:has(> [data-slot=\"composer-surface\"])::before,\n  :root:not([data-tide-motion=\"off\"]) [data-slot=\"composer-root\"] > div:has(> [data-slot=\"composer-surface\"])::after {\n    transition: scale .56s cubic-bezier(.2,1.42,.35,1), opacity .25s ease;\n    transform-origin: 50% 0;\n  }\n  :root[data-tide-motion=\"fluid\"] [data-slot=\"composer-root\"] > div:has([data-slot=\"composer-rich-input\"]:focus)::after { scale: 1.045 1.09; }\n  :root[data-tide-motion=\"fluid\"] :is([data-titlebar-cluster],[data-slot=\"composer-fade\"],[data-slot=\"profile-rail\"]) button:enabled:active { scale: .89; }\n  :root[data-tide-motion=\"fluid\"] [data-sidebar=\"menu-button\"]:enabled:active { scale: .98; }\n  :root[data-tide-motion=\"fluid\"] :is(.row-hover,.portal-session-row):not([data-glass-opaque]):active [data-tide-track] { scale: .976; }\n  :root:not([data-tide-motion=\"off\"]) [data-slot=\"aui_intro\"]::before { animation: tide-arrival 580ms cubic-bezier(.17,.83,.25,1) both; }\n}\n@keyframes tide-arrival {\n  from { opacity: .3; transform: translateY(7px) scale(.974); }\n  to { opacity: 1; transform: translateY(0) scale(1); }\n}"

// Fixed light and dark studies. Hermes can paint either under any system appearance.
const ink = {
  background: '#101419', foreground: '#f1f4fa', card: '#19212a',
  muted: '#202933', mutedForeground: '#a6b2c1', popover: '#202833',
  primary: '#8ceafa', primaryForeground: '#081820', secondary: '#293947',
  accent: '#20394a', border: '#33404d', input: '#3a4b58', ring: '#76dcee',
  destructive: '#ff7b83', destructiveForeground: '#21060c', sidebarBackground: '#171c23',
  sidebarBorder: '#2c3542', userBubble: '#20323f', userBubbleBorder: '#3e5866'
}
const pearl = {
  background: '#f7f9fc', foreground: '#192336', card: '#ffffff',
  muted: '#e8eef6', mutedForeground: '#54657b', popover: '#fcfdff',
  primary: '#155eb9', primaryForeground: '#ffffff', secondary: '#dfebfc',
  accent: '#d9eafa', border: '#cbd6e5', input: '#b7cae0', ring: '#2266bf',
  destructive: '#af2c3c', destructiveForeground: '#ffffff', sidebarBackground: '#e9eff5',
  sidebarBorder: '#d1dce9', userBubble: '#dfedfd', userBubbleBorder: '#c7d9ef'
}
function palette(seed) {
  return { ...seed, cardForeground: seed.foreground, popoverForeground: seed.foreground,
    secondaryForeground: seed.foreground, accentForeground: seed.foreground,
    midground: seed.primary, midgroundForeground: seed.primaryForeground, composerRing: seed.ring }
}
function tideTheme(css) {
  return {
    name: 'tide', label: 'Tide', description: 'Liquid glass with a spectrum of conversations. Deep ink at night, opal by day.',
    colors: palette(pearl), darkColors: palette(ink),
    typography: {
      fontSans: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
      fontMono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
      letterSpacing: '-0.008em'
    },
    customCSS: css
  }
}

// Critically short press, damped release. No timers, idle animation loops or text warping.
function createPhysics(ctx, settings) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const animations = new Set()
  const running = new WeakMap()
  const stops = []
  const motion = () => !reduced.matches && settings().motion !== 'off'
  const strength = () => settings().motion === 'calm' ? 0.47 : 1

  function play(target, channel, frames, options) {
    if (!target?.isConnected || !target.animate || !motion()) return
    const slots = running.get(target) || {}
    slots[channel]?.cancel()
    const animation = target.animate(frames, options)
    animations.add(animation)
    slots[channel] = animation
    running.set(target, slots)
    function clear() {
      animations.delete(animation)
      if (slots[channel] === animation) delete slots[channel]
    }
    animation.oncancel = animation.onfinish = clear
  }

  // Sample the displacement of a damped oscillator, beginning at rest.
  const curve = Array.from({ length: 31 }, (_, i) => {
    if (i === 30) return 0
    const t = i / 30
    return Math.exp(-6.9*t) * (Math.cos(11.2*t) + (6.9/11.2)*Math.sin(11.2*t))
  })
  function bounce(target, amount) {
    const depth = strength() * amount
    play(target, 'bounce', curve.map(k => ({scale: (1 - depth*k).toFixed(5)})), {duration: 438})
  }
  function glide(target, travel) {
    const dy = travel * strength()
    play(target, 'slide', [
      { transform: 'translateY(' + dy + 'px) scaleY(.72)', opacity: 0, offset: 0 },
      { transform: 'translateY(' + dy*.45 + 'px) scaleY(1.17)', opacity: .68, offset: .24 },
      { transform: 'translateY(' + Math.sign(dy)*-2.3 + 'px) scaleY(.94)', opacity: 1, offset: .57 },
      { transform: 'translateY(0px) scaleY(1)', opacity: 0, offset: 1 }
    ], {duration: 378, easing: 'cubic-bezier(.22,.58,.3,1)'})
  }
  function ripple(target, event) {
    const rect = target.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = event.detail ? Math.max(0, Math.min(rect.width, event.clientX - rect.left)) : rect.width / 2
    const y = event.detail ? Math.max(0, Math.min(rect.height, event.clientY - rect.top)) : rect.height / 2
    const cx = x / rect.width * 100, cy = y / rect.height * 100
    const from = 'circle(0px at ' + cx + '% ' + cy + '%)'
    const to = 'circle(' + Math.ceil(Math.hypot(rect.height, Math.max(x, rect.width-x))) + 'px at ' + cx + '% ' + cy + '%)'
    play(target, 'ripple', [
      { clipPath: from, opacity: .72 * strength() }, { clipPath: to, opacity: 0 }
    ], { pseudoElement: '::after', duration: 550, easing: 'cubic-bezier(.16,.74,.28,1)' })
  }
  function activate(e) {
    if (!motion() || e.button !== 0 || !(e.target instanceof Element)) return
    const el = e.target
    if (el.closest(':disabled,[aria-disabled=true],[data-reorder-handle],[contenteditable=true]')) return
    const row = el.closest('.row-hover,.portal-session-row')
    if (row && !el.closest('[data-row-actions]')) {
      const track = row.querySelector('[data-tide-track]')
      if (track) { bounce(track, .042); ripple(track, e) }
      return
    }
    const control = el.closest('button,[role=tab]')
    if (!control || !control.matches('button[data-size],button[data-sidebar],[role=tab],button.portal-nav-row,button.portal-project-row')) return
    if (control.closest('[data-role=user],[data-role=assistant],.aui-md,[data-popped-out]')) return
    const width = control.offsetWidth
    if (!width || width > 420) return
    bounce(control, Math.min(.135, 4.8 / width))
    if (control.hasAttribute('data-sidebar') || control.matches('.portal-nav-row,.portal-project-row')) ripple(control, e)
  }
  function cancel() {
    for (const animation of animations) animation.cancel()
    animations.clear()
  }
  stops.push(ctx.addEventListener(document, 'click', activate, { capture: true, passive: true }))
  stops.push(ctx.addEventListener(reduced, 'change', cancel))
  return { motion, glide, cancel, dispose() { stops.forEach(fn => fn()); cancel() } }
}

// A zero-size contribution in Hermes' composer. It only measures the box and
// the pointer's position within it. The editor and its input events are untouched.
function createLens(physics, settings) {
  return function Lens() {
    const anchor = useRef(null)
    const { refraction, motion } = useValue(settings)
    useLayoutEffect(() => {
      const form = anchor.current?.closest('form')
      if (!form || !refraction || motion !== 'fluid') return
      const reduced = matchMedia('(prefers-reduced-motion: reduce)')
      let frame = 0, x, y
      const clear = () => {
        cancelAnimationFrame(frame)
        frame = 0
        form.style.removeProperty('--tide-lens-x')
        form.style.removeProperty('--tide-lens-y')
      }
      const percent = n => (Math.min(1, Math.max(0, n)) * 100).toFixed(1) + '%'
      function paint() {
        frame = 0
        if (!form.isConnected || !physics.motion()) return
        const box = form.getBoundingClientRect()
        if (!(box.width && box.height)) return
        form.style.setProperty('--tide-lens-x', percent((x - box.left) / box.width))
        form.style.setProperty('--tide-lens-y', percent((y - box.top) / box.height))
      }
      function follow(event) {
        if (!physics.motion() || event.pointerType === 'touch') return
        x = event.clientX
        y = event.clientY
        if (!frame) frame = requestAnimationFrame(paint)
      }
      const abort = new AbortController()
      const events = { passive: true, signal: abort.signal }
      form.addEventListener('pointermove', follow, events)
      form.addEventListener('pointerleave', clear, events)
      form.addEventListener('pointercancel', clear, events)
      reduced.addEventListener('change', clear, events)
      return () => { abort.abort(); clear() }
    }, [refraction, motion])
    return h('span', { ref: anchor, hidden: true, 'aria-hidden': true })
  }
}

// Keep position in the rendered list as the only source of hue. No session records or ids.
const stops = [
  [255,111,140], [255,136,96], [255,181,78], [247,218,82], [186,222,84],
  [105,222,136], [56,230,184], [63,222,224], [76,195,253], [104,156,255],
  [144,141,255], [184,133,255], [220,128,246], [253,127,199]
]
function spectrumColor(index, total) {
  const t = total < 2 ? 0.52 : Math.max(0, Math.min(1, index / (total - 1)))
  const p = t * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(p))
  const rgb = stops[i].map((a, channel) => Math.round(a + (stops[i + 1][channel] - a) * (p - i)))
  return 'rgb(' + rgb.join(' ') + ')'
}

// Idle when nothing is moving. Each list owns one observer while it has decorations.
// This includes a move of an existing subtree: React may keep refs on reorder.
function createTracks(physics) {
  const lists = new Map()
  function sync(group) {
    group.frame = 0
    const items = [...group.root.querySelectorAll('[data-tide-track]')].filter(
      node => node.isConnected && node.checkVisibility?.() !== false
    )
    const total = items.length
    // Portal's outer agent can be current even when all its chats are idle.
    const active = items.find(node => node.closest('.row-hover,.portal-session-row')?.matches(
      '[aria-current="page"],[aria-current="true"],[aria-selected="true"],[class*="--ui-row-active-background"]'
    ))
    const prev = group.active
    group.active = active
    let travel = 0
    if (active && prev && active !== prev && prev.isConnected && items.includes(prev) && physics.motion()) {
      const offset = prev.getBoundingClientRect().top - active.getBoundingClientRect().top
      if (Math.abs(offset) < group.root.clientHeight) travel = offset
    }
    for (const [i, node] of items.entries()) {
      const tint = spectrumColor(i, total)
      if (node.dataset.tideTrack !== tint) {
        node.dataset.tideTrack = tint
        node.style.setProperty('--tide-tint', tint)
      }
      node.toggleAttribute('data-tide-selected', node === active)
    }
    const foreground = [...lists.values()].find(list => list.active?.isConnected)
    if (foreground) document.documentElement.style.setProperty('--tide-selection', foreground.active.dataset.tideTrack)
    else document.documentElement.style.removeProperty('--tide-selection')
    // Leave the real hit target and its text at rest. Only the reflected light travels.
    if (travel) {
      const glint = active.firstElementChild
      if (glint) physics.glide(glint, travel)
    }
  }
  const schedule = group => {
    if (!group.frame) group.frame = requestAnimationFrame(() => sync(group))
  }
  function release(group) {
    group.observer.disconnect()
    cancelAnimationFrame(group.frame)
    group.frame = 0
    lists.delete(group.root)
    if (!lists.size) document.documentElement.style.removeProperty('--tide-selection')
  }
  function connect(node) {
    const root = node.closest('[data-sessions-mode],.portal-sidebar') || node.closest('aside,nav,[role="list"]') || node.parentElement
    if (!root) return
    let group = lists.get(root)
    if (!group) {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'attributes') {
            const el = record.target
            if (record.attributeName !== 'class' || el.matches('.row-hover,.portal-session-row') || el.hasAttribute('aria-expanded')) {
              schedule(group)
              return
            }
          } else if ([...record.addedNodes, ...record.removedNodes].some(n =>
            n.nodeType === 1 && (n.hasAttribute('data-tide-track') || n.querySelector('[data-tide-track]'))
          )) {
            schedule(group)
            return
          }
        }
      })
      group = { root, observer, frame: 0, count: 0 }
      lists.set(root, group)
      observer.observe(root, { childList: true, subtree: true, attributes: true,
        attributeFilter: ['aria-selected', 'aria-expanded', 'aria-current', 'class', 'hidden'] })
    }
    group.count++
    schedule(group)
    return () => {
      if (--group.count === 0) release(group)
      else schedule(group)
    }
  }
  function Track() {
    const ref = useRef(null)
    useLayoutEffect(() => ref.current ? connect(ref.current) : undefined, [])
    return h('span', { ref, 'data-tide-track': '', 'aria-hidden': true }, h('span', { 'data-tide-glint': '' }))
  }
  return { Track, dispose: () => lists.forEach(release) }
}

// Registration is passive. Installing or reloading this plugin never forces a theme on a profile.
const defaults = { strength: 'studio', motion: 'fluid', refraction: true, width: 'reading' }
function preferences(value) {
  const choice = (key, options) => options.includes(value?.[key]) ? value[key] : defaults[key]
  return {
    strength: choice('strength', ['low', 'studio', 'vivid']),
    motion: choice('motion', ['fluid', 'calm', 'off']),
    refraction: choice('refraction', [true, false]),
    width: choice('width', ['reading', 'wide', 'app'])
  }
}
function selection(label, value, choices, onChange) {
  const options = choices.map(([id, text]) => ({ id, label: text }))
  return h(ListRow, {
    title: label,
    action: h(SegmentedControl, { options, value, onChange })
  })
}
function makeSettings(store, update) {
  return function TideSettings() {
    const prefs = useValue(store)
    const { mode, themeName, setMode, setTheme } = useTheme()
    const on = themeName === 'tide'
    return h('div', { style: { display: 'grid', gap: '0.4rem' } },
      h('div', { style: { padding: '1rem 0 .65rem', maxWidth: '42rem', color: 'var(--ui-text-secondary)' } },
        h('div', { 'aria-hidden': true, style: { margin: '0 0 1.125rem', height: '.25rem', borderRadius: '2rem',
          background: 'linear-gradient(90deg,' + stops.map(c => 'rgb(' + c.join(' ') + ')').join(',') + ')' } }),
        on ? 'Color follows each chat’s place in the sidebar. Shift-click a conversation to pin it.' :
          'Choose Tide to use these controls. You can switch back under Appearance.'),
      !on && h(ListRow, { title: 'Tide', action: h(Button, { onClick: () => setTheme('tide') }, 'Use Tide') }),
      on && selection('Appearance', mode, [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']], setMode),
      selection('Track color', prefs.strength, [['low', 'Soft'], ['studio', 'Studio'], ['vivid', 'Vivid']], strength => update({ strength })),
      selection('Motion', prefs.motion, [['off', 'Off'], ['calm', 'Calm'], ['fluid', 'Fluid']], motion => update({ motion })),
      selection('Reading width', prefs.width, [['reading', 'Focused'], ['wide', 'Wide'], ['app', 'Hermes']], width => update({ width })),
      h(ToggleRow, { label: 'Refraction', description: 'Catch the light along the edge of the message box.', checked: prefs.refraction, onChange: refraction => update({ refraction }) }),
      h('p', { style: { fontSize: '.8rem', color: 'var(--ui-text-tertiary)', paddingTop: '.75rem' } },
        'Tide respects Reduce Motion. Your desktop stays covered in both appearances.')
    )
  }
}

export default {
  id: 'hermes-tide', name: 'Tide',
  description: 'A light and dark desktop skin with liquid controls and position-based track colors.',
  register(ctx) {
    const prefs = atom(preferences(ctx.storage.get('appearance', defaults)))
    const root = document.documentElement
    let runtime
    function reflect() {
      const { strength, motion, refraction, width } = prefs.get()
      root.dataset.tideStrength = strength
      root.dataset.tideMotion = motion
      root.dataset.tideWidth = width
      root.toggleAttribute('data-tide-refraction', refraction)
      if (motion === 'off') runtime?.physics.cancel()
    }
    function deactivate() {
      if (!runtime) return
      const previous = runtime
      runtime = undefined
      previous.detach()
      previous.tracks.dispose()
      previous.physics.dispose()
      for (const attr of ['strength', 'motion', 'width', 'refraction']) root.removeAttribute('data-tide-' + attr)
      root.style.removeProperty('--tide-selection')
    }
    function synchronize() {
      if (root.dataset.hermesTheme !== 'tide' && !root.dataset.hermesTheme?.startsWith('tide-accent-')) {
        deactivate()
        return
      }
      if (runtime) return
      const physics = createPhysics(ctx, prefs.get)
      const tracks = createTracks(physics)
      const Lens = createLens(physics, prefs)
      const detachLens = ctx.register({
        area: COMPOSER_AREAS.leading, id: 'lens',
        render: () => h(Lens)
      })
      const detachTracks = ctx.register({
        area: SESSION_ROW_AREAS.leading, id: 'spectrum', order: -20,
        data: { render: () => h(tracks.Track) }
      })
      runtime = { physics, tracks, detach() { detachLens(); detachTracks() } }
      reflect()
    }
    ctx.register({ area: THEMES_AREA, id: 'tide', data: tideTheme(themeCSS) })
    ctx.registerSettingsPage?.({ id: 'appearance', title: 'Tide', icon: 'color-mode',
      render: makeSettings(prefs, patch => {
        const state = preferences({ ...prefs.get(), ...patch })
        prefs.set(state)
        ctx.storage.set('appearance', state)
        if (runtime) reflect()
      })
    })
    const observer = new MutationObserver(synchronize)
    observer.observe(root, { attributes: true, attributeFilter: ['data-hermes-theme'] })
    ctx.onDispose(() => { observer.disconnect(); deactivate() })
    synchronize()
  }
}
