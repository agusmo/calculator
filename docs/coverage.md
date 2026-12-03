# Coverage report

Measured from a clean checkout using Node.js 24.23.0, Vitest 4.1.12, and Go 1.26.11.

| Suite | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| Frontend | 97.09% (167/172) | 90.25% (139/154) | 100% (37/37) | 98.72% (155/157) |
| Backend | 85.5% | — | — | — |

The frontend ran 19 tests. Theme initialization tests execute the startup script from `index.html`. The percentages cover the TypeScript and TSX modules instrumented by Vitest. Go's report measures statements across the module, including 100% for the arithmetic evaluator and 97.9% for the HTTP calculation handler.

Run `npm run coverage` from `frontend/` to generate `coverage/index.html`. Run `go test -coverpkg=./... -coverprofile=coverage.out ./...` and `go tool cover -func=coverage.out` from `backend/` for the Go report.
