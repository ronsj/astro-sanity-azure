// Azure reads this file from the root of the deployed folder, but Sanity
// copies its own static/ folder to dist/static, so we place it ourselves.
import { copyFileSync } from 'node:fs';

copyFileSync('staticwebapp.config.json', 'dist/staticwebapp.config.json');
