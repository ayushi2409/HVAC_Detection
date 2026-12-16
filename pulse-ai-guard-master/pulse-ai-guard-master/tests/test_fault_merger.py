from src.llm_model.types import KeyTelemetry, LLMExplanation
from src.utils.fault_merger import FaultMerger


def make_fault(
    fault_type: str,
    is_faulty: bool,
    fault_category: str | None = None,
    symptom_summary: str | None = None,
    possible_causes: tuple[str, ...] | None = None,
    recommended_checks: tuple[str, ...] | None = None,
    key_telemetry: KeyTelemetry | None = None,
    technical_explanation: str = "technical explanation",
) -> LLMExplanation:
    return LLMExplanation(
        fault_type,
        is_faulty,
        0,
        technical_explanation,
        fault_category,
        None,
        None,
        symptom_summary,
        possible_causes,
        recommended_checks,
        key_telemetry,
    )


def test_merge_returns_none_when_no_faulty_faults() -> None:
    faults = [make_fault("Normal Operation", False)]
    assert FaultMerger().merge_faulty_explanations(faults) is None


def test_merge_ignores_non_faulty_faults() -> None:
    faults = [
        make_fault("Normal Operation", False, symptom_summary="all good"),
        make_fault("Low Refrigerant Charge", True, "Refrigerant Circuit Problems", "low subcooling"),
    ]
    merged = FaultMerger().merge_faulty_explanations(faults)
    assert merged is not None
    assert merged.symptoms == "low subcooling"
    assert merged.fault_type == "Low Refrigerant Charge"


def test_merge_combines_multiple_faulty_faults() -> None:
    faults = [
        make_fault(
            "Low Refrigerant Charge",
            True,
            "Refrigerant Circuit Problems",
            "low subcooling",
            ("Undercharged system", "Leak in circuit"),
            ("Check subcooling", "Check for leaks"),
            {"sltc_1": 40.0, "slcsat_temp_1": 35.0},
            "Suction line temperature is low relative to saturation.",
        ),
        make_fault(
            "Dirty Condenser Coil",
            True,
            "Airflow Problems",
            "high head pressure",
            ("Dirty coil", "Leak in circuit"),
            ("Check subcooling", "Clean condenser coil"),
            {"llpc_1": 250.0},
            "Liquid line pressure is elevated above normal range.",
        ),
    ]
    merged = FaultMerger().merge_faulty_explanations(faults)
    assert merged is not None
    assert merged.symptoms == "low subcooling; high head pressure"
    assert merged.category == "Refrigerant Circuit Problems, Airflow Problems"
    assert merged.fault_type == "Low Refrigerant Charge, Dirty Condenser Coil"
    assert merged.possible_cause == ("Undercharged system", "Leak in circuit", "Dirty coil")
    assert merged.recommendation_checks == ("Check subcooling", "Check for leaks", "Clean condenser coil")
    assert merged.key_telemetry == {"sltc_1": 40.0, "slcsat_temp_1": 35.0, "llpc_1": 250.0}
    assert merged.technical_explanation == (
        "Suction line temperature is low relative to saturation.\n\n"
        "Liquid line pressure is elevated above normal range."
    )


def test_merge_key_telemetry_last_fault_wins_on_collision() -> None:
    faults = [
        make_fault("Low Refrigerant Charge", True, key_telemetry={"sltc_1": 40.0}),
        make_fault("Dirty Condenser Coil", True, key_telemetry={"sltc_1": 55.0}),
    ]
    merged = FaultMerger().merge_faulty_explanations(faults)
    assert merged is not None
    assert merged.key_telemetry == {"sltc_1": 55.0}


def test_merge_key_telemetry_none_when_absent() -> None:
    faults = [make_fault("Low Refrigerant Charge", True)]
    merged = FaultMerger().merge_faulty_explanations(faults)
    assert merged is not None
    assert merged.key_telemetry is None


def test_merge_drops_blank_and_none_values() -> None:
    faults = [
        make_fault("Low Refrigerant Charge", True, None, "", (" ", "Leak in circuit"), None, None, "  "),
    ]
    merged = FaultMerger().merge_faulty_explanations(faults)
    assert merged is not None
    assert merged.symptoms is None
    assert merged.category is None
    assert merged.possible_cause == ("Leak in circuit",)
    assert merged.recommendation_checks == ()
    assert merged.technical_explanation is None


def test_merge_deduplicates_identical_technical_explanations() -> None:
    faults = [
        make_fault("Low Refrigerant Charge", True, technical_explanation="Same explanation."),
        make_fault("Low Refrigerant Charge", True, technical_explanation="Same explanation."),
    ]
    merged = FaultMerger().merge_faulty_explanations(faults)
    assert merged is not None
    assert merged.technical_explanation == "Same explanation."
