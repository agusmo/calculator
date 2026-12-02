package calculator

import (
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	t.Parallel()
	tests := []struct {
		name    string
		op      Operation
		a, b    float64
		want    float64
		wantErr error
	}{
		{name: "add decimals", op: Add, a: .25, b: .5, want: .75},
		{name: "negative subtraction", op: Subtract, a: -2, b: -8, want: 6},
		{name: "multiply by zero", op: Multiply, a: 3, b: 0, want: 0},
		{name: "divide", op: Divide, a: 20, b: 4, want: 5},
		{name: "divide by zero", op: Divide, a: 20, wantErr: ErrDivisionByZero},
		{name: "divide by negative zero", op: Divide, a: 1, b: math.Copysign(0, -1), wantErr: ErrDivisionByZero},
		{name: "positive power", op: Power, a: 2, b: 8, want: 256},
		{name: "negative base integer exponent", op: Power, a: -2, b: 3, want: -8},
		{name: "negative base fractional exponent", op: Power, a: -2, b: .5, wantErr: ErrUndefinedPower},
		{name: "zero to zero", op: Power, wantErr: ErrUndefinedPower},
		{name: "zero to a negative exponent", op: Power, b: -1, wantErr: ErrUndefinedPower},
		{name: "zero to a positive exponent", op: Power, b: 2, want: 0},
		{name: "square root", op: Sqrt, a: 81, want: 9},
		{name: "square root of zero", op: Sqrt, want: 0},
		{name: "negative square root", op: Sqrt, a: -1, wantErr: ErrNegativeSquareRoot},
		{name: "percentage", op: Percentage, a: 25, want: .25},
		{name: "negative percentage", op: Percentage, a: -12.5, want: -.125},
		{name: "multiplication overflow", op: Multiply, a: math.MaxFloat64, b: 2, wantErr: ErrNonFiniteResult},
		{name: "power overflow", op: Power, a: 10, b: 500, wantErr: ErrNonFiniteResult},
		{name: "infinite first operand", op: Add, a: math.Inf(1), wantErr: ErrOperands},
		{name: "NaN second operand", op: Add, b: math.NaN(), wantErr: ErrOperands},
		{name: "unsupported operation", op: "log", wantErr: ErrUnsupportedOperation},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.op, tt.a, tt.b)
			if err != tt.wantErr || got != tt.want {
				t.Fatalf("Calculate() = %v, %v; want %v, %v", got, err, tt.want, tt.wantErr)
			}
		})
	}
}
