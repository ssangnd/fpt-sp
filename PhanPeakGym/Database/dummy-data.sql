-- Dummy Data for Gym Client Management System
-- Aligned with Database/schema.sql (includes all migrations: refresh_tokens, sections, etc.)
--
-- IMPORTANT: Run schema.sql FIRST to create all tables and default exercise_categories/muscle_groups,
-- then run this file.
--
-- Assumes:
-- - exercise_categories: 1=strength, 2=core, 3=cardio, ...
-- - muscle_groups: 1=chest, 2=back, 3=shoulders, ...
-- - training_program_items use section_id + "order" (not program_id/day_of_week)
-- - contract_payments include status (pending/completed/cancelled)

-- ============================================
-- USERS DATA
-- ============================================
INSERT INTO users (id, full_name, email, password, role, avatar, created_at, updated_at) VALUES
(1, 'Admin User', 'admin@gym.com', '$2b$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', 'admin', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Manager User', 'manager@gym.com', '$2b$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', 'manager', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'John Trainer', 'john.trainer@gym.com', '$2b$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', 'pt', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'Sarah Trainer', 'sarah.trainer@gym.com', '$2b$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', 'pt', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'Mike Trainer', 'mike.trainer@gym.com', '$2b$10$rOzJqJqJqJqJqJqJqJqJqOqJqJqJqJqJqJqJqJqJqJqJqJqJqJqJq', 'pt', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- ============================================
-- CLIENTS DATA
-- ============================================
INSERT INTO clients (id, full_name, phone, email, gender, birth_date, avatar, height, weight, body_fat, assigned_pt_id, created_at, updated_at) VALUES
(1, 'Nguyen Van A', '0901234567', 'nguyenvana@email.com', 'male', '1990-05-15', NULL, 175.5, 75.0, 18.5, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Tran Thi B', '0901234568', 'tranthib@email.com', 'female', '1992-08-20', NULL, 165.0, 60.0, 22.0, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'Le Van C', '0901234569', 'levanc@email.com', 'male', '1988-03-10', NULL, 180.0, 85.0, 20.0, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'Pham Thi D', '0901234570', 'phamthid@email.com', 'female', '1995-11-25', NULL, 160.0, 55.0, 24.0, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'Hoang Van E', '0901234571', 'hoangvane@email.com', 'male', '1993-07-12', NULL, 178.0, 80.0, 19.0, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 'Vo Thi F', '0901234572', 'vothif@email.com', 'female', '1991-09-30', NULL, 162.0, 58.0, 21.5, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('clients_id_seq', (SELECT MAX(id) FROM clients));

-- ============================================
-- PACKAGES DATA
-- ============================================
INSERT INTO packages (id, name, duration_days, price, description, created_at, updated_at) VALUES
(1, 'Basic Package', 30, 2000000.00, 'Basic training package for 1 month', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Premium Package', 60, 3500000.00, 'Premium training package for 2 months', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'VIP Package', 90, 4800000.00, 'VIP training package for 3 months with meal plan', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'Monthly Package', 30, 2500000.00, 'Monthly package with personal trainer', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'Quarterly Package', 90, 6500000.00, 'Quarterly package with full support', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('packages_id_seq', (SELECT MAX(id) FROM packages));

-- ============================================
-- CONTRACTS DATA
-- ============================================
INSERT INTO contracts (id, client_id, package_id, start_date, end_date, total_price, payment_status, payment_method, created_by, note, created_at, updated_at) VALUES
(1, 1, 1, '2024-01-01', '2024-01-31', 2000000.00, 'paid', 'bank_transfer', 2, 'First contract', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 2, 2, '2024-01-15', '2024-03-15', 3500000.00, 'paid', 'card', 2, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 3, 3, '2024-02-01', '2024-04-30', 4800000.00, 'partial', 'cash', 2, 'VIP client', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 4, 4, '2024-02-10', '2024-03-10', 2500000.00, 'paid', 'bank_transfer', 2, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 5, 5, '2024-03-01', '2024-05-30', 6500000.00, 'pending', 'bank_transfer', 2, 'Quarterly contract', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 6, 1, '2024-03-15', '2024-04-14', 2000000.00, 'paid', 'card', 2, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('contracts_id_seq', (SELECT MAX(id) FROM contracts));

-- ============================================
-- CONTRACT_PAYMENTS DATA
-- ============================================
INSERT INTO contract_payments (id, contract_id, amount, date, method, status, note) VALUES
(1, 1, 2000000.00, '2024-01-01 10:00:00', 'bank_transfer', 'completed', 'Full payment'),
(2, 2, 3500000.00, '2024-01-15 14:30:00', 'card', 'completed', 'Full payment'),
(3, 3, 2400000.00, '2024-02-01 09:00:00', 'cash', 'completed', 'Partial payment - 50%'),
(4, 3, 2400000.00, '2024-02-15 11:00:00', 'bank_transfer', 'completed', 'Remaining payment'),
(5, 4, 2500000.00, '2024-02-10 16:00:00', 'bank_transfer', 'completed', 'Full payment'),
(6, 6, 2000000.00, '2024-03-15 10:30:00', 'card', 'completed', 'Full payment');

-- Reset sequence
SELECT setval('contract_payments_id_seq', (SELECT MAX(id) FROM contract_payments));

-- ============================================
-- EXERCISES DATA (Updated for new schema)
-- ============================================
-- Note: category_id references exercise_categories (1=strength, 2=core, 3=cardio, etc.)
-- difficulty: 'beginner', 'intermediate', 'advanced'
-- muscle_group column has been removed - use exercise_muscle_groups table instead
INSERT INTO exercises (id, name, category_id, difficulty, images, video, description, created_at, updated_at) VALUES
(1, '{"en": "Bench Press", "vi": "Đẩy ngực"}', 1, 'intermediate', NULL, NULL, '{"en": "Classic chest exercise using barbell", "vi": "Bài tập ngực cổ điển sử dụng tạ đòn"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, '{"en": "Squat", "vi": "Squat"}', 1, 'beginner', NULL, NULL, '{"en": "Fundamental leg exercise", "vi": "Bài tập chân cơ bản"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, '{"en": "Deadlift", "vi": "Deadlift"}', 1, 'advanced', NULL, NULL, '{"en": "Full body compound movement", "vi": "Động tác phức hợp toàn thân"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, '{"en": "Pull-ups", "vi": "Kéo xà"}', 1, 'intermediate', NULL, NULL, '{"en": "Upper body pulling exercise", "vi": "Bài tập kéo phần thân trên"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, '{"en": "Shoulder Press", "vi": "Đẩy vai"}', 1, 'intermediate', NULL, NULL, '{"en": "Overhead pressing movement", "vi": "Động tác đẩy qua đầu"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, '{"en": "Bicep Curls", "vi": "Cuốn tay trước"}', 1, 'beginner', NULL, NULL, '{"en": "Bicep isolation exercise", "vi": "Bài tập cô lập cơ tay trước"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(7, '{"en": "Tricep Dips", "vi": "Nhún tay sau"}', 1, 'intermediate', NULL, NULL, '{"en": "Tricep isolation exercise", "vi": "Bài tập cô lập cơ tay sau"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(8, '{"en": "Leg Press", "vi": "Đạp chân"}', 1, 'beginner', NULL, NULL, '{"en": "Machine leg exercise", "vi": "Bài tập chân bằng máy"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(9, '{"en": "Cable Flyes", "vi": "Ép ngực bằng dây"}', 1, 'intermediate', NULL, NULL, '{"en": "Chest isolation exercise", "vi": "Bài tập cô lập ngực"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(10, '{"en": "Plank", "vi": "Plank"}', 2, 'beginner', NULL, NULL, '{"en": "Core strengthening exercise", "vi": "Bài tập tăng cường sức mạnh cơ bụng"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(11, '{"en": "Running", "vi": "Chạy bộ"}', 3, 'beginner', NULL, NULL, '{"en": "Cardiovascular exercise", "vi": "Bài tập tim mạch"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(12, '{"en": "Burpees", "vi": "Burpees"}', 3, 'intermediate', NULL, NULL, '{"en": "Full body conditioning exercise", "vi": "Bài tập điều hòa toàn thân"}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('exercises_id_seq', (SELECT MAX(id) FROM exercises));

-- ============================================
-- EXERCISE_MUSCLE_GROUPS DATA (Many-to-Many)
-- ============================================
-- Mapping exercises to muscle groups with primary/secondary flags
-- Muscle groups: 1=chest, 2=back, 3=shoulders, 4=biceps, 5=triceps, 6=forearms, 7=abs, 8=obliques, 9=quadriceps, 10=hamstrings, 11=glutes, 12=calves, 13=full_body, 14=lower_back, 15=traps, 16=lats
INSERT INTO exercise_muscle_groups (exercise_id, muscle_group_id, is_primary, created_at) VALUES
-- Bench Press (1) - Primary: Chest, Secondary: Shoulders, Triceps
(1, 1, true, CURRENT_TIMESTAMP),   -- Chest (primary)
(1, 3, false, CURRENT_TIMESTAMP),  -- Shoulders (secondary)
(1, 5, false, CURRENT_TIMESTAMP),   -- Triceps (secondary)
-- Squat (2) - Primary: Quadriceps, Glutes, Secondary: Hamstrings, Lower Back
(2, 9, true, CURRENT_TIMESTAMP),    -- Quadriceps (primary)
(2, 11, true, CURRENT_TIMESTAMP),   -- Glutes (primary)
(2, 10, false, CURRENT_TIMESTAMP), -- Hamstrings (secondary)
(2, 14, false, CURRENT_TIMESTAMP),  -- Lower Back (secondary)
-- Deadlift (3) - Primary: Back, Hamstrings, Glutes, Secondary: Lower Back, Traps
(3, 2, true, CURRENT_TIMESTAMP),    -- Back (primary)
(3, 10, true, CURRENT_TIMESTAMP),   -- Hamstrings (primary)
(3, 11, true, CURRENT_TIMESTAMP),   -- Glutes (primary)
(3, 14, false, CURRENT_TIMESTAMP),  -- Lower Back (secondary)
(3, 15, false, CURRENT_TIMESTAMP),  -- Traps (secondary)
-- Pull-ups (4) - Primary: Back, Lats, Secondary: Biceps
(4, 2, true, CURRENT_TIMESTAMP),    -- Back (primary)
(4, 16, true, CURRENT_TIMESTAMP),   -- Lats (primary)
(4, 4, false, CURRENT_TIMESTAMP),   -- Biceps (secondary)
-- Shoulder Press (5) - Primary: Shoulders, Secondary: Triceps
(5, 3, true, CURRENT_TIMESTAMP),    -- Shoulders (primary)
(5, 5, false, CURRENT_TIMESTAMP),   -- Triceps (secondary)
-- Bicep Curls (6) - Primary: Biceps
(6, 4, true, CURRENT_TIMESTAMP),    -- Biceps (primary)
-- Tricep Dips (7) - Primary: Triceps, Secondary: Shoulders
(7, 5, true, CURRENT_TIMESTAMP),    -- Triceps (primary)
(7, 3, false, CURRENT_TIMESTAMP),   -- Shoulders (secondary)
-- Leg Press (8) - Primary: Quadriceps, Glutes
(8, 9, true, CURRENT_TIMESTAMP),     -- Quadriceps (primary)
(8, 11, false, CURRENT_TIMESTAMP),  -- Glutes (secondary)
-- Cable Flyes (9) - Primary: Chest
(9, 1, true, CURRENT_TIMESTAMP),   -- Chest (primary)
-- Plank (10) - Primary: Abs, Secondary: Obliques
(10, 7, true, CURRENT_TIMESTAMP),   -- Abs (primary)
(10, 8, false, CURRENT_TIMESTAMP),  -- Obliques (secondary)
-- Running (11) - Primary: Full Body (cardio)
(11, 13, true, CURRENT_TIMESTAMP),  -- Full Body (primary)
-- Burpees (12) - Primary: Full Body
(12, 13, true, CURRENT_TIMESTAMP);  -- Full Body (primary)

-- ============================================
-- TRAINING_PROGRAMS DATA
-- ============================================
INSERT INTO training_programs (id, client_id, created_by, week, description, created_at, updated_at) VALUES
(1, 1, 3, 1, 'Beginner program for client 1', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 1, 3, 2, 'Week 2 program for client 1', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 2, 3, 1, 'Weight loss program for client 2', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 3, 4, 1, 'Muscle building program for client 3', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 4, 4, 1, 'Toning program for client 4', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 5, 5, 1, 'Strength program for client 5', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('training_programs_id_seq', (SELECT MAX(id) FROM training_programs));

-- ============================================
-- TRAINING_PROGRAM_SECTIONS DATA
-- ============================================
-- Sections group exercises by day within each program (schema: program -> sections -> items)
INSERT INTO training_program_sections (id, program_id, section_name, day_of_week, section_order) VALUES
-- Program 1 (Client 1, Week 1): Monday, Wednesday, Friday
(1, 1, 'Day 1', 'monday', 0),
(2, 1, 'Day 2', 'wednesday', 1),
(3, 1, 'Day 3', 'friday', 2),
-- Program 2 (Client 1, Week 2)
(4, 2, 'Day 1', 'monday', 0),
-- Program 3 (Client 2)
(5, 3, 'Day 1', 'monday', 0),
(6, 3, 'Day 2', 'wednesday', 1),
(7, 3, 'Day 3', 'friday', 2),
-- Program 4 (Client 3)
(8, 4, 'Day 1', 'monday', 0),
(9, 4, 'Day 2', 'wednesday', 1),
(10, 4, 'Day 3', 'friday', 2);

-- Reset sequence
SELECT setval('training_program_sections_id_seq', (SELECT MAX(id) FROM training_program_sections));

-- ============================================
-- TRAINING_PROGRAM_ITEMS DATA
-- ============================================
-- Items belong to sections (section_id, "order"); schema has no program_id/day_of_week on items
INSERT INTO training_program_items (id, section_id, exercise_id, "order", sets, reps, rest_seconds) VALUES
-- Program 1 - Section 1 (Monday)
(1, 1, 1, 1, 3, '10-12', 60),
(2, 1, 2, 2, 3, '12-15', 90),
(3, 1, 6, 3, 3, '12-15', 45),
-- Program 1 - Section 2 (Wednesday)
(4, 2, 4, 1, 3, '8-10', 60),
(5, 2, 5, 2, 3, '10-12', 60),
(6, 2, 7, 3, 3, '12-15', 45),
-- Program 1 - Section 3 (Friday)
(7, 3, 2, 1, 4, '10-12', 90),
(8, 3, 3, 2, 3, '8-10', 120),
(9, 3, 10, 3, 3, '60 seconds', 60),
-- Program 2 - Section 4 (Monday)
(10, 4, 1, 1, 4, '8-10', 60),
(11, 4, 2, 2, 4, '10-12', 90),
(12, 4, 9, 3, 3, '12-15', 45),
-- Program 3 - Section 5 (Monday)
(13, 5, 11, 1, 1, '30 minutes', 0),
(14, 5, 12, 2, 3, '15-20', 60),
-- Program 3 - Section 6 (Wednesday)
(15, 6, 2, 1, 3, '15-20', 90),
(16, 6, 8, 2, 3, '15-20', 60),
-- Program 3 - Section 7 (Friday)
(17, 7, 11, 1, 1, '30 minutes', 0),
(18, 7, 10, 2, 3, '45 seconds', 60),
-- Program 4 - Section 8 (Monday)
(19, 8, 1, 1, 5, '6-8', 90),
(20, 8, 3, 2, 5, '5-6', 120),
-- Program 4 - Section 9 (Wednesday)
(21, 9, 4, 1, 4, '8-10', 90),
(22, 9, 5, 2, 4, '8-10', 90),
-- Program 4 - Section 10 (Friday)
(23, 10, 2, 1, 5, '8-10', 120),
(24, 10, 8, 2, 4, '10-12', 90);

-- Reset sequence
SELECT setval('training_program_items_id_seq', (SELECT MAX(id) FROM training_program_items));

-- ============================================
-- TRAINING_LOGS DATA
-- ============================================
INSERT INTO training_logs (id, client_id, program_item_id, date, completed, actual_sets, actual_reps, weight_used, note, created_at) VALUES
(1, 1, 1, '2024-01-01', true, 3, '10, 10, 10', 60.0, 'Good form', CURRENT_TIMESTAMP),
(2, 1, 2, '2024-01-01', true, 3, '12, 12, 12', 80.0, NULL, CURRENT_TIMESTAMP),
(3, 1, 3, '2024-01-01', true, 3, '12, 12, 12', 10.0, NULL, CURRENT_TIMESTAMP),
(4, 1, 4, '2024-01-03', true, 3, '8, 8, 7', 0.0, 'Body weight', CURRENT_TIMESTAMP),
(5, 1, 5, '2024-01-03', true, 3, '10, 10, 10', 30.0, NULL, CURRENT_TIMESTAMP),
(6, 2, 13, '2024-01-15', true, 1, '30 minutes', 0.0, 'Treadmill', CURRENT_TIMESTAMP),
(7, 2, 14, '2024-01-15', true, 3, '15, 15, 15', 0.0, NULL, CURRENT_TIMESTAMP),
(8, 3, 19, '2024-02-01', true, 5, '6, 6, 6, 6, 6', 100.0, 'PR!', CURRENT_TIMESTAMP),
(9, 3, 20, '2024-02-01', true, 5, '5, 5, 5, 5, 5', 140.0, 'Strong', CURRENT_TIMESTAMP),
(10, 1, 1, '2024-01-08', true, 4, '10, 10, 10, 10', 65.0, 'Increased weight', CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('training_logs_id_seq', (SELECT MAX(id) FROM training_logs));

-- ============================================
-- MEAL_PLANS DATA
-- ============================================
INSERT INTO meal_plans (id, client_id, created_by, week, description, created_at) VALUES
(1, 1, 3, 1, 'High protein meal plan for muscle building', CURRENT_TIMESTAMP),
(2, 2, 3, 1, 'Calorie deficit meal plan for weight loss', CURRENT_TIMESTAMP),
(3, 3, 4, 1, 'High calorie meal plan for bulking', CURRENT_TIMESTAMP),
(4, 4, 4, 1, 'Balanced meal plan for toning', CURRENT_TIMESTAMP),
(5, 5, 5, 1, 'Clean eating meal plan', CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('meal_plans_id_seq', (SELECT MAX(id) FROM meal_plans));

-- ============================================
-- MEAL_ITEMS DATA
-- ============================================
INSERT INTO meal_items (id, meal_plan_id, day_of_week, meal_type, name, calories, protein, carbs, fat, image, note) VALUES
-- Meal Plan 1 - Monday
(1, 1, 'monday', 'breakfast', 'Oatmeal with eggs', 450, 25.0, 50.0, 15.0, NULL, NULL),
(2, 1, 'monday', 'lunch', 'Grilled chicken with rice', 600, 50.0, 60.0, 15.0, NULL, NULL),
(3, 1, 'monday', 'dinner', 'Salmon with sweet potato', 550, 45.0, 55.0, 18.0, NULL, NULL),
(4, 1, 'monday', 'snack', 'Protein shake', 200, 30.0, 10.0, 2.0, NULL, NULL),
-- Meal Plan 1 - Tuesday
(5, 1, 'tuesday', 'breakfast', 'Greek yogurt with berries', 350, 25.0, 40.0, 10.0, NULL, NULL),
(6, 1, 'tuesday', 'lunch', 'Beef stir fry with vegetables', 650, 55.0, 45.0, 25.0, NULL, NULL),
(7, 1, 'tuesday', 'dinner', 'Turkey breast with quinoa', 580, 50.0, 50.0, 16.0, NULL, NULL),
-- Meal Plan 2 - Monday (Weight Loss)
(8, 2, 'monday', 'breakfast', 'Green smoothie', 250, 15.0, 30.0, 8.0, NULL, NULL),
(9, 2, 'monday', 'lunch', 'Grilled chicken salad', 400, 35.0, 20.0, 18.0, NULL, NULL),
(10, 2, 'monday', 'dinner', 'Baked fish with vegetables', 350, 30.0, 25.0, 12.0, NULL, NULL),
(11, 2, 'monday', 'snack', 'Apple with almond butter', 200, 5.0, 25.0, 10.0, NULL, NULL),
-- Meal Plan 3 - Monday (Bulking)
(12, 3, 'monday', 'breakfast', 'Pancakes with eggs and bacon', 750, 35.0, 80.0, 30.0, NULL, NULL),
(13, 3, 'monday', 'lunch', 'Beef burger with fries', 900, 50.0, 90.0, 40.0, NULL, NULL),
(14, 3, 'monday', 'dinner', 'Steak with mashed potatoes', 850, 60.0, 70.0, 35.0, NULL, NULL),
(15, 3, 'monday', 'snack', 'Protein bar', 300, 20.0, 30.0, 10.0, NULL, NULL);

-- Reset sequence
SELECT setval('meal_items_id_seq', (SELECT MAX(id) FROM meal_items));

-- ============================================
-- CHECKINS DATA
-- ============================================
INSERT INTO checkins (id, client_id, weight, body_fat, neck, chest, waist, hip, thigh, photos, note, created_at) VALUES
(1, 1, 75.0, 18.5, 38.0, 105.0, 85.0, 95.0, 58.0, NULL, 'Initial check-in', '2024-01-01 08:00:00'),
(2, 1, 74.5, 18.0, 38.0, 106.0, 84.0, 94.5, 58.5, NULL, 'Progress after 2 weeks', '2024-01-15 08:00:00'),
(3, 1, 74.0, 17.5, 38.5, 107.0, 83.0, 94.0, 59.0, NULL, 'Great progress!', '2024-02-01 08:00:00'),
(4, 2, 60.0, 22.0, 32.0, 90.0, 75.0, 95.0, 55.0, NULL, 'Initial check-in', '2024-01-15 09:00:00'),
(5, 2, 59.5, 21.5, 32.0, 90.0, 74.0, 94.5, 55.0, NULL, 'Weight loss progress', '2024-02-01 09:00:00'),
(6, 3, 85.0, 20.0, 42.0, 115.0, 95.0, 105.0, 65.0, NULL, 'Initial check-in', '2024-02-01 10:00:00'),
(7, 3, 86.5, 19.5, 42.5, 117.0, 96.0, 106.0, 66.0, NULL, 'Muscle gain', '2024-03-01 10:00:00'),
(8, 4, 55.0, 24.0, 30.0, 85.0, 70.0, 90.0, 52.0, NULL, 'Initial check-in', '2024-02-10 08:00:00'),
(9, 5, 80.0, 19.0, 40.0, 110.0, 88.0, 100.0, 62.0, NULL, 'Initial check-in', '2024-03-01 11:00:00');

-- Reset sequence
SELECT setval('checkins_id_seq', (SELECT MAX(id) FROM checkins));

-- ============================================
-- REVENUE_REPORT DATA
-- ============================================
INSERT INTO revenue_report (id, date, total_amount, from_contracts, from_pt, created_at) VALUES
(1, '2024-01-01', 2000000.00, 2000000.00, 0.00, CURRENT_TIMESTAMP),
(2, '2024-01-15', 3500000.00, 3500000.00, 0.00, CURRENT_TIMESTAMP),
(3, '2024-02-01', 4800000.00, 4800000.00, 0.00, CURRENT_TIMESTAMP),
(4, '2024-02-10', 2500000.00, 2500000.00, 0.00, CURRENT_TIMESTAMP),
(5, '2024-02-15', 2400000.00, 2400000.00, 0.00, CURRENT_TIMESTAMP),
(6, '2024-03-01', 0.00, 0.00, 0.00, CURRENT_TIMESTAMP),
(7, '2024-03-15', 2000000.00, 2000000.00, 0.00, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('revenue_report_id_seq', (SELECT MAX(id) FROM revenue_report));

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Uncomment to verify data insertion:
-- SELECT COUNT(*) as users_count FROM users;
-- SELECT COUNT(*) as clients_count FROM clients;
-- SELECT COUNT(*) as packages_count FROM packages;
-- SELECT COUNT(*) as contracts_count FROM contracts;
-- SELECT COUNT(*) as payments_count FROM contract_payments;
-- SELECT COUNT(*) as exercises_count FROM exercises;
-- SELECT COUNT(*) as programs_count FROM training_programs;
-- SELECT COUNT(*) as program_items_count FROM training_program_items;
-- SELECT COUNT(*) as logs_count FROM training_logs;
-- SELECT COUNT(*) as meal_plans_count FROM meal_plans;
-- SELECT COUNT(*) as meal_items_count FROM meal_items;
-- SELECT COUNT(*) as checkins_count FROM checkins;
-- SELECT COUNT(*) as revenue_reports_count FROM revenue_report;

