# Thêm setHeaderConfig cho trang Sức khỏe

## Thay đổi đã thực hiện

### 1. Import usePageHeader
```typescript
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';
```

### 2. Sử dụng setHeaderConfig
```typescript
export default function Health() {
  // @ts-ignore
  const { setHeaderConfig } = usePageHeader();
  
  // Configure page header
  useEffect(() => {
    if (currentView === 'main') {
      setHeaderConfig({
        title: 'Sức khỏe',
        children: null
      });
    } else {
      // Clear header config for sub views (they handle their own headers)
      setHeaderConfig(null);
    }

    return () => {
      if (currentView === 'main') {
        setHeaderConfig(null);
      }
    };
  }, [currentView, setHeaderConfig]);
}
```

### 3. Loại bỏ header cũ
Đã loại bỏ phần header cũ trong `renderMainView()`:
```typescript
// TRƯỚC:
<div className="bg-white dark:bg-gray-800 p-4 shadow-sm border-b border-gray-200 dark:border-gray-700">
  <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-200 text-center">Sức khỏe</h1>
</div>

// SAU: Đã xóa, sử dụng setHeaderConfig thay thế
```

## Cách hoạt động

### Trang chính (main view)
- Hiển thị header với title "Sức khỏe"
- Không có children (controls) bổ sung
- Header được quản lý bởi PageHeaderContext

### Trang con (sub views)
- Clear header config để các trang con tự quản lý header riêng
- Ví dụ: trang chi tiết thuốc có header riêng với year selector

### Cleanup
- Tự động cleanup khi component unmount
- Clear header config khi chuyển giữa các view

## Lợi ích

### 1. Nhất quán với các trang khác
- Sử dụng cùng pattern với Training, Salary, etc.
- Header được quản lý tập trung

### 2. Linh hoạt
- Có thể dễ dàng thêm controls vào header sau này
- Ví dụ: search, filter, year selector

### 3. Responsive
- Header tự động responsive theo thiết kế chung
- Dark mode support

## Tương lai có thể mở rộng

### Thêm search
```typescript
setHeaderConfig({
  title: 'Sức khỏe',
  children: (
    <Card className="p-4">
      <input
        type="text"
        placeholder="Tìm kiếm menu sức khỏe..."
        className="w-full px-4 py-2 border rounded-lg"
      />
    </Card>
  )
});
```

### Thêm filter
```typescript
setHeaderConfig({
  title: 'Sức khỏe',
  children: (
    <Card className="p-4">
      <div className="flex gap-2">
        <button>Tất cả</button>
        <button>Khám định kỳ</button>
        <button>Thuốc</button>
        <button>Xét nghiệm</button>
      </div>
    </Card>
  )
});
```

## Kết quả
Trang Sức khỏe giờ đây sử dụng setHeaderConfig tương tự như các trang khác, tạo sự nhất quán trong toàn bộ ứng dụng và dễ dàng mở rộng trong tương lai.