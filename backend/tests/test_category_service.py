import unittest
from types import SimpleNamespace

from app.category_service import create_category, delete_category, get_categories, rename_category


class FakeDocument:
    def __init__(self, rows, key):
        self.rows, self.id = rows, key

    def to_dict(self):
        return self.rows.get(self.id)

    def create(self, value):
        if self.id in self.rows:
            raise AssertionError("duplicate document")
        self.rows[self.id] = value

    def set(self, value):
        self.rows[self.id] = value

    def delete(self):
        self.rows.pop(self.id, None)


class FakeCollection:
    def __init__(self, rows):
        self.rows = rows
        self.filter = None

    def stream(self):
        return iter(FakeDocument(self.rows, key) for key in self.rows)

    def document(self, key):
        return FakeDocument(self.rows, key)

    def where(self, filter):
        self.filter = filter.value
        return self

    def limit(self, _limit):
        self.rows = {key: row for key, row in self.rows.items() if row.get("category_id") == self.filter}
        return self


class CategoryTests(unittest.TestCase):
    def setUp(self):
        self.rows = {"categories": {}, "products": {}}
        self.db = SimpleNamespace(collection=lambda name: FakeCollection(self.rows[name]))

    def test_rename_keeps_id_and_delete_unused(self):
        category = create_category(self.db, "Đồng hồ")
        self.assertEqual(category["id"], "dong-ho")
        renamed = rename_category(self.db, category["id"], "Đồng hồ thông minh")
        self.assertEqual(renamed["id"], "dong-ho")
        delete_category(self.db, "dong-ho")
        self.assertNotIn("dong-ho", [item["id"] for item in get_categories(self.db)])

    def test_default_delete_and_used_category(self):
        self.rows["products"]["p1"] = {"category_id": "phone"}
        with self.assertRaises(ValueError):
            delete_category(self.db, "phone")
        delete_category(self.db, "laptop")
        self.assertNotIn("laptop", [item["id"] for item in get_categories(self.db)])

    def test_duplicate_name(self):
        with self.assertRaises(ValueError):
            create_category(self.db, "dien thoai")


if __name__ == "__main__":
    unittest.main()
