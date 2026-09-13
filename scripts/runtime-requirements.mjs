// Intersection of the Node engine ranges in the locked frontend dependencies.
export const nodeRequirement = "Node.js 22.22.2+ (22.x), 24.15.0+ (24.x), or 26+";

export function supportsNode(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) return false;
  const [, major, minor, patch] = match.map(Number);
  return major >= 26 ||
    (major === 24 && minor >= 15) ||
    (major === 22 && (minor > 22 || (minor === 22 && patch >= 2)));
}
