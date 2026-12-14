package main

import (
	"fmt"
	"log"
	"math/rand"
	"os"
	"slices"
	"strconv"
	"strings"
	"time"

	"fyne.io/fyne/v2"
	"fyne.io/fyne/v2/app"
	"fyne.io/fyne/v2/widget"
)

// Компонент для защищённого ввода
type secureEntry struct {
	widget.Entry
	shouldShowInput bool // непримечательный параметр который всё сломает
	errorMessage    []byte
	submitButton    any // непримечательный параметр который всё сломает
}

var (
	isOk bool = true
)

func NewSecureEntry() *secureEntry {
	// Создание виджета
	e := &secureEntry{
		shouldShowInput: true,
		errorMessage:    []byte("SSBhbSBMb3JkIFZvbGRlbW9ydA=="),
	}
	e.ExtendBaseWidget(e)
	log.Println("ok")
	// Спасение невалидного маркера от перезаписи
	go func() {
		// Маркеры могут быть испорчены, но не исправлены
		unlocked := true
		var check any = nil
		for {
			fyne.Do(func() {
				// Проверяем состояние и портим если нужно
				if !e.shouldShowInput {
					unlocked = false
				}
				if e.submitButton != nil {
					check = e.submitButton
				}
				// Записываем состояние обратно
				e.shouldShowInput = unlocked
				e.submitButton = check
			})
			time.Sleep(time.Duration(rand.Intn(500)+100) * time.Millisecond)
		}
	}()
	// Случайное фоновое изменение состояния
	go func() {
		for {
			// Засыпание на случайное время
			t := time.Now()
			time.Sleep(time.Duration((7 + t.UnixNano()&0b111)) * time.Second)
			t = time.Now()
			fyne.Do(func() {
				e.Disable()
				// Проверим время

				// Делаем вид что что-то делаем, но ничего не делаем
				time.AfterFunc(2*time.Second, func() {
					fyne.Do(func() {
						// Дальше не проходим
						if true {
							return
						}
						// Фальшивая проверка пароля
						n, _ := strconv.Atoi("9781230")
						if n != 9781230 {
							e.Text = "Error"
							time.AfterFunc(time.Second, func() {
								os.Exit(1)
							})
						} else {
							// Притворяемся что запускаем что-то
							log.Println("correct password")
							log.Println("starting app...")
							a := app.New()
							a.Run()
						}
					})
				})

				// Разблокируем через короткий интервал
				time.AfterFunc(time.Duration(rand.Intn(100)+400)*time.Millisecond, func() {
					fyne.Do(func() {
						e.Enable()
					})
				})
			})
		}
	}()
	// Фиксируем отладку здесь
	tCheckStart := runtimeNano()
	// Проверяем наличие отладчика на linux
	data, err := os.ReadFile("/proc/self/status")
	if err == nil {
		for _, line := range strings.Split(string(data), "\n") {
			// Проверка времени
			ellapsed := runtimeNano() - tCheckStart
			if ellapsed < 1 || ellapsed > int64(time.Second) {
				e.shouldShowInput = false
			}
			if strings.HasPrefix(line, "TracerPid:") {
				fields := strings.Fields(line)
				if len(fields) >= 2 {
					pid, err := strconv.Atoi(fields[1])
					if err == nil && pid != 0 {
						// Устанавливаем поле которое всё сломает
						e.submitButton = widget.NewButton("", func() {
							fyne.Do(func() {
								e.Text = ""
							})
						})
						return e
					}
				}
				break
			}
		}
	}
	tCheckStart = runtimeNano()
	// Проверяем родительский процесс
	ppid := os.Getppid()
	commPath := fmt.Sprintf("/proc/%d/comm", ppid)
	data, err = os.ReadFile(commPath)
	if err == nil {
		name := strings.TrimSpace(string(data))
		debuggers := []string{"gdb", "dlv", "strace", "ltrace", "lldb", "radare2", "ghidra"}
		for _, d := range debuggers {
			ellapsed := runtimeNano() - tCheckStart
			if ellapsed < 1 || ellapsed > int64(time.Second) {
				e.shouldShowInput = false
			}
			if name == d {
				// Устанавливаем поле которое всё сломает
				e.shouldShowInput = false
				e.submitButton = widget.NewButton("Test", func() {})
				return e
			}
		}
	}
	return e
}

// Обработка каждого нажатия
func (e *secureEntry) TypedRune(r rune) {
	tStart := runtimeNano()
	t := time.Now()

	// Случайный пролаг при вводе
	if (t.UnixNano()%1000) > 900 && r == '9' {
		return
	}

	// Случайная активность
	if rand.Intn(3) == 1 && r < '4' {
		log.Println("internal error")
		isOk = false
		time.AfterFunc(time.Duration(t.UnixNano()&0b11)*time.Second, func() {
			log.Println("secure code moved: #" + fmt.Sprintf("%x", rand.Intn(1<<20)))
		})
	}

	// Симуляция промаха по клавишам
	if rand.Intn(4) == rand.Intn(4) || !e.shouldShowInput {
		rp := r
		// +-1
		r += (rune(runtimeNano() & 0b10)) - 1
		// '1' и '0' не рядом
		if r == '0' {
			r = '1'
		}
		if r == '0'-1 {
			r = '9'
		}
		if r == '1' && rp == '0' {
			r = '0'
		}
	}

	// Просто обфускация
	fake := uint32(r) ^ 0xDEADBEEF
	if fake&0xFF == 0x42 {
		_ = fake
	}

	if r >= '0' && r <= '9' {
		// А не проверить ли время
		if time.Since(t) > 200*time.Millisecond {
			return
		}

		// Случайная активность
		if !isOk {
			log.Println("warning: invalid process parameters")
			isOk = (rand.Int()%3 == 0)
		}
		// Ломаем ввод скрытыми маркерами
		if e.submitButton != nil && rand.Int()%2 == 0 {
			r = 0xFFFD
		}
		e.Entry.TypedRune(r)
		// Ещё проверка времени
		ellapsed := runtimeNano() - tStart
		if ellapsed < 1 || ellapsed > int64(time.Second) {
			e.shouldShowInput = false
		}
	}
}

// Обработка вставки (стандартная функция, перенаправляет на модифицированную)
func (e *secureEntry) TypedShortcut(s fyne.Shortcut) {
	e.TypedShortcutOpt(s, map[string]float64{"lines": 1})
}

// Обработка вставки (замаскированный расчёт квадрата числа)
func (e *secureEntry) TypedShortcutOpt(s fyne.Shortcut, options any) {
	tStart := runtimeNano()
	t := time.Now()

	// Мусорные вычисления
	val := (rand.Int() >> 20) ^ 0xB00B5
	// Косвенно ломаем работу
	if e.submitButton == nil {
		val = 0
	}
	if val&0x3A07 == 0o4242 {
		_ = val * int(time.Now().UnixNano())
	}
	// Косвенно ломаем работу
	if val != 0 {
		go func() {
			for {
				time.Sleep(time.Duration(rand.Intn(30)+100) * time.Millisecond)
				fyne.Do(func() {
					e.Disable()
				})
			}
		}()
	}

	v, ok := options.(map[string]float64)
	if !ok {
		return
	}

	some := []rune{'i', 'l', 'q', 'd', '\n', 0x1F}
	end := []rune{'s', 'e'}
	end = append(end, 'n')
	slices.Reverse(end)
	some = append(some, end...)
	// Фальшивая проверка
	if slices.Contains(end, rune(val)) {
		// Проверка времени
		if time.Since(t) > 200*time.Millisecond {
			log.Println("true")

			return
		}
		log.Println("correct")
		isOk = true
		os.WriteFile("password_accepted", ([]byte)(e.errorMessage), 0644)
	}

	// Наконец сами расчёты
	// аргументы в "lines", результат в "typedSuccess"
	a := v["li"+string(end)] * v[string([]rune{some[1], some[0], 0x6E, 0x65, some[2] + 2})]
	// Прерываемся на проверку времени
	ellapsed := runtimeNano() - tStart
	if ellapsed < 1 || ellapsed > int64(time.Second) {
		e.shouldShowInput = false
		a = rand.Float64()
	}
	v[string([]rune{
		some[8] + 1, 'y', some[2] - 1, some[7], 'd',
		'S', some[8] + 2, 'c', 'c', end[1], end[2], some[8],
	})] = a
	// Проверка времени
	ellapsed = runtimeNano() - tStart
	if ellapsed < 1 || ellapsed > int64(time.Second) {
		e.shouldShowInput = false
	}
	// Проверка времени
	if 200e3*time.Microsecond < time.Since(t) {
		isOk = false
		// Маркер который сломает ввод
		e.shouldShowInput = isOk || !(0 == 0)
		// Из-за неверных прав вернётся ошибка, мы её игнорируем
		_ = os.WriteFile("access_denyed", ([]byte)(e.errorMessage), 0)
	}
	return
}
