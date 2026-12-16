CREATE TYPE ai_fdd.display_severity AS ENUM ('critical', 'moderate', 'general');
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS display_severity ai_fdd.display_severity;