package handler

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"math"
	"mime"
	"net/http"

	"github.com/agusmo/calculator/backend/internal/calculator"
)

const maxRequestBytes = 1024

type calculationRequest struct {
	Operation calculator.Operation `json:"operation"`
	A         json.RawMessage      `json:"a"`
	B         json.RawMessage      `json:"b"`
}

type calculationResponse struct {
	Result float64 `json:"result"`
}

type errorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

type errorResponse struct {
	Error errorDetail `json:"error"`
}

type evaluate func(calculator.Operation, float64, float64) (float64, error)

func New(calculate evaluate, allowedOrigin string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			methodNotAllowed(w, http.MethodGet)
			return
		}
		writeJSON(w, http.StatusOK, struct {
			Status string `json:"status"`
		}{Status: "ok"})
	})
	mux.HandleFunc("/api/v1/calculate", func(w http.ResponseWriter, r *http.Request) {
		if allowedOrigin != "" {
			w.Header().Add("Vary", "Origin")
			if r.Header.Get("Origin") == allowedOrigin {
				w.Header().Set("Access-Control-Allow-Origin", allowedOrigin)
				if r.Method == http.MethodOptions {
					w.Header().Set("Access-Control-Allow-Methods", http.MethodPost)
					w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
					w.WriteHeader(http.StatusNoContent)
					return
				}
			}
		}
		if r.Method != http.MethodPost {
			methodNotAllowed(w, http.MethodPost)
			return
		}
		handleCalculation(w, r, calculate)
	})
	mux.HandleFunc("/", func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusNotFound, "NOT_FOUND", "This endpoint does not exist.")
	})
	return mux
}

func handleCalculation(w http.ResponseWriter, r *http.Request, calculate evaluate) {
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		writeError(w, http.StatusUnsupportedMediaType, "UNSUPPORTED_MEDIA_TYPE", "Use application/json.")
		return
	}

	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxRequestBytes))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			writeError(w, http.StatusRequestEntityTooLarge, "REQUEST_TOO_LARGE", "Request body exceeds 1024 bytes.")
		} else {
			writeError(w, http.StatusBadRequest, "INVALID_REQUEST", "Could not read the request body.")
		}
		return
	}

	var request *calculationRequest
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&request); err != nil || request == nil {
		writeError(w, http.StatusBadRequest, "INVALID_REQUEST", "Provide a JSON object with operation and operands.")
		return
	}
	if decoder.Decode(new(json.RawMessage)) != io.EOF {
		writeError(w, http.StatusBadRequest, "INVALID_REQUEST", "Provide exactly one JSON object.")
		return
	}
	if request.Operation == "" {
		writeError(w, http.StatusBadRequest, "INVALID_REQUEST", "Operation is required.")
		return
	}
	arity := request.Operation.Arity()
	if arity == 0 {
		writeError(w, http.StatusBadRequest, calculator.ErrUnsupportedOperation.Code(), calculator.ErrUnsupportedOperation.Error())
		return
	}
	a, valid := decodeOperand(request.A)
	if !valid {
		writeError(w, http.StatusBadRequest, "INVALID_OPERAND", "Operand a must be a finite JSON number.")
		return
	}
	var b float64
	if arity == 2 {
		b, valid = decodeOperand(request.B)
		if !valid {
			writeError(w, http.StatusBadRequest, "INVALID_OPERAND", "Operand b must be a finite JSON number.")
			return
		}
	} else if request.B != nil {
		writeError(w, http.StatusBadRequest, "UNEXPECTED_OPERAND", "Omit operand b for unary operations.")
		return
	}

	result, err := calculate(request.Operation, a, b)
	if domainError, ok := calculator.PublicError(err); ok {
		writeError(w, http.StatusUnprocessableEntity, domainError.Code(), domainError.Error())
		return
	}
	if err != nil || math.IsNaN(result) || math.IsInf(result, 0) {
		writeError(w, http.StatusInternalServerError, "INTERNAL_ERROR", "The calculation could not be completed.")
		return
	}
	writeJSON(w, http.StatusOK, calculationResponse{Result: result})
}

func decodeOperand(raw json.RawMessage) (float64, bool) {
	var value *float64
	if err := json.Unmarshal(raw, &value); err != nil || value == nil {
		return 0, false
	}
	return *value, true
}

func methodNotAllowed(w http.ResponseWriter, method string) {
	w.Header().Set("Allow", method)
	writeError(w, http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED", "This method is not supported.")
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, errorResponse{Error: errorDetail{Code: code, Message: message}})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}
