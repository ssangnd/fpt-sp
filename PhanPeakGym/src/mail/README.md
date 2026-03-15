# Mail Service Module

Mail service module để gửi email lịch tập cho khách hàng qua SMTP.

## 🏗️ Kiến trúc

Module được thiết kế với kiến trúc phân tầng để dễ bảo trì và nâng cấp:

```
mail/
├── mail.module.ts              # Module chính
├── mail.service.ts             # Core service - xử lý SMTP
├── mail-template.service.ts    # Template service - tạo HTML email
├── training-program-mail.service.ts  # Business logic - gửi lịch tập
├── mail.controller.ts          # API endpoints
├── dto/
│   └── send-training-program-email.dto.ts
└── README.md
```

### Các thành phần:

1. **MailService** (`mail.service.ts`)
   - Core service xử lý kết nối SMTP
   - Gửi email qua nodemailer
   - Verify connection
   - Có thể dễ dàng thay đổi provider (Gmail, SendGrid, AWS SES, etc.)

2. **MailTemplateService** (`mail-template.service.ts`)
   - Tạo HTML template cho email
   - Tạo plain text version (fallback)
   - Dễ dàng thay đổi template hoặc tích hợp template engine (Handlebars, EJS, etc.)

3. **TrainingProgramMailService** (`training-program-mail.service.ts`)
   - Business logic riêng cho gửi lịch tập
   - Lấy dữ liệu từ training programs
   - Format dữ liệu cho template
   - Có thể mở rộng cho các loại email khác

4. **MailController** (`mail.controller.ts`)
   - API endpoints
   - Swagger documentation
   - Error handling

## 📧 Cấu hình SMTP

Thêm các biến môi trường sau vào `.env`:

```env
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=Gym Management System
SMTP_FROM_EMAIL=your-email@gmail.com
SMTP_REPLY_TO=support@gym.com
```

### Gmail Setup:

1. Bật 2-Step Verification
2. Tạo App Password: https://myaccount.google.com/apppasswords
3. Sử dụng App Password thay vì mật khẩu thường

### Các provider khác:

**SendGrid:**
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
```

**AWS SES:**
```env
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_USER=your-access-key
SMTP_PASSWORD=your-secret-key
```

## 🚀 API Endpoints

### 1. Verify SMTP Connection
```bash
GET /mail/verify
```

Kiểm tra kết nối SMTP có hoạt động không.

### 2. Get Mail Configuration
```bash
GET /mail/config
```

Lấy cấu hình mail (không bao gồm thông tin nhạy cảm).

### 3. Send Training Program Email
```bash
POST /mail/training-program/send
Content-Type: application/json

{
  "program_id": 1,
  "client_email": "optional-override@example.com"
}
```

Gửi lịch tập cho một khách hàng.

### 4. Send Bulk Training Program Emails
```bash
POST /mail/training-program/send-bulk
Content-Type: application/json

{
  "program_ids": [1, 2, 3]
}
```

Gửi lịch tập cho nhiều khách hàng.

## 📝 Ví dụ sử dụng

### Gửi lịch tập cho một client:

```bash
curl -X POST http://localhost:3000/mail/training-program/send \
  -H "Content-Type: application/json" \
  -d '{
    "program_id": 1
  }'
```

### Gửi lịch tập cho nhiều clients:

```bash
curl -X POST http://localhost:3000/mail/training-program/send-bulk \
  -H "Content-Type: application/json" \
  -d '{
    "program_ids": [1, 2, 3]
  }'
```

### Verify SMTP:

```bash
curl -X GET http://localhost:3000/mail/verify
```

## 🔧 Mở rộng và tùy chỉnh

### Thay đổi Template Engine

Để sử dụng Handlebars, EJS, hoặc template engine khác:

1. Cài đặt package:
```bash
npm install handlebars
npm install @types/handlebars
```

2. Cập nhật `MailTemplateService`:
```typescript
import * as Handlebars from 'handlebars';

@Injectable()
export class MailTemplateService {
  generateTrainingProgramEmail(data: TrainingProgramEmailData): string {
    const template = Handlebars.compile(templateSource);
    return template(data);
  }
}
```

### Thêm loại email mới

1. Tạo service mới (ví dụ: `meal-plan-mail.service.ts`)
2. Thêm method vào `MailTemplateService` để tạo template
3. Thêm endpoint vào `MailController`

### Thay đổi SMTP Provider

Chỉ cần cập nhật biến môi trường, không cần thay đổi code.

## 🐛 Troubleshooting

### Lỗi "Invalid login"
- Kiểm tra `SMTP_USER` và `SMTP_PASSWORD`
- Với Gmail, sử dụng App Password, không phải mật khẩu thường

### Lỗi "Connection timeout"
- Kiểm tra `SMTP_HOST` và `SMTP_PORT`
- Kiểm tra firewall/network

### Email không đến
- Kiểm tra spam folder
- Verify SMTP connection: `GET /mail/verify`
- Kiểm tra logs trong console

## 📚 Best Practices

1. **Error Handling**: Luôn handle errors và log lại
2. **Rate Limiting**: Cân nhắc thêm rate limiting cho production
3. **Queue System**: Với volume lớn, nên dùng queue (Bull, RabbitMQ)
4. **Template Caching**: Cache templates nếu dùng template engine
5. **Email Validation**: Validate email trước khi gửi
6. **Retry Logic**: Thêm retry logic cho failed emails

## 🔐 Security

- Không commit `.env` file
- Sử dụng App Passwords thay vì mật khẩu thường
- Enable SSL/TLS trong production
- Validate email addresses
- Rate limiting để tránh spam

## 📈 Monitoring

Cân nhắc thêm:
- Email delivery tracking
- Bounce handling
- Open/click tracking
- Email logs database

