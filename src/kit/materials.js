import * as THREE from 'three';

export const paint = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...opts });
export const matte = (color, opts = {}) => paint(color, { roughness: 0.95, ...opts });
export const glass = (opts = {}) => new THREE.MeshStandardMaterial({ color: 0x1a2744, roughness: 0.08, metalness: 0.7, ...opts });
export const metal = (color = 0xc8ccd6, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.75, ...opts });
/** A surface that emits light of its own colour; intensity is usually driven by the sky's night registry. */
export const glow = (color, intensity = 1, opts = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4, ...opts });
