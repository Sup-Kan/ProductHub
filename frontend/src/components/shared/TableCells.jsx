// Các ô bảng dùng lại trong React.
// Nhập component cần dùng từ TableCells rồi đặt trực tiếp trong <tr>.
// Mỗi component tự tạo một <td>, vì vậy không bọc thêm <td> bên ngoài.

// Văn bản hoặc nội dung JSX.
// Ví dụ <TextCell>{product.name}</TextCell>
export function TextCell({ children }) {
  return <td>{children}</td>;
}

// Số, có thể thêm tiền tố hoặc hậu tố.
// Ví dụ <NumberCell value={product.price} suffix=" ₫" />
export function NumberCell({ value, prefix = '', suffix = '' }) {
  return <td>{prefix}{value ?? '—'}{suffix}</td>;
}

// Ô tích. checked là trạng thái, disabled khóa ô, label mô tả cho trình đọc màn hình.
// onChange nhận true khi tích và false khi bỏ tích. Hàm gọi cần tự lưu nếu muốn lưu dữ liệu.
// Ví dụ <CheckboxCell checked={product.is_active !== false}
//          label={`Hiển thị ${product.name}`}
//          onChange={(checked) => handleVisibilityChange(product, checked)} />

export function CheckboxCell({ checked = false, disabled = false, label = 'Chọn', onChange }) {
  return (
    <td>
      <input type="checkbox" className="form-check-input" aria-label={label}
        checked={checked} disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)} />
    </td>
  );
}

// Ảnh nhỏ. src là đường dẫn ảnh, alt là mô tả ảnh khi không tải được.
// Ví dụ <ImageCell src={product.image_url} alt={product.name} />
export function ImageCell({ src, alt = '', size = 48 }) {
  return <td>{src ? <img src={src} alt={alt} width={size} height={size}
    style={{ objectFit: 'contain' }} /> : '—'}</td>;
}

// Liên kết đến một địa chỉ. text là chữ người dùng bấm được.
// Ví dụ <LinkCell href={product.reference_url} text="Trang hãng" />
export function LinkCell({ href, text = 'Mở liên kết' }) {
  return <td>{href ? <a href={href}>{text}</a> : '—'}</td>;
}

// Nhãn màu Bootstrap. color có thể là success, secondary, warning hoặc danger.
// Ví dụ <BadgeCell color="success">Còn hàng</BadgeCell>
export function BadgeCell({ children, color = 'secondary' }) {
  return <td><span className={`badge bg-${color}`}>{children}</span></td>;
}

// Các nút thao tác. Chỉ hiện nút nếu có hàm onEdit hoặc onDelete.
// Ví dụ <ActionCell onEdit={() => handleEditClick(product)}
//          onDelete={() => setDeleteTarget({ kind: 'sản phẩm', item: product })} />
export function ActionCell({ onEdit, onDelete, disabled = false }) {
  return (
    <td>
      <div className="d-flex justify-content-center gap-2">
        {onEdit && <button type="button" className="btn btn-warning btn-sm"
          disabled={disabled} onClick={onEdit}>Chỉnh sửa</button>}
        {onDelete && <button type="button" className="btn btn-danger btn-sm delete-button"
          disabled={disabled} onClick={onDelete}>Xóa</button>}
      </div>
    </td>
  );
}


/*
Ví dụ 1: Trong ProductManager.jsx, nhập nhóm component
  import * as TableCells from '../shared/TableCells';

Đặt các ô trong <tr>, theo thứ tự tiêu đề <th>
  <tr key={product.id}>
    <TableCells.NumberCell value={index + 1} />
    <TableCells.TextCell>{product.name}</TableCells.TextCell>
    <TableCells.TextCell>{categoryName(product.category_id)}</TableCells.TextCell>
    <TableCells.ImageCell src={product.image_url} alt={product.name} />
    <TableCells.BadgeCell color="success">Đang bán</TableCells.BadgeCell>
    <TableCells.LinkCell href={product.reference_url} text="Trang hãng" />
  </tr>

Ví dụ 2: Ô Hiển thị lấy trạng thái từ sản phẩm và gọi hàm lưu khi đổi
  <TableCells.CheckboxCell
    checked={product.is_active !== false}
    label={`Hiển thị ${product.name}`}
    disabled={visibilitySaving !== null}
    onChange={(checked) => handleVisibilityChange(product, checked)}
  />

Ví dụ 3: Nút chỉnh sửa và xóa trong một ô
  <TableCells.ActionCell
    onEdit={() => handleEditClick(product)}
    onDelete={() => setDeleteTarget({ kind: 'sản phẩm', item: product })}
  />

Ví dụ 4: Ô Chọn độc lập
Khai báo trong component cha, ngoài products.map():
  const [selectedProducts, setSelectedProducts] = useState({});

Đặt trong hàng sản phẩm:
  <TableCells.CheckboxCell
    checked={selectedProducts[product.id] ?? false}
    label={`Chọn ${product.name}`}
    onChange={(checked) => setSelectedProducts((previous) => ({
      ...previous,
      [product.id]: checked
    }))}
  />
Trạng thái Chọn ở ví dụ này chỉ nằm trong giao diện. Tải lại trang sẽ mất.
*/
