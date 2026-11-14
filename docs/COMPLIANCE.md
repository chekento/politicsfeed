## Technische Ergänzung 0.1.25

Die freiwillige Live-Recherche sendet nach dem ausdrücklichen Live-Klick Suchbegriffe, Landbezug und die für den Netzaufruf erforderliche IP-Adresse an GDELT. Cookies und Referer werden ausgelassen; keine Hintergrundabrufe. Die einzige zusätzliche CSP-/Android-Netzfreigabe gilt dem festen GDELT-DOC-Endpunkt. Ergebnisse und die letzten acht Anfragen bleiben im Arbeitsspeicher; keine neuen dauerhaft gespeicherten Suchprofile. Herkunft, Datenumfang und Grenzen: [LIVE-SEARCH.md](LIVE-SEARCH.md). Die folgenden bisherigen Freigabeaufgaben bleiben davon unberührt.

# Compliance and deployment gate — v0.1.0-alpha (10 Nov 2026)

**Not legal advice or a compliance certificate.** Every deployment requires operator-specific review with legal and data protection specialists. A private code repository does not itself constitute production launch.

## Mandatory gates before public release

- **Operator / editorial responsibility:** verify §5 Digitale-Dienste-Gesetz (DDG), §18 Medienstaatsvertrag (MStV), imprint with actual service-provider address and contact, and responsibility for editorial content if applicable. Do not fabricate address details or hide missing information.
- **GDPR / BDSG / TDDDG:** produce a precise privacy notice listing controller, hosting/processor (GitHub, CDN if used), server logs, transfer countries, retention, legal basis and user rights. A static no-cookie site can still generate infrastructure access logs. Assess adequacy/transfer and configure contracts. Browser state defaults to ephemeral; do not build inferred political-opinion profiles. Art. 9 GDPR treats political opinions as special-category data. Explicit opt-in/local-only when storing party selections.
- **EU AI Act:** v0.1.0-alpha has no generative AI/automated political persuasion. Annex III §8(b) identifies systems intended to influence elections, referendums or voting behaviour as potentially high-risk; political information and neutral research must not be turned into manipulative campaigning.  For later AI features, document purpose/risk, Article 50 notices and labeling, human review for public-interest political articles, AI literacy duties, human oversight and prohibited practices, and re-evaluate current consolidated law. Do not generate or manipulate election misinformation.
- **Copyright / publisher rights:** publisher RSS endpoint availability does NOT imply permission to reproduce images, full text or substantial excerpts. v0.1 displays title metadata and an outbound link with attribution; verify each publisher's terms/licence, §44b UrhG and reservations, database rights and press publisher rights before publication, especially for commercial use. Disable feeds where rights are uncertain. Respect robots rules and rate limits if future website crawling is explicitly approved. No automatic HTML article scraping in v0.1.
- **Political neutrality:** differentiate official institution statements, news reporting and party claims. No partisan recommendations, political targeting, automatic preference inference, unverified polling or synthetic election results. Corrections require a clear provenance trail.
- **Election data:** no simulated values may appear as live results. Each actual result must have election ID, reporting entity, geography, timestamp, ballot scope, official/projection flag, and corrections version. Official German XML/CSV results are not necessarily available for every polling district live.
- **EU Regulation 2024/900 on political advertising:** fully applicable since 10 October 2025. No paid political advertisements or personal-data-based political ad targeting are included in v0.1.0. Before adding any campaign advertising, validate labeling, sponsor disclosure, targeting restrictions, repository policy and source terms.
- **GitHub policy:** comply with GitHub Acceptable Use, misinformation/disinformation, content and automation rules. Review Actions permissions and hosting eligibility before enabling Pages. Repository visibility remains private. GitHub repository location does not alone determine governing laws; assess applicable contracts, processing and place of establishment/market.
- **EU political advertising:** do not add targeted political ads; if later enabled, obtain a dedicated legal review of EU transparency and targeting requirements.
- **Security:** no external scripts or trackers, strict same-origin policy, URL validation in RSS collector, feed-size and timeout caps, no secrets in repository, no article HTML rendering, and no external CORS proxies. Scan dependencies and test before deploying.
- **Accessibility:** WCAG 2.2 AA target, keyboard support, contrast, reduced-motion preferences, screen-reader labels, dynamic content announcements.

## References (official)

- GDPR Art. 9: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- AI Act consolidated version: https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng
- AI Act Annex III §8: https://ai-act-service-desk.ec.europa.eu/de/ai-act/annex-3
- EU political advertising regulation: https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/democracy-eu-citizenship-anti-corruption/democracy-and-electoral-rights/transparency-and-targeting-political-advertising_en
- European Commission Article 50 FAQ: https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act
- §5 DDG: https://www.gesetze-im-internet.de/ddg/__5.html
- §44b UrhG: https://www.gesetze-im-internet.de/urhg/__44b.html
- GitHub misinformation policy: https://docs.github.com/en/site-policy/acceptable-use-policies/github-misinformation-and-disinformation
- Federal Returning Officer open results: https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/opendata.html

## Release checklist

[ ] Provider/Imprint verified and published
[ ] Complete operator privacy disclosures and hosting transfer assessment
[ ] Each source's license/terms reviewed and status recorded
[ ] Editorial correction and takedown contact established
[ ] Tests pass and end-to-end feed refresh checked
[ ] Static deployment configured, link/CSP/accessibility checked
[ ] Election live data and AI disabled unless independently verified

