package matrix

import "errors"

func ConcatH[T any](a, b [][]T) ([][]T, error) {
	if len(a) != len(b) {
		return nil, errors.New("mismatched matrix sizes")
	}
	c := make([][]T, len(a))
	for i := range c {
		c[i] = make([]T, 0)
		c[i] = append(c[i], a[i]...)
		c[i] = append(c[i], b[i]...)
	}
	return c, nil
}

func E[T any](size int, one T) [][]T {
	mx := make([][]T, size)
	for i := range mx {
		mx[i] = make([]T, size)
		mx[i][i] = one
	}
	return mx
}

func Fill[T any](s []T, value T) {
	for i := range s {
		s[i] = value
	}
}

func ContainsIdx[T comparable](S [][]T, E []T) int {
	for i := range S {
		if SlicesEqual(S[i], E) {
			return i
		}
	}
	return -1
}

func Contains[T comparable](S [][]T, E []T) bool {
	return ContainsIdx(S, E) != -1
}

func SlicesEqual[T comparable](a, b []T) bool {
	eq := true
	for i := range a {
		if a[i] != b[i] {
			eq = false
			break
		}
	}
	return eq
}

func Transparent[T any](M [][]T) [][]T {
	TM := make([][]T, len(M[0]))
	for i := range TM {
		TM[i] = make([]T, len(M))
		for j := range TM[i] {
			TM[i][j] = M[j][i]
		}
	}
	return TM
}
