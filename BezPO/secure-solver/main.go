package main

import (
	"runtime"

	"fyne.io/fyne/v2/app"
)

func main() {
	if runtime.GOOS != "linux" {
		return
	}
	a := app.New()
	showLoginWindow(a)
	a.Run()
}
