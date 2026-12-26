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
	if len(os.Args) > 2 {
		site = os.Args[2]
	}
	go s.veiller()
	panic(http.ListenAndServe(hote, s))
}
