ALTER TABLE ai_fdd.trained_model 
RENAME COLUMN binary_model TO model_path;

ALTER TABLE ai_fdd.trained_model 
ALTER COLUMN model_path TYPE TEXT;