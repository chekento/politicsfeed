"""Offline Wikipedia link-auditor tests; no network is accessed by CI."""
import json
import sys
import unittest
import urllib.error
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from wiki_link_audit import allowed_wiki, validate_links, audit, check_one, robots_allowed

ROOT=Path(__file__).resolve().parents[1]
REGISTRY=json.loads((ROOT/"data/wikipedia-links.json").read_text(encoding="utf-8"))
PARTIES=json.loads((ROOT/"data/parties.json").read_text(encoding="utf-8"))

class Resp:
    def __init__(self,url,body=b"HTML",content_type="text/html"):
        self.url=url
        self.data=body
        self.status=200
        self.headers={"Content-Type":content_type}
    def __enter__(self):return self
    def __exit__(self,*args):return False
    def geturl(self):return self.url
    def read(self,size):return self.data[:size]

def opener(req,timeout):
    if req.full_url.endswith("/robots.txt"):
        return Resp(req.full_url,b"User-agent: *\nAllow: /wiki/\n", "text/plain")
    return Resp(req.full_url,b"<!doctype html><title>Example</title>")

class WikiLinkAuditTests(unittest.TestCase):
    def test_current_link_metadata(self):
        self.assertEqual(validate_links(REGISTRY,PARTIES),[])
        self.assertGreaterEqual(len(REGISTRY["direct_article_links"]),27)
        self.assertGreaterEqual(len({x["party_id"] for x in REGISTRY["direct_article_links"]}),23)

    def test_no_external_or_fake_wiki_links(self):
        self.assertTrue(allowed_wiki("https://en.wikipedia.org/wiki/Example"))
        for value in ["http://de.wikipedia.org/wiki/Example",
                      "https://wikipedia.org.evil.test/wiki/Example",
                      "https://en.wikipedia.org/w/index.php?search=Fake",
                      "https://user@en.wikipedia.org/wiki/Example",
                      "https://127.0.0.1/wiki/Example",
                      "https://en.wikipedia.org/wiki/"]:
            self.assertFalse(allowed_wiki(value),value)

    def test_no_duplicate_party_language(self):
        copied=dict(REGISTRY)
        copied["direct_article_links"]=list(REGISTRY["direct_article_links"])+[dict(REGISTRY["direct_article_links"][0])]
        self.assertTrue(any("Duplicate" in err for err in validate_links(copied,PARTIES)))

    def test_weekly_metadata_probe_mocked(self):
        report=audit(REGISTRY,open_request=opener,pause=0,robot_check=True,limit=2)
        self.assertEqual(report["links_probed"],2)
        self.assertEqual(report["counts"]["reachable"],2)
        self.assertTrue(all(row["redirect_url"]==row["original_url"] for row in report["checks"]))
        self.assertNotIn("article_body",str(report))

    def test_robots_denial_prevents_article_access(self):
        called=[]
        def robots_block(req,timeout):
            called.append(req.full_url)
            if req.full_url.endswith("robots.txt"):
                return Resp(req.full_url,b"User-agent: *\nDisallow: /wiki/\n","text/plain")
            raise AssertionError("Page should never be fetched")
        outcome=audit(REGISTRY,open_request=robots_block,pause=0,robot_check=True,limit=1)
        self.assertEqual(outcome["checks"][0]["result"],"robots_not_confirmed")
        self.assertEqual(len(called),1)

    def test_no_bypass_of_http429_or_403(self):
        for code,state in [(429,"rate_limited"),(403,"blocked"),(404,"not_found")]:
            requests=[]
            def forbidden(req,timeout):
                requests.append(req.full_url)
                raise urllib.error.HTTPError(req.full_url,code,"No",None,None)
            status,status_code,_=check_one(REGISTRY["direct_article_links"][0],forbidden,True)
            self.assertEqual(status,state)
            self.assertEqual(status_code,code)
            self.assertEqual(len(requests),1)

if __name__=="__main__":
    unittest.main()
