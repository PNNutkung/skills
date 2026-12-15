# The Python stub of the test-quality blank-source run (ADR 0028 "Stubs for the blank-source run", DoD Blank). blank.mjs puts this folder first on
# PYTHONPATH and sets TQ_STUB_ROOT=<repo>: a meta-path finder then gives a stub module for every module whose file is a non-test .py source inside the
# repo. Any attribute of a stub module is a stub object, and any use of that object (call, compare, truth, str, attribute, item) raises TQStubError with
# code TQ_STUB. Tests, conftest, test helpers, fixtures, site-packages and modules outside the repo load as they are. TQ_STUB_FILES (absolute paths joined by
# os.pathsep) limits the stubs to those files. Without TQ_STUB_ROOT nothing is installed.
# No Python coverage tool in this repo; stub-py.test.mjs tests this file end to end (ADR 0028 A30):
# allow: NoData A30
import importlib.abc
import importlib.machinery
import os
import re
import sys
import types

# the mutation skill's test pattern (skills/mutation/proc.mjs TEST), as in select.mjs
TEST = re.compile(r"(^|/)(tests?|__tests__|specs?|e2e|cypress|playwright)/|(^|/)(test_|conftest)[^/]*$|[_.](test|spec)\.\w+$", re.I)
# test helpers sit in test folders (TEST); a pkg/helpers/ module or app_config.py is source and becomes a stub
HELPER = re.compile(r"(^|/)(fixtures|__mocks__|site-packages|dist-packages|\.?venv|\.tox)/")


class TQStubError(Exception):
    code = "TQ_STUB"


def _fail(name, file):
    raise TQStubError(f"TQ_STUB: {name} of {file} is a stub in the test-quality blank-source run; a test that passes here does not use the code")


class Stub:
    def __init__(self, name, file):
        object.__setattr__(self, "_tq_name", name)
        object.__setattr__(self, "_tq_file", file)

    def _tq_fail(self, *args, **kwargs):
        _fail(object.__getattribute__(self, "_tq_name"), object.__getattribute__(self, "_tq_file"))

    __call__ = __getattr__ = __setattr__ = __delattr__ = __getitem__ = __setitem__ = __delitem__ = _tq_fail
    __eq__ = __ne__ = __lt__ = __le__ = __gt__ = __ge__ = __bool__ = __len__ = __iter__ = __contains__ = _tq_fail
    __str__ = __int__ = __float__ = __index__ = __hash__ = __format__ = __enter__ = __exit__ = __await__ = _tq_fail
    __add__ = __radd__ = __sub__ = __rsub__ = __mul__ = __rmul__ = __truediv__ = __floordiv__ = __mod__ = __neg__ = _tq_fail


class StubModule(types.ModuleType):
    def __getattr__(self, name):
        if name.startswith("__") and name.endswith("__"):
            raise AttributeError(name)
        return Stub(name, self.__dict__.get("__file__"))


class StubLoader(importlib.abc.Loader):
    def __init__(self, file):
        self.file = file

    def create_module(self, spec):
        mod = StubModule(spec.name)
        mod.__file__ = self.file
        return mod

    def exec_module(self, module):
        return None


def should_stub(file, root, files):
    real = os.path.realpath(file)
    rel = os.path.relpath(real, root).replace(os.sep, "/")
    inside = real.endswith(".py") and real.startswith(root + os.sep) and (files is None or real in files)
    return inside and not TEST.search(rel) and not HELPER.search(rel)


class StubFinder(importlib.abc.MetaPathFinder):
    def __init__(self, root, files):
        self.root, self.files = root, files

    def find_spec(self, fullname, path, target=None):
        spec = importlib.machinery.PathFinder.find_spec(fullname, path)
        if spec is None or not spec.origin or not should_stub(spec.origin, self.root, self.files):
            return None
        pkg = spec.submodule_search_locations is not None
        out = importlib.machinery.ModuleSpec(fullname, StubLoader(spec.origin), origin=spec.origin, is_package=pkg)
        if pkg:
            out.submodule_search_locations = list(spec.submodule_search_locations)
        return out


def install(env=os.environ):
    root = env.get("TQ_STUB_ROOT")
    if not root:
        return
    files = env.get("TQ_STUB_FILES")
    finder = StubFinder(os.path.realpath(root), {os.path.realpath(f) for f in files.split(os.pathsep) if f} if files else None)
    # just before the path finder: a builtin or frozen module wins over a repo file of the same name, as it does without the stub
    sys.meta_path.insert(sys.meta_path.index(importlib.machinery.PathFinder), finder)


install()
