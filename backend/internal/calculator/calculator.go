package calculator

import (
	"errors"
	"math"
)

type Operation string

const (
	Add        Operation = "add"
	Subtract   Operation = "subtract"
	Multiply   Operation = "multiply"
	Divide     Operation = "divide"
	Power      Operation = "power"
	Sqrt       Operation = "sqrt"
	Percentage Operation = "percentage"
)

// Arity returns zero for an unsupported operation.
func (op Operation) Arity() int {
	switch op {
	case Add, Subtract, Multiply, Divide, Power:
		return 2
	case Sqrt, Percentage:
		return 1
	default:
		return 0
	}
}

type Error string

const (
	ErrUnsupportedOperation Error = "Unsupported operation."
	ErrOperands             Error = "Operands must be finite."
	ErrDivisionByZero       Error = "Cannot divide by zero."
	ErrNegativeSquareRoot   Error = "Cannot take the square root of a negative number."
	ErrUndefinedPower       Error = "This power has no finite real result."
	ErrNonFiniteResult      Error = "The result exceeds the supported numeric range."
)

func (e Error) Error() string { return string(e) }

func (e Error) Code() string {
	switch e {
	case ErrUnsupportedOperation:
		return "UNSUPPORTED_OPERATION"
	case ErrOperands:
		return "INVALID_OPERAND"
	case ErrDivisionByZero:
		return "DIVISION_BY_ZERO"
	case ErrNegativeSquareRoot:
		return "NEGATIVE_SQUARE_ROOT"
	case ErrUndefinedPower:
		return "UNDEFINED_POWER"
	case ErrNonFiniteResult:
		return "NON_FINITE_RESULT"
	default:
		return "INTERNAL_ERROR"
	}
}

func Calculate(op Operation, a, b float64) (float64, error) {
	if !finite(a) || (op.Arity() == 2 && !finite(b)) {
		return 0, ErrOperands
	}
	var result float64
	switch op {
	case Add:
		result = a + b
	case Subtract:
		result = a - b
	case Multiply:
		result = a * b
	case Divide:
		if b == 0 {
			return 0, ErrDivisionByZero
		}
		result = a / b
	case Power:
		if (a == 0 && b <= 0) || (a < 0 && b != math.Trunc(b)) {
			return 0, ErrUndefinedPower
		}
		result = math.Pow(a, b)
	case Sqrt:
		if a < 0 {
			return 0, ErrNegativeSquareRoot
		}
		result = math.Sqrt(a)
	case Percentage:
		result = a / 100
	default:
		return 0, ErrUnsupportedOperation
	}

	if !finite(result) {
		return 0, ErrNonFiniteResult
	}
	return result, nil
}

func finite(value float64) bool {
	return !math.IsNaN(value) && !math.IsInf(value, 0)
}

// PublicError exposes only known domain errors to the HTTP adapter.
func PublicError(err error) (Error, bool) {
	var domainError Error
	ok := errors.As(err, &domainError) && domainError.Code() != "INTERNAL_ERROR"
	return domainError, ok
}
