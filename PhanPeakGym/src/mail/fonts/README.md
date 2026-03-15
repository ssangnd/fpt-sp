# Vietnamese Fonts for PDF

Để hiển thị đúng tiếng Việt trong PDF, bạn cần tải và đặt các font file vào thư mục này.

## Cách tải font

### Option 1: Noto Sans (Khuyến nghị)

1. Truy cập: https://fonts.google.com/noto/specimen/Noto+Sans
2. Tải font:
   - Noto Sans Regular: https://fonts.google.com/download?family=Noto%20Sans
   - Noto Sans Bold: https://fonts.google.com/download?family=Noto%20Sans
3. Giải nén và copy các file sau vào thư mục `src/mail/fonts/`:
   - `NotoSans-Regular.ttf`
   - `NotoSans-Bold.ttf`

### Option 2: Roboto

1. Truy cập: https://fonts.google.com/roboto
2. Tải font và copy vào thư mục này:
   - `Roboto-Regular.ttf`
   - `Roboto-Bold.ttf`
3. Cập nhật code trong `pdf.service.ts` để sử dụng tên font tương ứng

### Option 3: Arial Unicode MS (nếu có sẵn trên hệ thống)

Nếu máy bạn có sẵn Arial Unicode MS, có thể sử dụng trực tiếp mà không cần tải.

## Cấu trúc thư mục

```
src/mail/fonts/
├── NotoSans-Regular.ttf
├── NotoSans-Bold.ttf
└── README.md
```

## Lưu ý

- Nếu không có font, hệ thống sẽ fallback về Helvetica (có thể không hiển thị đúng một số ký tự tiếng Việt)
- Font file phải là định dạng `.ttf` hoặc `.otf`
- Sau khi thêm font, restart server để load font mới

## Kiểm tra

Sau khi thêm font, kiểm tra log khi khởi động server:
- ✅ "Loaded Vietnamese font: NotoSans-Regular.ttf" - Font đã được load
- ⚠️ "Vietnamese fonts not found" - Cần tải font

