from typing import TypedDict


class EvaluationResult(TypedDict):
    accuracy: float
    report: str
    tp: int
    fp: int
    fn: int
    tn: int
    r2: float
    proba_std: float
    mean_actual: float
    mean_predicted: float
    sigma_dev: float