# Environment Variables Setup

## Development Environment

Create a `.env` file in the root directory with the following content:

```env
NODE_ENV=dev
PORT=3000

# Database - Development
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=admin
DB_PASSWORD=123456
DB_NAME=gym_dev

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# SMTP Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=Gym Management System
SMTP_FROM_EMAIL=your-email@gmail.com
SMTP_REPLY_TO=support@gym.com
```

## Production Environment

Create a `.env.production` file in the root directory with the following content:

```env
NODE_ENV=production
PORT=3000

# Database - Production
DB_HOST=your-production-host
DB_PORT=5432
DB_USERNAME=your-username
DB_PASSWORD=your-production-password
DB_NAME=gym_prod

# JWT
JWT_SECRET=your-production-secret-key-must-be-strong
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=https://your-production-domain.com

# SMTP Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=Gym Management System
SMTP_FROM_EMAIL=your-email@gmail.com
SMTP_REPLY_TO=support@gym.com
```

## Important Notes

1. **Never commit `.env` or `.env.production` files** to version control
2. **Change JWT_SECRET** to a strong, random string in production
3. **Update database credentials** for production environment
4. **Set CORS_ORIGIN** to your actual frontend domain in production

