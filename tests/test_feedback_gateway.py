import io
import json
import os
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Event
from unittest.mock import patch
from services import feedback_gateway as g
from scripts.feedback_report import aggregate

class FeedbackTest(unittest.TestCase):
    def setUp(self):
        self.data={"schema":1,"rating_tenths":37,"liked":["atlas","design"],"feedback":"Danke! @name ``` <test>"}
    def test_roundtrip_and_escaping(self):
        body=g.issue_body(self.data)
        self.assertNotIn("@name",body)
        self.assertNotIn("<test>",body)
        self.assertEqual(g.parse_issue_body(body),g.validate(self.data))
    def test_invalid(self):
        for change in ({"rating_tenths":0},{"rating_tenths":51},{"rating_tenths":3.7},{"rating_tenths":True},{"liked":["atlas","atlas"]},{"liked":["unknown"]},{"feedback":"a"*1501},{"extra":"no"}):
            with self.subTest(change=change),self.assertRaises(ValueError):
                g.validate(dict(self.data,**change))
    def test_bounds(self):
        for n in (1,50):
            self.assertEqual(g.validate(dict(self.data,rating_tenths=n))["rating_tenths"],n)
    def test_report(self):
        def issue(n,score,login="bot"):
            return {"title":g.TITLE,"number":n,"user":{"login":login},"body":g.issue_body(dict(self.data,rating_tenths=score))}
        report=aggregate([issue(1,1),issue(2,50),issue(2,50),issue(3,50,"other")],"bot")
        self.assertEqual(report["count"],2)
        self.assertEqual(report["average"],"2.55")
        self.assertEqual(report["liked"]["atlas"],2)
        self.assertEqual(aggregate([],"bot")["average"],None)
    def call(self,data,origin="https://example.org"):
        raw=json.dumps(data).encode()
        out=[]
        environ={"PATH_INFO":"/api/feedback","REQUEST_METHOD":"POST","HTTP_ORIGIN":origin,"CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(raw)),"wsgi.input":io.BytesIO(raw)}
        result=g.application(environ,lambda status,headers:out.append(status))
        return out[0],json.loads(b"".join(result))
    def test_gate_and_no_network(self):
        with patch.dict(os.environ,{"PF_FEEDBACK_ENABLED":"0"},clear=True),patch.object(g,"collect") as send:
            self.assertEqual(self.call(self.data)[0],"503 Service Unavailable")
            send.assert_not_called()
        with patch.dict(os.environ,{"PF_FEEDBACK_ENABLED":"1","PF_FEEDBACK_ORIGIN":"https://example.org","PF_FEEDBACK_GITHUB_TOKEN":"dummy"},clear=True),patch.object(g,"collect") as send,patch.object(g,"take_slot",return_value=True):
            self.assertEqual(self.call(self.data,"https://other.org")[0],"403 Forbidden")
            self.assertEqual(self.call(dict(self.data,rating_tenths=51))[0],"400 Bad Request")
            send.assert_not_called()
            self.assertEqual(self.call(self.data),("201 Created",{"accepted":True}))
            send.assert_called_once()
            send.side_effect=RuntimeError("failure")
            self.assertEqual(self.call(self.data),("502 Bad Gateway",{"accepted":False}))

    def test_public_results(self):
        issue={"title":g.TITLE,"number":1,"user":{"login":"collector"},"body":g.issue_body(self.data)}
        g.invalidate_results()
        try:
            with patch.object(g,"github_request",return_value=[issue]) as req:
                result=g.public_results("dummy","collector")
                self.assertEqual(result["count"],1)
                self.assertEqual(result["average"],"3.70")
                self.assertEqual(result["scores"][36],1)
                self.assertEqual(result["liked"]["atlas"],1)
                self.assertEqual(set(result),{"schema","count","average","scores","liked","as_of"})
                self.assertEqual(g.public_results("dummy","collector"),result)
                req.assert_called_once()
                g.invalidate_results()
                g.public_results("dummy","collector")
                self.assertEqual(req.call_count,2)
        finally:
            g.invalidate_results()

    def test_submission_does_not_wait_for_results_or_recache_outdated_snapshot(self):
        read_started = Event()
        release_read = Event()
        issue = {
            "title": g.TITLE, "number": 1, "user": {"login": "collector"},
            "body": g.issue_body(self.data),
        }
        issues = []

        def github_request(*args):
            snapshot = list(issues)
            read_started.set()
            if not release_read.wait(5):
                raise TimeoutError("test did not release results request")
            return snapshot

        g.invalidate_results()
        config = {
            "PF_FEEDBACK_ENABLED": "1", "PF_FEEDBACK_ORIGIN": "https://example.org",
            "PF_FEEDBACK_GITHUB_TOKEN": "dummy",
        }
        try:
            with (
                patch.dict(os.environ, config, clear=True),
                patch.object(g, "github_request", side_effect=github_request),
                patch.object(g, "collect", side_effect=lambda *_: issues.append(issue)),
                patch.object(g, "take_slot", return_value=True),
                ThreadPoolExecutor(max_workers=2) as executor,
            ):
                read = executor.submit(g.public_results, "dummy", "collector")
                try:
                    self.assertTrue(read_started.wait(2))
                    write = executor.submit(self.call, self.data)
                    self.assertEqual(write.result(timeout=2), ("201 Created", {"accepted": True}))
                finally:
                    release_read.set()
                self.assertEqual(read.result(timeout=2)["count"], 0)
                self.assertEqual(g.public_results("dummy", "collector")["count"], 1)
        finally:
            g.invalidate_results()

if __name__=="__main__":unittest.main()
