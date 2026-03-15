# Training Programs API Changes

## Overview
The training programs structure has been updated to support sections (like "ARMS + ABS + CALFS", "Push + Pull") with normalized data structure to avoid duplication.

## Database Changes

### New Table: `training_program_sections`
- `id`: Primary key
- `program_id`: Foreign key to `training_programs`
- `section_name`: Name of the section (e.g., "ARMS + ABS + CALFS")
- `day_of_week`: Day of week enum
- `section_order`: Order of section within the week
- `created_at`: Timestamp

### Updated Table: `training_program_items`
**Removed:**
- `program_id` (moved to sections)
- `day_of_week` (moved to sections)

**Added:**
- `section_id`: Foreign key to `training_program_sections`
- `order`: Order of exercise within the section
- `rpe`: Rate of Perceived Exertion (1-10)
- `rir`: Reps In Reserve
- `tempo`: Exercise tempo (e.g., "2.0.1.0")
- `note`: Additional notes

## API Endpoints

### Training Programs
- `POST /training-programs` - Create program
- `GET /training-programs` - Get all programs (now includes sections and items)
- `GET /training-programs/:id` - Get program by ID (now includes sections and items)
- `PATCH /training-programs/:id` - Update program
- `DELETE /training-programs/:id` - Delete program

### Training Program Sections (NEW)
- `POST /training-programs/:id/sections` - Create section
- `GET /training-programs/:id/sections` - Get all sections for a program
- `GET /training-programs/sections/:sectionId` - Get section by ID
- `PATCH /training-programs/sections/:sectionId` - Update section
- `DELETE /training-programs/sections/:sectionId` - Delete section

### Training Program Items (UPDATED)
- `POST /training-programs/sections/:sectionId/items` - Create item (now requires `section_id` instead of `program_id` and `day_of_week`)
- `GET /training-programs/sections/:sectionId/items` - Get all items for a section
- `GET /training-programs/items/:itemId` - Get item by ID
- `PATCH /training-programs/items/:itemId` - Update item
- `DELETE /training-programs/items/:itemId` - Delete item

### Legacy Endpoints (DEPRECATED)
- `GET /training-programs/:id/items` - Still works but deprecated. Use `GET /training-programs/sections/:sectionId/items` instead.

## DTOs

### CreateSectionDto
```typescript
{
  program_id: number;
  section_name: string;  // e.g., "ARMS + ABS + CALFS"
  day_of_week: DayOfWeekType;
  section_order?: number;  // Optional, defaults to 0
}
```

### CreateProgramItemDto (UPDATED)
```typescript
{
  section_id: number;  // Changed from program_id
  exercise_id: number;
  order: number;  // NEW: Order within section
  sets: number;
  reps: string;
  rpe?: number;  // NEW: Rate of Perceived Exertion (1-10)
  rir?: number;  // NEW: Reps In Reserve
  tempo?: string;  // NEW: e.g., "2.0.1.0"
  note?: string;  // NEW: Additional notes
  rest_seconds?: number;
}
```

## Migration

Run the migration script before using the new API:
```bash
psql -U your_user -d your_database -f Database/migration-add-training-sections.sql
```

The migration will:
1. Create `training_program_sections` table
2. Migrate existing data (creates sections from existing `day_of_week` groupings)
3. Update `training_program_items` with `section_id`
4. Remove `day_of_week` and `program_id` from `training_program_items`
5. Add new columns: `order`, `rpe`, `rir`, `tempo`, `note`

## Example Usage

### Create a Section
```bash
POST /training-programs/1/sections
{
  "section_name": "ARMS + ABS + CALFS",
  "day_of_week": "monday",
  "section_order": 1
}
```

### Add Exercise to Section
```bash
POST /training-programs/sections/1/items
{
  "exercise_id": 5,
  "order": 1,
  "sets": 2,
  "reps": "10-12",
  "rpe": 9,
  "rir": 1,
  "tempo": "2.0.1.0",
  "note": "Single",
  "rest_seconds": 60
}
```

### Get Program with Sections and Items
```bash
GET /training-programs/1
```

Response structure:
```json
{
  "id": 1,
  "client_id": 1,
  "week": 1,
  "sections": [
    {
      "id": 1,
      "section_name": "ARMS + ABS + CALFS",
      "day_of_week": "monday",
      "section_order": 1,
      "items": [
        {
          "id": 1,
          "order": 1,
          "sets": 2,
          "reps": "10-12",
          "rpe": 9,
          "rir": 1,
          "tempo": "2.0.1.0",
          "note": "Single",
          "exercise": { ... }
        }
      ]
    }
  ]
}
```

