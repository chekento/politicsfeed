"""Importer rejection cases use synthetic rows; no network/openpyxl required."""
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('region_import', Path(__file__).resolve().parents[1]/'scripts/import_germany_regions.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def row(kind, code, name, ars=None, marker='64'):
    return ['01', 'Schleswig-Holstein', kind, marker, 'type', ars or code, code if kind == 60 else '', name]


class RegionImportTests(unittest.TestCase):
    def setUp(self):
        self.rows = [row(10, '01', 'Schleswig-Holstein'), row(40, '01062', 'Stormarn'), row(60, '01062001', 'Ahrensburg', '010620001001')]

    def test_duplicate_and_aliases(self):
        data = module.build(self.rows + [self.rows[-1]])
        self.assertEqual(data['provenance']['duplicate_rows_merged'], 1)
        self.assertEqual([n['feed_region'] for n in data['nodes']], ['DE', 'SH', 'STORMARN', 'AHRENSBURG'])
        self.assertFalse(any('population' in n or 'email' in n for n in data['nodes']))
        self.assertEqual(data['nodes'][-1]['official_code'], '01062001')

    def test_conflicting_duplicate_rejected(self):
        with self.assertRaises(ValueError):
            module.build(self.rows + [row(60, '01062001', 'Wrong name', '010620001001')])

    def test_missing_parent_rejected(self):
        with self.assertRaises(ValueError):
            module.build([self.rows[0], self.rows[2]])

    def test_lost_leading_zero_rejected(self):
        with self.assertRaises(ValueError):
            module.build([row(10, '1', 'Schleswig-Holstein')])

    def test_invalid_ars_rejected(self):
        with self.assertRaises(ValueError):
            module.build(self.rows[:-1] + [row(60, '01062001', 'Ahrensburg', '999999999999')])

    def test_non_municipal_territory_excluded(self):
        data = module.build(self.rows + [row(60, '03351501', 'Lohheide', '033519501501', '65')])
        self.assertEqual(data['provenance']['non_municipal_rows_excluded'], 1)
        self.assertEqual(len(data['nodes']), 4)
