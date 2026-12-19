import unittest
from types import SimpleNamespace

from app.product_service import get_products_page


class FakeQuery:
    def __init__(self, rows, offset=0, limit=None):
        self.rows, self.start, self.size = rows, offset, limit

    def order_by(self, _field):
        return self

    def count(self):
        return SimpleNamespace(get=lambda: [[SimpleNamespace(value=len(self.rows))]])

    def offset(self, value):
        return FakeQuery(self.rows, value, self.size)

    def limit(self, value):
        return FakeQuery(self.rows, self.start, value)

    def stream(self):
        end = None if self.size is None else self.start + self.size
        for index, row in enumerate(self.rows[self.start:end], self.start):
            yield SimpleNamespace(id=str(index), to_dict=lambda row=row: row.copy())


class PaginationTests(unittest.TestCase):
    def setUp(self):
        rows = [
            {"name": f"Sản phẩm {i}", "category_id": "phone" if i < 12 else "laptop"}
            for i in range(23)
        ]
        self.db = SimpleNamespace(collection=lambda _: FakeQuery(rows))

    def test_pages_and_clamping(self):
        products, total, page = get_products_page(self.db, 2, 10)
        self.assertEqual((len(products), total, page), (10, 23, 2))
        products, total, page = get_products_page(self.db, 99, 10)
        self.assertEqual((len(products), total, page), (3, 23, 3))

    def test_search_across_pages(self):
        products, total, page = get_products_page(self.db, 2, 10, "dien thoai")
        self.assertEqual((len(products), total, page), (2, 12, 2))
        products, total, page = get_products_page(self.db, 3, 10, "khong co")
        self.assertEqual((products, total, page), ([], 0, 1))


if __name__ == "__main__":
    unittest.main()
