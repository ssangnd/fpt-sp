-- PostgreSQL Database Schema
-- Generated from ERD.md

-- Drop existing tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS revenue_report CASCADE;
DROP TABLE IF EXISTS checkins CASCADE;
DROP TABLE IF EXISTS meal_items CASCADE;
DROP TABLE IF EXISTS meal_plans CASCADE;
DROP TABLE IF EXISTS training_logs CASCADE;
DROP TABLE IF EXISTS training_program_items CASCADE;
DROP TABLE IF EXISTS training_program_sections CASCADE;
DROP TABLE IF EXISTS training_programs CASCADE;
DROP TABLE IF EXISTS training_program_template_items CASCADE;
DROP TABLE IF EXISTS training_program_template_sections CASCADE;
DROP TABLE IF EXISTS training_program_templates CASCADE;
DROP TABLE IF EXISTS exercise_muscle_groups CASCADE;
DROP TABLE IF EXISTS muscle_groups CASCADE;
DROP TABLE IF EXISTS exercise_categories CASCADE;
DROP TABLE IF EXISTS exercises CASCADE;
DROP TABLE IF EXISTS contract_payments CASCADE;
DROP TABLE IF EXISTS contracts CASCADE;
DROP TABLE IF EXISTS refresh_tokens CASCADE;
DROP TABLE IF EXISTS packages CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop existing types if they exist
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS gender_type CASCADE;
DROP TYPE IF EXISTS payment_status_type CASCADE;
DROP TYPE IF EXISTS payment_method_type CASCADE;
DROP TYPE IF EXISTS payment_record_status_type CASCADE;
DROP TYPE IF EXISTS day_of_week_type CASCADE;
DROP TYPE IF EXISTS meal_type_enum CASCADE;
DROP TYPE IF EXISTS exercise_difficulty_level CASCADE;

-- Enable unaccent extension for Vietnamese search support
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Create function to remove Vietnamese diacritics
CREATE OR REPLACE FUNCTION unaccent_vietnamese(text)
RETURNS text AS $$
BEGIN
  RETURN unaccent('unaccent', $1);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'pt');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');
CREATE TYPE payment_status_type AS ENUM ('pending', 'paid', 'partial', 'overdue');
CREATE TYPE payment_method_type AS ENUM ('cash', 'card', 'bank_transfer', 'other');
CREATE TYPE payment_record_status_type AS ENUM ('pending', 'completed', 'cancelled');
CREATE TYPE day_of_week_type AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
CREATE TYPE meal_type_enum AS ENUM ('breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout');
CREATE TYPE exercise_difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'pt',
    avatar VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- REFRESH_TOKENS TABLE (JWT refresh tokens)
-- ============================================
CREATE TABLE refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CLIENTS TABLE
-- ============================================
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    gender gender_type,
    birth_date DATE,
    avatar VARCHAR(500),
    height FLOAT,
    weight FLOAT,
    body_fat FLOAT,
    assigned_pt_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PACKAGES TABLE
-- ============================================
CREATE TABLE packages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    duration_days INTEGER NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CONTRACTS TABLE
-- ============================================
CREATE TABLE contracts (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    payment_status payment_status_type DEFAULT 'pending',
    payment_method payment_method_type,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

-- ============================================
-- CONTRACT_PAYMENTS TABLE
-- ============================================
CREATE TABLE contract_payments (
    id SERIAL PRIMARY KEY,
    contract_id INTEGER NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    method payment_method_type NOT NULL,
    status payment_record_status_type DEFAULT 'pending',
    image VARCHAR(500),
    note VARCHAR(500)
);

-- ============================================
-- EXERCISE CATEGORIES TABLE
-- ============================================
CREATE TABLE exercise_categories (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name JSONB NOT NULL,
    icon VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- MUSCLE GROUPS TABLE
-- ============================================
CREATE TABLE muscle_groups (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name JSONB NOT NULL,
    icon VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- EXERCISES TABLE
-- ============================================
CREATE TABLE exercises (
    id SERIAL PRIMARY KEY,
    name JSONB NOT NULL,
    category_id INTEGER REFERENCES exercise_categories(id) ON DELETE SET NULL,
    difficulty exercise_difficulty_level,
    images JSONB,
    video VARCHAR(500),
    description JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- EXERCISE_MUSCLE_GROUPS TABLE (Many-to-Many)
-- ============================================
CREATE TABLE exercise_muscle_groups (
    id SERIAL PRIMARY KEY,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    muscle_group_id INTEGER NOT NULL REFERENCES muscle_groups(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(exercise_id, muscle_group_id)
);

-- ============================================
-- TRAINING_PROGRAM_TEMPLATES TABLE
-- ============================================
CREATE TABLE training_program_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    week INTEGER NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TRAINING_PROGRAM_TEMPLATE_SECTIONS TABLE
-- ============================================
CREATE TABLE training_program_template_sections (
    id SERIAL PRIMARY KEY,
    template_id INTEGER NOT NULL REFERENCES training_program_templates(id) ON DELETE CASCADE,
    section_name VARCHAR(200) NOT NULL,
    day_of_week day_of_week_type NOT NULL,
    section_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TRAINING_PROGRAM_TEMPLATE_ITEMS TABLE
-- ============================================
CREATE TABLE training_program_template_items (
    id SERIAL PRIMARY KEY,
    template_section_id INTEGER NOT NULL REFERENCES training_program_template_sections(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    "order" INTEGER NOT NULL,
    sets INTEGER NOT NULL CHECK (sets > 0),
    reps VARCHAR(50) NOT NULL,
    rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10),
    rir INTEGER,
    tempo VARCHAR(20),
    note TEXT,
    rest_seconds INTEGER DEFAULT 60 CHECK (rest_seconds >= 0)
);

-- ============================================
-- TRAINING_PROGRAMS TABLE
-- ============================================
CREATE TABLE training_programs (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    template_id INTEGER REFERENCES training_program_templates(id) ON DELETE SET NULL,
    week INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TRAINING_PROGRAM_SECTIONS TABLE
-- ============================================
CREATE TABLE training_program_sections (
    id SERIAL PRIMARY KEY,
    program_id INTEGER NOT NULL REFERENCES training_programs(id) ON DELETE CASCADE,
    section_name VARCHAR(200) NOT NULL,
    day_of_week day_of_week_type NOT NULL,
    section_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TRAINING_PROGRAM_ITEMS TABLE
-- ============================================
CREATE TABLE training_program_items (
    id SERIAL PRIMARY KEY,
    section_id INTEGER NOT NULL REFERENCES training_program_sections(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    "order" INTEGER NOT NULL,
    sets INTEGER NOT NULL CHECK (sets > 0),
    reps VARCHAR(50) NOT NULL,
    rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10),
    rir INTEGER,
    tempo VARCHAR(20),
    note TEXT,
    rest_seconds INTEGER DEFAULT 60 CHECK (rest_seconds >= 0)
);

-- ============================================
-- TRAINING_LOGS TABLE
-- ============================================
CREATE TABLE training_logs (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    program_item_id INTEGER NOT NULL REFERENCES training_program_items(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    completed BOOLEAN DEFAULT FALSE,
    actual_sets INTEGER CHECK (actual_sets >= 0),
    actual_reps VARCHAR(50),
    weight_used FLOAT CHECK (weight_used >= 0),
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- MEAL_PLANS TABLE
-- ============================================
CREATE TABLE meal_plans (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    week INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- MEAL_ITEMS TABLE
-- ============================================
CREATE TABLE meal_items (
    id SERIAL PRIMARY KEY,
    meal_plan_id INTEGER NOT NULL REFERENCES meal_plans(id) ON DELETE CASCADE,
    day_of_week day_of_week_type NOT NULL,
    meal_type meal_type_enum NOT NULL,
    name VARCHAR(255) NOT NULL,
    serving VARCHAR(100),
    time TIME,
    calories INTEGER CHECK (calories >= 0),
    protein FLOAT CHECK (protein >= 0),
    carbs FLOAT CHECK (carbs >= 0),
    fat FLOAT CHECK (fat >= 0),
    sodium FLOAT CHECK (sodium >= 0),
    image VARCHAR(500),
    note TEXT
);

-- ============================================
-- CHECKINS TABLE
-- ============================================
CREATE TABLE checkins (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    weight FLOAT CHECK (weight >= 0),
    body_fat FLOAT CHECK (body_fat >= 0 AND body_fat <= 100),
    neck FLOAT CHECK (neck >= 0),
    chest FLOAT CHECK (chest >= 0),
    waist FLOAT CHECK (waist >= 0),
    hip FLOAT CHECK (hip >= 0),
    thigh FLOAT CHECK (thigh >= 0),
    photos JSONB,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- REVENUE_REPORT TABLE
-- ============================================
CREATE TABLE revenue_report (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL UNIQUE,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    from_contracts DECIMAL(10, 2) NOT NULL DEFAULT 0,
    from_pt DECIMAL(10, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES for better query performance
-- ============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Refresh tokens indexes
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_is_active ON refresh_tokens(is_active);

-- Clients indexes
CREATE INDEX idx_clients_assigned_pt ON clients(assigned_pt_id);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_full_name_unaccent ON clients (unaccent_vietnamese(LOWER(full_name)));
CREATE INDEX idx_clients_email_unaccent ON clients (unaccent_vietnamese(LOWER(email)));
CREATE INDEX idx_clients_phone ON clients(phone) WHERE phone IS NOT NULL;

-- Contracts indexes
CREATE INDEX idx_contracts_client_id ON contracts(client_id);
CREATE INDEX idx_contracts_package_id ON contracts(package_id);
CREATE INDEX idx_contracts_created_by ON contracts(created_by);
CREATE INDEX idx_contracts_payment_status ON contracts(payment_status);
CREATE INDEX idx_contracts_dates ON contracts(start_date, end_date);

-- Contract payments indexes
CREATE INDEX idx_contract_payments_contract_id ON contract_payments(contract_id);
CREATE INDEX idx_contract_payments_date ON contract_payments(date);

-- Training program templates indexes
CREATE INDEX idx_tp_templates_created_by ON training_program_templates(created_by);
CREATE INDEX idx_tp_templates_active ON training_program_templates(is_active);

-- Training program template sections indexes
CREATE INDEX idx_tp_template_sections_template_id ON training_program_template_sections(template_id);
CREATE INDEX idx_tp_template_sections_day_of_week ON training_program_template_sections(day_of_week);

-- Training program template items indexes
CREATE INDEX idx_tp_template_items_section_id ON training_program_template_items(template_section_id);
CREATE INDEX idx_tp_template_items_order ON training_program_template_items(template_section_id, "order");

-- Training programs indexes
CREATE INDEX idx_training_programs_client_id ON training_programs(client_id);
CREATE INDEX idx_training_programs_created_by ON training_programs(created_by);
CREATE INDEX idx_training_programs_template_id ON training_programs(template_id);

-- Training program sections indexes
CREATE INDEX idx_tp_sections_program_id ON training_program_sections(program_id);
CREATE INDEX idx_tp_sections_day_of_week ON training_program_sections(day_of_week);

-- Exercise categories indexes
CREATE INDEX idx_exercise_categories_code ON exercise_categories(code);

-- Muscle groups indexes
CREATE INDEX idx_muscle_groups_code ON muscle_groups(code);

-- Exercises indexes
CREATE INDEX idx_exercises_category_id ON exercises(category_id);
CREATE INDEX idx_exercises_difficulty ON exercises(difficulty);

-- Exercise muscle groups indexes
CREATE INDEX idx_exercise_muscle_groups_exercise_id ON exercise_muscle_groups(exercise_id);
CREATE INDEX idx_exercise_muscle_groups_muscle_group_id ON exercise_muscle_groups(muscle_group_id);
CREATE INDEX idx_exercise_muscle_groups_primary ON exercise_muscle_groups(exercise_id, is_primary) WHERE is_primary = TRUE;

-- Training program items indexes
CREATE INDEX idx_tp_items_section_id ON training_program_items(section_id);
CREATE INDEX idx_tp_items_exercise_id ON training_program_items(exercise_id);
CREATE INDEX idx_tp_items_order ON training_program_items(section_id, "order");

-- Training logs indexes
CREATE INDEX idx_training_logs_client_id ON training_logs(client_id);
CREATE INDEX idx_training_logs_program_item_id ON training_logs(program_item_id);
CREATE INDEX idx_training_logs_date ON training_logs(date);

-- Meal plans indexes
CREATE INDEX idx_meal_plans_client_id ON meal_plans(client_id);
CREATE INDEX idx_meal_plans_created_by ON meal_plans(created_by);

-- Meal items indexes
CREATE INDEX idx_meal_items_meal_plan_id ON meal_items(meal_plan_id);
CREATE INDEX idx_meal_items_day_of_week ON meal_items(day_of_week);

-- Checkins indexes
CREATE INDEX idx_checkins_client_id ON checkins(client_id);
CREATE INDEX idx_checkins_created_at ON checkins(created_at);

-- Revenue report indexes
CREATE INDEX idx_revenue_report_date ON revenue_report(date);

-- ============================================
-- TRIGGERS for updated_at timestamps
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_packages_updated_at BEFORE UPDATE ON packages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_training_programs_updated_at BEFORE UPDATE ON training_programs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exercise_categories_updated_at BEFORE UPDATE ON exercise_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_muscle_groups_updated_at BEFORE UPDATE ON muscle_groups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_training_program_templates_updated_at BEFORE UPDATE ON training_program_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMMENTS for documentation
-- ============================================

COMMENT ON TABLE users IS 'System users including admins, managers, and personal trainers';
COMMENT ON TABLE refresh_tokens IS 'Stores refresh tokens for JWT authentication';
COMMENT ON COLUMN refresh_tokens.token IS 'Unique refresh token string';
COMMENT ON COLUMN refresh_tokens.expires_at IS 'Token expiration timestamp';
COMMENT ON COLUMN refresh_tokens.is_active IS 'Whether the token is still active';
COMMENT ON TABLE clients IS 'Client information and assigned personal trainer';
COMMENT ON TABLE packages IS 'Training packages available for purchase';
COMMENT ON TABLE contracts IS 'Contracts between clients and gym for packages';
COMMENT ON TABLE contract_payments IS 'Payment records for contracts';
COMMENT ON TABLE exercise_categories IS 'Exercise categories with multi-language support (strength, core, cardio, etc.)';
COMMENT ON TABLE muscle_groups IS 'Muscle groups with multi-language support (chest, back, legs, etc.)';
COMMENT ON TABLE exercises IS 'Exercise library with instructions';
COMMENT ON TABLE exercise_muscle_groups IS 'Many-to-many relationship between exercises and muscle groups';
COMMENT ON COLUMN exercises.images IS 'Array of exercise images in JSONB format: [{"url": "https://...", "order": 1, "caption": "optional"}]';
COMMENT ON TABLE training_program_templates IS 'Reusable training program templates that can be assigned to multiple clients';
COMMENT ON TABLE training_program_template_sections IS 'Sections within a template';
COMMENT ON TABLE training_program_template_items IS 'Exercise items within a template section';
COMMENT ON TABLE training_programs IS 'Training programs assigned to clients (can be created from templates)';
COMMENT ON COLUMN training_programs.template_id IS 'Reference to the template this program was created from (if any)';
COMMENT ON TABLE training_program_sections IS 'Training program sections (e.g., "ARMS + ABS + CALFS", "Push + Pull")';
COMMENT ON COLUMN training_program_sections.section_name IS 'Name of the training section';
COMMENT ON COLUMN training_program_sections.section_order IS 'Order of section within the week';
COMMENT ON TABLE training_program_items IS 'Individual exercises within training programs';
COMMENT ON COLUMN training_program_items."order" IS 'Order of exercise within the section';
COMMENT ON COLUMN training_program_items.rpe IS 'Rate of Perceived Exertion (1-10)';
COMMENT ON COLUMN training_program_items.rir IS 'Reps In Reserve';
COMMENT ON COLUMN training_program_items.tempo IS 'Exercise tempo (e.g., "2.0.1.0")';
COMMENT ON COLUMN training_program_items.note IS 'Additional notes for the exercise';

-- ============================================
-- INSERT DEFAULT DATA
-- ============================================

-- Insert default exercise categories
INSERT INTO exercise_categories (code, name) VALUES
    ('strength', '{"en": "Strength", "vi": "Sức mạnh"}'),
    ('core', '{"en": "Core", "vi": "Cốt lõi"}'),
    ('cardio', '{"en": "Cardio", "vi": "Tim mạch"}'),
    ('flexibility', '{"en": "Flexibility", "vi": "Linh hoạt"}'),
    ('balance', '{"en": "Balance", "vi": "Cân bằng"}'),
    ('endurance', '{"en": "Endurance", "vi": "Sức bền"}'),
    ('plyometric', '{"en": "Plyometric", "vi": "Plyometric"}'),
    ('mobility', '{"en": "Mobility", "vi": "Di động"}');

-- Insert default muscle groups
INSERT INTO muscle_groups (code, name) VALUES
    ('chest', '{"en": "Chest", "vi": "Ngực"}'),
    ('back', '{"en": "Back", "vi": "Lưng"}'),
    ('shoulders', '{"en": "Shoulders", "vi": "Vai"}'),
    ('biceps', '{"en": "Biceps", "vi": "Cơ tay trước"}'),
    ('triceps', '{"en": "Triceps", "vi": "Cơ tay sau"}'),
    ('forearms', '{"en": "Forearms", "vi": "Cẳng tay"}'),
    ('abs', '{"en": "Abs", "vi": "Bụng"}'),
    ('obliques', '{"en": "Obliques", "vi": "Cơ xiên"}'),
    ('quadriceps', '{"en": "Quadriceps", "vi": "Cơ đùi trước"}'),
    ('hamstrings', '{"en": "Hamstrings", "vi": "Cơ đùi sau"}'),
    ('glutes', '{"en": "Glutes", "vi": "Mông"}'),
    ('calves', '{"en": "Calves", "vi": "Bắp chân"}'),
    ('full_body', '{"en": "Full Body", "vi": "Toàn thân"}'),
    ('lower_back', '{"en": "Lower Back", "vi": "Lưng dưới"}'),
    ('traps', '{"en": "Traps", "vi": "Cơ cầu vai"}'),
    ('lats', '{"en": "Lats", "vi": "Cơ xô"}');
COMMENT ON TABLE training_logs IS 'Logs of actual training sessions completed';
COMMENT ON TABLE meal_plans IS 'Meal plans assigned to clients';
COMMENT ON TABLE meal_items IS 'Individual meals within meal plans';
COMMENT ON TABLE checkins IS 'Client body measurements and progress check-ins';
COMMENT ON TABLE revenue_report IS 'Daily revenue reports';

