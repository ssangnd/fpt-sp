# Gym Client Management System - Backend

A comprehensive NestJS backend application for managing gym clients, contracts, training programs, meal plans, and revenue reports.

## 🚀 Features

- **PostgreSQL Database** with TypeORM
- **Modular Architecture** - Domain-driven design
- **JWT Authentication** (placeholder ready)
- **Swagger API Documentation**
- **Environment-based Configuration** (dev/production)
- **Docker Support** for development
- **Auto Schema Sync** in dev, migrations in production

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Docker and Docker Compose (for database)
- PostgreSQL 16+ (if not using Docker)

## 🛠️ Installation

1. **Clone the repository** (if applicable)

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   For development, create a `.env` file:
   ```bash
   cp .env.example .env
   ```
   
   For production, create a `.env.production` file:
   ```bash
   cp .env.production.example .env.production
   ```

4. **Start PostgreSQL database with Docker:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

   This will start:
   - PostgreSQL on port `5432`
   - pgAdmin on port `5050` (optional, for database management)

5. **Create databases:**
   
   Connect to PostgreSQL and create the databases:
   ```sql
   CREATE DATABASE gym_dev;
   CREATE DATABASE gym_prod;
   ```

   Or use pgAdmin at `http://localhost:5050`:
   - Email: `admin@admin.com`
   - Password: `admin`

## 🏃 Running the Application

### Development Mode

```bash
npm run start:dev
```

This will:
- Connect to `gym_dev` database
- Auto-sync database schema
- Enable detailed logging
- Watch for file changes

The application will be available at:
- API: `http://localhost:3000`
- Swagger Docs: `http://localhost:3000/api`

### Production Mode

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Run migrations** (if needed):
   ```bash
   npm run migration:run
   ```

3. **Start the application:**
   ```bash
   npm run start:prod
   ```

This will:
- Connect to `gym_prod` database
- Use migrations for schema changes
- Minimize logging
- Run optimized production build

## 📁 Project Structure

```
src/
├── config/              # Configuration files
│   ├── database.config.ts
│   └── typeorm.config.ts
├── entities/            # TypeORM entities
│   ├── user.entity.ts
│   ├── client.entity.ts
│   └── ...
├── users/               # Users module
│   ├── dto/
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── clients/             # Clients module
├── packages/            # Packages module
├── contracts/           # Contracts module
├── exercises/           # Exercises module
├── training-programs/    # Training programs module
├── training-logs/        # Training logs module
├── meal-plans/          # Meal plans module
├── checkins/            # Checkins module
├── revenue-reports/     # Revenue reports module
├── auth/                # Authentication module (placeholder)
├── migrations/          # Database migrations
├── app.module.ts        # Root module
└── main.ts              # Application entry point
```

## 🔧 Available Scripts

- `npm run start:dev` - Start in development mode
- `npm run start:prod` - Start in production mode
- `npm run build` - Build the application
- `npm run lint` - Run ESLint
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run migration:generate` - Generate a new migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert last migration

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: `http://localhost:3000/api`

The Swagger documentation provides:
- All available endpoints
- Request/response schemas
- Try-it-out functionality
- Authentication setup

## 🔐 Authentication

JWT authentication is set up as a placeholder. To implement:

1. Uncomment the auth service and strategy in `src/auth/auth.module.ts`
2. Implement `src/auth/auth.service.ts`
3. Implement `src/auth/jwt.strategy.ts`
4. Uncomment guards in controllers where needed

## 🗄️ Database

### Development
- Database: `gym_dev`
- Auto-sync: Enabled
- Logging: Enabled

### Production
- Database: `gym_prod`
- Auto-sync: Disabled (use migrations)
- Logging: Minimized

### Migrations

Generate a new migration:
```bash
npm run migration:generate -- -n MigrationName
```

Run migrations:
```bash
npm run migration:run
```

Revert last migration:
```bash
npm run migration:revert
```

## 🐳 Docker

### Development Database

Start development database:
```bash
docker-compose -f docker-compose.dev.yml up -d
```

Stop development database:
```bash
docker-compose -f docker-compose.dev.yml down
```

Remove volumes (⚠️ deletes data):
```bash
docker-compose -f docker-compose.dev.yml down -v
```

### pgAdmin Access

- URL: `http://localhost:5050`
- Email: `admin@admin.com`
- Password: `admin`

To connect to PostgreSQL from pgAdmin:
- Host: `postgres` (container name)
- Port: `5432`
- Username: `admin`
- Password: `123456`

## 🔒 Environment Variables

### Development (.env)
```env
NODE_ENV=dev
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=admin
DB_PASSWORD=123456
DB_NAME=gym_dev
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

### Production (.env.production)
```env
NODE_ENV=production
PORT=3000
DB_HOST=your-production-host
DB_PORT=5432
DB_USERNAME=your-username
DB_PASSWORD=your-production-password
DB_NAME=gym_prod
JWT_SECRET=your-production-secret-key-must-be-strong
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://your-production-domain.com
```

## 📝 Modules Overview

### Users Module
- Admin, Manager, and Personal Trainer roles
- User management endpoints

### Clients Module
- Client information management
- Assignment to Personal Trainers

### Packages Module
- Training package management
- Pricing and duration

### Contracts Module
- Contract creation and management
- Payment tracking

### Exercises Module
- Exercise library
- Muscle groups and instructions

### Training Programs Module
- Program creation for clients
- Exercise scheduling by day

### Training Logs Module
- Track completed workouts
- Progress monitoring

### Meal Plans Module
- Meal plan creation
- Nutritional information

### Checkins Module
- Body measurements
- Progress photos

### Revenue Reports Module
- Daily revenue tracking
- Contract and PT revenue breakdown

## 🧪 Testing

Run unit tests:
```bash
npm run test
```

Run e2e tests:
```bash
npm run test:e2e
```

## 📄 License

This project is private and proprietary.

## 🤝 Contributing

This is a private project. Please follow the coding standards and create feature branches for new work.

## 📞 Support

For issues or questions, please contact the development team.

# PhanPeakGym
