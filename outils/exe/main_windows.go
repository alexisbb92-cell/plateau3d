//go:build windows

package main

import (
	"encoding/json"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"time"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

var user32 = syscall.NewLazyDLL("user32.dll")

func message(t string) {
	a, _ := syscall.UTF16PtrFromString(t)
	b, _ := syscall.UTF16PtrFromString("Plateau 3D")
	user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(a)), uintptr(unsafe.Pointer(b)), 0x40)
}

// Une appli déjà ouverte est ramenée au premier plan au lieu d'en lancer une deuxième
func dejaOuverte() bool {
	c := http.Client{Timeout: 2 * time.Second}
	r, err := c.Get("http://" + hote + "/__etat")
	if err != nil {
		return false
	}
	defer r.Body.Close()
	var q map[string]string
	if json.NewDecoder(r.Body).Decode(&q) != nil || q["appli"] != "plateau3d" {
		return false
	}
	t, _ := syscall.UTF16PtrFromString("Plateau 3D")
	if h, _, _ := user32.NewProc("FindWindowW").Call(0, uintptr(unsafe.Pointer(t))); h != 0 {
		user32.NewProc("ShowWindow").Call(h, 9)
		user32.NewProc("SetForegroundWindow").Call(h)
	}
	return true
}

func main() {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base, _ = os.UserConfigDir()
	}
	base = filepath.Join(base, "Plateau3D")
	l, err := net.Listen("tcp", hote)
	if err != nil {
		if !dejaOuverte() {
			message("Plateau 3D ne peut pas démarrer : un autre programme utilise le port " + port + ". Redémarrez l'ordinateur, puis réessayez.")
		}
		return
	}
	s, err := nouveau(base)
	if err != nil {
		message("Le fichier Plateau3D.exe est incomplet. Téléchargez-le à nouveau.")
		return
	}
	go http.Serve(l, s)
	go s.chercher()
	w := webview2.NewWithOptions(webview2.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(base, "navigateur"),
		WindowOptions: webview2.WindowOptions{Title: "Plateau 3D", Width: 1440, Height: 900, IconId: 1, Center: true}})
	if w == nil {
		// Vieux Windows sans WebView2 : l'appli s'ouvre dans le navigateur, tant que ce message reste affiché
		exec.Command("rundll32", "url.dll,FileProtocolHandler", "http://"+hote+"/").Start()
		message("Plateau 3D s'est ouvert dans votre navigateur.\n\nGardez ce message ouvert pendant que vous travaillez : cliquer sur OK ferme l'appli.")
		return
	}
	defer w.Destroy()
	user32.NewProc("ShowWindow").Call(uintptr(w.Window()), 3)
	w.Navigate("http://" + hote + "/")
	w.Run()
}
