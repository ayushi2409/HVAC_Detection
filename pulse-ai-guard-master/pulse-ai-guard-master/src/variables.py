import numpy as np
from collections import deque
from typing import Dict, Any

from abc import ABC, abstractmethod
from typing import Dict, Any


class BaseVariable(ABC):
    def __init__(self, element: Any):
        self._result_cache: Dict[str, Dict[str, float]] = {}
        self._result_key: str = f"{type(self).__name__}_{id(self)}"
        self.value = 0.0
        self.id = ""
        self.is_ready = False

    def _is_cached_for_event(self, event_id: str) -> bool:
        """True if this variable's result (mean/variance/mode/etc.) is present for this event_id."""
        return event_id in self._result_cache and self._result_key in self._result_cache[event_id]

    def _get_cached_value(self, event_id: str) -> float:
        """Return the cached value. Only call when _is_cached_for_event(event_id) is True."""
        return self._result_cache[event_id][self._result_key]

    def _store_result_for_event(self, event_id: str, value: float) -> None:
        """Store this variable's result for event_id so we can reuse it (e.g. mean, variance, mode)."""
        if event_id not in self._result_cache:
            self._result_cache.clear()
            self._result_cache[event_id] = {}
        self._result_cache[event_id][self._result_key] = value

    @abstractmethod
    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        """Propagates the call down the tree and returns the calculated value."""
        pass


def get_variable(element: Any) -> BaseVariable:
    """The Recursive Factory: Maps XML tags to Classes."""
    tag = element.tag
    class_name = VAR_REGISTRY.get(tag, Raw)
    return class_name(element, "")


class Raw(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        if element.tag == "Raw" and len(element) > 0:
            child = element[0]
            self.key = child.get("name", child.tag)
        else:
            self.key = element.get("name", element.tag)

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        raw = current_data.get(self.key, 0.0)
        val = float(raw) if isinstance(raw, (int, float, bool)) else 0.0
        self._store_result_for_event(event_id, val)
        return val


class Delta(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        # Delta looks at its own XML children to build its base and compare nodes
        self.x = get_variable(element[0])
        self.y = get_variable(element[1])
        self.description = description
        self.value = 0.0

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        v1 = self.x.get_result(device_id, current_data, event_id)
        v2 = self.y.get_result(device_id, current_data, event_id)
        self.value = v1 - v2
        self._store_result_for_event(event_id, self.value)
        return self.value


class Mean(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        window_attr = element.get("time_window", "5")
        self.window = int("".join(filter(str.isdigit, window_attr)))
        self.source_node = get_variable(element[0])
        source_key = getattr(self.source_node, "key", self.source_node.__class__.__name__)
        self.key = f"{source_key}_mean"
        self.history: Dict[str, deque] = {}

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        val = self.source_node.get_result(device_id, current_data, event_id)
        if device_id not in self.history:
            self.history[device_id] = deque(maxlen=self.window)
        self.history[device_id].append(val)
        result = float(np.mean(self.history[device_id]))
        self._store_result_for_event(event_id, result)
        return result


class Median(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        # Parse own attribute
        window_attr = element.get("time_window", "5")
        # Extract digits (e.g., "10m" -> 10)
        self.window = int("".join(filter(str.isdigit, window_attr)))
        # Build the source from the nested XML
        self.source_node = get_variable(element[0])
        source_key = getattr(self.source_node, "key", self.source_node.__class__.__name__)
        self.key = f"{source_key}_med"
        self.history: Dict[str, deque] = {}

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        val = self.source_node.get_result(device_id, current_data, event_id)
        if device_id not in self.history:
            self.history[device_id] = deque(maxlen=self.window)
        self.history[device_id].append(val)
        result = float(np.median(self.history[device_id]))
        self._store_result_for_event(event_id, result)
        return result


class Variance(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        window_attr = element.get("time_window", "5")
        self.window = int("".join(filter(str.isdigit, window_attr)))
        self.source_node = get_variable(element[0])
        self.history: Dict[str, deque] = {}

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        val = self.source_node.get_result(device_id, current_data, event_id)
        if device_id not in self.history:
            self.history[device_id] = deque(maxlen=self.window)
        self.history[device_id].append(val)
        result = float(np.var(self.history[device_id])) if len(self.history[device_id]) > 1 else 0.0
        self._store_result_for_event(event_id, result)
        return result


class Square(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        self.source_node = get_variable(element[0])
        source_key = getattr(self.source_node, "key", self.source_node.__class__.__name__)
        self.key = f"{source_key}_square"

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        val = self.source_node.get_result(device_id, current_data, event_id)
        result = val * val
        self._store_result_for_event(event_id, result)
        return result


class Cube(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        self.source_node = get_variable(element[0])
        source_key = getattr(self.source_node, "key", self.source_node.__class__.__name__)
        self.key = f"{source_key}_cube"

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        val = self.source_node.get_result(device_id, current_data, event_id)
        result = val * val * val
        self._store_result_for_event(event_id, result)
        return result


class Multiplication(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        self.source_nodes = [get_variable(element[0]), get_variable(element[1])]
        source_key = getattr(self.source_nodes[0], "key", self.source_nodes[0].__class__.__name__)
        source_key2 = getattr(self.source_nodes[1], "key", self.source_nodes[1].__class__.__name__)
        self.key = f"{source_key}_{source_key2}_multiplication"

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        result = 1.0
        for node in self.source_nodes:
            result *= node.get_result(device_id, current_data, event_id)
        self._store_result_for_event(event_id, result)
        return result

class Division(BaseVariable):
    def __init__(self, element: Any, description: str):
        super().__init__(element)
        self.source_nodes = [get_variable(element[0]), get_variable(element[1])]
        source_key = getattr(self.source_nodes[0], "key", self.source_nodes[0].__class__.__name__)
        source_key2 = getattr(self.source_nodes[1], "key", self.source_nodes[1].__class__.__name__)
        self.key = f"{source_key}_{source_key2}_division"

    def get_result(self, device_id: str, current_data: Dict[str, float], event_id: str) -> float:
        if self._is_cached_for_event(event_id):
            return self._get_cached_value(event_id)
        result = self.source_nodes[0].get_result(device_id, current_data, event_id) / self.source_nodes[1].get_result(device_id, current_data, event_id)
        self._store_result_for_event(event_id, result)
        return result


# Expanded Registry
VAR_REGISTRY = {
    "Median": Median,
    "Delta": Delta,
    "Raw": Raw,
    "Mean": Mean,
    "Variance": Variance,
    "Square": Square,
    "Cube": Cube,
    "Multiplication": Multiplication,
    "Division": Division,
}
