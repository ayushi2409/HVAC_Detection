"""Single-command test runner. Usage: python run_tests.py [pytest-args]"""

import subprocess
import sys
from pathlib import Path

project_dir = Path(__file__).parent

cmd = [
    sys.executable, "-m", "pytest",
    "tests/test_api.py",
    "-v", "--tb=short",
    *sys.argv[1:],
]

result = subprocess.run(cmd, cwd=project_dir, env={
    **__import__("os").environ,
    "PYTHONPATH": str(project_dir / "src"),
})
sys.exit(result.returncode)
