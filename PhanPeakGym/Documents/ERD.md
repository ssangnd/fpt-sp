@startuml
!theme blueprint

entity "USERS" as users {
  * id : int <<PK>>
  --
  full_name : varchar
  email : varchar
  password : varchar
  role : enum(admin, manager, pt)
  avatar : varchar
  created_at : datetime
  updated_at : datetime
}

entity "CLIENTS" as clients {
  * id : int <<PK>>
  --
  full_name : varchar
  phone : varchar
  email : varchar
  gender : enum
  birth_date : date
  avatar : varchar
  height : float
  weight : float
  body_fat : float
  assigned_pt_id : int <<FK>>
  created_at : datetime
  updated_at : datetime
}

entity "PACKAGES" as packages {
  * id : int <<PK>>
  --
  name : varchar
  duration_days : int
  price : decimal
  description : text
  created_at : datetime
  updated_at : datetime
}

entity "CONTRACTS" as contracts {
  * id : int <<PK>>
  --
  client_id : int <<FK>>
  package_id : int <<FK>>
  start_date : date
  end_date : date
  total_price : decimal
  payment_status : enum
  payment_method : enum
  created_by : int <<FK>>
  note : text
  created_at : datetime
  updated_at : datetime
}

entity "CONTRACT_PAYMENTS" as contract_payments {
  * id : int <<PK>>
  --
  contract_id : int <<FK>>
  amount : decimal
  date : datetime
  method : enum
  note : varchar
}

entity "EXERCISES" as exercises {
  * id : int <<PK>>
  --
  name : varchar
  muscle_group : varchar
  image : varchar
  video : varchar
  description : text
  created_at : datetime
}

entity "TRAINING_PROGRAMS" as training_programs {
  * id : int <<PK>>
  --
  client_id : int <<FK>>
  created_by : int <<FK>>
  week : int
  description : text
  created_at : datetime
  updated_at : datetime
}

entity "TRAINING_PROGRAM_ITEMS" as tp_items {
  * id : int <<PK>>
  --
  program_id : int <<FK>>
  exercise_id : int <<FK>>
  day_of_week : enum
  sets : int
  reps : varchar
  rest_seconds : int
}

entity "TRAINING_LOGS" as training_logs {
  * id : int <<PK>>
  --
  client_id : int <<FK>>
  program_item_id : int <<FK>>
  date : date
  completed : boolean
  actual_sets : int
  actual_reps : varchar
  weight_used : float
  note : text
  created_at : datetime
}

entity "MEAL_PLANS" as meal_plans {
  * id : int <<PK>>
  --
  client_id : int <<FK>>
  created_by : int <<FK>>
  week : int
  description : text
  created_at : datetime
}

entity "MEAL_ITEMS" as meal_items {
  * id : int <<PK>>
  --
  meal_plan_id : int <<FK>>
  day_of_week : enum
  meal_type : enum
  name : varchar
  calories : int
  protein : float
  carbs : float
  fat : float
  image : varchar
  note : text
}

entity "CHECKINS" as checkins {
  * id : int <<PK>>
  --
  client_id : int <<FK>>
  weight : float
  body_fat : float
  neck : float
  chest : float
  waist : float
  hip : float
  thigh : float
  photos : json
  note : text
  created_at : datetime
}

entity "REVENUE_REPORT" as revenue_report {
  * id : int <<PK>>
  --
  date : date
  total_amount : decimal
  from_contracts : decimal
  from_pt : decimal
  created_at : datetime
}

' RELATIONSHIPS

users ||--o{ clients : "assigned PT"

clients ||--o{ contracts
packages ||--o{ contracts
users ||--o{ contracts : "created by"

contracts ||--o{ contract_payments

clients ||--o{ training_programs
training_programs ||--o{ tp_items
exercises ||--o{ tp_items

' NEW
clients ||--o{ training_logs
tp_items ||--o{ training_logs

clients ||--o{ meal_plans
meal_plans ||--o{ meal_items

clients ||--o{ checkins

@enduml
