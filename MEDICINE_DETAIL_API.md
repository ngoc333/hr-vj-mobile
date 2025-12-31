# Thêm API chi tiết thuốc khi click eye icon

## Tổng quan
Khi click vào eye icon trong trang cấp thuốc, hệ thống sẽ gọi API `getHealthTreatment` với `@TYPE = 'Q_DT'` để lấy chi tiết thuốc dựa trên `SEQ_NO`.

## Thay đổi đã thực hiện

### 1. Thêm state mới
```typescript
const [medicineDetails, setMedicineDetails] = useState<{[key: string]: any}>({});
const [loadingDetails, setLoadingDetails] = useState<Set<number>>(new Set());
```

### 2. Thêm function loadMedicineDetails
```typescript
const loadMedicineDetails = async (item: any, index: number) => {
  const userData = getUserData();
  if (!userData || !item.SEQ_NO) {
    console.log('No user data or SEQ_NO found');
    return;
  }

  const detailKey = `${item.SEQ_NO}_${index}`;
  
  // If already loaded, just toggle
  if (medicineDetails[detailKey]) {
    toggleRowExpansion(index);
    return;
  }

  // Set loading state
  const newLoadingDetails = new Set(loadingDetails);
  newLoadingDetails.add(index);
  setLoadingDetails(newLoadingDetails);

  try {
    const currentYear = new Date().getFullYear();
    const currentYearMonth = `${currentYear}01`;

    const response = await getHealthTreatment(
      'Q_DT', // Type for detail query
      userData.SERVICE_ID || 'VJ',
      userData.COMPANY || 'VJ',
      userData.USERID,
      item.SEQ_NO,
      currentYearMonth
    );

    if (response && response.success && response.data) {
      let detailData = response.data;
      
      // Parse if string
      if (typeof response.data === 'string') {
        try {
          detailData = JSON.parse(response.data);
        } catch (parseError) {
          console.error('Error parsing detail data:', parseError);
          detailData = [];
        }
      }

      // Store details
      setMedicineDetails(prev => ({
        ...prev,
        [detailKey]: Array.isArray(detailData) ? detailData : [detailData]
      }));

      // Expand row
      toggleRowExpansion(index);
    }
  } catch (error) {
    console.error('Error loading medicine details:', error);
    toggleRowExpansion(index);
  } finally {
    // Clear loading state
    const newLoadingDetails = new Set(loadingDetails);
    newLoadingDetails.delete(index);
    setLoadingDetails(newLoadingDetails);
  }
};
```

### 3. Cập nhật eye icon button
```typescript
<button 
  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
  onClick={() => loadMedicineDetails(item, index)}
  disabled={loadingDetails.has(index)}
>
  {loadingDetails.has(index) ? (
    <Loader2 className="w-4 h-4 animate-spin" />
  ) : (
    <Eye className="w-4 h-4" />
  )}
</button>
```

### 4. Cập nhật expanded detail content
Hiển thị chi tiết thuốc từ API với các thông tin:
- **Tên thuốc** (MED_DESC)
- **Số lượng** (QTY)
- **Số lần/ngày** (TIMES)
- **Số ngày** (PERDAY)
- **Đơn vị** (UNIT1)

## API Call Flow

### 1. Lần đầu click eye icon
```
loadMedicineDetails(item, index)
  ↓
getHealthTreatment('Q_DT', serviceId, company, userId, item.SEQ_NO, currentYearMonth)
  ↓
Store response in medicineDetails[`${SEQ_NO}_${index}`]
  ↓
toggleRowExpansion(index) to show details
```

### 2. Click lần thứ 2 (đã có data)
```
loadMedicineDetails(item, index)
  ↓
Check if medicineDetails[detailKey] exists
  ↓
If exists: just toggleRowExpansion(index)
```

## Giao diện hiển thị

### Loading state
- Eye icon chuyển thành Loader2 spinning
- Button bị disable
- Hiển thị "Đang tải chi tiết thuốc..."

### Có dữ liệu từ API
- Hiển thị bảng chi tiết thuốc với grid layout
- Mỗi thuốc hiển thị trong một card riêng
- Thông tin được chia thành 2 cột

### Không có dữ liệu từ API
- Fallback về thông tin cơ bản (tên bệnh, ngày khám)
- Vẫn hiển thị expanded content

## Debug
Console logs được thêm để debug:
- `Loading medicine details for SEQ_NO: ${item.SEQ_NO}`
- `Medicine details response: ${response}`
- Các error logs khi có lỗi

## Kết quả
- Click eye icon → Gọi API → Hiển thị chi tiết thuốc
- Loading state rõ ràng
- Cache dữ liệu để tránh gọi API lại
- Fallback graceful khi không có dữ liệu