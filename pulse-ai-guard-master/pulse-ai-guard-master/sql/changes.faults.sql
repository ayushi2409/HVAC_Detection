-- Operator/QA label for whether a logged fault is usable: valid, invalid, noise, or testing.
create type ai_fdd.fault_quality_label as enum ('valid', 'invalid', 'noise', 'testing');
alter table ai_fdd.faults add column quality_label ai_fdd.fault_quality_label default 'valid';
