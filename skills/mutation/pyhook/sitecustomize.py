# Node's coverage has no data for Python; coverage.python.test.mjs runs this file.
# allow: NoData A8
"""Line coverage of each Python process that a test run starts (ADR 0042).

coverage.mjs puts this folder first on PYTHONPATH, so Python imports this file at start. It starts coverage.py, and at exit it writes one file
py-<pid>-<random>.json into MUTATION_COVER_DIR: {"state": "ok" | "nocov" | "partial", "files": {path: {"statements": [...], "ran": [...]}}}.
nocov: coverage.py is not installed. partial: another coverage tool (pytest-cov ...) ran in the process and paused this one, so lines are missing.
It never makes the tested program fail: each error ends as "partial" or as no file.
"""
import os
import sys


def _chain():
    """Import the sitecustomize that this file hides, if there is one."""
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path[:] = [p for p in sys.path if os.path.abspath(p or ".") != here]
    mine = sys.modules.pop("sitecustomize", None)
    try:
        import sitecustomize  # noqa: F401
    except ImportError as e:
        if e.name != "sitecustomize":
            raise
    finally:
        if mine is not None:
            sys.modules.setdefault("sitecustomize", mine)


def _write(folder, doc):
    path = os.path.join(folder, f"py-{os.getpid()}-{uuid.uuid4().hex}.json")
    try:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(doc, f)
    except OSError:
        pass  # a sandbox: no document means "not known"


def _hides(folder, name):
    return os.path.isfile(os.path.join(folder, name + ".py")) or os.path.isfile(os.path.join(folder, name, "__init__.py"))


def _own(root):
    """The entries of sys.path that hold the project's own modules: this hook must not load one of them."""
    scripts = [os.path.dirname(os.path.abspath(a)) for a in getattr(sys, "orig_argv", [])[1:] if a.endswith(".py")]  # Python adds the folder of the script later
    inside = [p for p in sys.path + scripts if (os.path.realpath(p or ".") + os.sep).startswith(root + os.sep)]
    return [p for p in inside if "site-packages" not in p]


def _load(root):
    """Import what the hook needs from outside the project. A module that the project has too is unloaded again: the program must get its own one."""
    global atexit, coverage, json, uuid
    own, path, before = _own(root), sys.path[:], set(sys.modules)
    sys.path[:] = [p for p in path if p not in own]
    try:
        import atexit
        import json
        import uuid

        import coverage
    finally:
        sys.path[:] = path
        names = {m.partition(".")[0] for m in set(sys.modules) - before}
        hidden = {n for n in names if any(_hides(p, n) for p in own)}
        for m in [m for m in sys.modules if m not in before and m.partition(".")[0] in hidden]:
            del sys.modules[m]
    if hidden:
        raise ImportError("the project has a module of its own with the name " + ", ".join(sorted(hidden)))


def _start(folder, root):
    core = os.environ.get("COVERAGE_CORE")
    try:
        _load(root)
        os.environ["COVERAGE_CORE"] = "ctrace"  # the core that a nested coverage pauses and that needs no new Python
        ours = coverage.Coverage(
            data_file=None, config_file=False, include=[os.path.join(root, "*")], omit=["*/site-packages/*", "*/node_modules/*"], messages=False
        )
        ours._warn = lambda *args, **kwargs: None  # "No data was collected" goes to stderr, and a test may read that
        ours.start()
    except BaseException:  # noqa: BLE001 (a broken install must not break the test)
        _write(folder, {"state": "nocov"})
        return
    finally:
        if core is None:
            os.environ.pop("COVERAGE_CORE", None)
        else:
            os.environ["COVERAGE_CORE"] = core

    others = []
    start = coverage.Coverage.start

    def watched(self, *args, **kwargs):
        if self is not ours:
            others.append(True)
        return start(self, *args, **kwargs)

    coverage.Coverage.start = watched

    def dump():
        files, state = {}, "partial" if others else "ok"
        try:
            ours.stop()
            data = ours.get_data()
            for path in data.measured_files():
                real = os.path.realpath(path)
                if not real.startswith(root + os.sep):
                    continue
                _, statements, _, missing, _ = ours.analysis2(path)
                files[os.path.relpath(real, root)] = {"statements": statements, "ran": sorted(set(statements) - set(missing))}
        except Exception:  # noqa: BLE001 (the same: the program is ending)
            state = "partial"
        _write(folder, {"state": state, "files": files})

    atexit.register(dump)


_folder, _root = os.environ.get("MUTATION_COVER_DIR"), os.environ.get("MUTATION_COVER_ROOT")
_chain()
if _folder and _root:
    _start(_folder, os.path.realpath(_root))
