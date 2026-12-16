"""
Reusable graphical-representation library for model predictions.

Receives raw data and predictions directly (no file I/O).
Supports plotting any two columns — or pandas-eval expressions —
and exposes the full record set for downstream inspection.
"""

import pathlib
from typing import List, Dict, Any

import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt


class ModelPlotter:
    """
    Build a unified DataFrame of features, actuals, predictions, and
    residuals, then plot arbitrary pairs of variables against each other.

    Usage::

        plotter = ModelPlotter(output_dir, phase="validate")
        plotter.load(data, {"spc_1": y_spc_pred, "llpc_1": y_llpc_pred})

        plotter.plot("oadb_1", "llpc_1_residual")
        plotter.plot("oadb_1", "llpc_1 - llpc_1_predicted")   # expression

        df = plotter.get_records()     # full DataFrame
    """

    def __init__(self, output_dir: pathlib.Path, phase: str = "validate"):
        self._df: pd.DataFrame | None = None
        self._output_dir = output_dir
        self._output_dir.mkdir(parents=True, exist_ok=True)
        self._phase = phase

    def load(
        self,
        data: List[Dict[str, Any]],
        predictions: Dict[str, np.ndarray],
    ) -> "ModelPlotter":
        """
        Build internal DataFrame from raw data and model predictions.

        Parameters
        ----------
        data :
            Raw records (features + actuals + metadata).
        predictions :
            ``{target_column: predicted_array}``.
            For each target two derived columns are created:
            ``<target>_predicted`` and ``<target>_residual``.

        Returns self for chaining.
        """
        df = pd.DataFrame(data)
        for target_col, pred_array in predictions.items():
            df[f"{target_col}_predicted"] = pred_array
            df[f"{target_col}_residual"] = df[target_col] - pred_array
        self._df = df
        return self

    def _ensure_loaded(self):
        if self._df is None:
            raise RuntimeError("No data loaded. Call load() first.")

    def _resolve(self, expr: str) -> pd.Series:
        """Resolve a column name *or* a pandas-eval expression to a Series."""
        self._ensure_loaded()
        if expr in self._df.columns:
            return self._df[expr]
        return self._df.eval(expr)

    def plot(
        self,
        x_expr: str,
        y_expr: str,
        title: str = "",
    ) -> pathlib.Path:
        """
        Scatter-plot any two variables (or expressions).

        Parameters
        ----------
        x_expr / y_expr :
            Column name or pandas-eval expression.
            e.g. ``"oadb_1"``, ``"llpc_1 - llpc_1_predicted"``
        title :
            Custom title; auto-generated when *None*.

        Returns
        -------
        pathlib.Path
            Path to the saved PNG file.
        """
        x = self._resolve(x_expr)
        y = self._resolve(y_expr)

        fig, ax = plt.subplots(figsize=(10, 6))
        ax.scatter(x, y, alpha=0.5, s=18, edgecolors="none")

        if "residual" in y_expr.lower() or "-" in y_expr:
            ax.axhline(0, color="red", linewidth=0.8, linestyle="--")

        coeffs = np.polyfit(x, y, 1)
        trend = np.poly1d(coeffs)
        x_sorted = np.sort(x)
        ax.plot(x_sorted, trend(x_sorted), color="orange", linewidth=1.2, label="trend")

        ax.set_xlabel(x_expr, fontsize=12)
        ax.set_ylabel(y_expr, fontsize=12)
        ax.set_title(
            title or f"{y_expr}  vs  {x_expr}  ({self._phase}, n={len(x)})",
            fontsize=13,
        )
        ax.legend()
        ax.grid(True, alpha=0.3)
        fig.tight_layout()

        safe = lambda s: s.replace(" ", "_").replace("-", "minus")
        filename = self._output_dir / f"{safe(y_expr)}_vs_{safe(x_expr)}_{self._phase}.png"
        fig.savefig(filename, dpi=150)
        plt.close(fig)
        print(f"Plot saved → {filename}")
        return filename

    def plot_actual_vs_predicted(
        self,
        x_expr: str,
        actual_expr: str,
        predicted_expr: str,
        title: str = "",
    ) -> pathlib.Path:
        """
        Overlay actual and predicted values on the same scatter plot.

        Parameters
        ----------
        x_expr :
            Column name or expression for the x-axis (e.g. ``"oadb_1"``).
        actual_expr :
            Column/expression for the actual (observed) series.
        predicted_expr :
            Column/expression for the predicted series.
        title :
            Custom chart title; auto-generated when *None*.

        Returns
        -------
        pathlib.Path
            Path to the saved PNG file.
        """
        x = self._resolve(x_expr)
        y_actual = self._resolve(actual_expr)
        y_pred = self._resolve(predicted_expr)

        sort_idx = np.argsort(x.values)
        x_sorted = x.values[sort_idx]
        y_actual_sorted = y_actual.values[sort_idx]
        y_pred_sorted = y_pred.values[sort_idx]

        fig, ax = plt.subplots(figsize=(12, 6))

        ax.scatter(
            x_sorted,
            y_actual_sorted,
            color="#1f77b4",
            alpha=0.6,
            s=20,
            edgecolors="none",
            label=f"Actual ({actual_expr})",
        )
        ax.scatter(
            x_sorted,
            y_pred_sorted,
            color="#e74c3c",
            alpha=0.6,
            s=20,
            marker="x",
            label=f"Predicted ({predicted_expr})",
        )

        ax.plot(x_sorted, y_actual_sorted, color="#1f77b4", alpha=0.3, linewidth=0.8)
        ax.plot(x_sorted, y_pred_sorted, color="#e74c3c", alpha=0.3, linewidth=0.8)

        ax.set_xlabel(x_expr, fontsize=12)
        ax.set_ylabel("LLPC (PSI)", fontsize=12)
        ax.set_title(
            title
            or f"Actual vs Predicted  —  {actual_expr}  &  {predicted_expr}  vs  {x_expr}  ({self._phase}, n={len(x)})",
            fontsize=13,
        )
        ax.legend(fontsize=10)
        ax.grid(True, alpha=0.3)
        fig.tight_layout()

        safe = lambda s: s.replace(" ", "_").replace("-", "minus")
        filename = (
            self._output_dir
            / f"actual_vs_pred_{safe(actual_expr)}_vs_{safe(x_expr)}_{self._phase}.png"
        )
        fig.savefig(filename, dpi=150)
        plt.close(fig)
        print(f"Plot saved → {filename}")
        return filename

    def plot_prediction_band(
        self,
        actual_expr: str,
        predicted_expr: str,
        sigma: float,
        k: float = 3.0,
        title: str = "",
    ) -> pathlib.Path:
        """
        Scatter actual (x) vs predicted (y) with a perfect-prediction
        diagonal and a ±kσ band around it.

        Parameters
        ----------
        actual_expr :
            Column for actual values (x-axis).
        predicted_expr :
            Column for predicted values (y-axis).
        sigma :
            Residual standard deviation used to build the band.
        k :
            Number of standard deviations for the band (default 3).
        title :
            Custom chart title; auto-generated when *None*.
        """
        y_actual = self._resolve(actual_expr).values
        y_pred = self._resolve(predicted_expr).values

        sort_idx = np.argsort(y_actual)
        actual_sorted = y_actual[sort_idx]
        pred_sorted = y_pred[sort_idx]

        lo = np.min(actual_sorted)
        hi = np.max(actual_sorted)
        diag = np.linspace(lo, hi, 200)

        fig, ax = plt.subplots(figsize=(10, 10))

        ax.fill_between(
            diag,
            diag - k * sigma,
            diag + k * sigma,
            color="#2ca02c",
            alpha=0.15,
            label=f"±{k:.0f}σ band (σ={sigma:.4f})",
        )
        ax.plot(
            diag,
            diag + k * sigma,
            color="#2ca02c",
            alpha=0.4,
            linewidth=0.8,
            linestyle="--",
        )
        ax.plot(
            diag,
            diag - k * sigma,
            color="#2ca02c",
            alpha=0.4,
            linewidth=0.8,
            linestyle="--",
        )

        ax.scatter(
            actual_sorted,
            pred_sorted,
            color="#1f77b4",
            alpha=0.6,
            s=22,
            edgecolors="none",
            label="Data points",
        )

        ax.plot(diag, diag, color="#e74c3c", linewidth=1.2, label="Perfect prediction")

        ax.set_xlabel(f"Actual ({actual_expr})", fontsize=12)
        ax.set_ylabel(f"Predicted ({predicted_expr})", fontsize=12)
        ax.set_title(
            title or f"Actual vs Predicted ±{k:.0f}σ  ({self._phase}, n={len(y_actual)})",
            fontsize=13,
        )
        ax.set_aspect("equal", adjustable="datalim")
        ax.legend(fontsize=10)
        ax.grid(True, alpha=0.3)
        fig.tight_layout()

        safe = lambda s: s.replace(" ", "_").replace("-", "minus")
        filename = self._output_dir / f"pred_band_{safe(actual_expr)}_{self._phase}.png"
        fig.savefig(filename, dpi=150)
        plt.close(fig)
        print(f"Plot saved → {filename}")
        return filename

    def get_records(self) -> pd.DataFrame:
        """Return the full DataFrame (features + actuals + predictions + residuals)."""
        self._ensure_loaded()
        return self._df.copy()

    @property
    def columns(self) -> List[str]:
        """All available column names (including derived ones)."""
        self._ensure_loaded()
        return self._df.columns.tolist()
