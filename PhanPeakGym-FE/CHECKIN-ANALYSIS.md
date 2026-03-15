# 📊 Phân Tích Phần Quản Lý Check-in

## 🔍 Tổng Quan

Phần quản lý check-in hiện tại đang sử dụng **dữ liệu mock** và chưa tích hợp với API thực tế. Tài liệu này phân tích cấu trúc API response và so sánh với implementation hiện tại.

---

## 📡 API Endpoint

```bash
GET /checkins
```

**Response Structure:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "client_id": 1,
      "weight": 75,
      "body_fat": 18.5,
      "neck": 38,
      "chest": 105,
      "waist": 85,
      "hip": 95,
      "thigh": 58,
      "photos": null | [
        {
          "url": "https://...",
          "order": 1
        }
      ],
      "note": "Initial check-in",
      "created_at": "2024-01-01T01:00:00.000Z",
      "client": {
        "id": 1,
        "full_name": "Nguyen Van A",
        "phone": "0901234567",
        "email": "nguyenvana@email.com",
        "gender": "male",
        "birth_date": "1990-05-15",
        "avatar": null,
        "height": 175.5,
        "weight": 75,
        "body_fat": 18.5,
        "assigned_pt_id": 3,
        "created_at": "2026-01-02T15:46:48.958Z",
        "updated_at": "2026-01-02T15:46:48.958Z"
      }
    }
  ],
  "timestamp": "2026-01-16T15:55:19.340Z",
  "path": "/checkins"
}
```

---

## 🔄 So Sánh Cấu Trúc Dữ Liệu

### ❌ Cấu Trúc Hiện Tại (Mock Data)

```javascript
{
  id: 1,
  memberId: 1,
  memberName: 'Nguyễn Văn A',
  date: '2025-12-01',
  weight: 75.5,
  height: 175,
  bmi: 24.7,
  images: [
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400'
  ],
  notes: 'Tiến bộ tốt, giảm 2kg so với tháng trước'
}
```

### ✅ Cấu Trúc API Response

```javascript
{
  id: 1,
  client_id: 1,
  weight: 75,
  body_fat: 18.5,
  neck: 38,
  chest: 105,
  waist: 85,
  hip: 95,
  thigh: 58,
  photos: null | [
    { url: "https://...", order: 1 },
    { url: "https://...", order: 2 }
  ],
  note: "Initial check-in",
  created_at: "2024-01-01T01:00:00.000Z",
  client: {
    id: 1,
    full_name: "Nguyen Van A",
    height: 175.5,
    // ... other client fields
  }
}
```

---

## ⚠️ Các Vấn Đề Cần Xử Lý

### 1. **Mapping Dữ Liệu**

| UI Field | API Source | Transformation |
|----------|------------|----------------|
| `memberName` | `client.full_name` | Direct mapping |
| `memberId` | `client_id` | Direct mapping |
| `date` | `created_at` | Format: `YYYY-MM-DD` |
| `weight` | `weight` | Direct mapping (kg) |
| `height` | `client.height` | Direct mapping (cm) |
| `bmi` | ❌ Not provided | **Calculate**: `weight / (height/100)²` |
| `images` | `photos` | Transform array of objects to array of URLs |
| `notes` | `note` | Direct mapping |

### 2. **Xử Lý Photos**

**API Response:**
```javascript
photos: null | [
  { url: "https://...", order: 1 },
  { url: "https://...", order: 2 }
]
```

**UI Expects:**
```javascript
images: [
  "https://...",
  "https://..."
]
```

**Transformation Logic:**
```javascript
const images = checkIn.photos 
  ? checkIn.photos
      .sort((a, b) => a.order - b.order)
      .map(photo => photo.url)
  : [];
```

### 3. **Tính BMI**

BMI không có trong API response, cần tính từ `weight` và `client.height`:

```javascript
const calculateBMI = (weight, height) => {
  if (!weight || !height) return null;
  const heightInMeters = height / 100;
  return weight / (heightInMeters * heightInMeters);
};
```

### 4. **Format Date**

API trả về ISO 8601: `"2024-01-01T01:00:00.000Z"`

UI cần format: `"2024-01-01"` hoặc `"01/01/2024"`

```javascript
const formatDate = (isoString) => {
  return new Date(isoString).toISOString().split('T')[0];
};
```

### 5. **Xử Lý Null/Undefined**

- `photos` có thể là `null`
- `note` có thể là `null` hoặc `undefined`
- `client` luôn có (theo response mẫu)

---

## 🏗️ Cấu Trúc Cần Tạo

### 1. **CheckInService.js**

```javascript
import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';

class CheckInService {
  /**
   * Get all check-ins
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getCheckIns(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CHECKINS.LIST, {
        params: options.params || {},
      });

      // Transform API response to UI format
      const checkIns = (response.data || []).map(checkIn => ({
        id: checkIn.id,
        memberId: checkIn.client_id,
        memberName: checkIn.client?.full_name || 'Unknown',
        date: this.formatDate(checkIn.created_at),
        weight: checkIn.weight,
        height: checkIn.client?.height || null,
        bmi: this.calculateBMI(checkIn.weight, checkIn.client?.height),
        images: this.transformPhotos(checkIn.photos),
        notes: checkIn.note || '',
        // Additional fields from API
        bodyFat: checkIn.body_fat,
        neck: checkIn.neck,
        chest: checkIn.chest,
        waist: checkIn.waist,
        hip: checkIn.hip,
        thigh: checkIn.thigh,
        client: checkIn.client,
      }));

      return {
        success: response.success,
        message: response.message,
        data: checkIns,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Transform photos array to images array
   */
  transformPhotos(photos) {
    if (!photos || !Array.isArray(photos)) return [];
    return photos
      .sort((a, b) => a.order - b.order)
      .map(photo => photo.url);
  }

  /**
   * Calculate BMI from weight and height
   */
  calculateBMI(weight, height) {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
  }

  /**
   * Format ISO date to YYYY-MM-DD
   */
  formatDate(isoString) {
    if (!isoString) return null;
    return new Date(isoString).toISOString().split('T')[0];
  }
}

export default new CheckInService();
```

### 2. **Thêm Endpoint vào constants.js**

```javascript
export const API_ENDPOINTS = {
  // ... existing endpoints
  CHECKINS: {
    LIST: '/checkins',
    DETAIL: (id) => `/checkins/${id}`,
    CREATE: '/checkins',
    UPDATE: (id) => `/checkins/${id}`,
    DELETE: (id) => `/checkins/${id}`,
    CLIENT_CHECKINS: (clientId) => `/checkins/client/${clientId}`,
  },
};
```

### 3. **Cập Nhật CheckIn.jsx**

**Thay đổi chính:**
- Import `CheckInService`
- Sử dụng `useEffect` để fetch data
- Thêm loading state
- Thêm error handling
- Thay thế mock data bằng API data

---

## 📋 Checklist Implementation

### Phase 1: Setup Service
- [ ] Tạo `CheckInService.js` trong `src/services/api/`
- [ ] Thêm `CHECKINS` endpoint vào `constants.js`
- [ ] Export service trong `src/services/api/index.js`

### Phase 2: Update Component
- [ ] Import `CheckInService` và `useEffect`, `useState`
- [ ] Thêm state: `loading`, `error`, `checkIns`
- [ ] Fetch data trong `useEffect`
- [ ] Xử lý loading state
- [ ] Xử lý error state
- [ ] Remove mock data

### Phase 3: Data Transformation
- [ ] Map `client.full_name` → `memberName`
- [ ] Map `created_at` → `date` (formatted)
- [ ] Map `client.height` → `height`
- [ ] Calculate BMI từ weight và height
- [ ] Transform `photos` array → `images` array
- [ ] Handle null `photos`
- [ ] Map `note` → `notes`

### Phase 4: Testing
- [ ] Test với data có photos
- [ ] Test với data không có photos (null)
- [ ] Test với data không có note
- [ ] Test với data không có height
- [ ] Test loading state
- [ ] Test error state
- [ ] Test search/filter functionality

---

## 🎯 Các Trường Hợp Đặc Biệt

### 1. **Photos = null**
```javascript
// API
photos: null

// UI
images: []  // Empty array, not null
```

### 2. **Note = null**
```javascript
// API
note: null

// UI
notes: ''  // Empty string, not null
```

### 3. **Height = null**
```javascript
// API
client: { height: null }

// UI
height: null
bmi: null  // Cannot calculate BMI without height
```

### 4. **BMI Calculation Edge Cases**
```javascript
// Case 1: Both weight and height available
calculateBMI(75, 175) // → 24.49

// Case 2: Missing height
calculateBMI(75, null) // → null

// Case 3: Missing weight
calculateBMI(null, 175) // → null

// Case 4: Zero values
calculateBMI(0, 175) // → 0 (handle in UI)
calculateBMI(75, 0) // → null (invalid)
```

---

## 📊 Dữ Liệu Bổ Sung Từ API

API response có thêm các trường mà UI hiện tại chưa hiển thị:

- ✅ `body_fat`: Tỷ lệ mỡ cơ thể (%)
- ✅ `neck`: Vòng cổ (cm)
- ✅ `chest`: Vòng ngực (cm)
- ✅ `waist`: Vòng eo (cm)
- ✅ `hip`: Vòng hông (cm)
- ✅ `thigh`: Vòng đùi (cm)

**Gợi ý:** Có thể hiển thị các trường này trong modal chi tiết check-in.

---

## 🔧 Code Example: Updated CheckIn.jsx

```javascript
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Weight, Ruler, Image as ImageIcon, X, Calendar } from 'lucide-react';
import CheckInService from '../../services/api/CheckInService';
import useToast from '../../hooks/useToast';
import './CheckIn.css';

const CheckIn = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [selectedCheckIn, setSelectedCheckIn] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchCheckIns();
  }, []);

  const fetchCheckIns = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await CheckInService.getCheckIns();
      if (response.success) {
        setCheckIns(response.data);
      }
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách check-in');
      showToast('error', 'Lỗi khi tải dữ liệu check-in');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of component logic
};
```

---

## 📝 Tóm Tắt

### ✅ Cần Làm
1. Tạo `CheckInService` với transformation logic
2. Thêm endpoint vào `constants.js`
3. Cập nhật `CheckIn.jsx` để fetch từ API
4. Xử lý các edge cases (null photos, missing height, etc.)
5. Tính BMI từ weight và height

### ⚠️ Lưu Ý
- Photos có thể là `null` → transform thành empty array
- Height nằm trong `client` object, không phải check-in object
- BMI cần tính toán, không có trong API response
- Date cần format từ ISO string
- Note có thể null → transform thành empty string

### 🎯 Kết Quả Mong Đợi
- Component hiển thị dữ liệu từ API thực tế
- Xử lý đúng các trường hợp null/undefined
- Tính BMI chính xác
- Transform photos array đúng format
- Loading và error states hoạt động tốt

---

## 🔗 Liên Kết

- API Endpoint: `GET /checkins`
- Service: `src/services/api/CheckInService.js` (cần tạo)
- Component: `src/pages/CheckIn.jsx` (cần cập nhật)
- Constants: `src/utils/constants.js` (cần thêm endpoint)
