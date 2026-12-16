DO $$ BEGIN
    CREATE TYPE ai_fdd.fault_trigger_source AS ENUM ('model', 'rule');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS source ai_fdd.fault_trigger_source;
ALTER TABLE ai_fdd.faults ADD COLUMN IF NOT EXISTS matched_rule_ids INTEGER[];

ALTER TABLE logs.llm_response_log ADD COLUMN IF NOT EXISTS source ai_fdd.fault_trigger_source;
ALTER TABLE logs.llm_response_log ADD COLUMN IF NOT EXISTS matched_rule_ids INTEGER[];

update ai_fdd.faults set source = 'model';
update logs.llm_response_log set source = 'model';
