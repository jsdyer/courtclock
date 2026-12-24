from pathlib import Path
import sys,unittest,json,tempfile,hashlib
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import refresh,history
class PublicRecords(unittest.TestCase):
    def test_history(self):
        with tempfile.TemporaryDirectory() as folder:
            p=Path(folder)
            for i in [1,1,2]:
                history.save({'v':i},1,'2026',p)
            edits=json.loads((p/'index.json').read_bytes())['editions']
            self.assertEqual(len(edits),2)
            self.assertEqual(json.loads((p/edits[0]['file']).read_bytes()),{'v':1})
    def test_published_archive(self):
        index=json.loads((history.OUT/'index.json').read_bytes())
        self.assertGreater(index['count'],0)
        for e in index['editions']:
            self.assertEqual(hashlib.sha256((history.OUT/e['file']).read_bytes()).hexdigest(),e['sha256'])
    def test_bands(self):
        for row in history.previous()['data'].values():
            for years in row.values():
                for cells in years.values():
                    if None not in cells[1:]:self.assertEqual(cells[1],sum(cells[2:]))
    def test_new_area(self):
        key='Other|All|2027/2028'
        a=history.CONFIG['bands'],{'Other':''},{key:[1,0,0,1,0,0,0]}
        b=['Count','Median'],{'Other':''},{key:[1,62]}
        self.assertIn('Other',refresh.merge(a,b))
        b[2][key][0]=2
        with self.assertRaises(ValueError):refresh.merge(a,b)
