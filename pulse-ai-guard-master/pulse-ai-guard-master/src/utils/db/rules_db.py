import logging

from psycopg2.extras import RealDictCursor

from config.settings import ENV_DB_CONFIG
from src.utils.db.connection import connect_db
from src.utils.rule_types import RuleCondition, RuleDefinition

logger = logging.getLogger(__name__)


class RulesRepository:
    """Loads rule definitions (rules.rule_definitions / conditions /
    sub_rule_conditions) for a given device mode, already grouped into
    RuleDefinition objects ready for RuleEngine to evaluate."""

    def fetch_rules_for_mode(self, device_mode: str) -> list[RuleDefinition]:
        """Every rule whose type matches device_mode, conditions grouped into
        AND-sets ready for DNF evaluation."""
        rows = self.fetch_condition_rows(device_mode)
        return self.group_condition_rows_into_rules(rows)

    def fetch_condition_rows(self, device_mode: str) -> list[dict]:
        conn = connect_db(ENV_DB_CONFIG)
        CONDITION_ROWS_QUERY = """
                SELECT
                    rd.id AS rule_id, rd.title, rd.severity, rd.recommendation, rd.description, rd.type,
                    src.set_number, c.variable_name, c.operator, c.value_type, c.comparison_value
                FROM rules.rule_definitions rd
                JOIN rules.sub_rule_conditions src ON src.rule_id = rd.id
                JOIN rules.conditions c ON c.id = src.condition_id
                WHERE rd.type = %s::rules.system_state
                ORDER BY rd.id, src.set_number
            """
        try:
            cursor = conn.cursor(cursor_factory=RealDictCursor)
            cursor.execute(CONDITION_ROWS_QUERY, (str(device_mode),))
            return [dict(row) for row in cursor.fetchall()]
        finally:
            conn.close()

    @staticmethod
    def group_condition_rows_into_rules(rows: list[dict]) -> list[RuleDefinition]:
        """Groups the flat query result into RuleDefinition objects, one per
        rule_id, with conditions grouped into AND-groups by set_number."""
        rules_by_id: dict[int, dict] = {}
        for row in rows:
            rule_id = row["rule_id"]
            rule_bucket = rules_by_id.setdefault(
                rule_id,
                {
                    "title": row["title"],
                    "severity": row["severity"],
                    "recommendation": row["recommendation"],
                    "description": row["description"],
                    "type": row["type"],
                    "sets": {},  # set_number -> list[RuleCondition]
                },
            )
            condition = RuleCondition(
                variable_name=row["variable_name"],
                operator=row["operator"],
                value_type=row["value_type"],
                comparison_value=row["comparison_value"],
            )
            rule_bucket["sets"].setdefault(row["set_number"], []).append(condition)

        return [
            RuleDefinition(
                id=rule_id,
                title=bucket["title"],
                severity=bucket["severity"],
                recommendation=bucket["recommendation"],
                description=bucket["description"],
                type=bucket["type"],
                condition_sets=tuple(tuple(conditions) for conditions in bucket["sets"].values()),
            )
            for rule_id, bucket in rules_by_id.items()
        ]
