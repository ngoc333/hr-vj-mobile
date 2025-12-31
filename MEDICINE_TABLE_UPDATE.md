# Cập nhật trang chi tiết cấp thuốc - Chỉ click eye icon

## Thay đổi chính

### Tương tác người dùng được cải thiện
- **CHỈ click vào eye icon** mới hiển thị chi tiết thuốc
- **KHÔNG click vào toàn bộ dòng** như trước đây
- Trải nghiệm người dùng rõ ràng và trực quan hơn

## Chi tiết thay đổi

### 1. Loại bỏ click toàn dòng
```typescript
// TRƯỚC (click toàn dòng):
<div 
  className="grid grid-cols-5 gap-0 cursor-pointer"
  onClick={() => toggleRowExpansion(index)}
>

// SAU (chỉ click eye icon):
<div className="grid grid-cols-5 gap-0">
  // ... các cột khác không có onClick
  <button onClick={() => toggleRowExpansion(index)}>
    <Eye className="w-4 h-4" />
  </button>
</div>
```

### 2. Tương tác rõ ràng
- **Hover dòng**: Background xám nhạt để biết có thể tương tác
- **Eye icon**: Có hiệu ứng hover riêng với background xanh nhạt
- **Chi tiết expand**: Background xanh nhạt để phân biệt với nội dung chính

### 3. Giao diện theo hình ảnh
- Bảng 5 cột: Tên thuốc, Số lượng, Ngày, Lần, Đơn vị
- Header đơn giản với background xám nhạt
- Eye icon ở cột cuối cùng
- Chi tiết dạng bảng 2 cột khi click eye icon

### 4. Trải nghiệm người dùng
- **Rõ ràng**: Chỉ eye icon mới có thể click
- **Trực quan**: Hiệu ứng hover khác nhau cho dòng và button
- **Đơn giản**: Không có cursor pointer trên toàn dòng
- **Nhất quán**: Theo chuẩn UX của các bảng dữ liệu

## Kết quả
Người dùng giờ đây chỉ cần click vào eye icon để xem chi tiết thuốc, thay vì click vào bất kỳ đâu trên dòng. Điều này làm cho tương tác rõ ràng và trực quan hơn, đúng như thiết kế trong hình ảnh được cung cấp.