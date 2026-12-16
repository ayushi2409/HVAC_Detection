DROP TABLE influx_raw.alerts;
CREATE TABLE IF NOT EXISTS influx_raw.alerts (
    _time TIMESTAMPTZ NOT NULL,
    "deviceId" TEXT NOT NULL,
    "equipmentId" TEXT,
    "parentAlertId" TEXT,
    "ruleId" TEXT,
    "id" TEXT,
    "telemetryId" TEXT,
    "status" TEXT,
    "isRelapse" BOOLEAN,
    "isTrendyInsight" BOOLEAN,
    "resolvedTimestamp" TIMESTAMPTZ,
    "telemetryTimestamp" TIMESTAMPTZ,
    PRIMARY KEY (_time, "deviceId", "id")
);

-- Convert to hypertable for performance
SELECT create_hypertable('influx_raw.alerts', '_time', if_not_exists => TRUE);
