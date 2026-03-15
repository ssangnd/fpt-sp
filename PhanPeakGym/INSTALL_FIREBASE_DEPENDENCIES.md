# 📦 Install Firebase Dependencies

## Run These Commands

```bash
# Install Firebase Admin SDK
npm install firebase-admin

# Install image processing library
npm install sharp

# Install UUID for unique filenames
npm install uuid

# Install dev dependencies (TypeScript types)
npm install --save-dev @types/multer @types/uuid
```

## Verify Installation

After installation, your `package.json` should include:

### Dependencies
```json
"dependencies": {
  "firebase-admin": "^12.0.0",
  "sharp": "^0.33.0",
  "uuid": "^9.0.1",
  ...
}
```

### Dev Dependencies
```json
"devDependencies": {
  "@types/multer": "^1.4.11",
  "@types/uuid": "^9.0.7",
  ...
}
```

## Then Rebuild

```bash
npm run build
```

---

✅ Ready to use Firebase Storage!

