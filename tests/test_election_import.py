import copy
import json
from pathlib import Path
import unittest
from scripts.election_import import convert, number, validate

DATA = json.loads((Path(__file__).resolve().parents[1] / 'data/elections/btw2025.json').read_text())


class OfficialElectionImportTests(unittest.TestCase):
    def test_full_official_territorial_totals(self):
        validate(DATA)
        self.assertEqual(DATA['areas'][0]['eligible'][0], 60510631)

    def test_missing_is_not_zero(self):
        self.assertIsNone(number(''))
        self.assertEqual(number('0'), 0)
        self.assertEqual(number('8149124'), 8149124)

    def test_invalid_vote_counts(self):
        for value in ['-1', '1.0', ' 1', 'NaN', '１２']:
            with self.assertRaises(ValueError):
                number(value)

    def test_missing_constituency(self):
        d = copy.deepcopy(DATA)
        d['areas'].pop()
        with self.assertRaises(ValueError):
            validate(d)

    def test_corrupted_voter_total(self):
        d = copy.deepcopy(DATA)
        d['areas'][0]['voters'][0] += 1
        with self.assertRaises(ValueError):
            validate(d)

    def test_party_transfer_cannot_hide_in_correct_totals(self):
        d = copy.deepcopy(DATA)
        d['areas'][0]['groups'][0]['votes'][1] += 1
        d['areas'][0]['groups'][1]['votes'][1] -= 1
        with self.assertRaises(ValueError):
            validate(d)

    def test_unlicensed_input(self):
        with self.assertRaisesRegex(ValueError, 'licence'):
            convert(b'not an official result', '2026-11-13')

    def test_nonfinal_is_rejected(self):
        lines=['Copyright', 'Datenlizenz Namensnennung by-2-0', '', 'Ergebnis', 'Status:;Vorläufig'] + [';']*7
        with self.assertRaisesRegex(ValueError, 'final'):
            convert('\n'.join(lines).encode(), '2026-11-13')


if __name__ == '__main__':
    unittest.main()
