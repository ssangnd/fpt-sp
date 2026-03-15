# Coming Soon Page - GYM Management

Trang "Coming Soon" cho hệ thống quản lý phòng tập.

## Tính năng

- ✅ Glassmorphism design (giống trang login)
- ✅ Background gradient circles (subtle animation)
- ✅ Countdown timer tự động
- ✅ Features preview
- ✅ Contact section
- ✅ Responsive design (mobile-friendly)
- ✅ Minimal animations (clean & professional)

## Cách sử dụng

### 1. Mở trực tiếp
Mở file `index.html` trong browser:
```bash
open coming-soon/index.html
```

### 2. Với local server (recommended)
```bash
cd coming-soon
python3 -m http.server 8000
# hoặc
npx serve
```

Sau đó truy cập: `http://localhost:8000`

## Tùy chỉnh

### Thay đổi thời gian countdown
Mở `script.js` và sửa:
```javascript
// Ví dụ: 7 ngày từ bây giờ
targetDate.setDate(targetDate.getDate() + 7);

// Hoặc set ngày cụ thể
const targetDate = new Date('2026-02-01');
```

### Thay đổi email liên hệ
Trong `index.html`, tìm và sửa:
```html
<a href="mailto:support@gym.com" class="contact-link">
```

### Thay đổi features
Trong `index.html`, phần `features-preview`, thêm/bớt/sửa các feature items.

## Cấu trúc

```
coming-soon/
├── index.html      # Main HTML file
├── styles.css      # Stylesheet (based on Login.css)
├── script.js       # Countdown timer logic
└── README.md       # This file
```

## Style Guide

- **Primary Color**: #22c55e (Green)
- **Background**: Dark gradient (#1a1a1a → #2d2d2d)
- **Glass Effect**: rgba(255, 255, 255, 0.05) with backdrop-filter
- **Border**: rgba(255, 255, 255, 0.1)
- **Font**: Inter

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Notes

- Countdown được set mặc định là 7 ngày từ thời điểm load page
- Animation sử dụng CSS animations (không cần thư viện)
- Responsive cho mobile và tablet
