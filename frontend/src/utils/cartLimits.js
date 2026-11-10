import { MAX_QUANTITY_PER_ITEM } from '../constants/cart';

// Giới hạn theo tồn kho (không có dữ liệu tồn kho = không giới hạn)
export function getStockLimit(stock) {
  if (stock === null || stock === undefined || stock === '') return Number.POSITIVE_INFINITY;
  const parsedStock = Number(stock);
  return Number.isFinite(parsedStock) ? Math.max(0, parsedStock) : Number.POSITIVE_INFINITY;
}

// Giới hạn thực tế cho một sản phẩm trong giỏ: nhỏ hơn giữa tồn kho và giới hạn tối đa mỗi sản phẩm
export function getPurchaseLimit(stock) {
  return Math.min(getStockLimit(stock), MAX_QUANTITY_PER_ITEM);
}
