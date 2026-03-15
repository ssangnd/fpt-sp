-- ============================================
-- DUMMY DATA FOR TRAINING PROGRAM TEMPLATES
-- ============================================
-- This script creates sample training program templates
-- Run this after running schema.sql and migration scripts
-- ============================================

-- ============================================
-- TRAINING_PROGRAM_TEMPLATES DATA
-- ============================================
INSERT INTO training_program_templates (id, name, description, week, created_by, is_active, created_at, updated_at) VALUES
(1, 'Week 1 - Beginner Program', 'Comprehensive beginner training program for week 1', 1, 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Week 2 - Intermediate Program', 'Intermediate level training program for week 2', 2, 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'Week 1 - NPI COACHING NATTY PHAN ANH', 'Week 1 comprehensive training program', 1, 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('training_program_templates_id_seq', (SELECT MAX(id) FROM training_program_templates));

-- ============================================
-- TRAINING_PROGRAM_TEMPLATE_SECTIONS DATA
-- ============================================
-- Template 1: Week 1 - Beginner Program
INSERT INTO training_program_template_sections (id, template_id, section_name, day_of_week, section_order, created_at) VALUES
-- Template 1 Sections
(1, 1, 'Full Body Workout', 'monday', 1, CURRENT_TIMESTAMP),
(2, 1, 'Upper Body', 'wednesday', 2, CURRENT_TIMESTAMP),
(3, 1, 'Lower Body', 'friday', 3, CURRENT_TIMESTAMP),

-- Template 2 Sections
(4, 2, 'Push Day', 'monday', 1, CURRENT_TIMESTAMP),
(5, 2, 'Pull Day', 'tuesday', 2, CURRENT_TIMESTAMP),
(6, 2, 'Leg Day', 'wednesday', 3, CURRENT_TIMESTAMP),

-- Template 3: Week 1 - NPI COACHING (Based on the image)
(7, 3, 'ARMS + ABS + CALFS', 'monday', 1, CURRENT_TIMESTAMP),
(8, 3, 'Push + Pull', 'tuesday', 2, CURRENT_TIMESTAMP),
(9, 3, 'Glute and Hamstring', 'wednesday', 3, CURRENT_TIMESTAMP),
(10, 3, 'PUSH', 'thursday', 4, CURRENT_TIMESTAMP),
(11, 3, 'LEG and TRAP', 'friday', 5, CURRENT_TIMESTAMP),
(12, 3, 'OFF DAY', 'saturday', 6, CURRENT_TIMESTAMP);

-- Reset sequence
SELECT setval('training_program_template_sections_id_seq', (SELECT MAX(id) FROM training_program_template_sections));

-- ============================================
-- TRAINING_PROGRAM_TEMPLATE_ITEMS DATA
-- ============================================
-- Template 1: Week 1 - Beginner Program - Section 1 (Full Body Workout)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(1, 1, 1, 1, 3, '10-12', 7, 3, '2.0.1.0', NULL, 60),
(2, 1, 2, 2, 3, '12-15', 7, 3, '2.0.1.0', NULL, 60),
(3, 1, 3, 3, 3, '8-10', 7, 3, '2.0.1.0', NULL, 90);

-- Template 1: Section 2 (Upper Body)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(4, 2, 1, 1, 3, '10-12', 8, 2, '2.0.1.0', NULL, 60),
(5, 2, 4, 2, 3, '10-12', 8, 2, '2.0.1.0', NULL, 60),
(6, 2, 5, 3, 3, '12-15', 7, 3, '2.0.1.0', NULL, 45);

-- Template 1: Section 3 (Lower Body)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(7, 3, 2, 1, 3, '12-15', 8, 2, '2.0.1.0', NULL, 60),
(8, 3, 6, 2, 3, '10-12', 8, 2, '2.0.1.0', NULL, 60),
(9, 3, 7, 3, 3, '12-15', 7, 3, '2.0.1.0', NULL, 45);

-- Template 3: Week 1 - NPI COACHING - Section 7 (ARMS + ABS + CALFS)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(10, 7, 1, 1, 2, '10-12', 9, 1, '2.0.1.0', 'Single', 60),
(11, 7, 2, 2, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(12, 7, 1, 3, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(13, 7, 2, 4, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(14, 7, 6, 5, 3, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(15, 7, 7, 6, 3, '10-12', 9, 1, '2.0.1.0', 'Single', 60),
(16, 7, 8, 7, 3, '10-12', 9, 1, '2.0.1.0', NULL, 60);

-- Template 3: Section 8 (Push + Pull)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(17, 8, 1, 1, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(18, 8, 3, 2, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(19, 8, 4, 3, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(20, 8, 5, 4, 2, '10-12', 9, 1, '2.0.1.0', 'Widehand', 60),
(21, 8, 1, 5, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(22, 8, 2, 6, 2, '10-12', 9, 1, '2.0.1.0', 'Cable', 60),
(23, 8, 1, 7, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60);

-- Template 3: Section 9 (Glute and Hamstring)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(24, 9, 2, 1, 2, '10-12', 9, 1, '2.0.1.0', 'Lying', 60),
(25, 9, 3, 2, 2, '6-8', 9, 1, '2.0.1.0', 'Dumbell', 60),
(26, 9, 6, 3, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(27, 9, 7, 4, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(28, 9, 2, 5, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(29, 9, 8, 6, 3, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(30, 9, 8, 7, 3, '10-12', 9, 1, '2.0.1.0', NULL, 60);

-- Template 3: Section 10 (PUSH)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(31, 10, 1, 1, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(32, 10, 1, 2, 2, '8-10', 9, 1, '2.0.1.0', NULL, 60),
(33, 10, 4, 3, 2, '8-10', 9, 1, '2.0.1.0', NULL, 60),
(34, 10, 2, 4, 3, '12-15', 9, 1, '2.0.1.0', 'Single', 60),
(35, 10, 2, 5, 3, '12-15', 9, 1, '2.0.1.0', 'SP Incline', 60),
(36, 10, 2, 6, 3, '12-15', 9, 1, '2.0.1.0', 'Single', 60),
(37, 10, 1, 7, 2, '8-10', 9, 1, '2.0.1.0', NULL, 60);

-- Template 3: Section 11 (LEG and TRAP)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(38, 11, 2, 1, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(39, 11, 3, 2, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(40, 11, 6, 3, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(41, 11, 3, 4, 2, '8-10', 9, 1, '2.0.1.0', NULL, 60),
(42, 11, 1, 5, 2, '8-10', 9, 1, '2.0.1.0', 'Single', 60),
(43, 11, 5, 6, 3, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(44, 11, 7, 7, 3, '12-15', 9, 1, '2.0.1.0', 'Single', 60);

-- Template 3: Section 12 (OFF DAY)
INSERT INTO training_program_template_items (id, template_section_id, exercise_id, "order", sets, reps, rpe, rir, tempo, note, rest_seconds) VALUES
(45, 12, 6, 1, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(46, 12, 7, 2, 2, '6-8', 9, 1, '2.0.1.0', NULL, 60),
(47, 12, 8, 3, 2, '10-12', 9, 1, '2.0.1.0', NULL, 60),
(48, 12, 8, 4, 2, '8-10', 9, 1, '2.0.1.0', NULL, 60);

-- Reset sequence
SELECT setval('training_program_template_items_id_seq', (SELECT MAX(id) FROM training_program_template_items));

-- ============================================
-- NOTES
-- ============================================
-- 1. Make sure exercises with IDs 1-12 exist in the exercises table
-- 2. Adjust exercise_id values based on your actual exercise data
-- 3. Template 3 (Week 1 - NPI COACHING) is based on the workout plan image
-- 4. You can clone these templates to create programs for clients using:
--    POST /training-programs/templates/{template_id}/clone
--
-- Example usage:
--   docker exec -i gym-postgres-dev psql -U admin -d gym_dev < Database/dummy-data-templates.sql
--
-- After running this script, you can:
--   1. View templates: GET /training-programs/templates
--   2. Clone template for client: POST /training-programs/templates/3/clone
--      {
--        "client_id": 1,
--        "created_by": 1,
--        "week": 1
--      }

