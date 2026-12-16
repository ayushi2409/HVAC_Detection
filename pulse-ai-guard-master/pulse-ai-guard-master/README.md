# pulse-ai-guard
AI-powered diagnostic tools for pulse devices. This project automates the detection of signal clipping, rhythmic drift, and hardware malfunctions. Built for scalability and high-frequency data processing.

# Command to run shell script
- From project directory (pulse-ai-guard):  
  `./run_pipeline.sh START_DATE(YYYY-MM-DD) END_DATE(YYYY-MM-DD) DEVICE(in quotes "" by space separated) MODEL_NAME THRESHOLD`

# Writing reports to a mounted disk (e.g. VM)
To store **reports only** (not models) on a different path, set `PULSE_OUTPUT_BASE` before running:
- In `.env`: add `PULSE_OUTPUT_BASE=/data` (or e.g. `PULSE_OUTPUT_BASE=/data/prakhar`)
- Or in shell: `export PULSE_OUTPUT_BASE=/data` then run the pipeline.  

When set to `/data`, reports go to `/data/<your_username>/` (e.g. `/data/prakhar/`).  
When set to any other path, reports go directly under that path. Trained models stay in the project at `models/`.