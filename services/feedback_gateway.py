"""Server-only PoliticsFeed feedback collection; not deployed by this module.
Mount application behind HTTPS, request limits, abuse protection and privacy review.
No client GitHub token; no user account, IP, cookies or app profile in issue body.
"""
import json
import os
import threading
import time
import urllib.request
from datetime import datetime, timezone
from urllib.parse import urlsplit

CHOICES = frozenset(("design","navigation","news","atlas","elections","parties","governments","local","speed","privacy"))
REPO = "chekento/politicsfeed"
TITLE = "PoliticsFeed feedback v1"
PREFIX = "PF_FEEDBACK_V1\n"
MAX_BODY = 10000
LOCK = threading.Lock()
ATTEMPTS = []
RESULT_LOCK = threading.Lock()
RESULT_REFRESH_LOCK = threading.Lock()
RESULT_CACHE = None
RESULT_GENERATION = 0
RESULT_TTL = 30
ANDROID_ORIGIN = "https://appassets.androidplatform.net"

def validate(data):
    if not isinstance(data, dict) or set(data) != {"schema","rating_tenths","liked","feedback"}:
        raise ValueError("invalid fields")
    if type(data["schema"]) is not int or data["schema"] != 1:
        raise ValueError("schema")
    score = data["rating_tenths"]
    if type(score) is not int or not 1 <= score <= 50:
        raise ValueError("rating")
    liked = data["liked"]
    if not isinstance(liked,list) or len(liked)>len(CHOICES) or any(not isinstance(x,str) or x not in CHOICES for x in liked) or len(set(liked))!=len(liked):
        raise ValueError("choices")
    feedback=data["feedback"]
    if not isinstance(feedback,str) or len(feedback)>1500:
        raise ValueError("feedback")
    return {"schema":1,"rating_tenths":score,"liked":sorted(liked),"feedback":feedback.strip()}

def issue_body(data):
    # Plain JSON in a code fence. Escape markdown delimiter and HTML characters.
    # Escaping @ additionally avoids notifying people mentioned by visitors.
    encoded=json.dumps(validate(data),ensure_ascii=True).replace(chr(96),"\\u0060").replace("@","\\u0040").replace("<","\\u003c").replace(">","\\u003e")
    return PREFIX+"\x60\x60\x60json\n"+encoded+"\n\x60\x60\x60"

def parse_issue_body(body):
    start=PREFIX+"\x60\x60\x60json\n"
    end="\n\x60\x60\x60"
    if not isinstance(body,str) or not body.startswith(start) or not body.endswith(end) or len(body)>MAX_BODY*2:
        raise ValueError("invalid issue body")
    return validate(json.loads(body[len(start):-len(end)]))

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

def github_request(path,token,method="GET",payload=None):
    if not path.startswith("/repos/"+REPO+"/"):
        raise ValueError("unexpected API path")
    body=None if payload is None else json.dumps(payload).encode("utf-8")
    request=urllib.request.Request("https://api.github.com"+path,data=body,method=method,headers={
        "Authorization":"Bearer "+token,"Accept":"application/vnd.github+json",
        "Content-Type":"application/json","User-Agent":"PoliticsFeed-Feedback"
    })
    with urllib.request.build_opener(NoRedirect()).open(request,timeout=10) as response:
        if method=="POST" and response.status!=201:
            raise RuntimeError("issue creation not confirmed")
        return json.loads(response.read(4_000_001))

def collect(data,token):
    # Refuse if the collection repository is no longer private.
    # Verify privacy via an operator deployment check AND the API before each write.
    request=urllib.request.Request("https://api.github.com/repos/"+REPO,headers={
        "Authorization":"Bearer "+token,"Accept":"application/vnd.github+json","User-Agent":"PoliticsFeed-Feedback"})
    with urllib.request.build_opener(NoRedirect()).open(request,timeout=6) as response:
        repo=json.loads(response.read(100000))
    if repo.get("private") is not True or repo.get("full_name","").lower()!=REPO:
        raise RuntimeError("private repository required")
    result=github_request("/repos/"+REPO+"/issues",token,"POST",{"title":TITLE,"body":issue_body(data)})
    if type(result.get("number")) is not int:
        raise RuntimeError("issue not confirmed")

def take_slot():
    now=time.monotonic()
    with LOCK:
        ATTEMPTS[:]=[x for x in ATTEMPTS if now-x<60]
        if len(ATTEMPTS)>=12:return False
        ATTEMPTS.append(now)
        return True


def public_results(token, collector):
    """Only counts of app ratings/features; never issue bodies, identities or text."""
    global RESULT_CACHE
    if not collector:
        raise RuntimeError("collector not configured")
    # Coalesce reads without holding the cache lock during the GitHub request.
    with RESULT_REFRESH_LOCK:
        with RESULT_LOCK:
            now = time.monotonic()
            if RESULT_CACHE and RESULT_CACHE[0] == collector and now - RESULT_CACHE[1] < RESULT_TTL:
                return RESULT_CACHE[2]
            generation = RESULT_GENERATION
        # Import here to avoid a circular module import at startup.
        from scripts.feedback_report import aggregate
        issues=[]
        for page in range(1,101):
            rows=github_request(f"/repos/{REPO}/issues?state=all&per_page=100&page={page}&sort=created&direction=asc",token)
            if not isinstance(rows,list):raise RuntimeError("unexpected issue list")
            issues.extend(rows)
            if len(rows)<100:break
        else:raise RuntimeError("pagination ceiling reached")
        result=aggregate(issues,collector)
        # Explicit allowlist: never return free text, issue metadata or text counts.
        public={"schema":1,"count":result["count"],"average":result["average"],
                "scores":[result["scores"].get(i,0) for i in range(1,51)],
                "liked":result["liked"],
                "as_of":datetime.now(timezone.utc).isoformat()}
        with RESULT_LOCK:
            # An overlapping submission may already have invalidated this snapshot.
            if RESULT_GENERATION == generation:
                RESULT_CACHE = (collector, time.monotonic(), public)
        return public

def invalidate_results():
    global RESULT_CACHE, RESULT_GENERATION
    with RESULT_LOCK:
        RESULT_CACHE = None
        RESULT_GENERATION += 1

def configuration():
    origin = os.environ.get("PF_FEEDBACK_ORIGIN", "")
    token = os.environ.get("PF_FEEDBACK_GITHUB_TOKEN", "").strip()
    collector = os.environ.get("PF_FEEDBACK_COLLECTOR_LOGIN", "").strip()
    if os.environ.get("PF_FEEDBACK_ENABLED") != "1" or not token or not collector:
        return None
    try:
        url = urlsplit(origin)
        host = url.hostname
        port = url.port
    except ValueError:
        return None
    authority = f"{host}:{port}" if port is not None else host
    if (
        not host or url.scheme != "https" or origin != f"https://{authority}"
        or port == 443 or any(char.isspace() for char in origin)
    ):
        return None
    return origin, token, collector

def application(environ,start_response):
    request_origin = environ.get("HTTP_ORIGIN")
    android = os.environ.get("PF_FEEDBACK_ANDROID") == "1" and request_origin == ANDROID_ORIGIN
    headers = [("Cache-Control", "no-store"), ("Vary", "Origin"), ("X-Content-Type-Options", "nosniff")]
    if android:
        headers.append(("Access-Control-Allow-Origin", ANDROID_ORIGIN))

    def reply(status,accepted=False,results=None):
        payload={"accepted":accepted} if results is None else results
        body=json.dumps(payload).encode()
        start_response(status, headers + [("Content-Type","application/json"),("Content-Length",str(len(body)))])
        return [body]
    path=environ.get("PATH_INFO")
    method=environ.get("REQUEST_METHOD")
    if (path,method) not in (("/api/feedback","POST"),("/api/feedback","OPTIONS"),("/api/feedback/results","GET")):
        return reply("404 Not Found")
    config = configuration()
    if config is None:
        return reply("503 Service Unavailable")
    origin, token, collector = config
    if method == "OPTIONS":
        requested_headers = environ.get("HTTP_ACCESS_CONTROL_REQUEST_HEADERS", "").strip().lower()
        if not android or environ.get("HTTP_ACCESS_CONTROL_REQUEST_METHOD") != "POST" or requested_headers != "content-type":
            return reply("403 Forbidden")
        start_response("204 No Content", headers + [
            ("Access-Control-Allow-Methods", "POST"),
            ("Access-Control-Allow-Headers", "Content-Type"),
        ])
        return [b""]
    if method=="GET":
        try:
            return reply("200 OK",results=public_results(token,collector))
        except Exception:
            return reply("503 Service Unavailable")
    if (request_origin != origin and not android) or environ.get("CONTENT_TYPE","").split(";")[0].strip()!="application/json":
        return reply("403 Forbidden")
    try:
        size=int(environ.get("CONTENT_LENGTH",""))
        if not 1<=size<=MAX_BODY:raise ValueError("size")
        raw=environ["wsgi.input"].read(size)
        if len(raw)!=size:raise ValueError("short body")
        data=validate(json.loads(raw))
    except (ValueError,TypeError,UnicodeError,KeyError):
        return reply("400 Bad Request")
    if not take_slot():return reply("429 Too Many Requests")
    try:
        collect(data,token)
    except Exception:
        # Do not log or return personal text or credentials. Outcome could be uncertain.
        return reply("502 Bad Gateway")
    invalidate_results()
    return reply("201 Created",True)
