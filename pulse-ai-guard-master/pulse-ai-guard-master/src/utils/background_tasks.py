from __future__ import annotations

import atexit
import logging
import multiprocessing
import multiprocessing.process
import os
import threading
import zlib
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from typing import Callable

from config.logging_config import bind_device_id, setup_logging

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class BackgroundTaskPayload:
    device_id: str
    global_bucket: int
    fn: Callable[..., None]
    args: tuple[object, ...]
    kwargs: dict[str, object]


class TelemetryTaskDispatcher:
    def __init__(self) -> None:
        self.worker_process_count = int(os.environ.get("TELEMETRY_WORKER_PROCESSES", "3"))
        self.threads_per_process = int(os.environ.get("TELEMETRY_THREADS_PER_PROCESS", "27"))
        self.total_queues = self.worker_process_count * self.threads_per_process
        self.fork_context = multiprocessing.get_context("fork")
        self.process_queues: list[multiprocessing.Queue[BackgroundTaskPayload | None]] = []
        self.worker_processes: list[multiprocessing.process.BaseProcess] = []
        self.matrix_start_lock = threading.Lock()
        self.matrix_started = False
        self.shutdown_lock = threading.Lock()
        self.shutdown_started = False

    def route_device_to_global_bucket(self, device_id: str, /) -> int:
        return zlib.crc32(device_id.encode()) % self.total_queues

    def start_process_matrix_once(self) -> None:
        if self.matrix_started:
            return
        with self.matrix_start_lock:
            if self.matrix_started:
                return
            for process_index in range(self.worker_process_count):
                task_queue: multiprocessing.Queue[BackgroundTaskPayload | None]
                task_queue = self.fork_context.Queue()
                worker_process = self.fork_context.Process(
                    target=self.run_worker_process,
                    args=(process_index, task_queue),
                    name=f"telemetry-worker-process-{process_index}",
                    daemon=True,
                )
                worker_process.start()
                self.process_queues.append(task_queue)
                self.worker_processes.append(worker_process)
            logger.info(
                "Started telemetry process+thread matrix: processes=%d threads_per_process=%d " "total_queues=%d",
                self.worker_process_count,
                self.threads_per_process,
                self.total_queues,
            )
            self.matrix_started = True

    def run_worker_process(
        self,
        process_index: int,
        task_queue: multiprocessing.Queue[BackgroundTaskPayload | None],
        /,
    ) -> None:
        setup_logging()
        thread_name_prefixes = [
            f"telemetry-worker-{process_index}-{local_index}" for local_index in range(self.threads_per_process)
        ]
        thread_executors = [
            ThreadPoolExecutor(max_workers=1, thread_name_prefix=thread_name_prefix)
            for thread_name_prefix in thread_name_prefixes
        ]
        logger.info(
            "Telemetry worker process started: process_index=%d threads=%d",
            process_index,
            self.threads_per_process,
        )
        while True:
            payload = task_queue.get()
            if payload is None:
                break
            local_thread_index = payload.global_bucket // self.worker_process_count
            thread_executors[local_thread_index].submit(self.run_task, payload)
        for executor in thread_executors:
            executor.shutdown(wait=True)
        logger.info("Telemetry worker process shut down: process_index=%d", process_index)

    def run_task(self, payload: BackgroundTaskPayload, /) -> None:
        with bind_device_id(payload.device_id):
            try:
                payload.fn(*payload.args, **payload.kwargs)
            except Exception:
                logger.exception("Background task failed for device_id=%s", payload.device_id)

    def submit_task(self, device_id: str | None, fn: Callable[..., None], /, *args: object, **kwargs: object) -> None:
        self.start_process_matrix_once()
        resolved_device_id = device_id or "-"
        global_bucket = self.route_device_to_global_bucket(resolved_device_id)
        process_index = global_bucket % self.worker_process_count
        payload = BackgroundTaskPayload(resolved_device_id, global_bucket, fn, args, dict(kwargs))
        self.process_queues[process_index].put(payload)

    def count_pending_tasks(self) -> int:
        if not self.matrix_started:
            return 0
        return sum(task_queue.qsize() for task_queue in self.process_queues)

    def shutdown(self, wait: bool = True, /) -> None:
        with self.shutdown_lock:
            if self.shutdown_started:
                return
            self.shutdown_started = True
        if not self.matrix_started:
            return
        logger.info("Shutting down telemetry process+thread matrix (pending=%d)", self.count_pending_tasks())
        for task_queue in self.process_queues:
            task_queue.put(None)
        for worker_process in self.worker_processes:
            if wait:
                worker_process.join()
        for task_queue in self.process_queues:
            task_queue.close()
            task_queue.join_thread()


telemetry_task_dispatcher = TelemetryTaskDispatcher()

atexit.register(telemetry_task_dispatcher.shutdown)
