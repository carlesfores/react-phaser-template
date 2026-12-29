export function getPanelSize(width, height) {

  return {
    width: Math.max(200, Math.min(640, width - 16)),
    height: Math.max(280, Math.min(420, height - 32)),
  };
}
