# GYM Admin Dashboard

Trang web quản lý admin dashboard cho phòng gym, được xây dựng với React.js và Vite.

## Tính năng

- 📊 **Tổng quan**: Dashboard với thống kê tổng quan về học viên, hợp đồng và lịch tập
- 👥 **Quản lý học viên**: Quản lý thông tin học viên, tìm kiếm và lọc
- 📄 **Quản lý hợp đồng**: Theo dõi và quản lý các hợp đồng của học viên
- 📅 **Lịch tập**: Quản lý lịch tập và các lớp học trong ngày
- 🎨 **UI/UX đẹp**: Giao diện hiện đại với animations mượt mà
- 📱 **Responsive**: Tối ưu cho mọi thiết bị (desktop, tablet, mobile)
- 🎨 **Màu chủ đạo**: Xanh lá (#22c55e)

## Công nghệ sử dụng

- **React 19** - Thư viện UI
- **Vite** - Build tool nhanh
- **React Router DOM** - Điều hướng
- **Framer Motion** - Animations
- **Lucide React** - Icons

## Cài đặt và chạy

### Yêu cầu
- Node.js 18+ 
- npm hoặc yarn

### Cài đặt dependencies

```bash
npm install
```

### Chạy development server

```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:3000` (hoặc `http://your-vps-ip:3000` trên VPS)

### Build cho production

```bash
npm run build
```

### Preview build

```bash
npm run preview
```

## Cấu trúc dự án

```
src/
├── components/
│   └── Layout/
│       ├── Layout.jsx       # Layout chính
│       ├── Layout.css       # Styles cho layout
│       ├── Sidebar.jsx      # Sidebar navigation
│       └── Header.jsx       # Header với search
├── pages/
│   ├── Dashboard.jsx        # Trang tổng quan
│   ├── Dashboard.css
│   ├── Members.jsx          # Trang quản lý học viên
│   ├── Members.css
│   ├── Contracts.jsx        # Trang quản lý hợp đồng
│   ├── Contracts.css
│   ├── Schedule.jsx         # Trang lịch tập
│   └── Schedule.css
├── App.jsx                  # Component chính với routing
├── App.css
├── main.jsx                 # Entry point
└── index.css                # Global styles
```

## Tính năng chính

### Dashboard
- Thống kê tổng quan với các card metrics
- Danh sách học viên mới gần đây
- Hoạt động trong ngày

### Quản lý học viên
- Danh sách học viên với bảng dữ liệu
- Tìm kiếm học viên
- Thêm/sửa/xóa học viên
- Trạng thái hoạt động

### Quản lý hợp đồng
- Danh sách hợp đồng dạng card
- Lọc theo trạng thái (tất cả, hoạt động, hết hạn)
- Thống kê hợp đồng
- Chi tiết hợp đồng

### Lịch tập
- Lịch tập theo ngày
- Điều hướng ngày (trước/sau/hôm nay)
- Thông tin lớp học (thời gian, giảng viên, số lượng học viên)
- Progress bar hiển thị mức độ đầy của lớp

## Responsive Design

- **Desktop**: Sidebar cố định bên trái, nội dung bên phải
- **Tablet**: Sidebar có thể thu gọn, layout linh hoạt
- **Mobile**: Sidebar ẩn, mở bằng menu button, layout stack

## Màu sắc

- **Primary Green**: #22c55e
- **Primary Green Dark**: #16a34a
- **Primary Green Light**: #4ade80
- **Background**: #ffffff / #f9fafb
- **Sidebar**: #1f2937

## License

MIT
# PhanPeakGym-FE
