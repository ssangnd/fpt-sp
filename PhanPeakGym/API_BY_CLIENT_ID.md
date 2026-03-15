# 📋 API Lấy Dữ Liệu Theo Client ID - Complete Guide

## ✅ Tổng Hợp API Lấy Theo Client

| Module | Endpoint | Status | Filters |
|--------|----------|--------|---------|
| **Contracts** | `GET /contracts?client_id=1` | ✅ Có | client_id, created_by |
| **Contracts** | `GET /contracts/client/:clientId` | ✅ Mới thêm | - |
| **Training Programs** | `GET /training-programs?client_id=1` | ✅ Có | client_id, created_by, week |
| **Training Logs** | `GET /training-logs?client_id=1` | ✅ Mới thêm | client_id, date range, completed |
| **Training Logs** | `GET /training-logs/client/:clientId` | ✅ Mới thêm | start_date, end_date |

---

## 1️⃣ Contracts API

### Option A: Query Parameter
```bash
GET /contracts?client_id=1
```

### Option B: Path Parameter (Explicit)
```bash
GET /contracts/client/1
```

**Response Example:**
```json
[
  {
    "id": 1,
    "client_id": 1,
    "package_id": 2,
    "start_date": "2024-01-01",
    "end_date": "2024-03-01",
    "total_price": 3500000,
    "payment_status": "paid",
    "client": {
      "id": 1,
      "full_name": "Nguyen Van A",
      "email": "nguyenvana@email.com"
    },
    "package": {
      "id": 2,
      "name": "Premium Package",
      "duration_days": 60
    },
    "payments": [
      {
        "id": 1,
        "amount": 3500000,
        "date": "2024-01-01",
        "method": "bank_transfer"
      }
    ]
  }
]
```

---

## 2️⃣ Training Programs API

### Get Programs By Client
```bash
GET /training-programs?client_id=1
```

### Advanced Filters
```bash
# Lấy programs của client 1, tuần 2
GET /training-programs?client_id=1&week=2

# Lấy programs của client 1, sort theo tuần
GET /training-programs?client_id=1&sortBy=week&sortOrder=ASC
```

**Response Example:**
```json
[
  {
    "id": 1,
    "client_id": 1,
    "created_by": 3,
    "week": 1,
    "description": "Week 1 training program",
    "client": {
      "id": 1,
      "full_name": "Nguyen Van A"
    },
    "created_by_user": {
      "id": 3,
      "full_name": "John Trainer",
      "role": "pt"
    },
    "sections": [
      {
        "id": 1,
        "section_name": "ARMS + ABS + CALFS",
        "day_of_week": "monday",
        "section_order": 1,
        "items": [
          {
            "id": 1,
            "exercise_id": 5,
            "order": 1,
            "sets": 2,
            "reps": "10-12",
            "rpe": 9,
            "exercise": {
              "id": 5,
              "name": {"en": "Dumbbell Curl", "vi": "Cuốn tạ đơn"}
            }
          }
        ]
      }
    ]
  }
]
```

---

## 3️⃣ Training Logs API (✨ Mới Thêm)

### Option A: Query Parameter
```bash
GET /training-logs?client_id=1
```

### Option B: Path Parameter (Explicit)
```bash
GET /training-logs/client/1
```

### Advanced Filters

**By Date Range:**
```bash
# Lấy logs tháng 1/2024
GET /training-logs?client_id=1&start_date=2024-01-01&end_date=2024-01-31
```

**By Completion Status:**
```bash
# Chỉ lấy sessions đã hoàn thành
GET /training-logs?client_id=1&completed=true

# Chỉ lấy sessions chưa hoàn thành
GET /training-logs?client_id=1&completed=false
```

**Combined Filters:**
```bash
# Logs đã hoàn thành trong tháng 1
GET /training-logs/client/1?start_date=2024-01-01&end_date=2024-01-31&completed=true
```

**Response Example:**
```json
[
  {
    "id": 1,
    "client_id": 1,
    "program_item_id": 1,
    "date": "2024-01-15",
    "completed": true,
    "actual_sets": 3,
    "actual_reps": "12,12,10",
    "weight_used": 50.5,
    "note": "Good session, increased weight",
    "client": {
      "id": 1,
      "full_name": "Nguyen Van A"
    },
    "program_item": {
      "id": 1,
      "sets": 3,
      "reps": "10-12",
      "exercise": {
        "id": 1,
        "name": {"en": "Bench Press", "vi": "Đẩy ngực"}
      }
    }
  }
]
```

---

## 🎨 Frontend Integration Examples

### React Hook: useClientData

```tsx
import { useState, useEffect } from 'react';

interface ClientData {
  contracts: any[];
  programs: any[];
  logs: any[];
}

function useClientData(clientId: number) {
  const [data, setData] = useState<ClientData>({
    contracts: [],
    programs: [],
    logs: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all client data in parallel
        const [contracts, programs, logs] = await Promise.all([
          fetch(`/api/contracts/client/${clientId}`).then(r => r.json()),
          fetch(`/api/training-programs?client_id=${clientId}`).then(r => r.json()),
          fetch(`/api/training-logs/client/${clientId}`).then(r => r.json()),
        ]);

        setData({ contracts, programs, logs });
      } catch (error) {
        console.error('Failed to fetch client data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clientId]);

  return { data, loading };
}

// Usage
function ClientDashboard({ clientId }: { clientId: number }) {
  const { data, loading } = useClientData(clientId);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Contracts: {data.contracts.length}</h2>
      <h2>Programs: {data.programs.length}</h2>
      <h2>Logs: {data.logs.length}</h2>
    </div>
  );
}
```

---

### React Component: ClientTrainingHistory

```tsx
function ClientTrainingHistory({ clientId }: { clientId: number }) {
  const [logs, setLogs] = useState([]);
  const [dateRange, setDateRange] = useState({
    start: '2024-01-01',
    end: '2024-01-31',
  });
  const [showCompleted, setShowCompleted] = useState<boolean | null>(null);

  const fetchLogs = async () => {
    let url = `/api/training-logs/client/${clientId}`;
    const params = new URLSearchParams();
    
    if (dateRange.start) params.append('start_date', dateRange.start);
    if (dateRange.end) params.append('end_date', dateRange.end);
    if (showCompleted !== null) params.append('completed', String(showCompleted));

    if (params.toString()) url += `?${params.toString()}`;

    const response = await fetch(url);
    const data = await response.json();
    setLogs(data);
  };

  useEffect(() => {
    fetchLogs();
  }, [clientId, dateRange, showCompleted]);

  return (
    <div>
      <h2>Training History</h2>

      {/* Filters */}
      <div className="filters">
        <input
          type="date"
          value={dateRange.start}
          onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
        />
        <input
          type="date"
          value={dateRange.end}
          onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
        />
        <select
          value={showCompleted === null ? 'all' : String(showCompleted)}
          onChange={(e) => {
            const val = e.target.value;
            setShowCompleted(val === 'all' ? null : val === 'true');
          }}
        >
          <option value="all">All</option>
          <option value="true">Completed</option>
          <option value="false">Not Completed</option>
        </select>
      </div>

      {/* Logs List */}
      <div className="logs-list">
        {logs.map((log) => (
          <div key={log.id} className="log-item">
            <h3>{log.program_item.exercise.name.en}</h3>
            <p>Date: {log.date}</p>
            <p>Sets: {log.actual_sets} x {log.actual_reps}</p>
            <p>Weight: {log.weight_used}kg</p>
            <span>{log.completed ? '✅ Completed' : '⏳ Pending'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 📊 Complete Client Profile API Calls

### Get ALL Data For A Client

```typescript
async function getClientProfile(clientId: number) {
  const baseUrl = '/api';

  const [
    client,
    contracts,
    programs,
    logs,
    mealPlans,
    checkins,
  ] = await Promise.all([
    // Client info
    fetch(`${baseUrl}/clients/${clientId}`).then(r => r.json()),
    
    // Contracts
    fetch(`${baseUrl}/contracts/client/${clientId}`).then(r => r.json()),
    
    // Training programs
    fetch(`${baseUrl}/training-programs?client_id=${clientId}`).then(r => r.json()),
    
    // Training logs (last 30 days)
    fetch(`${baseUrl}/training-logs/client/${clientId}?start_date=${getDate30DaysAgo()}`).then(r => r.json()),
    
    // Meal plans (if exists)
    fetch(`${baseUrl}/meal-plans?client_id=${clientId}`).then(r => r.json()),
    
    // Checkins (if exists)
    fetch(`${baseUrl}/checkins?client_id=${clientId}`).then(r => r.json()),
  ]);

  return {
    client,
    contracts,
    programs,
    logs,
    mealPlans,
    checkins,
  };
}

function getDate30DaysAgo() {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().split('T')[0];
}
```

---

## 🎯 Use Cases

### Use Case 1: Client Dashboard
```tsx
// Lấy tất cả data của client
const { contracts, programs, logs } = await getClientProfile(clientId);

// Display:
// - Active contracts
// - Current training program
// - Recent training logs
// - Progress charts
```

### Use Case 2: PT View Client
```tsx
// PT xem client của mình
GET /training-programs?created_by=3  // Programs do PT tạo
GET /contracts/user/3                 // Contracts do PT tạo
```

### Use Case 3: Training History Report
```tsx
// Lấy logs tháng này để tạo report
const logs = await fetch(
  `/api/training-logs/client/1?start_date=2024-01-01&end_date=2024-01-31&completed=true`
).then(r => r.json());

// Tính toán:
// - Total sessions completed
// - Total volume (sets x reps x weight)
// - Progress over time
```

### Use Case 4: Client Mobile App
```tsx
// Client xem lịch tập của mình
const myPrograms = await fetch(`/api/training-programs?client_id=${myId}`);
const myLogs = await fetch(`/api/training-logs/client/${myId}`);
const myContracts = await fetch(`/api/contracts/client/${myId}`);
```

---

## 📊 Quick Reference Table

### By Client ID

| What | Method | Endpoint | Example |
|------|--------|----------|---------|
| **Contracts** | GET | `/contracts/client/:clientId` | `/contracts/client/1` |
| **Programs** | GET | `/training-programs?client_id=1` | `/training-programs?client_id=1&week=2` |
| **Logs** | GET | `/training-logs/client/:clientId` | `/training-logs/client/1?start_date=2024-01-01` |

### By User ID (PT/Manager)

| What | Method | Endpoint | Example |
|------|--------|----------|---------|
| **Contracts** | GET | `/contracts/user/:userId` | `/contracts/user/3` |
| **Programs** | GET | `/training-programs?created_by=3` | `/training-programs?created_by=3` |

---

## 🧪 Testing Examples

### Test Contracts
```bash
# All contracts of client 1
curl http://localhost:3000/contracts/client/1

# Using query param
curl http://localhost:3000/contracts?client_id=1
```

### Test Training Programs
```bash
# All programs of client 1
curl http://localhost:3000/training-programs?client_id=1

# Programs of client 1, week 2
curl "http://localhost:3000/training-programs?client_id=1&week=2"
```

### Test Training Logs
```bash
# All logs of client 1
curl http://localhost:3000/training-logs/client/1

# Logs in date range
curl "http://localhost:3000/training-logs/client/1?start_date=2024-01-01&end_date=2024-01-31"

# Only completed logs
curl "http://localhost:3000/training-logs?client_id=1&completed=true"
```

---

## 📱 Mobile App Integration

### Client Profile Screen

```typescript
// Fetch all client data on profile load
const fetchClientProfile = async (clientId: number) => {
  const response = await Promise.all([
    fetch(`/api/clients/${clientId}`),
    fetch(`/api/contracts/client/${clientId}`),
    fetch(`/api/training-programs?client_id=${clientId}`),
    fetch(`/api/training-logs/client/${clientId}?completed=true`),
  ]);

  const [client, contracts, programs, completedLogs] = 
    await Promise.all(response.map(r => r.json()));

  return {
    client,
    activeContract: contracts.find(c => c.payment_status === 'paid'),
    currentProgram: programs[0], // Most recent
    completedSessions: completedLogs.length,
  };
};
```

### Training Calendar

```typescript
// Get logs for calendar view
const fetchMonthLogs = async (clientId: number, year: number, month: number) => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  const logs = await fetch(
    `/api/training-logs/client/${clientId}?start_date=${startDate}&end_date=${endDate}`
  ).then(r => r.json());

  // Group by date for calendar
  const calendar = {};
  logs.forEach(log => {
    if (!calendar[log.date]) calendar[log.date] = [];
    calendar[log.date].push(log);
  });

  return calendar;
};
```

---

## 🎯 Performance Tips

### 1. Pagination (Future Enhancement)
```typescript
// Add pagination to avoid loading too much data
GET /training-logs/client/1?page=1&limit=20
```

### 2. Select Fields
```typescript
// Only get necessary fields (if implemented)
GET /training-logs?client_id=1&fields=id,date,completed
```

### 3. Cache Results
```typescript
// Cache client data in frontend
const cache = new Map();

async function getClientData(clientId: number) {
  if (cache.has(clientId)) {
    return cache.get(clientId);
  }
  
  const data = await fetch(`/api/clients/${clientId}`).then(r => r.json());
  cache.set(clientId, data);
  return data;
}
```

---

## ✅ Summary

### APIs Available

| Resource | Filter by Client | Filter by User | Date Range | Status Filter |
|----------|------------------|----------------|------------|---------------|
| Contracts | ✅ | ✅ | ❌ | ❌ |
| Programs | ✅ | ✅ | ❌ (by week) | ❌ |
| Logs | ✅ | ❌ | ✅ | ✅ |

### Quick Commands

```bash
# Client 1's contracts
GET /contracts/client/1

# Client 1's training programs
GET /training-programs?client_id=1

# Client 1's training logs (this month)
GET /training-logs/client/1?start_date=2024-01-01&end_date=2024-01-31

# Client 1's completed logs
GET /training-logs?client_id=1&completed=true
```

---

**🎉 All APIs ready for client-based filtering!** 

Test ngay trên Swagger UI: http://localhost:3000/api 🚀

