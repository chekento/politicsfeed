import copy
import json
import sys
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from party_catalog import load,validate,country_rows
from import_party_names import merge

class PartyIntakeTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.countries,cls.database=load();cls.batch=json.loads((ROOT/'data/party-intake-2026-11-17.json').read_text());cls.refs=json.loads((ROOT/'config/party-registers.json').read_text())
 def empty(self):return {**self.database,'parties':[]},{**self.refs,'registries':[]}
 def test_reviewed_intake_replays_without_duplicate_entities(self):
  data,refs=self.empty();updated,registers,added=merge(self.batch,self.countries,data,refs)
  self.assertEqual(len(added),371);self.assertEqual(len(updated['parties']),371);self.assertEqual(len(registers['registries']),20)
  again,same,added=merge(self.batch,self.countries,updated,registers);self.assertEqual(added,[]);self.assertEqual(again,updated);self.assertEqual(same,registers)
 def test_boundaries_exclusions_and_original_scripts(self):
  rows={code:[p for p in self.database['parties'] if p['country']==code] for code in ['TR','BD','ID','AD','RW','NP']}
  self.assertEqual({k:len(v) for k,v in rows.items()},dict(TR=189,BD=59,ID=24,AD=5,RW=11,NP=6))
  self.assertTrue(any(p['official_name']=='CUMHURİYET HALK PARTİSİ' for p in rows['TR']))
  self.assertTrue(any(p['official_name']=='বাংলাদেশ জামায়াতে ইসলামী' for p in rows['BD']))
  self.assertFalse(any('স্থগিত' in p['official_name'] for p in rows['BD']))
  self.assertEqual(sum(p['jurisdiction']=='regional' for p in rows['ID']),6)
  self.assertTrue(all(p['source']['election_on']=='2024-02-14' for p in rows['ID']))
  self.assertTrue(all(p['source']['type']=='inter_parliamentary_election_report' for p in rows['NP']))
  self.assertTrue(all(p['party_status']=='not_verified' and p['valid_from'] is None and p['valid_to'] is None and not p['social_accounts'] for group in rows.values() for p in group))
  self.assertFalse(any(p['official_name'] in ['Independents','Others','-'] for group in rows.values() for p in group))
 def test_conflicting_source_identity_is_not_automatically_merged(self):
  batch=copy.deepcopy(self.batch);batch['groups']=batch['groups'][:1];data,refs=self.empty();updated,registers,_=merge(batch,self.countries,data,refs)
  batch['groups'][0]['source']['url']='https://example.org/a-new-source'
  with self.assertRaisesRegex(ValueError,'reconciliation'):merge(batch,self.countries,updated,registers)
 def test_bad_intake_evidence_and_dates_are_rejected(self):
  for field,value in [('snapshot_sha256','no hash'),('url','http://example.org/'),('accessed_on','2026-02-31')]:
   batch=copy.deepcopy(self.batch);batch['groups']=batch['groups'][:1];batch['groups'][0]['source'][field]=value;data,refs=self.empty()
   with self.assertRaises(ValueError):merge(batch,self.countries,data,refs)
  batch=copy.deepcopy(self.batch);batch['groups'][0]['source']['election_on']='2027-01-01';data,refs=self.empty()
  with self.assertRaises(ValueError):merge(batch,self.countries,data,refs)
 def test_review_dates_are_validated_and_missing_dates_never_crash_coverage(self):
  for field,value in [('accessed_on','tomorrow'),('election_on','2026-02-31')]:
   p=copy.deepcopy(self.database['parties'][0]);p['source'][field]=value;self.assertTrue(any('date' in e for e in validate(self.countries,{**self.database,'parties':[p]})))
  p=copy.deepcopy(self.database['parties'][0]);p['review']['next_check_on']='2026-02-31';self.assertTrue(any('next_check_on' in e for e in validate(self.countries,{**self.database,'parties':[p]})))
  self.assertEqual(sum(r['review_due'] for r in country_rows(self.countries,{**self.database,'parties':[p]})),0)
  p['review']={'last_checked_on':'2026-11-17','next_check_on':'2026-11-16'};self.assertTrue(any('predates' in e for e in validate(self.countries,{**self.database,'parties':[p]})))
 def test_no_intake_mutates_the_callers_database(self):
  data,refs=self.empty();before=copy.deepcopy(data);ref_before=copy.deepcopy(refs);merge(self.batch,self.countries,data,refs);self.assertEqual(data,before);self.assertEqual(refs,ref_before)

class ExpandedElectoralIntakeTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.countries,cls.database=load();cls.refs=json.loads((ROOT/'config/party-registers.json').read_text());cls.expansion=json.loads((ROOT/'data/party-intake-2026-11-17b.json').read_text())
 def empty(self):return {**self.database,'parties':[]},{**self.refs,'registries':[]}
 def test_expansion_replays_and_keeps_source_boundaries(self):
  data,refs=self.empty();updated,registers,added=merge(self.expansion,self.countries,data,refs)
  self.assertEqual(len(added),265);self.assertEqual(len(registers['registries']),39)
  self.assertEqual(merge(self.expansion,self.countries,updated,registers)[2],[])
  rows=updated['parties'];self.assertTrue(all(p['entity_kind']=='electoral_label' and p['party_status']=='not_verified' for p in rows))
  self.assertEqual(len([p for p in rows if p['country']=='MY']),11)
  self.assertTrue(any(p['country']=='LB' and p['official_name']=='Independent National Bloc' for p in rows))
  self.assertTrue(all(p['source']['election_on']=='2019-07-21' and 'Historical 2019' in p['source']['scope_note'] for p in rows if p['country']=='UA'))
 def test_generic_representation_categories_are_rejected(self):
  for name in ['Non-partisans','Party-list representatives','Representatives of ethnic minorities','Groups of citizens of Turkmenistan','Independent Deputies']:
   batch=copy.deepcopy(self.expansion);batch['groups']=batch['groups'][:1];batch['groups'][0]['records']=[{'name':name,'short_name':None}];data,refs=self.empty()
   with self.subTest(name=name),self.assertRaisesRegex(ValueError,'Generic'):merge(batch,self.countries,data,refs)

if __name__=='__main__':unittest.main()
