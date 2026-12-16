// Node module-resolution hook: maps the browser importmap ('three',
// 'three/addons/...') onto the vendored copies in play/vendor/, so audit
// scripts can import the game's own ES modules unchanged.
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const VENDOR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..', '..', '..', 'play', 'vendor');

export async function resolve(specifier, context, next) {
  if (specifier === 'three') return { url: pathToFileURL(path.join(VENDOR, 'three.module.js')).href, shortCircuit: true };
  if (specifier.startsWith('three/addons/')) {
    return { url: pathToFileURL(path.join(VENDOR, 'addons', specifier.slice('three/addons/'.length))).href, shortCircuit: true };
  }
  return next(specifier, context);
}
