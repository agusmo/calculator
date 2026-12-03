# Calculator

A mobile-first React calculator backed by a stateless Go REST service. It supports addition, subtraction, multiplication, division, exponentiation, square root, and percentage.

## Screenshots

| View | Dark theme | Light theme |
| --- | --- | --- |
| Desktop, 1440 × 900 | ![Calculator in dark mode at desktop size](docs/screenshots/desktop-dark.jpg) | ![Calculator in light mode at desktop size](docs/screenshots/desktop-light.jpg) |
| Mobile, 390 × 844 | <img src="docs/screenshots/mobile-dark.jpg" alt="Calculator in dark mode at mobile size" width="195"> | <img src="docs/screenshots/mobile-light.jpg" alt="Calculator in light mode at mobile size" width="195"> |

## Run locally

Use Go 1.26 or later and Node.js 24 LTS with npm.

Start the API in its own terminal. It can start with only the Go source.

```sh
cd backend
go run ./cmd/server
```

Start the frontend in a second terminal from the repository root.

```sh
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite. The dev server proxies `/api` to `http://127.0.0.1:8080`. If your API runs elsewhere, set `CALCULATOR_PROXY_TARGET` in the shell or in `frontend/.env.local`. See [`frontend/.env.example`](frontend/.env.example).

## HTTP API

`GET /health` returns `200` and `{"status":"ok"}`.

`POST /api/v1/calculate` accepts one JSON object, up to 1024 bytes, with the `application/json` content type.

| Field | Contract |
| --- | --- |
| `operation` | Binary operations are `add`, `subtract`, `multiply`, `divide`, and `power`. Unary operations are `sqrt` and `percentage`. |
| `a` | Required finite JSON number. |
| `b` | Required finite JSON number for binary operations. Omit the field for unary operations. |

```sh
curl http://localhost:8080/health

curl -H 'Content-Type: application/json' \
  -d '{"operation":"divide","a":20,"b":4}' \
  http://localhost:8080/api/v1/calculate

curl -i -H 'Content-Type: application/json' \
  -d '{"operation":"divide","a":20,"b":0}' \
  http://localhost:8080/api/v1/calculate
```

The first calculation returns `200` and `{"result":5}`. Dividing by zero returns `422` and `{"error":{"code":"DIVISION_BY_ZERO","message":"Cannot divide by zero."}}`. Use the error code to identify failures programmatically.

| Status | Error codes |
| --- | --- |
| 400 | `INVALID_REQUEST`, `UNSUPPORTED_OPERATION`, `INVALID_OPERAND`, `UNEXPECTED_OPERAND` |
| 404 | `NOT_FOUND` for unknown API routes |
| 405 | `METHOD_NOT_ALLOWED`, with an `Allow` header |
| 413 | `REQUEST_TOO_LARGE` |
| 415 | `UNSUPPORTED_MEDIA_TYPE` |
| 422 | `DIVISION_BY_ZERO`, `NEGATIVE_SQUARE_ROOT`, `UNDEFINED_POWER`, `NON_FINITE_RESULT` |
| 500 | `INTERNAL_ERROR` |

## Architecture and behavior

- **Go service.** The calculator domain owns arithmetic and mathematical validation. The HTTP adapter validates the request shape, calls the domain, and maps outcomes to JSON. The entry point configures the server, timeouts, and graceful shutdown. Each request contains its entire calculation, so all processing takes place in memory. Go's standard library covers the HTTP, JSON, and testing needs.
- **React frontend.** Redux Toolkit makes keypad transitions explicit and testable. RTK Query owns HTTP requests and request status, with one active calculation at a time. Clearing aborts the active request and prevents late responses from updating the display. A local reducer could also handle the keypad state at this scale. The browser composes operands and sends them to the API for arithmetic.
- **Mobile UI.** CSS Modules scope the component styles and share theme tokens. The base grid starts at 320px, with a two-column layout on wider landscape viewports and page scrolling on shorter screens. The layout uses safe-area insets and dynamic viewport units. CSS provides focus, pressed-state, and reduced-motion feedback.
- **Theme preference.** The header button switches between dark and light. A script in the document head applies the saved preference or the system color scheme before React renders. Redux initializes from that choice and saves later changes to `localStorage` through listener middleware. When storage is unavailable, the selected theme applies for the current page.
- **Calculator behavior.** Selecting another operator evaluates a complete pending calculation immediately, so `2 + 3 × 4 = 20`. A second operator replaces the first if the right operand is empty. A unary key applies to the entered operand, including a right operand, and waits for input if the right operand is still empty. Equals with an incomplete operation, or after a result, leaves the display as is. Percentage is unary and divides by 100, so `25% = 0.25`.
- **Precision.** The service uses IEEE 754 `float64`. Decimal fractions may round in binary floating point, which is suitable for general calculator use but unsuitable for exact monetary calculations. The UI displays up to 12 significant digits and retains the raw API result for the next calculation. Typed entries are limited to 16 digits. The service rejects undefined real powers, including `0^0`, and non-finite results.

Keyboard input supports digits, `.` or `,`, `+`, `-`, `*`, `/`, `^`, `%`, `=`, Backspace, and Escape. Enter calculates when focus is outside an interactive control. It activates the focused control when navigating with Tab.

## Deployment

Build and ship the Go binary on its own with `go build ./cmd/server` from `backend/`. Serve the built frontend from any static host. Set `VITE_API_BASE_URL` to the public API origin at build time, then rebuild if the origin changes.

```sh
cd frontend
npm ci
VITE_API_BASE_URL=https://api.example.com npm run build
```

| Backend setting | Default and behavior |
| --- | --- |
| `HTTP_ADDR` | `:8080`. Set an interface and port to override it. |
| `CORS_ALLOWED_ORIGIN` | Unset. For browser deployments on different origins, set this to the exact frontend origin, including scheme and port when applicable. |
| `FRONTEND_DIR` | Unset. Set it to a built static directory for same-origin serving. The API and health routes retain precedence. |

Separate deployment allows either app to be released independently. A shared origin simplifies browser configuration and CORS, and the combined Docker target packages both builds into one release. The API-only target builds Go independently. Both images run as a non-root user.

```sh
docker build --target api -t calculator-api .
docker run --rm -p 8080:8080 calculator-api

docker build --target app -t calculator-app .
docker run --rm -p 8080:8080 calculator-app
```

## Verification

```sh
# Frontend
cd frontend
npm run format:check
npm run lint
npm test
npm run coverage
npm run build
```

```sh
# Backend, from the repository root
cd backend
test -z "$(gofmt -l .)"
go vet ./...
go test ./...
go test -race ./...
go test -coverpkg=./... -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
go build ./cmd/server
```

| Area | Local results |
| --- | --- |
| Clean install | A fresh checkout using Node.js 24.23.0, npm 11.21.3, and Go 1.26.11 passed `npm ci` and ran both README startup commands. The browser reached the Go API through Vite's development proxy. |
| Frontend | 19 tests passed, including six theme cases. Prettier, ESLint, strict TypeScript, and the Vite production build passed. Statement coverage was 97.09%. |
| Backend | All three packages passed standard and race-enabled testing. Go formatting, vet, and the standalone production build passed. Statement coverage was 85.5%. |
| Browser layout | Both themes were checked at 320×568, 375×667, 390×844, 768×1024, 1440×900, 568×320, 844×390, and 320×240. The 320×240 view used vertical scrolling. All views had 44 × 44px minimum targets and zero horizontal overflow. |
| Browser behavior | All seven operations passed through the Vite proxy. Both theme choices survived reload, and switching themes preserved the result. Screenshots used desktop and mobile browser viewports. |
| Docker | Both targets built and served health and calculation requests as a non-root user. The combined image also served the production frontend, and both returned JSON for unknown API routes. |

See the [coverage report](docs/coverage.md) for detailed results and the [prompt log](PROMPTS.md) for the assessment instructions.
