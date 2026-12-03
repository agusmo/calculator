# AI prompt log

The prompts below are the user-provided instructions used for this implementation.

## Original assessment prompt

# Calculator — Full-stack technical assessment

Repository: https://github.com/agusmo/calculator

Build a complete full-stack calculator application using React, TypeScript, Redux Toolkit, RTK Query, and Go.

This is a technical assessment for a software engineering position at Sezzle. The expected development effort is approximately 2–4 hours.

Prioritize correctness, maintainability, clean architecture, testability, accessibility, and thoughtful visual design over feature quantity.

The repository has already been created and cloned locally. Git identity has already been configured.

Work within the existing repository.

## 1. Original assessment

Objective:

Build a full-stack calculator application with a React frontend and a backend microservice. The frontend should consume the backend API to perform basic and advanced arithmetic operations. Focus on clean design, maintainable code, and testable architecture.

Functional requirements:

- Addition, subtraction, multiplication, and division.
- Optional: exponentiation, square root, and percentage.
- Intuitive UI for entering input and displaying results.
- Input validation and error handling.
- Responsive design with basic mobile support.
- REST API exposing calculator operations.
- Backend input validation and edge-case handling.
- JSON responses.

Non-functional requirements:

- Clean, readable, and idiomatic frontend and backend code.
- Unit tests covering key functionality in both layers.
- Documentation with setup instructions, API usage, and design rationale.
- Optional Dockerfile for full-stack deployment.

Deliverables:

- Git repository containing frontend and backend code.
- README with setup instructions, API examples, and design decisions.
- Unit tests and coverage reports.
- Optional Dockerfile.
- Record of AI prompts used during development.

AI tooling is explicitly permitted.

Implement all four required operations and the three optional operations.

## 2. Working guidelines

Before implementing anything:

- Inspect the repository, Git status, installed development tools, and available environment.
- Identify the appropriate stable dependency versions.
- Present a concise implementation plan, architectural overview, and API contract.
- Identify any environment limitations or unresolved assumptions.

Work incrementally in meaningful, reviewable stages.

Use English for all source code, identifiers, documentation, test descriptions, user-facing messages, branches, and commit messages.

Write idiomatic, professional code with conventional naming and clear responsibilities.

Avoid:

- Excessive abstractions.
- Unnecessary dependencies.
- Generic boilerplate.
- Overly verbose comments.
- Comments that merely describe what the code already does.
- Placeholder content.
- Unused files.
- Artificial complexity.
- Decorative documentation.
- Unnecessary AI branding, generated-by banners, agent configuration files, or tool-specific metadata.

Preserve accurate AI usage disclosure in PROMPTS.md, as explicitly required by Sezzle.

Do not fabricate authorship, development history, test results, coverage percentages, or verification results.

## 3. Technology stack

Frontend:

- React.
- TypeScript with strict mode enabled.
- Vite.
- Redux Toolkit.
- React Redux.
- RTK Query.
- CSS Modules.
- CSS custom properties for design tokens.
- Vitest.
- React Testing Library.
- Testing Library user-event.
- ESLint.
- Prettier.

Backend:

- Go.
- Go standard library.
- net/http.
- encoding/json.
- Go testing package.
- httptest.

Infrastructure:

- Multi-stage Dockerfile.
- Minimal Makefile, where useful.
- GitHub Actions for continuous integration, if time permits.

Use stable, compatible dependency versions and include dependency lockfiles.

Do not use Redux Saga, Axios, TanStack Query, Zustand, Tailwind, Next.js, external Go web frameworks, databases, authentication, or heavy component libraries.

Use the npm package manager.

## 4. Software architecture and engineering principles

Apply the following principles pragmatically:

- SOLID, particularly Single Responsibility and Dependency Inversion.
- Separation of Concerns.
- Dependency Injection.
- High cohesion and low coupling.
- DRY.
- KISS.
- YAGNI.
- Composition over unnecessary inheritance.
- Explicit error handling.
- Clear module boundaries.
- Unidirectional data flow.
- Predictable state transitions.
- Encapsulation of implementation details.

The architecture should demonstrate sound engineering judgment, not the number of patterns implemented.

Separate:

- Presentation.
- Application interaction and orchestration.
- State management.
- API communication.
- HTTP transport.
- Domain logic.

Do not introduce repository patterns, persistence layers, dependency injection containers, generic base services, abstract controllers, unnecessary factories, or enterprise architecture patterns without a concrete justification.

There is no database, so a repository layer and transaction management are unnecessary.

Prefer straightforward implementations over speculative abstractions.

## 5. Repository structure

Use a small monorepo containing independently organized frontend and backend applications.

Suggested structure:

    calculator/
    ├── frontend/
    │   ├── src/
    │   │   ├── app/
    │   │   │   ├── store.ts
    │   │   │   └── hooks.ts
    │   │   ├── features/
    │   │   │   └── calculator/
    │   │   │       ├── api/
    │   │   │       ├── components/
    │   │   │       ├── hooks/
    │   │   │       ├── model/
    │   │   │       └── utils/
    │   │   ├── styles/
    │   │   ├── App.tsx
    │   │   └── main.tsx
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── vite.config.ts
    │   └── tsconfig.json
    ├── backend/
    │   ├── cmd/
    │   │   └── server/
    │   │       └── main.go
    │   ├── internal/
    │   │   ├── calculator/
    │   │   │   ├── calculator.go
    │   │   │   └── calculator_test.go
    │   │   └── handler/
    │   │       ├── handler.go
    │   │       └── handler_test.go
    │   └── go.mod
    ├── .github/
    │   └── workflows/
    │       └── ci.yml
    ├── .gitignore
    ├── .dockerignore
    ├── Dockerfile
    ├── Makefile
    ├── README.md
    └── PROMPTS.md

This structure is a recommendation, not a rigid requirement.

Do not create empty directories or files solely to match the proposed structure.

Prefer feature-based organization and colocated tests.

Keep the number of files proportional to the complexity of the application.

## 6. Backend architecture

Use Go and the standard library, with Go 1.22 or newer routing capabilities.

Implement three primary layers.

### Calculator domain

Responsible for:

- Arithmetic operations.
- Mathematical validation.
- Domain-specific errors.
- Returning calculation results.

Requirements:

- Pure and deterministic functions.
- No HTTP dependencies.
- No frontend dependencies.
- No mutable global state.
- Independently testable.
- No unnecessary abstractions.

### HTTP handler

Responsible for:

- Decoding JSON requests.
- Validating request structure.
- Invoking the calculator domain.
- Mapping domain errors to HTTP status codes.
- Serializing JSON responses.

The handler must not contain arithmetic business logic.

Inject the calculator dependency into the handler.

Use interfaces or function injection only when they provide meaningful decoupling and testability.

Implement centralized response and error-handling helpers to ensure consistent responses across the API.

Follow Go's explicit error-handling conventions rather than attempting to reproduce Java or Spring Boot patterns literally.

### Application entry point

Responsible for:

- Constructing dependencies.
- Registering routes.
- Configuring the HTTP server.
- Starting the application.
- Reading environment-based configuration.
- Configuring appropriate HTTP timeouts.

Implement graceful shutdown if it can be done without unnecessary complexity.

The backend must remain stateless.

## 7. REST API contract

Implement:

    POST /api/v1/calculate
    GET /health

Use JSON for requests and responses.

Example calculation request:

    {
      "operation": "divide",
      "a": 20,
      "b": 4
    }

Successful response:

    {
      "result": 5
    }

Example error response:

    {
      "error": {
        "code": "DIVISION_BY_ZERO",
        "message": "Cannot divide by zero."
      }
    }

Supported operation identifiers:

- add
- subtract
- multiply
- divide
- power
- sqrt
- percentage

Operand a is required.

Operand b is required for binary operations.

Operand b must be omitted for unary operations.

Distinguish missing operands from valid zero-valued operands.

Handle:

- Malformed JSON.
- Missing required fields.
- Unsupported operations.
- Incorrect operand types.
- Null operands.
- Unexpected fields.
- Missing second operands.
- Unexpected second operands for unary operations.
- Trailing JSON content.
- Unsupported content types.
- Excessively large request bodies.

Use appropriate HTTP status codes:

- 200: successful calculation.
- 400: malformed request or invalid input structure.
- 405: unsupported HTTP method.
- 413: request body too large.
- 415: unsupported media type.
- 422: mathematically invalid operation.
- 500: unexpected internal error.

Return consistent JSON error responses for API failures.

Do not expose internal errors or stack traces.

Keep the API small and consistent. Do not create separate endpoints for every arithmetic operation.

Use a Vite development proxy to forward /api requests to the Go backend. This allows relative API paths and avoids unnecessary CORS configuration.

## 8. Arithmetic behavior and numerical precision

Use float64 for arithmetic.

Document IEEE 754 floating-point limitations in the README, including the difference between general calculator arithmetic and exact financial calculations.

Do not introduce an arbitrary-precision decimal dependency unless there is a concrete requirement.

Handle:

- Negative numbers.
- Decimal values.
- Zero-valued operands.
- Division by positive or negative zero.
- Square root of negative values.
- Zero raised to a negative exponent.
- Zero raised to zero, explicitly treated as undefined for this application.
- Negative bases with fractional exponents that do not produce real-valued results.
- Overflow.
- Infinity.
- NaN.
- Non-finite calculation results.

Validate that numeric results are finite before JSON serialization.

Define percentage as a unary operation that divides the operand by 100.

For example:

    25% = 0.25

Document this assumption.

Do not implement context-dependent percentage calculations unless explicitly requested.

Sequential calculations should use immediate execution, similar to a conventional handheld calculator.

For example:

    2 + 3 × 4 = 20

This is immediate execution, not mathematical expression parsing with operator precedence.

Do not implement an expression parser.

Do not use eval or dynamic expression execution.

Preserve raw numeric results for subsequent calculations and keep presentation formatting separate.

Use readable result formatting with reasonable precision and scientific notation when appropriate.

Avoid silently converting invalid results to zero or introducing unnecessary rounding during intermediate calculations.

## 9. Frontend state management

Use Redux Toolkit for calculator interaction state and RTK Query for asynchronous API communication.

Configure the store using configureStore.

Use createSlice for calculator state.

Provide typed dispatch and selector hooks.

Use feature-oriented state organization.

The calculator state may contain:

- Current input as a string.
- Previous operand.
- Pending operation.
- Current interaction phase.
- Last completed expression.
- Last successful numeric result.
- Relevant interaction or presentation errors.

Keep the actual state model as small as possible.

Use explicit state transitions or discriminated unions where they improve correctness.

Avoid contradictory combinations of state.

Avoid storing values that can be derived through selectors.

Reducers must be pure and deterministic.

Do not execute requests or other side effects inside reducers.

Use RTK Query with createApi and fetchBaseQuery.

Calculations should be mutations, not cache-oriented queries.

Do not unnecessarily duplicate RTK Query loading and request states inside the calculator slice.

Use a small custom hook or an equivalent orchestration layer to coordinate:

- User actions.
- State transitions.
- API calls.
- Request cancellation.
- Successful responses.
- Error responses.

Presentational components must not perform HTTP requests directly.

The backend remains the source of truth for all supported arithmetic operations.

The frontend should only compose numeric input, manage interaction state, validate input for usability, and format results.

Do not duplicate backend arithmetic logic in JavaScript.

Document why Redux Toolkit and RTK Query were selected, while acknowledging that local reducer-based state would also be a reasonable solution for an application of this size.

## 10. Frontend component design

Keep components focused and reusable where appropriate.

Potential components:

- Calculator.
- Display.
- Keypad.
- CalculatorButton.

Create additional components only when they provide a meaningful separation of responsibilities.

Use typed props.

Avoid excessive prop drilling and unnecessary context providers.

Do not create generic component abstractions for hypothetical future requirements.

Keep API logic, Redux logic, and calculator orchestration separate from presentation.

Use CSS Modules for component-specific styling and CSS variables for shared design tokens.

## 11. Calculator functionality

Implement:

- Digits 0–9.
- Decimal input.
- Negative number input through a sign toggle.
- Addition.
- Subtraction.
- Multiplication.
- Division.
- Exponentiation.
- Square root.
- Percentage.
- Clear all.
- Backspace.
- Equals.
- Sequential calculations.
- Keyboard interaction.

Define and test predictable behavior for:

- Multiple decimal separators.
- Leading zeros.
- Repeated operator selection.
- Beginning a new input after a successful result.
- Continuing from an existing result.
- Clearing after an error.
- Pressing equals without a complete operation.
- Long numeric inputs.
- Backspace on empty input.
- Unary operations while a binary operation is pending.

Keep repeated equals behavior simple and document it if necessary.

Do not add calculation history, persistent state, scientific modes, currency conversion, or unrelated functionality.

## 12. Asynchronous request handling

Prevent duplicate submissions.

Avoid multiple in-flight calculation requests.

While a calculation is pending, provide clear visual feedback without introducing unnecessary layout shifts.

Clearing the calculator during a pending request must be safe.

Abort pending requests when appropriate.

Use a request identity, generation counter, or equivalent guard to prevent stale responses from overwriting newer state.

Do not rely exclusively on request cancellation for correctness.

Handle:

- Network errors.
- Backend validation errors.
- Unexpected server errors.
- Aborted requests.
- Repeated submissions.
- Clearing during a pending request.

Allow the user to recover without refreshing the page.

Do not add artificial network latency to demonstrate loading states.

Keep asynchronous logic easy to understand and test.

## 13. Visual design direction

Follow the attached reference image as the primary visual reference.

The application should look like a polished, modern digital product rather than a generic calculator tutorial.

The visual direction is:

- Dark mode.
- Solid near-black background.
- Graphite calculator enclosure.
- Contemporary cobalt-blue accents.
- Restrained dimensionality.
- Tactile buttons.
- Refined typography.
- Strong visual hierarchy.
- Subtle interaction feedback.

The page background must be completely solid.

Do not add background gradients, decorative shapes, glowing orbs, particles, illustrations, patterns, or animated backgrounds.

The calculator should be visually centered and have subtle depth through restrained shadows, thin borders, surface differences, and realistic spacing.

Avoid:

- Excessive neon effects.
- Strong blue glows.
- Cyberpunk aesthetics.
- Gaming-style interfaces.
- Excessive gradients.
- Glassmorphism.
- Metallic reflections.
- Retro calculator styling.
- Generic dashboard layouts.
- Decorative badges.
- Unnecessary headings.
- Fake controls.
- Stock imagery.
- AI-generated-looking visual embellishments.

The attached image is a design reference only.

Recreate the interface using actual React components and CSS. Do not use the image itself as an application background or UI asset.

Use the reference for visual hierarchy, proportions, button treatment, typography, and color balance.

Prioritize usability and visual consistency over pixel-perfect reproduction of elements that do not correspond to working functionality.

## 14. Design tokens

Define shared CSS custom properties for colors, spacing, typography, radii, shadows, and transitions.

Suggested color palette:

    --color-background: #0B0E16;
    --color-surface: #151925;
    --color-display: #10141D;
    --color-key: #232936;
    --color-key-hover: #2C3444;
    --color-operator: #263F76;
    --color-primary: #3155E7;
    --color-accent: #429BF5;
    --color-text: #F1F4FA;
    --color-text-secondary: #A8B4CC;
    --color-border: #343D52;
    --color-error: #FCA5A5;

Adjust these values slightly if necessary to improve contrast, readability, or consistency with the reference.

Use a coherent spacing scale.

Use consistent border radii.

Use subtle shadows to create depth without making the interface look excessively three-dimensional.

A restrained cobalt gradient may be used exclusively on the equals button if it improves the visual hierarchy.

Use Geist, Manrope, or a carefully selected system font stack.

Prefer self-contained font assets or system fonts rather than runtime dependencies on external font services.

Use tabular numerals for the display.

Keep the design system proportional to the application. Do not build a separate component library.

## 15. Layout

The calculator should contain:

- A small, understated header labeled Calculator.
- A recessed display.
- A secondary expression line.
- A prominent numeric result.
- Utility and advanced operation buttons.
- Numeric keypad.
- Arithmetic operators.
- A prominent equals button.

Suggested keypad arrangement:

    AC    ±    %    √    xʸ

    7     8    9    ÷
    4     5    6    ×
    1     2    3    −
    ⌫     0    .    +

              =

Use five compact utility buttons in the first row.

Use four columns for the numeric and arithmetic keypad.

The equals button should span the entire calculator width.

Use CSS Grid for layout.

Desktop calculator width should be approximately 380–440px, adjusted according to the reference and visual balance.

The calculator must adapt naturally to narrow mobile screens.

Ensure the layout works at approximately 320px viewport width and larger.

Do not stretch the calculator unnecessarily across large displays.

Handle long expressions and results without breaking the layout.

Maintain a balanced visual composition and appropriate touch target sizes.

Do not add a navigation bar, footer, fake menu, decorative logo, sidebar, or nonfunctional settings control.

## 16. Motion and microinteractions

Use subtle CSS-only transitions.

Motion must communicate interaction rather than act as decoration.

Implement:

- Restrained button hover feedback.
- Tactile button press feedback using a small vertical translation.
- Subtle elevation changes.
- A clear selected-operator state.
- A restrained result transition when appropriate.
- Non-disruptive pending-request feedback.

Use short transitions, approximately 100–180ms.

Respect prefers-reduced-motion.

Do not use Framer Motion, animation libraries, WebGL, Three.js, continuously animated elements, bouncing effects, or exaggerated neon effects.

The interface should feel responsive, stable, and polished.

## 17. Accessibility

Use semantic HTML and native buttons.

Ensure:

- Logical keyboard navigation.
- Visible focus indicators.
- Appropriate accessible names for symbolic controls.
- Accessible result announcements.
- Accessible error announcements.
- Sufficient color contrast.
- Touch-friendly controls.
- Reduced-motion support.
- Responsive layouts.
- Usability without a mouse.

Support keyboard shortcuts for:

- Digits.
- Decimal separator.
- Arithmetic operators.
- Enter and equals.
- Backspace.
- Escape to clear.
- Percentage.
- Exponentiation where practical.

Keyboard and pointer interactions should use the same underlying calculator actions.

Do not intercept unrelated browser shortcuts.

Do not interfere with normal keyboard navigation or cause duplicate actions when a focused button is activated.

Use aria-live and aria-busy appropriately without creating excessive announcements.

Do not add ARIA attributes where native HTML semantics already provide the correct behavior.

## 18. Frontend testing

Use Vitest, React Testing Library, user-event, and a compatible coverage provider.

Test meaningful behavior rather than implementation details.

Cover:

- Calculator slice state transitions.
- Relevant selectors.
- Numeric input composition.
- Decimal validation.
- Leading zeros.
- Negative input.
- Operator selection.
- Clear and backspace.
- Sequential calculations.
- Unary operations.
- Successful API integration.
- Backend validation errors.
- Network failures.
- Duplicate submission prevention.
- Clearing during an in-flight request.
- Stale response protection.
- Keyboard interaction.

Use a real Redux store in integration tests where practical.

Mock at the network boundary rather than mocking Redux Toolkit or replacing the calculator orchestration layer.

Avoid brittle tests coupled to styling or internal implementation details.

Do not write tests solely to increase coverage percentages.

Add tests alongside the functionality they verify rather than postponing all tests until the end.

Provide reproducible coverage commands.

## 19. Backend testing

Use Go's standard testing package.

Use table-driven tests for calculator operations.

Use httptest for HTTP handler testing.

Cover:

- Every supported arithmetic operation.
- Positive and negative values.
- Decimal values.
- Valid zero operands.
- Division by zero.
- Invalid square roots.
- Invalid exponentiation.
- Overflow.
- Non-finite results.
- Missing operands.
- Malformed JSON.
- Incorrect operand types.
- Unsupported operations.
- Unsupported methods.
- Invalid content types.
- Unexpected request fields.
- Consistent error response formats.
- Health endpoint.

Keep tests deterministic and independent of external services.

Run the backend race detector where supported.

Do not introduce a mocking framework unnecessarily.

## 20. Coverage and quality checks

Run actual checks and generate actual coverage results for both applications.

Suggested frontend commands:

    npm run test
    npm run coverage
    npm run lint
    npm run build

Suggested backend commands:

    go test ./...
    go test -race ./...
    go test -coverprofile=coverage.out ./...
    go tool cover -func=coverage.out
    go vet ./...

Use gofmt for Go formatting.

Verify TypeScript strict compilation.

Ensure README commands match actual scripts.

Prioritize meaningful coverage of domain logic, state transitions, error handling, and API behavior rather than arbitrary coverage targets.

Record actual coverage summaries in the README.

Provide reproducible reports and include an appropriate report artifact or coverage summary in the repository to satisfy the assessment.

Avoid committing large generated HTML report directories when a concise report and reproduction command are sufficient.

Do not claim tests passed unless they were actually executed successfully.

Clearly identify any checks that could not be performed due to environment limitations.

## 21. Docker and development workflow

Implement Docker support once the core requirements are complete.

Use one multi-stage Dockerfile.

The Docker build should:

- Build the React frontend.
- Build the Go executable.
- Include frontend static assets.
- Serve the frontend and API through the same Go HTTP server.
- Use a small runtime image.
- Run as a non-root user.
- Exclude development dependencies from the final image.

Make sure unknown API routes are not accidentally handled as frontend routes.

Avoid adding Docker Compose unless there is a concrete requirement for multiple containers.

Provide a straightforward development workflow without Docker.

Use a minimal Makefile for commonly used commands if it improves usability.

Add GitHub Actions to run:

- Frontend dependency installation using the lockfile.
- Frontend linting.
- Frontend tests.
- Frontend production build.
- Backend tests.
- Backend static checks.

Docker, Makefile, and CI are secondary to the required application functionality, testing, coverage, and documentation.

## 22. Git workflow

The repository already exists at:

https://github.com/agusmo/calculator

Git identity is already configured.

You are authorized to:

- Create local branches.
- Stage relevant files.
- Create local commits.
- Integrate completed branches into main after my approval.

Do not:

- Push to GitHub.
- Open pull requests.
- Modify Git configuration.
- Perform remote operations without my explicit approval.
- Rewrite existing Git history.
- Force push.
- Delete branches without my approval.

I will handle all remote GitHub operations myself.

### Branch strategy

Use a lightweight feature-branch workflow.

Use main as the stable integration branch.

If the repository has no commits, create a minimal initial commit on main before creating feature branches.

Suggested branches:

    chore/setup
    feat/calculator-api
    feat/calculator-state
    feat/calculator-ui
    test/calculator
    chore/docker-ci
    docs/readme

Adjust branch boundaries according to the actual implementation.

Do not create branches solely to increase their number.

Do not introduce a develop branch or an unnecessarily complex Gitflow workflow.

Create each feature branch from the latest stable local main.

Implement and test each feature before integrating it.

Essential tests should be committed alongside the corresponding implementation. A dedicated testing branch may be used for additional integration coverage or cross-feature verification.

### Commit conventions

Use concise Conventional Commits.

Commit messages should be:

- Short.
- Written in English.
- Lowercase.
- Imperative.
- Specific to the actual changes.
- Professional.

Examples:

    chore: initial commit
    chore: scaffold frontend
    chore: initialize go module
    feat: add arithmetic operations
    test: cover calculator operations
    feat: add calculation endpoint
    test: cover api validation
    feat: configure redux store
    feat: add calculator slice
    feat: integrate calculator api
    feat: add display and keypad
    style: add dark theme
    feat: add keyboard support
    fix: prevent stale responses
    style: refine mobile layout
    test: cover calculator interactions
    chore: add docker build
    ci: add test workflow
    docs: add setup instructions
    docs: document api contract
    docs: add prompt log

These are examples, not a predefined history that must be reproduced.

Only create commits corresponding to actual changes.

Avoid unnecessarily verbose messages, emojis, generic completion messages, or tool-specific branding.

Do not fabricate timestamps, co-author information, authorship, or development history.

### Commit discipline

Create atomic commits after meaningful implementation milestones.

Before each commit:

1. Inspect git status and git diff.
2. Review the changes.
3. Run relevant tests and checks.
4. Stage only files related to the current change.
5. Commit with a concise message.

Do not commit broken implementations, temporary logs, debugging files, credentials, unrelated modifications, node_modules, or build output.

Include dependency lockfiles.

Do not create empty or artificial commits.

### Branch integration

When completing a branch:

1. Run relevant quality checks.
2. Summarize the changes.
3. Report actual verification results.
4. Show the branch name and its commits.
5. Stop for my review before merging.

After approval, merge locally into main using a non-fast-forward merge to preserve meaningful branch history.

Use short and descriptive merge commit messages.

Continue with the next branch from the updated main.

Do not squash meaningful commits or rewrite history.

Leave all remote pushes and pull requests to me.

## 23. README

Create a concise, project-specific README written in English.

Include:

- Project overview.
- Supported operations.
- Technology stack.
- Prerequisites.
- Local setup instructions.
- Frontend execution commands.
- Backend execution commands.
- API examples using curl.
- Successful response examples.
- Error response examples.
- Architecture overview.
- State management rationale.
- Backend layer responsibilities.
- Arithmetic precision trade-offs.
- Percentage semantics.
- Sequential calculation behavior.
- Testing instructions.
- Actual coverage results.
- Coverage reproduction commands.
- Docker instructions, if implemented.
- Relevant limitations and assumptions.

Explain meaningful design decisions and trade-offs.

Explain why:

- Go's standard library is sufficient for this API.
- Arithmetic logic is independent of HTTP transport.
- Redux Toolkit and RTK Query were selected.
- The API is stateless.
- A database is unnecessary.
- Float64 is sufficient for this assignment but not for exact monetary calculations.
- The frontend uses a backend API rather than performing arithmetic locally.
- CSS Modules and CSS transitions are sufficient for the visual design.

Keep these explanations concise and specific to the implemented project.

Avoid generic marketing copy, decorative documentation, excessive badges, emojis, and unsupported claims of production readiness.

Documentation must match the actual implementation.

## 24. AI prompt documentation

Create PROMPTS.md as required by the assessment.

Record this prompt and subsequent prompts actually used during development.

Do not fabricate or retrospectively invent prompts.

If relevant earlier architecture or visual-design prompts were created outside this repository, I will provide them separately.

Record the relevant AI assistance transparently.

Do not add unnecessary AI-related commentary to implementation files, UI, or commit messages.

Keep the prompt documentation separate from the technical implementation.

## 25. Implementation sequence

Follow this order.

### Stage 1 — Repository setup

- Inspect the environment.
- Present the implementation plan.
- Confirm API and state-management assumptions.
- Initialize the repository structure.
- Configure frontend dependencies.
- Initialize the Go module.
- Configure Git ignore rules and basic development tooling.

### Stage 2 — Backend

- Implement calculator domain logic.
- Implement domain validation and errors.
- Add table-driven tests.
- Implement REST API handlers.
- Add handler tests.
- Verify API behavior locally.

### Stage 3 — Frontend state and API

- Configure Redux Toolkit.
- Implement the calculator slice.
- Implement typed hooks.
- Configure RTK Query.
- Implement calculator orchestration.
- Handle asynchronous request lifecycle.
- Add relevant unit tests.

### Stage 4 — Frontend interface

- Implement the display.
- Implement the keypad.
- Connect components to calculator state.
- Implement keyboard controls.
- Apply the attached visual design.
- Implement responsive layouts.
- Add accessibility features.
- Add subtle interaction transitions.

### Stage 5 — Integration and testing

- Verify all supported operations end to end.
- Add missing integration tests.
- Test error handling.
- Test asynchronous edge cases.
- Generate coverage reports.
- Review frontend and backend code quality.

### Stage 6 — Infrastructure

If the core implementation is complete:

- Add Dockerfile.
- Add Makefile where useful.
- Add GitHub Actions.
- Verify the Docker build if the environment supports it.

### Stage 7 — Documentation and final review

- Complete README.
- Complete PROMPTS.md.
- Record actual coverage.
- Verify all documented commands.
- Remove unused files and dependencies.
- Run final checks.
- Review Git history.

Use the branch and commit workflow described above throughout these stages.

Stop at logical branch review points and wait for my approval before merging.

## 26. Final code review

Before completing the assessment:

- Remove unused imports.
- Remove dead code.
- Remove unused dependencies.
- Remove scaffold placeholders.
- Remove unnecessary assets.
- Check for duplicate logic.
- Avoid unnecessary any types.
- Avoid unjustified type assertions.
- Avoid unjustified non-null assertions.
- Verify naming consistency.
- Verify separation of responsibilities.
- Verify accessibility.
- Verify responsive behavior.
- Verify request cancellation and stale-response handling.
- Verify error consistency.
- Format Go source files.
- Run linting.
- Run frontend and backend tests.
- Generate coverage.
- Verify production builds.
- Verify frontend and backend integration.

Comments should explain non-obvious decisions, constraints, or trade-offs, not restate the implementation.

Keep the repository free of credentials, temporary logs, irrelevant generated files, debugging artifacts, and editor-specific settings that do not belong in version control.

## 27. Definition of done

The assessment is complete when:

- React frontend runs locally.
- Go backend runs locally.
- All seven arithmetic operations work through the REST API.
- Mathematical edge cases are handled correctly.
- Request validation is consistent.
- Errors are understandable and recoverable.
- State transitions are predictable.
- Asynchronous requests are handled safely.
- The UI follows the attached visual reference.
- The page background is solid and nearly black.
- The visual design is modern, restrained, and polished.
- The interface is responsive and accessible.
- Frontend and backend tests pass.
- Coverage results are real and reproducible.
- Production builds succeed.
- README matches the actual implementation.
- PROMPTS.md contains actual AI prompts.
- Completed feature branches have been reviewed and integrated.
- Main contains the complete working application.
- Git history reflects actual incremental development.
- The working tree is clean.

Provide a final summary containing:

- Implemented functionality.
- Architectural decisions.
- Actual test results.
- Actual coverage results.
- Build verification.
- Branch and commit history.
- Any unresolved limitations.
- Instructions for running the application.

Do not claim successful verification without executing the relevant checks.

Do not push anything to GitHub.

Begin by inspecting the existing repository and development environment. Present the implementation plan and API contract before making substantial changes.
## Follow-up prompt

## 29. Mobile-first design and microservice independence

### Mobile-first development

The frontend must follow a mobile-first approach, not merely a responsive desktop-first implementation.

This is particularly important because the assessment is for a Mobile Engineer position.

- Write base CSS for small mobile viewports.
- Progressively enhance the layout using min-width media queries.
- Support viewport widths starting at 320px.
- Use fluid sizing and CSS Grid where appropriate.
- Ensure interactive controls have minimum touch targets of 44 × 44px.
- Prevent horizontal overflow.
- Support portrait and landscape orientations.
- Account for iOS safe-area insets where appropriate.
- Use modern viewport units such as dvh when necessary.
- Avoid interactions that depend exclusively on hover.
- Ensure the application remains usable through touch, keyboard, and mouse.
- Handle short viewport heights without clipping calculator controls.
- Verify both light and dark themes on mobile and desktop.
- Maintain the visual identity of the approved design across all viewport sizes.

Verify representative viewport widths:

- 320px
- 375px
- 390px
- 768px
- 1440px

Do not introduce a device-detection library. Use CSS and native browser capabilities.

### Backend microservice architecture

Implement the calculator backend as an independent, stateless microservice.

The service must:

- Have a single, clearly defined business responsibility.
- Expose a documented REST API.
- Be independently executable, testable, and deployable.
- Remain independent of the React frontend.
- Own all arithmetic business logic and mathematical validation.
- Avoid shared mutable state.
- Expose a health endpoint.
- Support environment-based server configuration.
- Have explicit input and output contracts.
- Return consistent structured errors.

The React frontend must communicate with the microservice exclusively through its documented HTTP API.

Support a configurable API base URL for independent deployment, while using the Vite development proxy for local development.

The backend must be able to start and serve API requests without requiring a frontend build.

A combined multi-stage Docker image may be provided for convenient full-stack deployment, but it must not compromise the independent execution of the backend microservice.

Do not split individual arithmetic operations into separate services.

Do not introduce API gateways, service discovery, message brokers, Kubernetes, distributed tracing infrastructure, or other distributed-system components that are unnecessary for this assessment.

Document the architectural boundaries, independent execution, and deployment trade-offs in the README.

Follow the previously established feature-branch and atomic commit workflow.

## Final review prompt

Perform a final, focused review before submission.

The core application is already implemented. Do not rewrite working functionality or introduce additional features beyond the following corrections.

1. Implement the previously requested persistent light/dark theme preference. App.tsx currently uses local useState(false), so the preference is lost on refresh.
2. Add a small, typed theme slice using Redux Toolkit, persist the preference in localStorage outside reducers, restore it on initialization, and use prefers-color-scheme when no valid preference has been saved. Handle unavailable storage gracefully and prevent an incorrect initial theme flash.
3. Ensure switching themes does not reset calculator state.
4. Add meaningful tests covering theme persistence, initialization, invalid stored values, and state preservation.
5. Replace the current half-circle theme indicator with subtle, accessible sun and moon icons if this improves clarity. Preserve the existing visual design.
6. Capture actual screenshots of the running application in both themes, including desktop and mobile views. Add them to the README without excessive decoration.
7. Re-run frontend and backend tests, linting, formatting, coverage, and production builds. Update the README with actual results.
8. Verify that PROMPTS.md includes the actual instructions used during development, including the theme persistence and mobile-first requirements.
9. Generate a concise coverage report or provide CI coverage artifacts for both layers.
10. Perform a final clean-install verification using the README instructions.

Use a dedicated local feature branch for the theme correction and concise, atomic commits.

Do not rewrite Git history, refactor unrelated code, add unnecessary dependencies, or modify the existing backend architecture.

Report actual verification results and any remaining limitations. Do not push without my approval.
