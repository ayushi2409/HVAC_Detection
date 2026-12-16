create table ai_fdd.model_average_values (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES ai_fdd.trained_model(id),
    average_values TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);