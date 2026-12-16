drop table if exists llm_response_log;
create table logs.llm_response_log (
    id serial primary key,
    telemetry_id int not null,
    device_id text,
    mode text,

    system_prompt text,
    user_prompt text,

    raw_response text,
    llm_response text not null,

    input_tokens int,
    output_tokens int,
    cache_read_input_tokens int,
    cache_creation_input_tokens int,
    total_tokens int,

    latency_ms int,
    created_at timestamp not null default now()
);
