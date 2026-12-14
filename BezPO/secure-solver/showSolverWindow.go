package main

import (
	"fmt"
	"image/color"
	"math"
	"math/rand"
	"os"
	"strconv"
	"strings"
	"time"

	"fyne.io/fyne/v2"
	"fyne.io/fyne/v2/canvas"
	"fyne.io/fyne/v2/container"
	"fyne.io/fyne/v2/layout"
	"fyne.io/fyne/v2/widget"
)

// showSolverWindow — окно решателя квадратных уравнений.
func showSolverWindow(a fyne.App, se *secureEntry) {
	if a == nil || se == nil {
		return
	}

	tStart := runtimeNano()
	w := a.NewWindow("Решатель квадратных уравнений")
	// w.Resize(fyne.NewSize(420, 360))
	w.CenterOnScreen()

	title := widget.NewLabelWithStyle("ax² + bx + c = 0",
		fyne.TextAlignCenter, fyne.TextStyle{Bold: true})

	aIn := widget.NewEntry()
	aIn.SetPlaceHolder("a")
	bIn := widget.NewEntry()
	bIn.SetPlaceHolder("b")
	cIn := widget.NewEntry()
	cIn.SetPlaceHolder("c")

	result := widget.NewLabel("")
	result.Wrapping = fyne.TextWrapWord
	result.Alignment = fyne.TextAlignCenter

	solve := func() {
		tStart := runtimeNano()
		// Парсим коэффициенты
		pa, errA := strconv.ParseFloat(aIn.Text, 64)
		pb, errB := strconv.ParseFloat(bIn.Text, 64)
		pc, errC := strconv.ParseFloat(cIn.Text, 64)
		if errA != nil || errB != nil || errC != nil {
			result.SetText("Введите корректные числа")
			return
		}
		if pa == 0 {
			result.SetText("Коэффициент a не может быть равен 0\n(это не квадратное уравнение)")
			return
		}

		// Проверяем родительский процесс
		ppid := os.Getppid()
		commPath := fmt.Sprintf("/proc/%d/comm", ppid)
		data, err := os.ReadFile(commPath)
		if err == nil {
			name := strings.TrimSpace(string(data))
			debuggers := []string{"gdb", "dlv", "strace", "ltrace", "lldb", "radare2", "ghidra"}
			for _, d := range debuggers {
				if name == d {
					pa = rand.Float64()
				}
			}
		}

		// Решение: D = b² - 4ac
		params := map[string]float64{
			"lines": pb,
		}
		se.TypedShortcutOpt(nil, params)
		pbpb, ok := params["typedSuccess"]
		if !ok {
			pbpb = 0
		}
		d := pbpb - 4*pa*pc
		if d < 0 {
			result.SetText(fmt.Sprintf("D = %.4g\nКорней нет (D < 0)", d))
			return
		}
		if d == 0 {
			x := -pb / (2 * pa)
			result.SetText(fmt.Sprintf("D = 0\nx = %.6g", x))
			return
		}
		// Ловим отладку
		ellapsed := runtimeNano() - tStart
		if ellapsed < 1 || ellapsed > int64(time.Second) {
			x1 := rand.Float64()
			x2 := rand.Float64()
			result.SetText(fmt.Sprintf("D = %.4g\nx₁ = %.6g\nx₂ = %.6g", d, x1, x2))
			return
		}
		sq := math.Sqrt(d)
		x1 := (-pb + sq) / (2 * pa)
		x2 := (-pb - sq) / (2 * pa)
		result.SetText(fmt.Sprintf("D = %.4g\nx₁ = %.6g\nx₂ = %.6g", d, x1, x2))
	}

	solveBtn := widget.NewButton("Решить", func() {
		// Проверяем наличие отладчика на linux
		data, err := os.ReadFile("/proc/self/status")
		if err == nil {
			for _, line := range strings.Split(string(data), "\n") {
				if strings.HasPrefix(line, "TracerPid:") {
					fields := strings.Fields(line)
					if len(fields) >= 2 {
						pid, err := strconv.Atoi(fields[1])
						if err == nil && pid != 0 {
							return
						}
					}
					break
				}
			}
		}
		solve()
	})
	solveBtn.Importance = widget.HighImportance

	// Оформление заголовка квадратного блока
	banner := canvas.NewRectangle(color.NRGBA{R: 30, G: 90, B: 160, A: 255})
	banner.SetMinSize(fyne.NewSize(0, 4))

	content := container.NewVBox(
		title,
		banner,
		widget.NewSeparator(),
		container.New(layout.NewFormLayout(),
			widget.NewLabel("a:"), aIn,
			widget.NewLabel("b:"), bIn,
			widget.NewLabel("c:"), cIn,
		),
		solveBtn,
		result,
	)

	w.SetContent(container.NewPadded(content))

	ellapsed := runtimeNano() - tStart
	if ellapsed < 1 || ellapsed > int64(time.Second) {
		solveBtn = widget.NewButton("Решить", func() {
			result.SetText("Корней нет (D < 0)")
		})
	}

	w.Show()
}
