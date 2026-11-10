"""Evidence-aware title signals. No external network, no HTML scraping."""
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from signals import compatible_dates, enrich_articles, group_headlines, literal_mentions, similarity, words


def item(ident, title, source, published="2026-11-10T17:00:00Z", stale=False):
    return {"id":ident,"title":title,"source_id":source,"source_name":source,
            "published_at":published,"stale":stale,"country":"DE","region":"DE"}


class SignalTests(unittest.TestCase):
    def test_exact_places_not_inferred_event_locations(self):
        enriched=enrich_articles([item("1","Ahrensburg: Kreis Stormarn berät über Haushalt in Schleswig-Holstein","p")])
        found={p["id"] for p in enriched[0]["geo_mentions"]}
        self.assertIn("pf:de:stormarn", found)
        self.assertIn("pf:de:ahrensburg", found)
        self.assertIn("DE-SH", found)
        self.assertEqual(enriched[0]["geo_basis"],"title_only")
        self.assertFalse(enriched[0]["source_scope_is_event_location"])
        self.assertEqual(enriched[0]["country"],"DE")

    def test_no_substring_geography(self):
        self.assertEqual(literal_mentions("Berliner Politik / Hamburger Bürgerschaft"), [])
        self.assertEqual(literal_mentions("Präsidentschaftswahl in Hamburg")[0]["id"], "DE-HH")

    def test_compound_state_name_not_double_counted(self):
        mentions=literal_mentions("Wahlen in Sachsen-Anhalt: Landtag tagt")
        self.assertEqual({p["id"] for p in mentions}, {"DE-ST"})
        mentions=literal_mentions("Baden-Württemberg beschließt neue Maßnahmen")
        self.assertEqual({p["id"] for p in mentions}, {"DE-BW"})

    def test_group_near_identical_multi_source_headlines(self):
        a=item("a","Ahrensburg Stadtvertretung berät Haushaltsplan für das Jahr 2027","a")
        b=item("b","Ahrensburg Stadtvertretung berät Haushaltsplan für das Jahr 2027","b")
        c=item("c","Ahrensburg Stadtvertretung berät neuen Verkehrsentwurf im Jahr 2027","c")
        grouped=group_headlines([a,b,c])
        self.assertEqual(len(grouped),1)
        self.assertEqual(grouped[0]["article_ids"],["a","b"])
        self.assertEqual(grouped[0]["count"],2)
        self.assertEqual(grouped[0]["basis"],"conservative_title_similarity")
        self.assertIn("keine Ereignisbestätigung",grouped[0]["label"])

    def test_no_confidence_from_same_source(self):
        title="Parliament votes on new national housing measure"
        self.assertFalse(group_headlines([item("a",title,"one"),item("b",title,"one")]))

    def test_stale_and_distant_articles_not_grouped(self):
        title="Parliament approves official national budget for 2027"
        self.assertFalse(group_headlines([item("a",title,"a"),item("b",title,"b",stale=True)]))
        self.assertFalse(group_headlines([item("a",title,"a"),item("b",title,"b",published="2026-11-01T17:00:00Z")]))

    def test_unclear_titles_not_grouped(self):
        self.assertFalse(group_headlines([item("a","Election results","a"),item("b","Election results","b")]))
        self.assertEqual(similarity("Election results","Election results"),0)

    def test_invalid_dates_are_not_assumed(self):
        self.assertFalse(compatible_dates(None,"2026-11-10T17:00:00Z"))
        self.assertFalse(compatible_dates("2026-11-10","2026-11-10T17:00:00Z"))

    def test_original_input_not_modified(self):
        a=item("a","Bremen berichtet aus Hamburg","s")
        enriched=enrich_articles([a])
        self.assertNotIn("geo_mentions",a)
        self.assertEqual({m["id"] for m in enriched[0]["geo_mentions"]},{"DE-HB","DE-HH"})


if __name__ == "__main__":
    unittest.main()
