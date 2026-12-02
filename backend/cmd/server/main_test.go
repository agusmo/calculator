package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/agusmo/calculator/backend/internal/calculator"
	"github.com/agusmo/calculator/backend/internal/handler"
)

func TestOptionalFrontend(t *testing.T) {
	directory := t.TempDir()
	if err := os.WriteFile(filepath.Join(directory, "index.html"), []byte("<title>Calculator</title>"), 0600); err != nil {
		t.Fatal(err)
	}
	api := handler.New(calculator.Calculate, "")
	for _, test := range []struct {
		directory, path, body string
		status                int
	}{
		{"", "/", "NOT_FOUND", 404},
		{"", "/health", `"status":"ok"`, 200},
		{directory, "/", "<title>Calculator</title>", 200},
		{directory, "/health", `"status":"ok"`, 200},
		{directory, "/api", "NOT_FOUND", 404},
		{directory, "/api/v1/unknown", "NOT_FOUND", 404},
		{directory, "/missing.js", "404 page not found", 404},
	} {
		response := httptest.NewRecorder()
		withFrontend(api, test.directory).ServeHTTP(response, httptest.NewRequest(http.MethodGet, test.path, nil))
		if response.Code != test.status || !strings.Contains(response.Body.String(), test.body) {
			t.Errorf("GET %s (static assets: %t) returned %d, %s; want %d, %s",
				test.path, test.directory != "", response.Code, response.Body.String(), test.status, test.body)
		}
	}
}
