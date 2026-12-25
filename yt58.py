import urllib.request as req, urllib.error as err,re,concurrent.futures as cf,html,json,time,xml.etree.ElementTree as ET
groups={"DE":"tagesschau phoenix zdfheute bundestag bundesregierung dwdeutsch JungNaiv BR24 welt ndrinfo deutschlandfunk derspiegel zeitonline swraktuell faz hessenschau wdraktuell fridaysforfuturede tagesschau24 tagesthemen frontal carolinkebekus monitor_ard ARDkultur reportmuenchen ARDKontraste ARD Presseclub wirtschaftvoracht faznet ntvNachrichten ZDFmagazin", "GB":"BBCNews ukparliament SkyNews channel4news GuardianNews parliamentliveTV HouseofCommons", "US":"CSPAN PBSNewsHour AssociatedPress CBSNews NPR NBCNews ABCNews CNN TheWhiteHouse TheHill Politico WashingtonPost","CA":"CBCNews CPAC GlobalNews CTVNews RadioCanadaInfo","AU":"ABCNewsAustralia AustralianParliamentHouse SBSNews abcnewsaustralia SkyNewsAustralia", "EU":"EuropeanParliament EuropeanCommission EUCouncil euronewsde ARTEde EuronewsEnglish euronewsfr France24_de France24_en France24 itvnews euronewsit euronewses euronewspt europarlTV EuropeanCentralBank EUdebates"}
def get(s):
 with req.urlopen(req.Request(s,headers={'User-Agent':'PoliticsFeed/0.1.58 (+https://kosch.cloud)'}),timeout=7) as f:
  return f.read(1200000)
def check(pair):
 c,handle=pair
 d=dict(country=c,handle=handle)
 try:
  body=get('https://www.youtube.com/@'+handle).decode('utf-8','replace')
  title=re.search('<title>([^<]+)',body)
  if title:d['title']=html.unescape(title.group(1)).replace(" - YouTube","")[:70]
  channel=re.search('(?:youtube.com/channel/|feeds/videos.xml[?]channel_id=|itemprop="channelId" content="|externalId":")(UC[a-zA-Z0-9_-]{22})',body)
  if channel:
   d['id']=channel[1];time.sleep(.6)
   raw=get('https://www.youtube.com/feeds/videos.xml?channel_id='+channel[1])
   feed=ET.fromstring(raw)
   d['name']=feed.findtext('{*}title')
   d['items']=len([e for e in feed.findall('{*}entry') if e.find('{*}link') is not None and e.find('{*}title') is not None])
 except Exception as e:d["error"]=str(e)[:80]
 time.sleep(.8)
 return d
with cf.ThreadPoolExecutor(2) as ex:
 for result in ex.map(check,[(c,h) for c in groups for h in groups[c].split()]):print('CHANNEL',json.dumps(result),flush=True)
