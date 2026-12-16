alter table ai_fdd.devices add need_immediate_service boolean default false;
alter table ai_fdd.devices add service_requested_time timestamp;