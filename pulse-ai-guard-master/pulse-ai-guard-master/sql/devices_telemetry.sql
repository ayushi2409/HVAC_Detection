-- 2. Create Table with all 130+ potential fields
CREATE TABLE influx_raw.devices_telemetry (
    -- Primary Metadata
    "_time" TIMESTAMPTZ NOT NULL,
    "deviceId" TEXT NOT NULL,
    "equipmentId" TEXT,
    "id" TEXT, -- [cite: 6]
    "ts" DOUBLE PRECISION, -- [cite: 18]
    "seq" REAL, -- [cite: 15]

    -- Operational States & Booleans
    "isOccupied" BOOLEAN, -- [cite: 6]
    "isUnoccupied" BOOLEAN, -- [cite: 7]
    "callForCool" BOOLEAN, -- [cite: 4]
    "callForHeat" BOOLEAN, -- [cite: 4]
    "to" BOOLEAN, -- [cite: 18]
    "mode" TEXT, -- [cite: 9]
    "netdog" TEXT, -- [cite: 10]
    "rreason" TEXT, -- [cite: 13]

    -- Performance Metrics (REAL)
    "actualEer" REAL, "adjustedBTUPercent" REAL, "ampsTon" REAL, -- [cite: 3]
    "btuhDerated" REAL, "btuhLatent" REAL, "btuhNominal" REAL, -- [cite: 3, 4]
    "btuhSensible" REAL, "btuhTotal" REAL, "cop" REAL, "cost" REAL, -- [cite: 4, 5]
    "eer" REAL, "estAirflow" REAL, "kwatts" REAL, "kwattsHour" REAL, -- [cite: 6, 7]
    "pf" REAL, "pulse_temp" REAL, "rssi_dBm" REAL, "totalAmps" REAL, -- [cite: 12, 13, 18]
    "totalEstAirflow" REAL, "watts" REAL, -- [cite: 18, 19]

    -- Temperature & Sensor Arrays (REAL)
    "LLCApproach-1" REAL, "LLCApproach-2" REAL, "LLCApproach-3" REAL, "LLCApproach-4" REAL, -- [cite: 1]
    "LLCSatTemp-1" REAL, "LLCSatTemp-2" REAL, "LLCSatTemp-3" REAL, "LLCSatTemp-4" REAL, -- [cite: 1]
    "LLCSubCooling-1" REAL, "LLCSubCooling-2" REAL, "LLCSubCooling-3" REAL, "LLCSubCooling-4" REAL, -- [cite: 1, 2]
    "SLCSatTemp-1" REAL, "SLCSatTemp-2" REAL, "SLCSatTemp-3" REAL, "SLCSatTemp-4" REAL, -- [cite: 2]
    "SLCSuperHeat-1" REAL, "SLCSuperHeat-2" REAL, "SLCSuperHeat-3" REAL, "SLCSuperHeat-4" REAL, -- [cite: 2]
    "sltc-1" REAL, "sltc-2" REAL, "sltc-3" REAL, "sltc-4" REAL, -- [cite: 15, 16]
    "sltc1F" REAL, "sltc2F" REAL, "sltc3F" REAL, "sltc4F" REAL, -- [cite: 16]
    "llpc-1" REAL, "llpc-2" REAL, "llpc-3" REAL, "llpc-4" REAL, -- [cite: 7, 8]
    "lltc-1" REAL, "lltc-2" REAL, "lltc-3" REAL, "lltc-4" REAL, -- [cite: 8]
    "lltc1F" REAL, "lltc2F" REAL, "lltc3F" REAL, "lltc4F" REAL, -- [cite: 8, 9]
    "volts-1" REAL, "volts-2" REAL, "volts-3" REAL, -- [cite: 19]

    -- Environmental Data
    "oaDewPnt" REAL, "oaDty" REAL, "oaEnt" REAL, "oaVlm" REAL, "oadb-1" REAL, -- [cite: 10]
    "oadbF" REAL, "oapercent" REAL, "oarh-1" REAL, "oawb" REAL, -- [cite: 11]
    "raDewPnt" REAL, "raDty" REAL, "raEnt" REAL, "raVlm" REAL, "radb-1" REAL, -- [cite: 12, 13]
    "radbF" REAL, "rapercent" REAL, "rarh-1" REAL, "rawb" REAL, -- [cite: 13]
    "saDewPnt" REAL, "saDty" REAL, "saEnt" REAL, "saVlm" REAL, "sadb-1" REAL, -- [cite: 14]
    "sadbF" REAL, "sarh-1" REAL, "sawb" REAL, -- [cite: 15]
    "madb-1" REAL, "madb1F" REAL, "marh-1" REAL, -- [cite: 9]

    -- Targets & Setpoints
    "targetAmperageHigh" REAL, "targetAmperageLow" REAL, -- 
    "targetSubcoolHigh" REAL, "targetSubcoolLow" REAL, -- 
    "targetSuperheatHigh" REAL, "targetSuperheatLow" REAL, -- 
    "temperatureSplitDeg" REAL, "temperatureSplitDegF" REAL, -- 
    "targetTemperatureSplitDeg" REAL, "targetTemperatureSplitDegF" REAL, -- 
    "spc-1" REAL, "spc-2" REAL, "spc-3" REAL, "spc-4" REAL, -- 

    -- Cycles & Timing
    "coolCycle" REAL, "coolMin" REAL, "heatCycle" REAL, "heatMin" REAL, -- [cite: 4, 6]
    "cycle" REAL, "runtimeOne" REAL, "timeInCooling" REAL, "timeInHeating" REAL, -- [cite: 5, 14, 17, 18]
    
    -- Additional System Fields
    "amps-1" REAL, "amps-2" REAL, "amps-3" REAL, -- [cite: 3]
    "ctoaF" REAL, "delatH" REAL, "deltaHf" REAL, "deltaT" REAL, "deltaTf" REAL, -- [cite: 5, 6]
    "occUnocc" BOOLEAN, "pc" REAL, "tw" REAL, "ty" REAL, -- [cite: 11, 18, 19]
    "wrp" REAL, "wrt" REAL, "wsp" REAL, "wst" REAL -- [cite: 19, 20]
);

-- 3. TimescaleDB Setup
SELECT create_hypertable('influx_raw.devices_telemetry', '_time', if_not_exists => TRUE);

-- 4. Index for Efficiency
CREATE INDEX IF NOT EXISTS idx_telemetry_lookup 
ON influx_raw.devices_telemetry ("deviceId", "_time" DESC);
