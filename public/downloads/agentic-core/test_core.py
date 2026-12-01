import unittest
from core import Harness, Request

class Tests(unittest.TestCase):
    def test_correct(self):
        result = Harness().run([Request('revenue','DE')])
        self.assertEqual(result['status'], 'verified')
        self.assertEqual(result['answer']['revenue_eur'], '200.5')
    def test_denied_tool(self):
        calls = []
        result = Harness(tool=lambda country: calls.append(country)).run([Request('delete','DE')])
        self.assertEqual(result['status'], 'rejected')
        self.assertEqual(calls, [])
    def test_invalid_country(self):
        self.assertEqual(Harness().run([Request('revenue','XX')])['status'],'rejected')
    def test_budget(self):
        result = Harness(budget=1).run([Request('revenue','DE')]*2)
        self.assertIsNone(result['answer'])
        self.assertEqual(result['status'],'rejected')
    def test_wrong_result(self):
        self.assertEqual(Harness(tool=lambda _: 1).run([Request('revenue','DE')])['status'],'rejected')
    def test_error(self):
        def fail(_): raise RuntimeError('private detail')
        result = Harness(tool=fail).run([Request('revenue','DE')])
        self.assertEqual(result['status'],'failed')
        self.assertNotIn('private detail', str(result))
    def test_empty(self):
        self.assertEqual(Harness().run([])['status'],'rejected')

if __name__ == '__main__': unittest.main()
