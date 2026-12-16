-- ==========================================
-- CONFIGURATION PARAMETERS
-- ==========================================
\set user_name 'ayushi'
\set db_name   'test_nclarity'
\set schema_name 'logs'
\set access_level 'READ_WRITE'

-- Connect to the target database immediately
\c :db_name

-- Pass variables to session
SET custom.user_name = :'user_name';
SET custom.schema_name = :'schema_name';
SET custom.access_level = :'access_level';

-- Granting Schema Usage
GRANT USAGE ON SCHEMA :schema_name TO :user_name;

DO $$
DECLARE
    v_user   text := current_setting('custom.user_name');
    v_schema text := current_setting('custom.schema_name');
    v_access text := current_setting('custom.access_level');
    v_curr_db text := current_database();
BEGIN
    -- Safety check: Ensure we aren't in the 'postgres' database
    IF v_curr_db = 'postgres' THEN
        RAISE EXCEPTION 'You are connected to "postgres". Please connect to the target database first.';
    END IF;

    -- READ ONLY permissions
    IF v_access IN ('READ_ONLY', 'READ_WRITE') THEN
        EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO %I', v_schema, v_user);
        EXECUTE format('GRANT SELECT ON ALL SEQUENCES IN SCHEMA %I TO %I', v_schema, v_user);
        
        -- Apply to future tables
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT ON TABLES TO %I', v_schema, v_user);
    END IF;

    -- READ WRITE additional permissions
    IF v_access = 'READ_WRITE' THEN
        EXECUTE format('GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA %I TO %I', v_schema, v_user);
        EXECUTE format('GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA %I TO %I', v_schema, v_user);
        
        -- Apply to future tables
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT INSERT, UPDATE, DELETE ON TABLES TO %I', v_schema, v_user);
    END IF;
    
    RAISE NOTICE 'Permissions successfully applied to % on database %', v_user, v_curr_db;
END $$;