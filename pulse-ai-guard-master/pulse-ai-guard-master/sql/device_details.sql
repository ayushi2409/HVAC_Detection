CREATE TABLE ai_fdd.devices (
    id SERIAL PRIMARY KEY,
    
    device_id VARCHAR(100) UNIQUE NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    building_name VARCHAR(255) NOT NULL,
    
    latitude FLOAT8 NOT NULL,
    longitude FLOAT8 NOT NULL,
    
    unit_tag VARCHAR(100),
    equip_category VARCHAR(50),
    manufacturer VARCHAR(100),
    model_no VARCHAR(255),
    tonnage NUMERIC(10, 2),
    btu_h INTEGER,
    blower_type VARCHAR(100),
    blower_voltage VARCHAR(20),
    heating_type VARCHAR(50),
    amp_range VARCHAR(100),
    alert_thresholds JSONB,
    number_of_circuit int,
    synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_analytics_device_id ON ai_fdd.devices(device_id);
CREATE INDEX idx_analytics_customer ON ai_fdd.devices(customer_name);