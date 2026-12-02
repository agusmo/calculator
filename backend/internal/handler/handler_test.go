package handler

import (
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/agusmo/calculator/backend/internal/calculator"
)

func TestCalculateEndpoint(t *testing.T) {
	t.Parallel()
	api := New(calculator.Calculate, "")
	tests := []struct {
		name   string
		body   string
		status int
		code   string
		result float64
	}{
		{name: "division", body: `{"operation":"divide","a":20,"b":4}`, status: 200, result: 5},
		{name: "valid zero", body: `{"operation":"add","a":0,"b":0}`, status: 200},
		{name: "percentage", body: `{"operation":"percentage","a":25}`, status: 200, result: .25},
		{name: "division by zero", body: `{"operation":"divide","a":20,"b":-0}`, status: 422, code: "DIVISION_BY_ZERO"},
		{name: "negative root", body: `{"operation":"sqrt","a":-4}`, status: 422, code: "NEGATIVE_SQUARE_ROOT"},
		{name: "undefined power", body: `{"operation":"power","a":0,"b":0}`, status: 422, code: "UNDEFINED_POWER"},
		{name: "overflow", body: `{"operation":"multiply","a":1e308,"b":10}`, status: 422, code: "NON_FINITE_RESULT"},
		{name: "missing operation", body: `{"a":1}`, status: 400, code: "INVALID_REQUEST"},
		{name: "unsupported operation", body: `{"operation":"log","a":1}`, status: 400, code: "UNSUPPORTED_OPERATION"},
		{name: "unexpected field", body: `{"operation":"sqrt","a":1,"extra":0}`, status: 400, code: "INVALID_REQUEST"},
		{name: "malformed", body: `{"operation":`, status: 400, code: "INVALID_REQUEST"},
		{name: "null body", body: `null`, status: 400, code: "INVALID_REQUEST"},
		{name: "array body", body: `[]`, status: 400, code: "INVALID_REQUEST"},
		{name: "trailing JSON", body: `{"operation":"sqrt","a":9}{}`, status: 400, code: "INVALID_REQUEST"},
		{name: "trailing whitespace", body: `{"operation":"sqrt","a":9}  `, status: 200, result: 3},
		{name: "missing first operand", body: `{"operation":"sqrt"}`, status: 400, code: "INVALID_OPERAND"},
		{name: "null first operand", body: `{"operation":"sqrt","a":null}`, status: 400, code: "INVALID_OPERAND"},
		{name: "incorrect operand type", body: `{"operation":"sqrt","a":"9"}`, status: 400, code: "INVALID_OPERAND"},
		{name: "unrepresentable operand", body: `{"operation":"sqrt","a":1e999}`, status: 400, code: "INVALID_OPERAND"},
		{name: "missing second operand", body: `{"operation":"add","a":1}`, status: 400, code: "INVALID_OPERAND"},
		{name: "null second operand", body: `{"operation":"add","a":1,"b":null}`, status: 400, code: "INVALID_OPERAND"},
		{name: "unexpected second operand", body: `{"operation":"sqrt","a":1,"b":0}`, status: 400, code: "UNEXPECTED_OPERAND"},
		{name: "unexpected null operand", body: `{"operation":"sqrt","a":1,"b":null}`, status: 400, code: "UNEXPECTED_OPERAND"},
		{name: "oversized body", body: strings.Repeat(" ", maxRequestBytes+1), status: 413, code: "REQUEST_TOO_LARGE"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", strings.NewReader(tt.body))
			request.Header.Set("Content-Type", "application/json; charset=utf-8")
			response := httptest.NewRecorder()
			api.ServeHTTP(response, request)
			checkStatus(t, response, tt.status)
			if tt.code != "" {
				checkError(t, response, tt.code)
				return
			}
			var payload calculationResponse
			if err := json.NewDecoder(response.Body).Decode(&payload); err != nil || payload.Result != tt.result {
				t.Fatalf("result = %v, decode error = %v; want %v", payload, err, tt.result)
			}
		})
	}
}

func TestRoutingAndMediaType(t *testing.T) {
	t.Parallel()
	api := New(calculator.Calculate, "")
	tests := []struct {
		method, path, contentType, code, allow string
		status                                 int
	}{
		{method: "GET", path: "/health", status: 200},
		{method: "POST", path: "/health", status: 405, code: "METHOD_NOT_ALLOWED", allow: "GET"},
		{method: "GET", path: "/api/v1/calculate", status: 405, code: "METHOD_NOT_ALLOWED", allow: "POST"},
		{method: "POST", path: "/api/v1/calculate", contentType: "text/plain", status: 415, code: "UNSUPPORTED_MEDIA_TYPE"},
		{method: "POST", path: "/api/v1/calculate", status: 415, code: "UNSUPPORTED_MEDIA_TYPE"},
		{method: "GET", path: "/api/v1/unknown", status: 404, code: "NOT_FOUND"},
	}
	for _, tt := range tests {
		t.Run(tt.method+" "+tt.path+" "+tt.contentType, func(t *testing.T) {
			request := httptest.NewRequest(tt.method, tt.path, nil)
			request.Header.Set("Content-Type", tt.contentType)
			response := httptest.NewRecorder()
			api.ServeHTTP(response, request)
			checkStatus(t, response, tt.status)
			if got := response.Header().Get("Allow"); got != tt.allow {
				t.Errorf("Allow = %q; want %q", got, tt.allow)
			}
			if tt.code != "" {
				checkError(t, response, tt.code)
			} else if response.Body.String() != "{\"status\":\"ok\"}\n" {
				t.Errorf("unexpected health payload %s", response.Body.String())
			}
		})
	}
}

func TestCrossOrigin(t *testing.T) {
	t.Parallel()
	const origin = "https://calculator.example"
	api := New(calculator.Calculate, origin)
	for _, test := range []struct {
		method, requestOrigin, allowedOrigin string
		status                               int
	}{
		{"OPTIONS", origin, origin, 204},
		{"POST", origin, origin, 200},
		{"OPTIONS", "https://other.example", "", 405},
		{"POST", "https://other.example", "", 200},
	} {
		t.Run(test.method+" "+test.requestOrigin, func(t *testing.T) {
			request := httptest.NewRequest(test.method, "/api/v1/calculate", strings.NewReader(`{"operation":"sqrt","a":9}`))
			request.Header.Set("Origin", test.requestOrigin)
			request.Header.Set("Content-Type", "application/json")
			if test.method == http.MethodOptions {
				request.Header.Set("Access-Control-Request-Method", "POST")
				request.Header.Set("Access-Control-Request-Headers", "content-type")
			}
			response := httptest.NewRecorder()
			api.ServeHTTP(response, request)
			if response.Code != test.status || response.Header().Get("Access-Control-Allow-Origin") != test.allowedOrigin {
				t.Fatalf("unexpected cross-origin response: %d %v", response.Code, response.Header())
			}
			if response.Header().Get("Vary") != "Origin" {
				t.Error("response should vary by origin")
			}
			if test.status == http.StatusNoContent && (response.Header().Get("Access-Control-Allow-Methods") != "POST" ||
				response.Header().Get("Access-Control-Allow-Headers") != "Content-Type") {
				t.Error("missing preflight response headers")
			}
		})
	}
}

func TestUnexpectedCalculatorFailures(t *testing.T) {
	t.Parallel()
	for _, test := range []struct {
		name   string
		result float64
		err    error
	}{
		{name: "internal error", err: errors.New("private failure")},
		{name: "unserializable result", result: math.Inf(1)},
	} {
		t.Run(test.name, func(t *testing.T) {
			api := New(func(calculator.Operation, float64, float64) (float64, error) {
				return test.result, test.err
			}, "")
			request := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", strings.NewReader(`{"operation":"add","a":1,"b":2}`))
			request.Header.Set("Content-Type", "application/json")
			response := httptest.NewRecorder()
			api.ServeHTTP(response, request)
			checkStatus(t, response, http.StatusInternalServerError)
			if strings.Contains(response.Body.String(), "private failure") {
				t.Fatal("response leaked an internal error")
			}
			checkError(t, response, "INTERNAL_ERROR")
		})
	}
}

func checkStatus(t *testing.T, response *httptest.ResponseRecorder, status int) {
	t.Helper()
	if response.Code != status || response.Header().Get("Content-Type") != "application/json; charset=utf-8" {
		t.Fatalf("unexpected response: %d %v %s", response.Code, response.Header(), response.Body.String())
	}
}

func checkError(t *testing.T, response *httptest.ResponseRecorder, code string) {
	t.Helper()
	var payload errorResponse
	if err := json.NewDecoder(response.Body).Decode(&payload); err != nil || payload.Error.Code != code || payload.Error.Message == "" {
		t.Fatalf("error = %+v, decode error = %v; want code %s and a message", payload, err, code)
	}
}
