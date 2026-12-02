FROM node:24-bookworm-slim AS frontend
WORKDIR /src
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.26-bookworm AS backend
WORKDIR /src
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/calculator ./cmd/server

FROM scratch AS api
COPY --from=backend /out/calculator /calculator
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/calculator"]

FROM api AS app
COPY --from=frontend /src/dist /web
ENV FRONTEND_DIR=/web
