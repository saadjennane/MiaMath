-- =============================================================================
-- Supabase SQL Schema for CE1 Math Problem-Solving App
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- TABLES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- children
-- -----------------------------------------------------------------------------
CREATE TABLE children (
    id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name     TEXT        NOT NULL,
    level          TEXT        DEFAULT 'CE1',
    avatar_color   TEXT        DEFAULT '#4F46E5',
    created_at     TIMESTAMPTZ DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- problems
-- -----------------------------------------------------------------------------
CREATE TABLE problems (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    title               TEXT        NOT NULL,
    statement           TEXT        NOT NULL,
    grade_level         TEXT        DEFAULT 'CE1',
    difficulty          TEXT        NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    difficulty_color    TEXT        NOT NULL CHECK (difficulty_color IN ('green', 'orange', 'red')),
    operation_type      TEXT        NOT NULL CHECK (operation_type IN ('addition', 'subtraction', 'mixed', 'multiplication', 'division')),
    useful_numbers      JSONB       NOT NULL,
    distracting_numbers JSONB       DEFAULT '[]',
    expected_reasoning  TEXT        NOT NULL,
    final_answer        NUMERIC     NOT NULL,
    hint_1              TEXT,
    hint_2              TEXT,
    explanation         TEXT        NOT NULL,
    is_active           BOOLEAN     DEFAULT true,
    sort_order          INTEGER     DEFAULT 0,
    created_at          TIMESTAMPTZ DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- attempts
-- -----------------------------------------------------------------------------
CREATE TABLE attempts (
    id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    child_id                UUID        NOT NULL REFERENCES children (id),
    problem_id              UUID        NOT NULL REFERENCES problems (id),
    started_at              TIMESTAMPTZ DEFAULT now(),
    completed_at            TIMESTAMPTZ,
    duration_seconds        INTEGER,
    reasoning_try_count     INTEGER     DEFAULT 0,
    reasoning_validated     BOOLEAN     DEFAULT false,
    reasoning_transcript    TEXT,
    final_answer_given      NUMERIC,
    final_answer_correct    BOOLEAN,
    performance_color       TEXT        CHECK (performance_color IN ('dark_green', 'light_green', 'yellow', 'orange', 'red')),
    ai_feedback_log         JSONB       DEFAULT '[]',
    created_at              TIMESTAMPTZ DEFAULT now()
);

-- =============================================================================
-- INDEXES
-- =============================================================================

CREATE INDEX idx_attempts_child_id       ON attempts (child_id);
CREATE INDEX idx_attempts_problem_id     ON attempts (problem_id);
CREATE INDEX idx_problems_difficulty_color ON problems (difficulty_color);
CREATE INDEX idx_problems_operation_type ON problems (operation_type);

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Policies for children
-- -----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can select children"
    ON children FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authenticated users can insert children"
    ON children FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Authenticated users can update children"
    ON children FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Authenticated users can delete children"
    ON children FOR DELETE
    TO authenticated
    USING (true);

-- -----------------------------------------------------------------------------
-- Policies for problems
-- -----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can select problems"
    ON problems FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authenticated users can insert problems"
    ON problems FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Authenticated users can update problems"
    ON problems FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Authenticated users can delete problems"
    ON problems FOR DELETE
    TO authenticated
    USING (true);

CREATE POLICY "Anonymous users can read problems"
    ON problems FOR SELECT
    TO anon
    USING (true);

-- -----------------------------------------------------------------------------
-- Policies for attempts
-- -----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can select attempts"
    ON attempts FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Authenticated users can insert attempts"
    ON attempts FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Authenticated users can update attempts"
    ON attempts FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Authenticated users can delete attempts"
    ON attempts FOR DELETE
    TO authenticated
    USING (true);
