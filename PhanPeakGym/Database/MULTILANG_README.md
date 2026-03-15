# Multi-Language Support for Exercises

## Overview

The exercises table now supports multi-language content using JSONB columns. This allows storing exercise names, muscle groups, and descriptions in multiple languages.

## Database Schema Changes

### Before
```sql
name VARCHAR(255)
muscle_group VARCHAR(100)
description TEXT
```

### After
```sql
name JSONB NOT NULL
muscle_group JSONB
description JSONB
```

## Data Format

All multi-language fields use the following JSON structure:

```json
{
  "en": "English text",
  "vi": "Vietnamese text"
}
```

### Example

```json
{
  "name": {
    "en": "Bench Press",
    "vi": "Đẩy ngực"
  },
  "muscle_group": {
    "en": "Chest",
    "vi": "Ngực"
  },
  "description": {
    "en": "Classic chest exercise using barbell",
    "vi": "Bài tập ngực cổ điển sử dụng tạ đòn"
  }
}
```

## Migration

If you have an existing database, run the migration script:

```bash
psql -U admin -d gym_dev -f Database/migration-exercises-multilang.sql
```

This script will:
1. Create temporary JSONB columns
2. Migrate existing data to JSONB format (defaulting to both 'en' and 'vi' with same value)
3. Drop old VARCHAR/TEXT columns
4. Rename new columns to original names

## API Usage

### Get All Exercises (Full JSONB)

```bash
GET /exercises
```

Response:
```json
[
  {
    "id": 1,
    "name": {
      "en": "Bench Press",
      "vi": "Đẩy ngực"
    },
    "muscle_group": {
      "en": "Chest",
      "vi": "Ngực"
    },
    "description": {
      "en": "Classic chest exercise",
      "vi": "Bài tập ngực cổ điển"
    }
  }
]
```

### Get Exercises with Specific Language

Using query parameter:
```bash
GET /exercises?lang=vi
```

Using Accept-Language header:
```bash
GET /exercises
Accept-Language: vi
```

Response:
```json
[
  {
    "id": 1,
    "name": {
      "en": "Bench Press",
      "vi": "Đẩy ngực"
    },
    "name_text": "Đẩy ngực",
    "muscle_group": {
      "en": "Chest",
      "vi": "Ngực"
    },
    "muscle_group_text": "Ngực",
    "description": {
      "en": "Classic chest exercise",
      "vi": "Bài tập ngực cổ điển"
    },
    "description_text": "Bài tập ngực cổ điển"
  }
]
```

### Create Exercise

```bash
POST /exercises
Content-Type: application/json

{
  "name": {
    "en": "Squat",
    "vi": "Squat"
  },
  "muscle_group": {
    "en": "Legs",
    "vi": "Chân"
  },
  "description": {
    "en": "Fundamental leg exercise",
    "vi": "Bài tập chân cơ bản"
  }
}
```

## Supported Languages

Currently supported:
- `en` - English (default)
- `vi` - Vietnamese

To add more languages, simply add new keys to the JSONB object:

```json
{
  "en": "Bench Press",
  "vi": "Đẩy ngực",
  "ja": "ベンチプレス",
  "ko": "벤치프레스"
}
```

## Backend Code

### Entity

```typescript
export interface MultiLanguageText {
  en: string;
  vi: string;
  [key: string]: string; // Support additional languages
}

@Entity('exercises')
export class Exercise {
  @Column({ type: 'jsonb' })
  name: MultiLanguageText;
  
  @Column({ type: 'jsonb', nullable: true })
  muscle_group: MultiLanguageText;
  
  @Column({ type: 'jsonb', nullable: true })
  description: MultiLanguageText;
}
```

### Utility Functions

```typescript
import { getTextByLanguage, extractLanguage } from '../common/utils/language.util';

// Get text in specific language
const text = getTextByLanguage(exercise.name, 'vi'); // Returns "Đẩy ngực"

// Extract language from Accept-Language header
const lang = extractLanguage('en-US,en;q=0.9,vi;q=0.8'); // Returns "en"
```

## Frontend Integration

### Option 1: Use Query Parameter

```javascript
const lang = 'vi'; // or get from user preference
const response = await fetch(`/exercises?lang=${lang}`);
const exercises = await response.json();
// Use name_text, muscle_group_text, description_text
```

### Option 2: Use Accept-Language Header

```javascript
const response = await fetch('/exercises', {
  headers: {
    'Accept-Language': 'vi'
  }
});
const exercises = await response.json();
// Use name_text, muscle_group_text, description_text
```

### Option 3: Handle JSONB on Frontend

```javascript
const response = await fetch('/exercises');
const exercises = await response.json();
const lang = getUserLanguage(); // 'en' or 'vi'

exercises.forEach(exercise => {
  const name = exercise.name[lang] || exercise.name.en;
  const muscleGroup = exercise.muscle_group?.[lang] || exercise.muscle_group?.en;
  const description = exercise.description?.[lang] || exercise.description?.en;
});
```

## Notes

- All multi-language fields are stored as JSONB for flexibility
- Default language is English (`en`)
- If requested language is not available, falls back to English
- The API returns both full JSONB object and `_text` fields when `lang` parameter is provided
- You can add more languages by simply adding new keys to the JSONB object

