import json
import logging
import sys
from pathlib import Path
from typing import Any, Tuple, List, Dict
import numpy as np
import pandas as pd
import joblib

logger = logging.getLogger("claimguard.model_service")

# Ensure unpickling compatibility across pandas versions
try:
    import pandas._libs.arrays as pla
    import pandas.core.arrays.string_ as string_mod
    
    unpickler_func = [v for k, v in pla.__dict__.items() if "__pyx_unpickle_NDArrayBacked" in k]
    if unpickler_func:
        fn = unpickler_func[0]
        def custom_setstate(self, state):
            if isinstance(state, tuple) and len(state) == 2:
                dtype, arr = state
                self.__setstate_cython__((dtype, arr, {}))
            else:
                super(string_mod.StringArray, self).__setstate__(state)
        string_mod.StringArray.__setstate__ = custom_setstate
except Exception as patch_exc:
    logger.warning(f"Note on pandas unpickle patch: {patch_exc}")


# Exact schema expected by the original pipeline
INTERNAL_DEFAULTS: Dict[str, Any] = {"claim_number": 0, "claim_day_of_week": ""}

RAW_INPUT_COLUMNS = [
    "claim_number", "age_of_driver", "gender", "marital_status", "safety_rating",
    "annual_income", "high_education", "address_change", "property_status", "zip_code",
    "claim_date", "claim_day_of_week", "accident_site", "past_num_of_claims",
    "witness_present", "liab_prct", "channel", "police_report", "age_of_vehicle",
    "vehicle_category", "vehicle_price", "vehicle_color", "total_claim", "injury_claim",
    "policy deductible", "annual premium", "days open", "form defects",
]

CLEANED_FEATURE_COLUMNS = [
    "age_of_driver", "gender", "marital_status", "safety_rating", "annual_income",
    "high_education", "address_change", "property_status", "accident_site",
    "past_num_of_claims", "witness_present", "liab_prct", "channel", "police_report",
    "age_of_vehicle", "vehicle_category", "vehicle_price", "vehicle_color", "total_claim",
    "injury_claim", "policy deductible", "annual premium", "days open", "form defects",
    "claim_month", "claim_weekday", "claim_year", "zip_region", "claim_to_price",
    "injury_share", "claim_to_income", "premium_to_income", "claim_to_deductible",
]

NUMERIC_FIELDS = {
    "age_of_driver": ("Driver age", 16.0, 100.0, 1.0, 40.0),
    "safety_rating": ("Safety rating", 0.0, 100.0, 1.0, 70.0),
    "annual_income": ("Annual income", 1.0, 10_000_000.0, 100.0, 60_000.0),
    "zip_code": ("ZIP code", 0.0, 99999.0, 1.0, 50000.0),
    "past_num_of_claims": ("Previous claims", 0.0, 100.0, 1.0, 0.0),
    "liab_prct": ("Liability percentage", 0.0, 100.0, 1.0, 50.0),
    "age_of_vehicle": ("Vehicle age (years)", 0.0, 100.0, 1.0, 5.0),
    "vehicle_price": ("Vehicle price", 1.0, 10_000_000.0, 100.0, 25_000.0),
    "total_claim": ("Total claim amount", 0.0, 10_000_000.0, 100.0, 20_000.0),
    "injury_claim": ("Injury claim amount", 0.0, 10_000_000.0, 100.0, 4_000.0),
    "policy deductible": ("Policy deductible", 0.0, 1_000_000.0, 100.0, 1_000.0),
    "annual premium": ("Annual premium", 0.0, 1_000_000.0, 10.0, 1_200.0),
    "days open": ("Days claim open", 0.0, 10_000.0, 0.1, 9.0),
    "form defects": ("Form defects", 0.0, 100.0, 1.0, 0.0),
}

BINARY_FIELDS = {
    "high_education": "Higher education",
    "address_change": "Address changed recently",
    "witness_present": "Witness present",
    "police_report": "Police report filed",
}

CATEGORY_OPTIONS = {
    "gender": ["M", "F"],
    "marital_status": ["0", "1"],
    "property_status": ["Own", "Rent"],
    "accident_site": ["Highway", "Local", "Parking Lot"],
    "channel": ["Phone", "Online", "Broker"],
    "vehicle_category": ["Large", "Medium", "Compact"],
    "vehicle_color": ["silver", "black", "gray", "red", "white", "blue", "other"],
}


class ModelService:
    _instance = None

    def __init__(self):
        self.pipeline = None
        self.threshold = 0.18
        self.is_loaded = False
        self.raw_columns = RAW_INPUT_COLUMNS

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = ModelService()
        return cls._instance

    def load_artifacts(self, model_dir: str, model_filename: str = "vehicle_insurance_fraud_best_model.pkl", threshold_filename: str = "threshold.json"):
        """Load the ML model pipeline and classification threshold once at startup."""
        if self.is_loaded:
            return

        model_path = Path(model_dir) / model_filename
        threshold_path = Path(model_dir) / threshold_filename

        if not model_path.is_file() or not threshold_path.is_file():
            # Check fallback to project model folder
            fallback_dir = Path(__file__).resolve().parent.parent.parent.parent / "model"
            if (fallback_dir / model_filename).is_file():
                model_path = fallback_dir / model_filename
                threshold_path = fallback_dir / threshold_filename
            else:
                raise FileNotFoundError(f"Required model artifacts not found at {model_path}")

        # Ensure custom transformer fraud_preprocessing can be resolved
        ml_models_dir = str(model_path.parent)
        if ml_models_dir not in sys.path:
            sys.path.insert(0, ml_models_dir)
        src_dir = str(Path(__file__).resolve().parent.parent.parent.parent / "src")
        if src_dir not in sys.path:
            sys.path.insert(0, src_dir)

        import fraud_preprocessing  # noqa: F401

        logger.info(f"Loading pipeline from {model_path}...")
        self.pipeline = joblib.load(model_path)

        with open(threshold_path, "r", encoding="utf-8") as f:
            threshold_data = json.load(f)
            self.threshold = float(threshold_data.get("threshold", 0.18))

        self.is_loaded = True
        logger.info(f"Model successfully loaded. Classes: {self.pipeline.classes_}, Threshold: {self.threshold}")

    def prepare_input(self, values: Dict[str, Any]) -> pd.DataFrame:
        """Enforce the exact raw schema and column ordering recorded by the fitted pipeline."""
        row = {**INTERNAL_DEFAULTS, **values}
        
        # Harmonize field names if aliases used
        if "annual_premium" in row and "annual premium" not in row:
            row["annual premium"] = row["annual_premium"]
        if "policy_deductible" in row and "policy deductible" not in row:
            row["policy deductible"] = row["policy_deductible"]
        if "days_open" in row and "days open" not in row:
            row["days open"] = row["days_open"]
        if "form_defects" in row and "form defects" not in row:
            row["form defects"] = row["form_defects"]

        # Ensure claim_date is formatted as M/D/YYYY
        if "claim_date" in row:
            cdate = str(row["claim_date"])
            if "-" in cdate:
                try:
                    parts = cdate.split("-")
                    if len(parts) == 3:
                        y, m, d = int(parts[0]), int(parts[1]), int(parts[2])
                        row["claim_date"] = f"{m}/{d}/{y}"
                except Exception:
                    pass

        missing = [col for col in self.raw_columns if col not in row]
        if missing:
            raise ValueError(f"Missing required features: {missing}")

        return pd.DataFrame([[row[col] for col in self.raw_columns]], columns=self.raw_columns)

    def predict(self, input_frame: pd.DataFrame) -> Tuple[bool, float, float, str]:
        """Generate prediction and probabilities using the saved pipeline."""
        if not self.is_loaded or self.pipeline is None:
            raise RuntimeError("Model pipeline is not loaded.")

        classes = list(self.pipeline.classes_)
        if 1 not in classes:
            raise ValueError("Model has no fraud class 1.")

        probabilities = self.pipeline.predict_proba(input_frame)[0]
        fraud_prob = float(probabilities[classes.index(1)])
        legit_prob = float(probabilities[classes.index(0)])
        
        is_fraud = fraud_prob >= self.threshold

        # Risk level determination based on probability relative to threshold
        if fraud_prob >= max(0.35, self.threshold * 1.5):
            risk_level = "High"
        elif fraud_prob >= self.threshold:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        return is_fraud, fraud_prob, legit_prob, risk_level

    def calculate_local_impacts(self, raw_values: Dict[str, Any], baseline_fraud_prob: float) -> List[Dict[str, str]]:
        """Compute one-at-a-time what-if changes for this claim using the exact original pipeline."""
        from datetime import date, timedelta
        
        values = raw_values.copy()
        scenarios = []
        descriptions = []
        active_fields = []

        for field in self.raw_columns:
            if field in INTERNAL_DEFAULTS:
                continue

            scenario = values.copy()
            if field in NUMERIC_FIELDS:
                _, minimum, maximum, step, current = NUMERIC_FIELDS[field]
                current_val = float(scenario.get(field, current))
                changed_val = min(maximum, current_val * 1.10 if current_val else minimum + step)
                if changed_val == current_val:
                    changed_val = max(minimum, current_val - step)
                scenario[field] = changed_val
                descriptions.append(f"Change from {current_val:g} to {changed_val:g}")
                active_fields.append(field)
            elif field in BINARY_FIELDS:
                current_val = int(scenario.get(field, 0))
                scenario[field] = 1 - current_val
                descriptions.append(f"Switch to {'Yes' if scenario[field] else 'No'}")
                active_fields.append(field)
            elif field in CATEGORY_OPTIONS:
                choices = CATEGORY_OPTIONS[field]
                current_val = scenario.get(field, choices[0])
                current_idx = choices.index(current_val) if current_val in choices else 0
                scenario[field] = choices[(current_idx + 1) % len(choices)]
                descriptions.append(f"Switch to {scenario[field]}")
                active_fields.append(field)
            elif field == "claim_date":
                cdate_str = str(scenario.get(field, "1/1/2026"))
                try:
                    if "-" in cdate_str:
                        y, m, d = (int(p) for p in cdate_str.split("-"))
                    else:
                        m, d, y = (int(p) for p in cdate_str.split("/"))
                    dt = date(y, m, d) + timedelta(days=30)
                    scenario[field] = f"{dt.month}/{dt.day}/{dt.year}"
                    descriptions.append("Move claim date 30 days later")
                    active_fields.append(field)
                except Exception:
                    continue
            else:
                continue
            scenarios.append(scenario)

        if not scenarios:
            return []

        frames = [self.prepare_input(scen) for scen in scenarios]
        scenario_df = pd.concat(frames, ignore_index=True)
        classes = list(self.pipeline.classes_)
        fraud_idx = classes.index(1)
        scenario_probs = self.pipeline.predict_proba(scenario_df)[:, fraud_idx]
        deltas = (scenario_probs - baseline_fraud_prob) * 100

        results = []
        for i, field in enumerate(active_fields):
            results.append({
                "field": field.replace("_", " ").title(),
                "what_if_change": descriptions[i],
                "fraud_probability": f"{scenario_probs[i]:.2%}",
                "change": f"{deltas[i]:+.2f} percentage points"
            })

        # Sort by magnitude of change descending
        results.sort(key=lambda x: abs(float(x["change"].replace(" percentage points", "").replace("+", ""))), reverse=True)
        return results
