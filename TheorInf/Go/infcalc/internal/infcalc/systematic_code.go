package infcalc

import (
	"math/bits"
	"math/rand/v2"
	"theorinf/internal/matrix"
)

/*
p. Минимальная длина систематического кода
для обнаружения и исправления однократных ошибок

k -- длина исходного сообщения;
*/
func MinSyscodeLen(k int) int {
	p := 1
	for 1<<p < k+p+1 {
		p++
	}
	return p
}

/*
n. Длина сообщения с систематическим кодом

k -- длина исходного сообщения;

p -- длина систематического кода;
*/
func MessageWithSyscodeLen(k int, p int) int {
	return k + p
}

/*
U_k. Левая подматрица k x k производящей матрицы P_n,k.
Отвечает за информационные разряды.

Заполняется как единичная матрица.

k -- длина исходного сообщения;
*/
func GenerateSyscodeInfoSubmx(k int) [][]Bit {
	return matrix.E(k, Bit(1))
}

/*
H_p. Правая подматрица k x p производящей матрицы P_n,k.
Отвечает за проверочные разряды.

k -- длина исходного сообщения;

p -- длина систематического кода;

Заполняется в соответствии с правилами:

- строки ненулевые, хотя бы 2 единицы

- строки попарно различаются (разница хотя бы 1 бит)
*/
func GenerateSyscodeCodeSubmx(k int, p int) [][]Bit {
	H := make([][]Bit, k)
	n := uint(3)
	for i := range H {
		// Условие числа единиц
		for bits.OnesCount(n) < 2 {
			n += 1
		}

		// Заполняем строку
		row := make([]Bit, p)
		nc := n
		for j := p - 1; j >= 0; j-- {
			row[j] = Bit(nc & 1)
			nc >>= 1
		}
		H[i] = row

		// Увеличиваем n чтобы не повторяться
		n += 1
	}
	return H
}

/*
P_n,k. Производящая матрица, склейка H_p и U_k

U_k -- левая подматрица k x k, информационные разряды;

H_p -- правая подматрица k x p, проверочные разряды;
*/
func SyscodeProduceMatrix(Uk, Hp [][]Bit) [][]Bit {
	M, err := matrix.ConcatH(Uk, Hp)
	if err != nil {
		panic(err)
	}
	return M
}

/*
P_n,k. Производящая матрица для исправления однократной ошибки

k -- длина сообщения;
*/
func GenerateSyscodeProduceMatrix(k int) [][]Bit {
	p := MinSyscodeLen(k)
	Uk := GenerateSyscodeInfoSubmx(k)
	Hp := GenerateSyscodeCodeSubmx(k, p)
	Pnk := SyscodeProduceMatrix(Uk, Hp)
	return Pnk
}

/*
B. Проверочные биты для исправления однократной ошибки.

A -- исходное сообщение;

H_p -- матрица проверочных разрядов;
*/
func GenerateCheckBits(A []Bit, Hp [][]Bit) []Bit {
	B := make([]Bit, len(Hp[0]))
	for j := range B {
		result := Bit(0)
		for i := range A {
			// сложение mod 2
			result ^= A[i] & Hp[i][j]
		}
		B[j] = result
	}
	return B
}

/*
C. Сообщение с системным кодом,
склейка исходного сообщения и проверочных бит

A -- исходное сообщение;

B -- проверочные биты;
*/
func WithSyscode(A []Bit, B []Bit) []Bit {
	result := make([]Bit, 0)
	result = append(result, A...)
	result = append(result, B...)
	return result
}

/*
C. Сообщение с системным кодом,
склейка исходного сообщения и проверочных бит

A -- исходное сообщение;
*/
func GenerateSyscode(A []Bit) []Bit {
	k := len(A)
	p := MinSyscodeLen(k)
	Hp := GenerateSyscodeCodeSubmx(k, p)
	B := GenerateCheckBits(A, Hp)

	return WithSyscode(A, B)
}

/*
H. Проверочная матрица для стороны приёмника

Hp -- матрица проверочных разрядов;
*/
func SyscodeCheckMatrix(Hp [][]Bit) [][]Bit {
	p := len(Hp[0])

	HT := matrix.Transparent(Hp)
	Ep := matrix.E(p, Bit(1))

	result, err := matrix.ConcatH(HT, Ep)
	if err != nil {
		panic(err)
	}
	return result
}

/*
S. Синдром (вектор контрольных равенств)

C -- сообщение с системным кодом;

H -- проверочная матрица
*/
func SyscodeSyndrome(C []Bit, H [][]Bit) []Bit {
	S := make([]Bit, len(H))
	for i := range S {
		result := Bit(0)
		for j := range H[i] {
			// сложение mod 2
			result ^= C[j] & H[i][j]
		}
		S[i] = result
	}
	return S
}

/*
Позиция ошибочного бита в сообщении по синдрому.

Возвращает -1 если ошибок нет
*/
func FindErrorPosition(S []Bit, H [][]Bit) int {
	// Ищем по столбцам
	HT := matrix.Transparent(H)

	return matrix.ContainsIdx(HT, S)
}

/*
Исправление ошибки по индексу (инвертирование бита)
*/
func FixError(C []Bit, idx int) []Bit {
	result := make([]Bit, len(C))
	copy(result, C)

	if idx >= 0 && idx < len(C) {
		result[idx] ^= 1
	}

	return result
}

/*
Внедрение случайной ошибки в сообщение
*/
func InjectError(C []Bit) ([]Bit, int) {
	result := make([]Bit, len(C))
	copy(result, C)

	idx := rand.IntN(len(C))
	result[idx] ^= 1
	return result, idx
}
