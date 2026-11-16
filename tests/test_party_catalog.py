"""Offline catalog tests. Do not claim national completeness or legal status."""
import csv
import json
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from party_catalog import load, validate, report, country_rows, stage_csv, make_source_plan

class PartyCatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.countries,cls.data=load()

    def test_195_countries_and_party_provenance(self):
        self.assertEqual(len(self.countries["codes"]),195)
        self.assertEqual(validate(self.countries,self.data),[])
        self.assertGreaterEqual(len(self.data["parties"]),30)
        self.assertTrue(all(p["party_status"]=="not_verified" for p in self.data["parties"]))
        self.assertTrue(all(not p["social_accounts"] for p in self.data["parties"]))

    def test_unknown_not_zero(self):
        rows={x["country"]:x for x in country_rows(self.countries,self.data)}
        self.assertEqual(rows["DE"]["candidate_records"],32)
        self.assertEqual(rows["CA"]["candidate_records"],14)
        self.assertEqual(rows["AU"]["candidate_records"],16)
        self.assertEqual(rows["NZ"]["candidate_records"],17)
        self.assertEqual(rows["IE"]["candidate_records"],27)
        self.assertEqual(rows["ZA"]["candidate_records"],18)
        self.assertIsNone(rows["ZA"]["party_total"])
        self.assertEqual(rows["SE"]["candidate_records"],8)
        self.assertEqual(rows["DK"]["candidate_records"],16)
        self.assertEqual(rows["AT"]["candidate_records"],5)
        self.assertEqual(rows["NO"]["candidate_records"],9)
        self.assertEqual(rows["CH"]["candidate_records"],10)
        self.assertEqual(rows["DE"]["coverage_status"],"seeded_incomplete")
        self.assertEqual(rows["FR"]["coverage_status"],"seeded_incomplete")
        self.assertIsNone(rows["FR"]["party_total"])
        for code, minimum in {"NL":37,"PT":24,"GB":15,"IN":16,"FI":9,"MX":6,"HU":4,"US":2,"FR":2,"PL":3,"ES":4}.items():
            self.assertGreaterEqual(rows[code]["candidate_records"],minimum)
            self.assertEqual(rows[code]["coverage_status"],"seeded_incomplete")
        self.assertIsNone(rows["DE"]["party_total"])

    def test_duplicate_identifiers_are_invalid(self):
        candidate=dict(self.data)
        candidate["parties"]=list(self.data["parties"])+[dict(self.data["parties"][0])]
        self.assertTrue(any("duplicate" in e for e in validate(self.countries,candidate)))

    def test_source_label_scope_and_edition_are_validated(self):
        first=dict(self.data["parties"][0])
        first["entity_kind"]="registered_name"
        first["source"]={**first["source"],"scope_note":"","edition_on":"2026-02-31"}
        errors=validate(self.countries,{**self.data,"parties":[first]})
        self.assertTrue(any("explicit source scope" in e for e in errors))
        self.assertTrue(any("Invalid source edition" in e for e in errors))
        first["entity_kind"]="active_party"
        self.assertTrue(any("Invalid source-label kind" in e for e in validate(self.countries,{**self.data,"parties":[first]})))

    def test_international_source_boundaries_survive_intake(self):
        by_country={code:[p for p in self.data["parties"] if p["country"]==code] for code in ("IT","CZ","SK","RO","BG","EE","LV","JP","GH","CR","BE","KE")}
        self.assertTrue(all(by_country.values()))
        # Edition date describes the document, never the party's legal lifetime.
        self.assertEqual({p["source"]["edition_on"] for p in by_country["KE"]},{"2025-02-25"})
        self.assertTrue(all(p["valid_from"] is None and p["valid_to"] is None for p in by_country["KE"]))
        self.assertTrue(all(p["entity_kind"]=="parliamentary_label" for p in by_country["IT"]+by_country["BG"]))
        self.assertTrue(any(p["official_name"]=="SLOVENSKO - ZA ĽUDÍ" for p in by_country["SK"]))
        self.assertFalse(any(p["official_name"]=="ZA ĽUDÍ" for p in by_country["SK"]),"No inferred constituent entity from joint label")
        self.assertFalse(any(p["official_name"]=="Alianza Patriótica" for p in by_country["CR"]),"Explicitly inactive source rows were excluded from this partial intake")
        self.assertFalse(any(p["official_name"] in ("MISTO","Independent Member","Independents") for rows in by_country.values() for p in rows))

    def test_social_links_require_verification(self):
        candidate=dict(self.data)
        first=dict(self.data["parties"][0])
        first["social_accounts"]=[{"url":"https://example.org/party","platform":"example"}]
        candidate["parties"]=[first]
        self.assertTrue(any("Social links" in e for e in validate(self.countries,candidate)))

    def test_second_international_intake_preserves_source_kinds(self):
        rows = {code: [p for p in self.data['parties'] if p['country'] == code]
                for code in ('SG','CY','GR','UY','BA','RS','LT','PY','NA','AM','DO')}
        self.assertEqual({c: len(v) for c,v in rows.items()},
                         dict(SG=41,CY=19,GR=7,UY=11,BA=8,RS=18,LT=6,PY=32,NA=25,AM=8,DO=11))
        self.assertEqual({p['source']['edition_on'] for p in rows['SG']}, {'2025-04-23'})
        self.assertEqual({p['source']['edition_on'] for p in rows['DO']}, {'2026-09-21'})
        self.assertEqual({p['source']['edition_on'] for p in rows['UY']}, {'2024-09-16'})
        self.assertTrue(all(p['entity_kind']=='electoral_label' for c in ('SG','CY','PY','AM') for p in rows[c]))
        self.assertTrue(all(p['record_status']=='candidate_unverified' and p['source']['retrieval']=='indexed_primary_source' for c in ('LT','PY') for p in rows[c]))
        self.assertTrue(all(p['party_status']=='not_verified' and p['valid_from'] is None and not p['social_accounts'] for v in rows.values() for p in v))
        self.assertFalse(any(p['official_name'] in ('Independent Candidate','INDEPENDENT','Non-attached Members','SDS','PDP') for v in rows.values() for p in v))
        self.assertTrue(any('SDS - PDP - FOR JUSTICE' in p['official_name'] for p in rows['BA']))
        self.assertTrue(all('Council of Europe' in p['source']['scope_note'] for p in rows['AM']))

    def test_coverage_summary_is_honest(self):
        data,_=report(self.countries,self.data)
        self.assertEqual(data["countries_in_scope"],195)
        self.assertGreaterEqual(data["countries_with_candidate_entries"],23)
        self.assertEqual(data["reviewed_party_entries"],0)
        self.assertEqual(data["fully_covered_countries"],0)
        self.assertGreaterEqual(data["candidate_party_entries"],300)

    def test_new_global_intake_retains_evidence_limits(self):
        by_country={code:[p for p in self.data["parties"] if p["country"]==code] for code in ("CL","CO","EC","LK","TH","NG","UG","HR","LU","IS")}
        self.assertTrue(all(by_country.values()))
        self.assertEqual({p["source"]["edition_on"] for p in by_country["EC"]},{"2024-06-20"})
        self.assertTrue(all(p["valid_from"] is None and p["party_status"]=="not_verified" for rows in by_country.values() for p in rows))
        for code in ("TH","CO","LU","IS"):
            self.assertTrue(all(p["source"]["retrieval"]=="indexed_primary_source" and p["record_status"]=="candidate_unverified" for p in by_country[code]))
        self.assertFalse(any(p["official_name"]=="CONSEJO COMUNITARIO EL NARANJO" for p in by_country["CO"]))
        thai=next(p for p in by_country["TH"] if p["official_name"]=="เพื่อไทย")
        self.assertIn("PHEU THAI PARTY",thai["aliases"])

    def test_bulk_import_stages_without_assuming_active_party(self):
        with tempfile.TemporaryDirectory() as td:
            f=Path(td)/"parties.csv"
            with f.open("w",encoding="utf-8",newline="") as out:
                writer=csv.DictWriter(out,fieldnames=["country","name","name_short","partyfacts_id"])
                writer.writeheader()
                writer.writerow({"country":"FR","name":"Test Political Movement","name_short":"TPM","partyfacts_id":"434"})
                writer.writerow({"country":"FR","name":"Test Political Movement","name_short":"TPM","partyfacts_id":"434"})
                writer.writerow({"country":"XX","name":"Invalid Party","name_short":"IP","partyfacts_id":"435"})
            staged=stage_csv(f,"sample","https://example.org/source.csv","CC0",self.countries)
            self.assertEqual(len(staged),1)
            self.assertEqual(staged[0]["country"],"FR")
            self.assertEqual(staged[0]["party_status"],"not_verified")
            self.assertEqual(staged[0]["social_accounts"],[])
            self.assertEqual(staged[0]["source"]["licence_basis"],"CC0")

    def test_source_plan_scales_with_each_new_party(self):
        plan=make_source_plan(self.data)
        self.assertEqual(plan["party_plan_count"],len(self.data["parties"]))
        self.assertTrue(all(p["verified_party_feeds"]==0 for p in plan["plans"]))
        self.assertTrue(all(p["verified_social_accounts"]==0 for p in plan["plans"]))
        self.assertTrue(all("source_categories_required" in p for p in plan["plans"]))

    def test_iso3_source_import_requires_crosswalk(self):
        with tempfile.TemporaryDirectory() as td:
            f=Path(td)/"partyfacts.csv"
            f.write_text("country,name,name_short,partyfacts_id\nDEU,Test Parteibewegung,TPB,1375\n",encoding="utf-8")
            with self.assertRaises(ValueError):
                stage_csv(f,"partyfacts","https://partyfacts.herokuapp.com/download/","CC0",self.countries)
            result=stage_csv(f,"partyfacts","https://partyfacts.herokuapp.com/download/","CC0",
                             self.countries,country_map={"DEU":"DE"})
            self.assertEqual(result[0]["country"],"DE")
            self.assertEqual(result[0]["id"],"candidate:partyfacts:DE:1375")

    def test_no_import_without_licence_or_https_provenance(self):
        with tempfile.TemporaryDirectory() as td:
            f=Path(td)/"test.csv"
            f.write_text("country,name\nDE,Example Party\n",encoding="utf-8")
            with self.assertRaises(ValueError):
                stage_csv(f,"test","http://example.org/file.csv","CC0",self.countries)
            with self.assertRaises(ValueError):
                stage_csv(f,"test","https://example.org/file.csv","",self.countries)

if __name__=="__main__":
    unittest.main()



