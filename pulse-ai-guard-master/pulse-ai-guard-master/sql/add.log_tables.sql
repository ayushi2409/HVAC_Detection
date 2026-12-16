create schema if not exists logs;
create table if not exists logs.model_prediction(
    id SERIAL PRIMARY KEY,
    telemetry_id INTEGER ,
    predicted_value REAL,
    actual_value REAL,
    shap_explaination TEXT,
    model_used TEXT,
    device_id TEXT,
    model_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

create table if not exists ai_fdd.fault_notes (
    id SERIAL PRIMARY KEY,
    fault_id INTEGER REFERENCES ai_fdd.faults(id),
    note TEXT,
    user_id INTEGER,
    user_name TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);