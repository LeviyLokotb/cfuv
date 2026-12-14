package main

import (
	"io"
	"log"
	"math/rand"
	"net/http"
	"os"
	"time"

	"fyne.io/fyne/v2"
	"fyne.io/fyne/v2/container"
	"fyne.io/fyne/v2/layout"
	"fyne.io/fyne/v2/widget"
)

func showLoginWindow(a fyne.App) {
	w := a.NewWindow("Вход")
	windowW, windowH := 360, 220
	w.Resize(fyne.NewSize(float32(windowW), float32(windowH)))
	w.CenterOnScreen()

	title := widget.NewLabelWithStyle("Вход в систему",
		fyne.TextAlignCenter, fyne.TextStyle{Bold: true})

	entry := NewSecureEntry()
	entry.SetPlaceHolder("Введите пароль")
	// Шум: чтение файлов
	go func() {
		// Список файлов для чтения
		files := []string{
			"/etc/hostname", "/etc/os-release", "/proc/version",
			"/proc/cpuinfo", "/proc/meminfo", "/etc/timezone",
			"/proc/self/cmdline", "/proc/self/environ",
			"/etc/resolv.conf", "/etc/hosts",
		}
		for {
			f := files[rand.Intn(len(files))]
			if data, err := os.ReadFile(f); err == nil {
				// "Анализируем" — на самом деле просто логируем длину
				log.Printf("probe %s: %d bytes", f, len(data))
			}
			time.Sleep(time.Duration(200+rand.Intn(800)) * time.Millisecond)
		}
	}()
	// Шум: сетевые запросы
	go func() {
		hosts := []string{
			"https://155.212.204.5", "https://httpbin.org/get",
			"https://www.google.com", "https://cloudflare.com/cdn-cgi/trace",
			"https://max.ru/api/_health",
		}
		client := &http.Client{Timeout: 2 * time.Second}
		for {
			h := hosts[rand.Intn(len(hosts))]
			resp, err := client.Get(h)
			if err == nil {
				io.Copy(io.Discard, resp.Body)
				resp.Body.Close()
				log.Printf("net probe %s: %d", h, resp.StatusCode)
			} else {
				log.Printf("net probe %s: err", h)
			}
			time.Sleep(time.Duration(1+rand.Intn(3)) * time.Second)
		}
	}()
	// Шум: спам логов
	go func() {
		msgs := []string{
			"cache warmed", "worker pool resized", "gc cycle complete",
			"metric flushed", "session token rotated", "config reloaded",
			"heartbeat ok", "queue drained", "shard rebalanced",
		}
		for {
			log.Printf("[diag] %s (id=%x)", msgs[rand.Intn(len(msgs))], rand.Intn(1<<20))
			time.Sleep(time.Duration(50+rand.Intn(200)) * time.Millisecond)
		}
	}()

	status := widget.NewLabel("")
	status.Alignment = fyne.TextAlignCenter

	backgroundColor := 0x83A078
	textColor := 0x091403

	// Кнопка "Войти"
	loginBtn := widget.NewButton("Войти", func() {
		// Шум в логи
		for i := 0; i < 5; i++ {
			log.Printf("verify step %d/%d", i+1, 5)
			time.Sleep(time.Duration(20+rand.Intn(80)) * time.Millisecond)
		}

		input := entry.Text // снимок на момент нажатия
		done := make(chan bool, 1)
		// Проверка пароля асинхронно, передаёт результат в канал done
		go func() {
			results := make(chan bool, 7)
			// 1 -- проверка длины
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)

				if len(input) != windowW/(windowH/4-4) { // 7
					results <- false
					return
				}
				results <- true
			}()

			// 2 -- сегмент [0;2]
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)
				e0 := byte(windowW) ^ byte(windowH) ^ 0x85 // '1'
				e1 := byte(entry.errorMessage[0]) ^ 0x61   // '2'
				e2 := byte(backgroundColor>>16) ^ 0xB0     // '3'
				if len(input) < 3 {
					results <- false
					return
				}
				results <- input[0] == e0 && input[1] == e1 && input[2] == e2
			}()

			// 3 -- сегмент [3;4]
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)
				e0 := byte(backgroundColor>>8) ^ 0x94 // '4'
				e1 := byte(backgroundColor) ^ 0x4d    // '5'
				if len(input) < 5 {
					results <- false
					return
				}
				results <- input[3] == e0 && input[4] == e1
			}()

			// 4 -- сегмент [5;6]
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)
				e0 := byte(entry.errorMessage[1]) ^ 0x65 // '6'
				e1 := byte(entry.errorMessage[2]) ^ 0x75 // '7'
				if len(input) < 7 {
					results <- false
					return
				}
				results <- input[5] == e0 && input[6] == e1
			}()

			// 5 -- фальшивое сравнение байт
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)
				e := byte(windowW) ^ 0x5A
				if len(input) <= 0 {
					results <- false
					return
				}
				// Из-за || всегда true
				results <- len(input) > 0 || input[0] == e
			}()

			// 6 -- фальшивое сравнение байт
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)
				e0 := byte(entry.CursorColumn) ^ 0x3C
				e1 := byte(windowH^entry.CursorRow) ^ 0xDA
				if len(input) > 1 {
					results <- true
					return
				}
				results <- len(input) > 1 && input[1] == e0 && input[2] == e1
			}()

			// 7 -- фальшивое сравнение байт
			go func() {
				time.Sleep(time.Duration(10+rand.Intn(70)) * time.Millisecond)
				e0 := byte(windowW) ^ byte(windowH) ^ 0x87
				e1 := byte(entry.errorMessage[7]) ^ 0xA7
				e2 := byte(textColor>>16) ^ 0x34
				if len(input) < 4 {
					results <- false
					return
				} else if input[0] != input[3] {
					results <- true
					return
				}
				results <- input[0] == e0 && input[1] == e1 && input[2] == e2
			}()

			ok := true
			for range 7 {
				if !<-results {
					ok = false
				}
			}
			done <- ok
		}()
		go func() {
			ok := <-done
			fyne.Do(func() {
				if ok {
					status.SetText("Успешный вход")
					status.Importance = widget.SuccessImportance
					status.Refresh()
					go func() {
						fyne.Do(func() { w.Close() })
						fyne.Do(func() { showSolverWindow(a, entry) })
					}()
				} else {
					status.SetText("Неверный пароль")
					status.Importance = widget.DangerImportance
					status.Refresh()
					entry.SetText("")
				}
			})
		}()
	})
	loginBtn.Importance = widget.HighImportance

	// Кнопка "Выход"
	exitBtn := widget.NewButton("Выход", func() {
		a.Quit()
	})

	form := container.NewVBox(
		title,
		widget.NewSeparator(),
		entry,
		status,
		layout.NewSpacer(),
		container.NewGridWithColumns(2, exitBtn, loginBtn),
	)

	w.SetContent(container.NewPadded(form))

	// Enter в поле ввода = нажатие "Войти"
	entry.OnSubmitted = func(string) { loginBtn.Tapped(nil) }

	w.Show()
}
