package main

import _ "unsafe"

//go:noescape
//go:linkname runtimeNano runtime.nanotime
func runtimeNano() int64
