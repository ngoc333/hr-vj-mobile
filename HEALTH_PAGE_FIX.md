# Sửa lỗi trang Sức khỏe bị trắng

## Vấn đề
Trang Sức khỏe hiển thị màn hình trắng với thông báo "Không có menu sức khỏe" thay vì hiển thị các card sức khỏe.

## Nguyên nhân có thể
1. API `getHealthMenu` không trả về dữ liệu
2. Lỗi trong quá trình parse dữ liệu từ API
3. User data không có hoặc không đúng format
4. Network error hoặc API endpoint không hoạt động

## Giải pháp đã áp dụng

### 1. Thêm debug logging
```typescript
console.log('Loading health cards for user:', userData.USERID);
console.log('Health menu response:', response);
console.log('Parsed menu array:', menuArr);
console.log('Mapped cards:', mappedCards);
```

### 2. Thêm fallback data
Khi API không trả về dữ liệu hoặc có lỗi, hiển thị fallback cards:
```typescript
const fallbackCards = [
  {
    id: 'annual-checkup',
    title: 'KẾT QUẢ KHÁM SỨC KHỎE ĐỊNH KỲ',
    subtitle: 'Xem kết quả khám sức khỏe định kỳ hàng năm',
    icon: <Activity className="w-6 h-6 text-blue-600" />,
    borderColor: 'border-blue-500',
    iconBgColor: 'bg-blue-100',
    apiFunction: 'getHealthSummnary'
  },
  {
    id: 'daily-medicine',
    title: 'CẤP THUỐC KHÁM BẢO HIỂM',
    subtitle: 'Danh sách thuốc được cấp từ bảo hiểm y tế',
    icon: <Pill className="w-6 h-6 text-green-600" />,
    borderColor: 'border-green-500',
    iconBgColor: 'bg-green-100',
    apiFunction: 'getHealthMedDose'
  },
  {
    id: 'blood-pressure',
    title: 'THEO DÕI HUYẾT ÁP',
    subtitle: 'Lịch sử đo huyết áp và theo dõi sức khỏe',
    icon: <Heart className="w-6 h-6 text-red-600" />,
    borderColor: 'border-red-500',
    iconBgColor: 'bg-red-100',
    apiFunction: 'getHealthBloodPressure'
  }
];
```

### 3. Cải thiện empty state
Thêm icon, button "Thử lại" và giao diện đẹp hơn khi không có dữ liệu:
```typescript
<div className="text-center">
  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
    <Activity className="w-8 h-8 text-gray-400" />
  </div>
  <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">
    Không có menu sức khỏe
  </p>
  <p className="text-gray-400 dark:text-gray-500 text-sm">
    Hiện tại chưa có dữ liệu menu sức khỏe để hiển thị
  </p>
  <button 
    onClick={() => window.location.reload()}
    className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
  >
    Thử lại
  </button>
</div>
```

### 4. Error handling tốt hơn
- Catch và log tất cả lỗi
- Luôn set fallback data khi có lỗi
- Đảm bảo `setLoadingCards(false)` được gọi trong finally block

## Kết quả mong đợi

### Trường hợp API hoạt động bình thường
- Hiển thị các card sức khỏe từ API
- Debug log để theo dõi quá trình load

### Trường hợp API không hoạt động
- Hiển thị 3 card fallback cơ bản
- User vẫn có thể sử dụng các tính năng cơ bản
- Button "Thử lại" để reload trang

### Trường hợp không có dữ liệu
- Empty state đẹp với icon và button "Thử lại"
- Thông báo rõ ràng cho user

## Debug steps
1. Mở Developer Console để xem logs
2. Kiểm tra network tab để xem API calls
3. Xem response từ `getHealthMenu` API
4. Kiểm tra user data có đúng format không

## Tương lai
- Có thể thêm retry logic tự động
- Cache dữ liệu để tránh load lại nhiều lần
- Thêm skeleton loading state đẹp hơn