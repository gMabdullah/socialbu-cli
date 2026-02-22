#!/usr/bin/env node
/**
 * npm run generate: read openapi.yaml and emit src/api/generated/* and src/commands/generated/*
 */

import * as path from 'path';
import { runCodegen } from '../src/codegen/run';

const projectRoot = path.resolve(__dirname, '..');
const openApiPath = path.join(projectRoot, 'openapi.yaml');
const srcDir = path.join(projectRoot, 'src');

runCodegen(openApiPath, srcDir);
console.log('Generated api/generated/* and commands/generated/* from openapi.yaml');
