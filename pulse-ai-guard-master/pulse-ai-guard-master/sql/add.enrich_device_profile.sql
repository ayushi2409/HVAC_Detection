ALTER TABLE ai_fdd.devices 
ADD COLUMN IF NOT EXISTS metering_device_type text,
ADD COLUMN IF NOT EXISTS target_subcooling INT,
ADD COLUMN IF NOT EXISTS capacity_control text,
ADD COLUMN IF NOT EXISTS dehumidification_present BOOLEAN DEFAULT FALSE;