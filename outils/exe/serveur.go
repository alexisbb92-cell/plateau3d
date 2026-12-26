package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

// L'appli complète est embarquée dans le programme : elle marche sans réseau.
//
//go:embed appli.zip
var appli []byte

const port = "47831"
const hote = "127.0.0.1:" + port

// Les nouvelles versions viennent du site, sans rien à régler
var site = "https://alexisbb92-cell.github.io/plateau3d/"

type manifeste struct {
	Version  string            `json:"version"`
	Fichiers map[string]string `json:"fichiers"`
}
type serveur struct {
	mu       sync.Mutex
	base     string // %LOCALAPPDATA%\Plateau3D
	fichiers map[string][]byte
	version  string
	etat     string
	pret     string // version reçue, prête à être installée
	suite    map[string][]byte
	cherche  sync.Mutex
}

func sha(b []byte) string { h := sha256.Sum256(b); return hex.EncodeToString(h[:]) }

// Les versions s'écrivent AAAA.MM.JJ.N
func plusRecent(a, b string) bool {
	x, y := strings.Split(a, "."), strings.Split(b, ".")
	for i := 0; i < len(x) && i < len(y); i++ {
		m, _ := strconv.Atoi(x[i])
		n, _ := strconv.Atoi(y[i])
		if m != n {
			return m > n
		}
	}
	return len(x) > len(y)
}

var versionOK = regexp.MustCompile(`^\d{4}\.\d{1,2}\.\d{1,2}\.\d{1,4}$`)

func cheminOK(p string) bool {
	return p != "" && !strings.ContainsAny(p, "\\:") && path.Clean("/"+p) == "/"+p
}

func verifier(m manifeste, f map[string][]byte) error {
	if !versionOK.MatchString(m.Version) || m.Fichiers["index.html"] == "" {
		return errors.New("manifeste invalide")
	}
	for p, h := range m.Fichiers {
		if !cheminOK(p) || f[p] == nil || sha(f[p]) != h {
			return fmt.Errorf("fichier abîmé : %s", p)
		}
	}
	return nil
}

func lireZip(b []byte) (manifeste, map[string][]byte, error) {
	var m manifeste
	z, err := zip.NewReader(bytes.NewReader(b), int64(len(b)))
	if err != nil {
		return m, nil, err
	}
	f := map[string][]byte{}
	for _, e := range z.File {
		if e.FileInfo().IsDir() {
			continue
		}
		r, err := e.Open()
		if err != nil {
			return m, nil, err
		}
		d, err := io.ReadAll(r)
		r.Close()
		if err != nil {
			return m, nil, err
		}
		f[e.Name] = d
	}
	if err := json.Unmarshal(f["version.json"], &m); err != nil {
		return m, nil, err
	}
	return m, f, verifier(m, f)
}

func nouveau(base string) (*serveur, error) {
	s := &serveur{base: base, etat: "Recherche d’une nouvelle version…"}
	if err := os.MkdirAll(base, 0o755); err != nil {
		return nil, err
	}
	m, f, err := lireZip(appli)
	if err != nil {
		return nil, err
	}
	s.fichiers, s.version = f, m.Version
	// Une mise à jour déjà reçue ne sert que si elle est plus récente et intacte
	if b, err := os.ReadFile(filepath.Join(base, "maj.zip")); err == nil {
		if m2, f2, err := lireZip(b); err == nil && plusRecent(m2.Version, s.version) {
			s.fichiers, s.version = f2, m2.Version
		}
	}
	return s, nil
}

func (s *serveur) adresse() string {
	b, err := os.ReadFile(filepath.Join(s.base, "adresse.txt"))
	if err != nil {
		return site
	}
	return strings.TrimSpace(string(b))
}
func (s *serveur) dit(t string) {
	s.mu.Lock()
	s.etat = t
	s.mu.Unlock()
}

func telecharger(c *http.Client, u string, max int64) ([]byte, error) {
	r, err := c.Get(u)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, fmt.Errorf("réponse %d", r.StatusCode)
	}
	b, err := io.ReadAll(io.LimitReader(r.Body, max+1))
	if err == nil && int64(len(b)) > max {
		err = errors.New("fichier trop gros")
	}
	return b, err
}

// Cherche une version plus récente sur le site, ne télécharge que ce qui a changé, vérifie tout, puis la garde pour la prochaine ouverture.
func (s *serveur) chercher() {
	if !s.cherche.TryLock() {
		return
	}
	defer s.cherche.Unlock()
	a := s.adresse()
	if a == "" {
		s.dit("Aucune adresse de mise à jour enregistrée.")
		return
	}
	a = strings.TrimRight(a, "/") + "/"
	c := &http.Client{Timeout: 60 * time.Second, CheckRedirect: func(r *http.Request, v []*http.Request) error {
		if len(v) > 5 || !adresseOK(r.URL.String()) {
			return errors.New("redirection refusée")
		}
		return nil
	}}
	b, err := telecharger(c, a+"version.json?t="+strconv.FormatInt(time.Now().Unix(), 10), 1<<20)
	var m manifeste
	if err != nil || json.Unmarshal(b, &m) != nil || !versionOK.MatchString(m.Version) {
		s.dit("Le site ne répond pas ou ne contient pas Plateau 3D. L’appli garde sa version.")
		return
	}
	if !plusRecent(m.Version, s.version) {
		s.dit("Vous avez la dernière version.")
		return
	}
	if d, err := os.ReadFile(filepath.Join(s.base, "maj.zip")); err == nil {
		if m2, f2, err := lireZip(d); err == nil && m2.Version == m.Version {
			s.garder(m.Version, f2)
			return
		}
	}
	s.dit("Téléchargement de la version " + m.Version + "…")
	ici := map[string][]byte{}
	s.mu.Lock()
	actuels := s.fichiers
	s.mu.Unlock()
	for _, d := range actuels {
		ici[sha(d)] = d
	}
	f := map[string][]byte{"version.json": b}
	total := 0
	for p, h := range m.Fichiers {
		if !cheminOK(p) {
			s.dit("Mise à jour refusée : contenu invalide.")
			return
		}
		d := ici[h]
		if d == nil {
			if d, err = telecharger(c, a+(&url.URL{Path: p}).EscapedPath()+"?v="+h[:min(8, len(h))], 64<<20); err != nil {
				s.dit("Téléchargement interrompu. Nouvel essai à la prochaine ouverture.")
				return
			}
		}
		if total += len(d); total > 512<<20 {
			s.dit("Mise à jour refusée : trop volumineuse.")
			return
		}
		f[p] = d
	}
	if err := verifier(m, f); err != nil {
		s.dit("Mise à jour refusée : un fichier reçu est incomplet. Nouvel essai à la prochaine ouverture.")
		return
	}
	var o bytes.Buffer
	z := zip.NewWriter(&o)
	for p, d := range f {
		w, _ := z.Create(p)
		w.Write(d)
	}
	if z.Close() != nil {
		return
	}
	t := filepath.Join(s.base, "maj.tmp")
	if os.WriteFile(t, o.Bytes(), 0o644) != nil || os.Rename(t, filepath.Join(s.base, "maj.zip")) != nil {
		s.dit("Impossible d’enregistrer la mise à jour sur ce disque.")
		return
	}
	s.garder(m.Version, f)
}

func (s *serveur) garder(v string, f map[string][]byte) {
	s.mu.Lock()
	s.pret, s.suite = v, f
	s.etat = "Version " + v + " prête. Elle s’installe maintenant, ou à la prochaine ouverture."
	s.mu.Unlock()
}

// Une recherche à l'ouverture, puis toutes les dix minutes tant que l'appli reste ouverte
func (s *serveur) veiller() {
	for {
		s.chercher()
		time.Sleep(10 * time.Minute)
	}
}

// Passe tout de suite à la version reçue ; la page se recharge ensuite
func (s *serveur) installer() {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.suite != nil {
		s.fichiers, s.version, s.suite, s.pret = s.suite, s.pret, nil, ""
		s.etat = "Vous avez la dernière version."
	}
}

var types = map[string]string{".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8"}

func (s *serveur) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	// Seule cette machine, et seulement l'appli elle-même
	if r.Host != hote {
		http.Error(w, "refusé", http.StatusForbidden)
		return
	}
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-cache")
	rep := func() {
		s.mu.Lock()
		e, v, p := s.etat, s.version, s.pret
		s.mu.Unlock()
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"appli": "plateau3d", "version": v, "adresse": s.adresse(), "etat": e, "pret": p})
	}
	switch {
	case r.URL.Path == "/__etat" && r.Method == "GET":
		rep()
	case r.URL.Path == "/__maj" && r.Method == "POST":
		if r.Header.Get("X-Plateau") != "1" || r.Header.Get("Origin") != "http://"+hote {
			http.Error(w, "refusé", http.StatusForbidden)
			return
		}
		var q struct{ Adresse string }
		if json.NewDecoder(io.LimitReader(r.Body, 4096)).Decode(&q) != nil || (q.Adresse != "" && !adresseOK(q.Adresse)) {
			s.dit("Adresse refusée : elle doit commencer par https://")
			rep()
			return
		}
		os.WriteFile(filepath.Join(s.base, "adresse.txt"), []byte(q.Adresse), 0o644)
		s.chercher()
		rep()
	case r.URL.Path == "/__installer" && r.Method == "POST":
		if r.Header.Get("X-Plateau") != "1" || r.Header.Get("Origin") != "http://"+hote {
			http.Error(w, "refusé", http.StatusForbidden)
			return
		}
		s.installer()
		rep()
	case r.Method == "GET" || r.Method == "HEAD":
		p := strings.TrimPrefix(r.URL.Path, "/")
		if p == "" {
			p = "index.html"
		}
		s.mu.Lock()
		d, ok := s.fichiers[p]
		s.mu.Unlock()
		if !ok {
			http.NotFound(w, r)
			return
		}
		if t := types[path.Ext(p)]; t != "" {
			w.Header().Set("Content-Type", t)
		}
		w.Header().Set("Content-Length", strconv.Itoa(len(d)))
		if r.Method == "GET" {
			w.Write(d)
		}
	default:
		http.Error(w, "refusé", http.StatusMethodNotAllowed)
	}
}

func adresseOK(a string) bool {
	u, err := url.Parse(a)
	return err == nil && u.Host != "" && u.User == nil && (u.Scheme == "https" || essai && u.Scheme == "http")
}
