ALTER TABLE task ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE;
UPDATE task SET updated_at = created_at;
ALTER TABLE task ALTER COLUMN updated_at SET NOT NULL;
