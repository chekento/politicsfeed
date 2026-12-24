import json,concurrent.futures as cf,urllib.request as req,urllib.parse as url,urllib.error as err,html.parser,re,base64,sys
sys.path.insert(0,"scripts")
import refresh
class Index(html.parser.HTMLParser):
 def __init__(self):
  super().__init__();self.links=[];self.title='';self.inTitle=False
 def handle_data(self,d):
  if self.inTitle:self.title+=d[:90]
 def handle_starttag(self,k,a):
  a=dict(a)
  if k=="title":self.inTitle=True
  if k!='link' and k!='a':return
  ref=a.get("href") or ""
  if (k=="link" and "alternate" in str(a.get("rel")) and ("rss" in str(a.get("type")) or "atom" in str(a.get("type")))) or (k=="a" and re.search(r'(rss|/feed/|[.]xml)',ref,re.I)): self.links.append((ref,(a.get("title") or "")[:85]))
 def handle_endtag(self,k):
  if k=="title":self.inTitle=False
class Redirect(req.HTTPRedirectHandler):
 def redirect_request(self,r,fp,code,msg,headers,new):
  if not valid(new):raise ValueError("outside")
  return super().redirect_request(r,fp,code,msg,headers,new)
def valid(u):
 p=url.urlparse(u);h=p.hostname or ''
 return p.scheme=='https' and p.port in (None,443) and not p.username and re.fullmatch('[a-z0-9.-]+[.][a-z]{2,18}',h) and not h.endswith(('.internal','.local','.localhost'))
def fetch(u):
 if not valid(u):raise ValueError("target")
 with req.build_opener(Redirect()).open(req.Request(url.quote(u,safe=':/?=&~%+;,'),headers={'User-Agent':'PoliticsFeed/0.1.56 (publisher links and RSS reader; https://kosch.cloud)'}),timeout=7) as f:
  return f.geturl(),f.read(1500000)
def check(row):
 u=row['url'];a={}
 try:
  loc,raw=fetch(u);a['u']=loc[:230];a["ok"]=True
  if row["kind"] in ("forum","usenet"):return a
  parser=Index();parser.feed(raw.decode("utf8","ignore"))
  a['t']=" ".join(parser.title.split())[:85];h=url.urlsplit(loc).hostname.removeprefix('www.')
  if row['kind']=='api':return a
  links={}
  for rel,desc in parser.links:
   v=url.urljoin(loc,rel).split('#')[0]
   if not valid(v) or not refresh.allowed_link(v,[h]) or re.search('comment|kommentar|author',v,re.I):continue
   links[v]=desc or links.get(v,"")
  a['f']=[]
  for link,desc in list(links.items())[:4]:
   try:
    root,xml=fetch(link)
    if not refresh.allowed_link(root,[h]):continue
    items=refresh.parse_feed(xml);n=sum(refresh.allowed_link(url.urljoin(root,x["link"]),[h]) for x in items if x['link'] and x['title'])
    if n:a['f'].append([root,desc,n])
   except Exception:pass
  if not a['f'] and links:a['hint']=list(links.keys())[:2]
 except err.HTTPError as e:a['error']=e.code
 except Exception as e:a['error']=str(e)[:75]
 return a
rows=json.load(open("pool.json"))
try:
 _,data=fetch('https://api.abgeordnetenwatch.de/api/v2/polls?sort_by=field_poll_date&range_end=200')
 x=json.loads(data)['data']
 print('CC0',len(x),str({k:v for k,v in x[0].items() if k in ['label','field_poll_date','field_legislature','abgeordnetenwatch_url','field_accepted']})[:550])
except Exception as e:print('CC0 failed',e)
with cf.ThreadPoolExecutor(9) as ex:out=list(ex.map(check,rows))
print('website',sum(1 for x in out if x.get('ok')),'feeds',sum(len(x.get('f',[])) for x in out))
enc=base64.b64encode(json.dumps(out).encode()).decode()
for i in range(0,len(enc),3000):print("CHECKED "+enc[i:i+3000])
