package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"
)

//go:embed vip.js
var vipJS []byte

func vipJobActions(js []byte) []byte {
	if !filepath.IsAbs(os.Getenv("PROMO_STATE_DIR")) {
		return js
	}
	anchor := `data-edit="${r.id}"`
	return bytes.Replace(js, []byte(anchor), []byte(anchor+` data-vip-job="${m==='jobs'&&['시공완료','취소','시공취소'].includes(String(r.data?.status||'').replaceAll(' ',''))?'1':'0'}"`), 1)
}

var vipLock sync.Mutex
var vipID = regexp.MustCompile("^[a-zA-Z0-9_-]{1,128}$")
var vipCode = regexp.MustCompile("^[0-9]{6}$")
var vipNonDigit = regexp.MustCompile("[^0-9]")

const vipRoute = "/__korenart_bridge/vip/"
const vipButton = "https://gameok.net/vip?c=#{VIP코드}"
const vipText = "[코렌아트 방충망] #{고객명}님, 방충망 시공이 완료되었습니다!\n감사의 마음으로 광고 없는 『평생 놀이터』 평생 무료 VIP 이용권을 드립니다.\n▶ 혜택: 책·게임·사주·생활정보 평생 무료 + 매달 전자책 PDF 2권 무료 소장\n▶ 등록 주소: https://gameok.net/vip?c=#{VIP코드}\n▶ 전용 코드: #{VIP코드}\n(이메일 확인 후 시작 · 카드/자동결제 없음 · 서비스 운영 기간 동안 제공 · AI 유료 상담 및 전권 일괄 다운로드 제외)"

type vipJob struct{ ID, Partner, Name, Phone, Status string }
type vipState struct {
	Partner, Code, State, MessageID string
	Updated                         int64
	Attempt                         int
}
type vipPost func(string, any, any) error

var vipHTTP = &http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}

func vipSender(r *http.Request) vipPost {
	return func(path string, body, out any) error {
		data, err := json.Marshal(body)
		if err != nil {
			return err
		}
		origin := "https://mang.korenart.co.kr"
		promo := path == "issue" || path == "revoke"
		if promo {
			origin = "https://korenart.kr"
			path = "/api/promo/" + path
		} else if !strings.HasPrefix(path, "/__korenart_bridge/") {
			return errors.New("invalid route")
		}
		req, err := http.NewRequestWithContext(context.Background(), "POST", origin+path, bytes.NewReader(data))
		if err != nil {
			return err
		}
		req.Header.Set("Content-Type", "application/json")
		if promo {
			key := os.Getenv("PROMO_ISSUE_SECRET")
			if len(key) < 32 {
				return errors.New("secret missing")
			}
			req.Header.Set("Authorization", "Bearer "+key)
		} else {
			req.Header.Set("Origin", origin)
			for _, name := range []string{"Cookie", "Authorization", "X-CSRF-Token"} {
				if v := r.Header.Get(name); v != "" {
					req.Header.Set(name, v)
				}
			}
		}
		resp, err := vipHTTP.Do(req)
		if err != nil {
			return err
		}
		defer resp.Body.Close()
		if resp.StatusCode != 200 {
			return errors.New("upstream refused")
		}
		return json.NewDecoder(io.LimitReader(resp.Body, 1<<18)).Decode(out)
	}
}
func vipLoad(id string) (vipState, error) {
	var s vipState
	data, err := os.ReadFile(vipFile(id))
	if os.IsNotExist(err) {
		return s, nil
	}
	if err != nil {
		return s, err
	}
	err = json.Unmarshal(data, &s)
	return s, err
}
func vipFile(id string) string {
	return filepath.Join(os.Getenv("PROMO_STATE_DIR"), fmt.Sprintf("%x.json", sha256.Sum256([]byte(id))))
}
func vipSave(id string, s vipState) error {
	path := vipFile(id)
	if !filepath.IsAbs(path) {
		return errors.New("private directory required")
	}
	if err := os.MkdirAll(filepath.Dir(path), 0700); err != nil {
		return err
	}
	s.Updated = time.Now().Unix()
	b, e := json.Marshal(s)
	if e != nil {
		return e
	}
	if e = os.WriteFile(path+".tmp", b, 0600); e != nil {
		return e
	}
	return os.Rename(path+".tmp", path)
}
func vipRecord(r *http.Request, id string) (vipJob, bool) {
	if !vipID.MatchString(id) {
		return vipJob{}, false
	}
	actor, _, err := actionUser(r)
	role := dbString(actor, "role")
	if err != nil || (role != "dealer" && role != "admin") {
		return vipJob{}, false
	}
	db, _, err := readBusinessDB()
	if err != nil {
		return vipJob{}, false
	}
	users := dealerUsers106(db)
	rec := dealerRecordMap106(db, "jobs", id)
	if rec == nil || !dealerCanRead106(rec, dbString(actor, "id"), role, users) {
		return vipJob{}, false
	}
	owner, bound := dealerOwner106(rec, users)
	if !bound && role == "admin" {
		owner = dbString(rec, "createdBy")
	}
	if !vipID.MatchString(owner) {
		return vipJob{}, false
	}
	d := mapValue(rec["data"])
	return vipJob{id, owner, warrantyFirst(d, "customerName", "name", "고객명"), vipNonDigit.ReplaceAllString(dbString(d, "phone"), ""), strings.ReplaceAll(dbString(d, "status"), " ", "")}, true
}
func vipProcess(j vipJob, s vipState, post vipPost) (vipState, error) {
	save := func(state string) (vipState, error) {
		s.State = state
		if strings.HasSuffix(state, "failed") || state == "unknown" {
			log.Printf("VIP %x %s", sha256.Sum256([]byte(j.ID)), state)
		}
		return s, vipSave(j.ID, s)
	}
	if s.Partner != "" && s.Partner != j.Partner {
		return s, errors.New("owner changed")
	}
	s.Partner = j.Partner
	args := map[string]string{"construction_id": j.ID, "partner_id": j.Partner}
	if j.Status == "시공취소" || j.Status == "취소" {
		if s.State == "revoked" {
			return s, nil
		}
		var resp struct{ Revoked bool }
		if post("revoke", args, &resp) != nil || !resp.Revoked {
			return save("revoke_failed")
		}
		s.Code = ""
		return save("revoked")
	}
	if j.Status != "시공완료" || j.Name == "" || !regexp.MustCompile("^01[016789][0-9]{7,8}$").MatchString(j.Phone) {
		return s, nil
	}
	switch s.State {
	case "", "issue_failed", "send_failed", "manual":
	default:
		return s, nil
	}
	if s.Code == "" {
		var reply struct{ Code string }
		if post("issue", args, &reply) != nil || !vipCode.MatchString(reply.Code) {
			return save("issue_failed")
		}
		s.Code = reply.Code
	}
	if os.Getenv("VIP_ALIMTALK_TEMPLATE_APPROVED") != "true" {
		return save("manual")
	}
	s.Attempt++
	s.State = "send_failed"
	if err := vipSave(j.ID, s); err != nil {
		return s, err
	}
	var compose struct{ Revision string }
	info := map[string]string{"module": "jobs", "id": j.ID, "templateKind": "vip"}
	if post("/__korenart_bridge/b22/share/compose", info, &compose) != nil || compose.Revision == "" {
		return save("send_failed")
	}
	action := fmt.Sprintf("%x", sha256.Sum256([]byte(fmt.Sprintf("vip:%s:%d", j.ID, s.Attempt))))[:32]
	link := strings.ReplaceAll(vipButton, "#{VIP코드}", s.Code)
	var prep struct {
		PreparedID string
		Message    struct{ Phone, Method, Text string }
		Job        struct{ State string }
	}
	base := "/__korenart_bridge/b42/direct-sms/"
	payload := map[string]any{"module": "jobs", "id": j.ID, "revision": compose.Revision, "templateKind": "vip", "method": "alimtalk", "text": "", "phone": j.Phone, "recipientName": j.Name, "clientActionID": action, "variables": map[string]string{"#{VIP코드}": s.Code, "#{고객명}": j.Name}, "buttonUrl": link}
	if post(base+"prepare", payload, &prep) != nil || prep.PreparedID == "" || prep.Job.State != "prepared" || prep.Message.Method != "alimtalk" || vipNonDigit.ReplaceAllString(prep.Message.Phone, "") != j.Phone || !strings.Contains(prep.Message.Text, s.Code) || !strings.Contains(prep.Message.Text, "https://gameok.net/vip") {
		return save("send_failed")
	}
	s.MessageID = prep.PreparedID
	// Persist the uncertain state before dispatch. Never auto-repeat an ambiguous send.
	s.State = "unknown"
	if err := vipSave(j.ID, s); err != nil {
		return s, err
	}
	var result struct{ Job struct{ ID, State string } }
	if post(base+"send", map[string]any{"preparedId": s.MessageID, "clientActionID": action, "method": "alimtalk", "confirmed": true}, &result) != nil || result.Job.ID != s.MessageID {
		return save("unknown")
	}
	switch result.Job.State {
	case "failed":
		return save("send_failed")
	case "sent", "accepted", "queued", "dispatching":
		return save(result.Job.State)
	}
	return save("unknown")
}
func vipGateway(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !filepath.IsAbs(os.Getenv("PROMO_STATE_DIR")) {
			next.ServeHTTP(w, r)
			return
		}
		path := r.URL.Path
		api := strings.HasPrefix(path, vipRoute)
		const jobs = "/api/records/jobs"
		if !api && !(path == jobs && r.Method == "POST" || strings.HasPrefix(path, jobs+"/") && r.Method == "PUT") {
			next.ServeHTTP(w, r)
			return
		}
		if api && (r.Method != "GET" && (r.Method != "POST" || r.Header.Get("Origin") != "https://mang.korenart.co.kr" || r.Header.Get("X-VIP-Retry") != "1")) {
			w.WriteHeader(403)
			return
		}
		vipLock.Lock()
		defer vipLock.Unlock()
		id := strings.TrimPrefix(path, vipRoute)
		if !api {
			id = strings.TrimPrefix(path, jobs+"/")
			before, _ := vipRecord(r, id)
			rec := httptest.NewRecorder()
			next.ServeHTTP(rec, r)
			defer func() {
				for k, v := range rec.Header() {
					w.Header()[k] = v
				}
				w.WriteHeader(rec.Code)
				w.Write(rec.Body.Bytes())
			}()
			if rec.Code < 200 || rec.Code >= 300 {
				return
			}
			if path == jobs {
				var obj struct {
					ID     string
					Record struct{ ID string }
				}
				json.Unmarshal(rec.Body.Bytes(), &obj)
				id = obj.ID
				if id == "" {
					id = obj.Record.ID
				}
			}
			after, ok := vipRecord(r, id)
			if !ok || before.Status == after.Status {
				return
			}
			s, e := vipLoad(id)
			if e == nil {
				_, e = vipProcess(after, s, vipSender(r))
			}
			if e != nil {
				log.Printf("VIP sync failed %x", sha256.Sum256([]byte(id)))
			}
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		j, ok := vipRecord(r, id)
		if !ok {
			w.WriteHeader(403)
			return
		}
		s, e := vipLoad(id)
		if e != nil || s.Partner != j.Partner {
			w.WriteHeader(404)
			return
		}
		if r.Method == "POST" && strings.HasSuffix(s.State, "failed") {
			s, e = vipProcess(j, s, vipSender(r))
			if e != nil {
				w.WriteHeader(503)
				return
			}
		}
		out := map[string]string{"state": s.State, "id": s.MessageID}
		if j.Status == "시공완료" && vipCode.MatchString(s.Code) && s.State != "revoke_failed" {
			out["text"] = strings.NewReplacer("#{고객명}", j.Name, "#{VIP코드}", s.Code).Replace(vipText)
			out["phone"] = j.Phone
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(out)
	})
}
