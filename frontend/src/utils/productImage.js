// Chọn ảnh sản phẩm hoặc ảnh mặc định khi thiếu ảnh.
export const PRODUCT_IMAGE_PLACEHOLDER = '/pictures/placeholders/product.svg';

// Lấy ảnh sản phẩm hoặc ảnh mặc định.
export function getProductImage(product) {
  const imageUrl = typeof product?.image_url === 'string' ? product.image_url.trim() : '';

  if (!imageUrl || imageUrl === '""' || imageUrl === 'placeholder.svg') {
    return PRODUCT_IMAGE_PLACEHOLDER;
  }

  if (/^https?:\/\//i.test(imageUrl) || imageUrl.startsWith('/')) {
    return imageUrl;
  }

  // Accept the recommended public asset convention without allowing arbitrary relative paths.
  if (imageUrl.startsWith('pictures/')) {
    return `/${imageUrl}`;
  }

  return PRODUCT_IMAGE_PLACEHOLDER;
}
