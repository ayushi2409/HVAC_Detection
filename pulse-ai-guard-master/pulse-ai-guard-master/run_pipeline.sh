#!/usr/bin/env bash
# Pulse AI Guard — fetch data, then run train, validate, and test.
# Usage: ./run_pipeline.sh START END DEVICES MODEL THRESHOLD [OPTIONS]
#   START, END: YYYY-MM-DD (default: 2025-04-24, 2025-05-24)
#   DEVICES: space-separated device IDs (optional; omit or leave empty for all devices)
#   MODEL: isolation_forest | random_forest | xgboost (default: isolation_forest)
#   THRESHOLD: alert probability threshold (default: 0.8)
# Options:
#   --column-filter         enable column filtering (default: on)
#   --no-column-filter      disable column filtering
#   --split                 run DataSplitter to produce train/validate/test (default: off)
#   --no-split-copy train|validate   when not using --split, copy raw to train or validate (default: train)
#   --split-ratio T V Te    train/validate/test percentages (default: 60 20 20)
# Example: ./run_pipeline.sh 2025-04-24 2025-05-24 "P53059 P53074" isolation_forest 0.8 --split --split-ratio 70 15 15
#
# On VM with mounted disk: set PULSE_OUTPUT_BASE so reports go there (models stay in project), e.g.:
#   export PULSE_OUTPUT_BASE=/data
#   ./run_pipeline.sh ...

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="${SCRIPT_DIR}/src"
DATA_DIR="${SCRIPT_DIR}/data"
SCRIPTS_DIR="${SCRIPT_DIR}/scripts"

export PYTHONPATH="${SCRIPT_DIR}:${PYTHONPATH}"

# Defaults
START="2025-04-24"
END="2025-05-24"
DEVICES=""
MODEL="isolation_forest"
THRESHOLD="0.8"
COLUMN_FILTER="true"
SPLIT_RATIO="60 20 20"
SPLIT="false"
NO_SPLIT_COPY="train"
MODEL_LABEL=""

# Parse: first 5 positional args, then named flags
pos_args=()
while [[ $# -gt 0 ]]; do
    case "$1" in
        --split-ratio)
            SPLIT_RATIO="$2 $3 $4"
            shift 4
            ;;
        --split)
            SPLIT="true"
            shift
            ;;
        --no-split-copy)
            NO_SPLIT_COPY="$2"
            shift 2
            ;;
        --column-filter)
            COLUMN_FILTER="true"
            shift
            ;;
        --no-column-filter)
            COLUMN_FILTER="false"
            shift
            ;;
        --model-label)
            MODEL_LABEL="$2"
            shift 2
            ;;
        *)
            pos_args+=("$1")
            shift
            ;;
    esac
done

[[ ${#pos_args[@]} -ge 1 ]] && START="${pos_args[0]}"
[[ ${#pos_args[@]} -ge 2 ]] && END="${pos_args[1]}"
[[ ${#pos_args[@]} -ge 3 ]] && DEVICES="${pos_args[2]}"
[[ ${#pos_args[@]} -ge 4 ]] && MODEL="${pos_args[3]}"
[[ ${#pos_args[@]} -ge 5 ]] && THRESHOLD="${pos_args[4]}"

echo "=============================================="
echo "Pulse AI Guard Pipeline"
echo "  start: ${START}  |  end: ${END}"
echo "  devices: ${DEVICES:-all}"
echo "  model: ${MODEL}  |  threshold: ${THRESHOLD}"
echo "  split ratio: ${SPLIT_RATIO}  |  split: ${SPLIT}  |  no-split-copy: ${NO_SPLIT_COPY}"
echo "=============================================="

if [[ -z "$MODEL_LABEL" ]]; then
MODEL_LABEL="$(python3 - "$START" "$END" <<'PY'
from datetime import date
import sys

start = date.fromisoformat(sys.argv[1])
end = date.fromisoformat(sys.argv[2])
delta_days = (end - start).days + 1
print(f"{delta_days}d")
PY
)"
fi

echo "  model label: ${MODEL_LABEL}"
echo "=============================================="

# 1. Fetch DB data (run in DATA_DIR so raw_data.parquet is created/overwritten there)
echo ""
echo ">>> running db to parquet script"
mkdir -p "$DATA_DIR"
cd "$DATA_DIR"
FETCH_EXTRA="--no-split-copy $NO_SPLIT_COPY"
[ "$SPLIT" = "true" ] && FETCH_EXTRA="--split --split-ratio $SPLIT_RATIO"

if [ "$COLUMN_FILTER" = "true" ] || [ "$COLUMN_FILTER" = "1" ]; then
    echo ">>> running db to parquet script with column filter"
    python3 "${SCRIPTS_DIR}/db_to_parquet.py" --start "$START" --end "$END" --devices $DEVICES --model-label "$MODEL_LABEL" --column-filter $FETCH_EXTRA
else
    echo ">>> running db to parquet script without column filter"
    python3 "${SCRIPTS_DIR}/db_to_parquet.py" --start "$START" --end "$END" --devices $DEVICES --model-label "$MODEL_LABEL" $FETCH_EXTRA
fi
cd "$SCRIPT_DIR"

# 2. Train, validate, test (run from src/ so main.py and imports work)
# Use a single run timestamp so all three write to the same output folder (e.g. .../13_45/)
RUN_DATETIME="$(date -Iseconds)"
cd "$SRC_DIR"

if [ "$SPLIT" = "true" ]; then
    echo ""
    echo ">>> train"
    python3 main.py train --model "$MODEL" --threshold "$THRESHOLD" --run-datetime "$RUN_DATETIME" --devices $DEVICES --model-label "$MODEL_LABEL"
    echo ""
    echo ">>> validate"
    python3 main.py validate --model "$MODEL" --threshold "$THRESHOLD" --run-datetime "$RUN_DATETIME" --devices $DEVICES --model-label "$MODEL_LABEL"
    echo ""
    echo ">>> test"
    python3 main.py test --model "$MODEL" --threshold "$THRESHOLD" --run-datetime "$RUN_DATETIME" --devices $DEVICES --model-label "$MODEL_LABEL"
elif [ "$NO_SPLIT_COPY" = "train" ]; then
    echo ""
    echo ">>> train"
    python3 main.py train --model "$MODEL" --threshold "$THRESHOLD" --run-datetime "$RUN_DATETIME" --devices $DEVICES --model-label "$MODEL_LABEL"
elif [ "$NO_SPLIT_COPY" = "validate" ]; then
    echo ""
    echo ">>> validate"
    python3 main.py validate --model "$MODEL" --threshold "$THRESHOLD" --run-datetime "$RUN_DATETIME" --devices $DEVICES --model-label "$MODEL_LABEL"
fi

echo ""
echo "=============================================="
echo "Pipeline complete."
echo "=============================================="
