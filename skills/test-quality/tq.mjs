#!/usr/bin/env node
// The test-quality command (ADR 0028 Interface): `node skills/test-quality/tq.mjs check ...`, the same as cli.mjs. Usage and exit codes: cli.mjs.
import { cli } from './cli.mjs';

process.exitCode = await cli(process.argv.slice(2));
