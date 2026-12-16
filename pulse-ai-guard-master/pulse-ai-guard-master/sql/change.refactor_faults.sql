
CREATE TYPE ai_fdd.fault_severity AS ENUM ('Advisory', 'Watch', 'Warning', 'Critical');

CREATE TYPE ai_fdd.fault_confidence AS ENUM ('Low', 'Medium', 'High', 'Very High');

ALTER TABLE ai_fdd.faults DROP COLUMN IF EXISTS llm_response;

-- The old `category` column (from changes.faults.sql) used ai_fdd.fault_category enum
-- ('valid', 'invalid', 'noise', 'testing') for QA labeling — not the LLM HVAC taxonomy.
-- Rename it to `quality_label` so `category` can store LLM values like 'Refrigerant Circuit Problems'.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns c
        JOIN pg_type t ON t.typname = c.udt_name
        JOIN pg_namespace n ON n.oid = t.typnamespace AND n.nspname = c.udt_schema
        WHERE c.table_schema = 'ai_fdd'
          AND c.table_name = 'faults'
          AND c.column_name = 'category'
          AND t.typname = 'fault_category'
    ) THEN
        ALTER TABLE ai_fdd.faults RENAME COLUMN category TO quality_label;
    ELSIF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'ai_fdd'
          AND table_name = 'faults'
          AND column_name = 'record_category'
    ) THEN
        ALTER TABLE ai_fdd.faults RENAME COLUMN record_category TO quality_label;
    END IF;
END $$;

-- Rename enum type for clarity (no-op if already renamed or never existed).
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
               WHERE n.nspname = 'ai_fdd' AND t.typname = 'fault_category') THEN
        ALTER TYPE ai_fdd.fault_category RENAME TO fault_quality_label;
    END IF;
END $$;

ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS fault_type TEXT;
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS severity ai_fdd.fault_severity;
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS confidence ai_fdd.fault_confidence;
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS symptom TEXT;
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS possible_causes TEXT[];
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS recommended_checks TEXT[];
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS technical_explanation TEXT;

-- Ensure quality_label exists on databases that never had the old category column.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'ai_fdd' AND table_name = 'faults' AND column_name = 'quality_label'
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_type t
            JOIN pg_namespace n ON n.oid = t.typnamespace
            WHERE n.nspname = 'ai_fdd' AND t.typname = 'fault_quality_label'
        ) THEN
            CREATE TYPE ai_fdd.fault_quality_label AS ENUM ('valid', 'invalid', 'noise', 'testing');
        END IF;
        ALTER TABLE ai_fdd.faults ADD COLUMN quality_label ai_fdd.fault_quality_label DEFAULT 'valid';
    END IF;
END $$;
