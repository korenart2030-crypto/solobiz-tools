package main

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestPromo(t *testing.T) {
	t.Setenv("PROMO_STATE_DIR", t.TempDir())
	t.Setenv("VIP_ALIMTALK_TEMPLATE_APPROVED", "false")
	j := vipJob{"job1", "partner", "테스트", "01000000000", "시공예정"}
	calls := map[string]int{}
	post := func(path string, body, result any) error {
		calls[path]++
		b, _ := json.Marshal(body)
		response := ""
		switch path {
		case "issue":
			response = `{"code":"001234"}`
		case "revoke":
			response = `{"revoked":true}`
		case "/__korenart_bridge/b22/share/compose":
			response = `{"revision":"1"}`
		case "/__korenart_bridge/b42/direct-sms/prepare":
			if !strings.Contains(string(b), `"#{VIP코드}":"001234"`) || !strings.Contains(string(b), "https://gameok.net/vip?c=001234") {
				t.Fatal("template")
			}
			response = `{"preparedId":"test","message":{"phone":"01000000000","method":"alimtalk","text":"https://gameok.net/vip 001234"},"job":{"state":"prepared"}}`
		case "/__korenart_bridge/b42/direct-sms/send":
			response = `{"job":{"state":"sent","id":"test"}}`
		default:
			t.Fatal(path)
		}
		return json.Unmarshal([]byte(response), result)
	}
	run := func(expected string) {
		s, e := vipLoad(j.ID)
		if e != nil {
			t.Fatal(e)
		}
		v, e := vipProcess(j, s, post)
		if e != nil || v.State != expected {
			t.Fatal(v.State, e)
		}
	}
	run("")
	if len(calls) != 0 {
		t.Fatal("premature")
	}
	j.Status = "시공완료"
	run("manual")
	run("manual")
	if len(calls) != 1 || calls["issue"] != 1 {
		t.Fatal(calls)
	}
	t.Setenv("VIP_ALIMTALK_TEMPLATE_APPROVED", "true")
	run("sent")
	run("sent")
	if calls["/__korenart_bridge/b42/direct-sms/send"] != 1 {
		t.Fatal(calls)
	}
	j.Status = "취소"
	run("revoked")
	run("revoked")
	j.Status = "시공완료"
	run("revoked")
	if calls["issue"] != 1 || calls["revoke"] != 1 {
		t.Fatal(calls)
	}
	j.ID = "job2"
	v, _ := vipProcess(j, vipState{}, func(string, any, any) error { return errors.New("offline") })
	if v.State != "issue_failed" {
		t.Fatal("retry")
	}
	run("sent")
}

type vipTransport func(*http.Request) (*http.Response, error)

func (f vipTransport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }
func TestPromoConnection(t *testing.T) {
	var key [32]byte
	if _, err := rand.Read(key[:]); err != nil {
		t.Fatal(err)
	}
	secret := hex.EncodeToString(key[:])
	t.Setenv("PROMO_ISSUE_SECRET", secret)
	t.Setenv("PROMO_STATE_DIR", t.TempDir())
	old := vipHTTP
	defer func() { vipHTTP = old }()
	vipHTTP = &http.Client{Transport: vipTransport(func(req *http.Request) (*http.Response, error) {
		if req.Method != "POST" || req.URL.String() != "https://korenart.kr/api/promo/issue" || req.Header.Get("Authorization") != "Bearer "+secret || req.Header.Get("Cookie") != "" {
			t.Fatal("unexpected request")
		}
		var v map[string]string
		if json.NewDecoder(req.Body).Decode(&v) != nil || len(v) != 2 || v["partner_id"] != "dealer" || v["construction_id"] != "job" {
			t.Fatal("bad payload")
		}
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(`{"code":"001234"}`))}, nil
	})}
	r := httptest.NewRequest("PUT", "https://mang.korenart.co.kr/api/records/jobs/job", nil)
	r.Header.Set("Cookie", "test_session=private")
	var reply struct{ Code string }
	if vipSender(r)("issue", map[string]string{"partner_id": "dealer", "construction_id": "job"}, &reply) != nil || reply.Code != "001234" {
		t.Fatal("issue")
	}
	if !strings.Contains(string(vipJobActions(patchUIAnchors(originalV48UIJS))), "data-vip-job=") {
		t.Fatal("missing UI hook")
	}
}

func TestPromoAsyncAndCancel(t *testing.T) {
	t.Setenv("PROMO_STATE_DIR", t.TempDir())
	t.Setenv("VIP_ALIMTALK_TEMPLATE_APPROVED", "true")
	started := make(chan struct{})
	release := make(chan struct{})
	sent := make(chan struct{}, 1)
	j := vipJob{"jobAsync", "dealer", "테스트", "01000000000", "시공완료"}
	post := func(path string, body, out any) error {
		switch path {
		case "issue":
			close(started)
			<-release
			return json.Unmarshal([]byte(`{"code":"012345"}`), out)
		case "revoke":
			return json.Unmarshal([]byte(`{"revoked":true}`), out)
		default:
			sent <- struct{}{}
			return errors.New("unexpected send")
		}
	}
	enqueue := func() chan struct{} {
		vipLock.Lock()
		defer vipLock.Unlock()
		vipEnqueue(j, post)
		return vipTasks[j.ID]
	}
	first := enqueue()
	select {
	case <-started:
	case <-time.After(2 * time.Second):
		t.Fatal("issue not started")
	}
	select {
	case <-first:
		t.Fatal("expected an in-flight job")
	default:
	}
	j.Status = "취소"
	last := enqueue()
	close(release)
	select {
	case <-last:
	case <-time.After(3 * time.Second):
		t.Fatal("cancel stalled")
	}
	s, e := vipLoad(j.ID)
	if e != nil || s.State != "revoked" || len(sent) > 0 {
		t.Fatal("cancel did not supersede send")
	}
}
func TestPromoRetryContact(t *testing.T) {
	t.Setenv("PROMO_STATE_DIR", t.TempDir())
	t.Setenv("VIP_ALIMTALK_TEMPLATE_APPROVED", "false")
	j := vipJob{"jobMissing", "dealer", "", "", "시공완료"}
	calls := 0
	send := func(path string, body, out any) error {
		calls++
		return json.Unmarshal([]byte(`{"code":"010203"}`), out)
	}
	s, e := vipProcess(j, vipState{}, send)
	if e != nil || s.State != "missing_contact" || calls != 0 {
		t.Fatal("incomplete contact")
	}
	j.Name = "테스트"
	j.Phone = "01000000000"
	s, e = vipProcess(j, s, send)
	if e != nil || s.State != "manual" || calls != 1 {
		t.Fatal("contact retry")
	}
}
