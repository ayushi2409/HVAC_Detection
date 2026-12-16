import logging
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from config.config_reader import ConfigReader
from config.logging_config import setup_logging
from config.paths import Paths
from src.train_model.model_trainer import ModelTrainer
from src.utils.db.telemetry_db import get_all_device_ids


# Configure the *root* logger so every module's log lines (model_trainer,
# db_to_parquet, circuit_detection, mode_detector, model_manager, ...) go
# through the same handlers and pick up the device-id stamp added by the
# LogRecord factory in config.logging_config.
time_stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode().value
setup_logging(f"{mode}_training_{time_stamp}.log")
logger = logging.getLogger("pulse.retrain")


def retrain_devices():
    try:
        devices = get_all_device_ids()
        mode = ConfigReader(Paths.MODE_CONFIG_FILE).get_device_mode().value
        for device in devices:
            start = datetime.now().replace(microsecond=0)
            try:
                results = ModelTrainer(device_ids=[device]).train_models()
                end = datetime.now().replace(microsecond=0)
                training_status = results.get(device, {}).get("status", "unknown")
                if training_status == "trained":
                    logger.info(
                        "Device=%s | Mode=%s | Status=SUCCESS | Date=%s | StartTime=%s | EndTime=%s | Duration=%ds",
                        device,
                        mode,
                        start.date(),
                        start.strftime("%H:%M:%S"),
                        end.strftime("%H:%M:%S"),
                        (end - start).seconds,
                    )
                elif training_status in ("no_data", "partial_no_data"):
                    logger.warning(
                        "Device=%s | Mode=%s | Status=NO_DATA | Date=%s | StartTime=%s | EndTime=%s | Duration=%ds",
                        device,
                        mode,
                        start.date(),
                        start.strftime("%H:%M:%S"),
                        end.strftime("%H:%M:%S"),
                        (end - start).seconds,
                    )
                else:
                    error_details = "; ".join(r.get("details", "unknown error") for r in results.get(device, {}).get("labels", {}).values() if r.get("status") == "error")
                    logger.error(
                        "Device=%s | Mode=%s | Status=FAILED | Date=%s | StartTime=%s | EndTime=%s | Duration=%ds | Reason=%s",
                        device,
                        mode,
                        start.date(),
                        start.strftime("%H:%M:%S"),
                        end.strftime("%H:%M:%S"),
                        (end - start).seconds,
                        error_details,
                    )
            except Exception as e:
                end = datetime.now().replace(microsecond=0)
                logger.error(
                    "Device=%s | Mode=%s | Status=FAILED | Date=%s | StartTime=%s | EndTime=%s | Duration=%ds | Reason=%s",
                    device,
                    mode,
                    start.date(),
                    start.strftime("%H:%M:%S"),
                    end.strftime("%H:%M:%S"),
                    (end - start).seconds,
                    e,
                    exc_info=True,
                )
    except Exception as e:
        logger.error("retrain_devices failed before processing loop: %s", e, exc_info=True)


if __name__ == "__main__":
    retrain_devices()
