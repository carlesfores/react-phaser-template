export const COLORS = {
  background: "#0A110D",
  panel: "#111B15",
  border: "#2B3D31",
  text: "#E8DCC0",
  muted: "#7C8C7E",
  accent: "#F2C14E",
};

export const SUIT_COLORS = {
  oros: "#F2C14E",
  copas: "#D4574E",
  espadas: "#5C9FD6",
  bastos: "#86B05A",
};

export const FONT_FAMILY =
  '"Cascadia Mono", "IBM Plex Mono", "Courier New", monospace';

export const textStyle = (overrides = {}) => ({
  fontFamily: FONT_FAMILY,
  color: COLORS.text,
  ...overrides,
});

export const TEXT_STYLES = {
  emblem: textStyle({
    fontSize: 14,
    color: COLORS.muted,
    align: "center",
  }),
  title: textStyle({
    fontSize: 30,
    color: COLORS.muted,
    align: "center",
    fontStyle: "bold",
    color: COLORS.accent,
  }),
  option: textStyle({
    fontSize: 18,
    align: "center",
  }),
  muted: textStyle({
    fontSize: 18,
    color: COLORS.muted,
    align: "center",
  }),
  status: textStyle({
    fontSize: 20,
    color: SUIT_COLORS.bastos,
    align: "center",
  }),
  hint: textStyle({
    fontSize: 14,
    color: COLORS.muted,
    align: "center",
  }),
};

export function hexToNumber(hex) {
  return Number.parseInt(hex.replace("#", ""), 16);
}

