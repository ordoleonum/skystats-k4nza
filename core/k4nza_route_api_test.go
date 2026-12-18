package main

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRouteAPIURLsDefaultIsHTTPS(t *testing.T) {
	t.Setenv("ROUTE_API_URL", "")
	urls := routeAPIURLs()
	if len(urls) != 2 {
		t.Fatalf("want 2 default URLs, got %v", urls)
	}
	for _, u := range urls {
		if !strings.HasPrefix(u, "https://") {
			t.Errorf("default route API %q is not https", u)
		}
	}
}

func TestRouteAPIURLsFromEnv(t *testing.T) {
	t.Setenv("ROUTE_API_URL", " https://a.example/x , ,https://b.example/y ")
	urls := routeAPIURLs()
	if len(urls) != 2 || urls[0] != "https://a.example/x" || urls[1] != "https://b.example/y" {
		t.Fatalf("got %v", urls)
	}
}

func TestGetRoutesFallsBackToNextService(t *testing.T) {
	down := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "busy", http.StatusServiceUnavailable)
	}))
	defer down.Close()
	var method string
	up := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		method = r.Method
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`[{"callsign":"AAL100","_airport_codes_iata":"JFK-LHR","airports":[]}]`))
	}))
	defer up.Close()
	t.Setenv("ROUTE_API_URL", down.URL+","+up.URL)

	routes, err := getRoutes([]Aircraft{{Flight: "AAL100"}})
	if err != nil {
		t.Fatalf("getRoutes: %v", err)
	}
	if method != http.MethodPost {
		t.Errorf("second service got %s, want POST", method)
	}
	if len(routes) != 1 || routes[0].AirportCodesIata != "JFK-LHR" {
		t.Fatalf("got %+v", routes)
	}
}

func TestGetRoutesAllServicesDown(t *testing.T) {
	down := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "nope", http.StatusBadGateway)
	}))
	defer down.Close()
	t.Setenv("ROUTE_API_URL", down.URL)
	if _, err := getRoutes([]Aircraft{{Flight: "AAL100"}}); err == nil || !strings.Contains(err.Error(), "HTTP 502") {
		t.Fatalf("want HTTP 502 error, got %v", err)
	}
}

func TestFetchFailureLogCountsAndResets(t *testing.T) {
	f := fetchFailureLog{}
	for i := 0; i < 12; i++ {
		f.failed(errTest)
	}
	if f.count != 12 {
		t.Fatalf("count %d, want 12", f.count)
	}
	first := f.lastLogged
	if first.IsZero() {
		t.Fatal("first failure was not logged")
	}
	f.ok()
	if f.count != 0 {
		t.Fatalf("count %d after ok, want 0", f.count)
	}
}

var errTest = http.ErrServerClosed
