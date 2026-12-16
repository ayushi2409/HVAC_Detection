-- Enum for the LLM model/service that produced an explanation.
CREATE TYPE ai_fdd.llm_model AS ENUM (
    'gpt_service',
    'deepseek_service',
    'gemini_service',
    'glm_5_service',
    'sonet_service'
);

CREATE TABLE ai_fdd.fault_explanations (
    id SERIAL PRIMARY KEY,
    fault_id INTEGER REFERENCES ai_fdd.faults(id),
    severity ai_fdd.fault_severity,
    confidence ai_fdd.fault_confidence,
    symptom TEXT,
    possible_causes TEXT[],
    recommended_checks TEXT[],
    technical_explanation TEXT,
    llm_model ai_fdd.llm_model,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
