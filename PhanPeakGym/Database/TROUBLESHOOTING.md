# Troubleshooting: TypeORM Constraint Error

## Vấn đề
TypeORM báo lỗi: `constraint "PK_80777cf974beeeddb2de2371e20" of relation "exercise_muscle_groups" does not exist`

## Nguyên nhân
TypeORM đang cache schema cũ và cố gắng DROP constraint không tồn tại khi synchronize.

## Giải pháp đã áp dụng

### 1. Đã tắt synchronize
- File: `src/config/database.config.ts`
- File: `src/config/typeorm.config.ts`
- Đã set `synchronize: false`

### 2. Đã chạy script fix
- Script: `Database/fix-exercise-muscle-groups.sql`
- Đã xóa và tạo lại bảng `exercise_muscle_groups` với cấu trúc đúng

### 3. Các bước tiếp theo

**Option 1: Rebuild và restart (Khuyến nghị)**
```bash
# Xóa dist folder
rm -rf dist

# Rebuild
npm run build

# Restart server
npm run start:dev
```

**Option 2: Nếu vẫn lỗi, chạy migration thủ công**
```bash
# Chạy migration để đảm bảo tất cả bảng đúng cấu trúc
docker exec -i gym-postgres-dev psql -U admin -d gym_dev < Database/migration-exercises-optimized.sql
```

**Option 3: Nếu vẫn lỗi, xóa và tạo lại toàn bộ schema**
```bash
# Backup dữ liệu trước (nếu có)
docker exec gym-postgres-dev pg_dump -U admin gym_dev > backup.sql

# Chạy schema mới
docker exec -i gym-postgres-dev psql -U admin -d gym_dev < Database/schema.sql
```

## Kiểm tra cấu trúc bảng

```sql
-- Kiểm tra bảng exercise_muscle_groups
\d exercise_muscle_groups

-- Kiểm tra constraints
SELECT constraint_name, constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'exercise_muscle_groups';
```

## Lưu ý

1. **Không nên dùng synchronize trong production** - Luôn dùng migrations
2. **Sau khi tắt synchronize**, cần chạy migrations thủ công
3. **Nếu có dữ liệu**, backup trước khi chạy script fix

## Trạng thái hiện tại

✅ Bảng `exercise_muscle_groups` đã được tạo đúng
✅ Bảng `exercise_categories` đã tồn tại
✅ Bảng `muscle_groups` đã tồn tại
✅ Bảng `exercises` đã có đầy đủ columns mới
✅ `synchronize` đã được tắt

## Next Steps

1. Rebuild project: `npm run build`
2. Restart server: `npm run start:dev`
3. Nếu vẫn lỗi, chạy migration thủ công

