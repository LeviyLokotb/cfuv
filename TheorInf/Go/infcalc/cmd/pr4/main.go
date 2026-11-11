package main

import (
	"flag"
	"fmt"

	"theorinf/internal/infcalc"
	"theorinf/internal/matrix"
)

func main() {
	// Флаги
	plen := flag.Int("len", 45,
		"число информационных разрядов в сообщении (длина исходного сообщения)",
	)
	pexp := flag.Int("exp", 5,
		"экспериментов в серии, по умолчанию 5",
	)
	flag.Parse()

	k := *plen
	experiments := *pexp

	p := infcalc.MinSyscodeLen(k)
	Hp := infcalc.GenerateSyscodeCodeSubmx(k, p)
	H := infcalc.SyscodeCheckMatrix(Hp)

	fmt.Printf("Параметры: k=%d, p=%d, n=%d\n",
		k,
		p,
		infcalc.MessageWithSyscodeLen(k, p),
	)

	okCount := 0

	for exp := 1; exp <= experiments; exp++ {
		A := infcalc.NewBinaryMessage(k)
		C := infcalc.GenerateSyscode(A)
		received, injectedPos := infcalc.InjectError(C)

		S := infcalc.SyscodeSyndrome(received, H)
		foundPos := infcalc.FindErrorPosition(S, H)
		fixed := infcalc.FixError(received, foundPos)

		ok := matrix.SlicesEqual(C, fixed)
		if ok {
			okCount++
		}

		fmt.Printf(`
====================
Эксперимент #%d
====================
	A: %s
	C: %s
	Внесена ошибка в позицию: %d
	Принято: %s
	Синдром: %v
	Найдена позиция: %d
	Исправлено верно: %v
	
`,
			exp,
			compact(A, -1),
			compact(C, injectedPos),
			injectedPos,
			compact(received, injectedPos),
			S,
			foundPos,
			ok,
		)
	}

	fmt.Printf("\nИтог: %d из %d прогонов исправлены верно\n", okCount, experiments)
}

func compact(s []infcalc.Bit, accent int) string {
	result := ""
	for i, b := range s {
		if i == accent {
			result += "!"
		}
		if b == 1 {
			result += "1"
		} else {
			result += "0"
		}
		if i == accent {
			result += "!"
		}
	}
	return result
}
