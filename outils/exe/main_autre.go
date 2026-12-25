//go:build !windows

package main

import (
	"fmt"
	"net/http"
	"os"
)

func main() {
	s, err := nouveau(os.Args[1])
	if err != nil {
		panic(err)
	}
	fmt.Println("version", s.version)
	go s.chercher()
	panic(http.ListenAndServe(hote, s))
}
