function raw(hex: string, name: string, r: number, g: number, b: number, h: number, s: number, l: number) {
  return {
    hex: { value: "#" + hex, clean: hex },
    rgb: { r, g, b, value: "rgb(" + r + ", " + g + ", " + b + ")" },
    hsl: { h, s, l, value: "hsl(" + h + ", " + s + "%, " + l + "%)" },
    name: { value: name },
    cmyk: { value: "cmyk(0, 0, 0, 0)" },
    contrast: { value: "#ffffff" },
  };
}

export const RAW_SCHEME = {
  mode: "analogic",
  count: "6",
  colors: [
    raw("6D28D9", "Purple Heart", 109, 40, 217, 262, 69, 50),
    raw("4F28D9", "Royal Purple", 79, 40, 217, 253, 69, 50),
    raw("8B28D9", "Purple", 139, 40, 217, 274, 69, 50),
    raw("A928D9", "Purple", 169, 40, 217, 284, 69, 50),
    raw("C728D9", "Purple", 199, 40, 217, 293, 69, 50),
    raw("D928C0", "Purple", 217, 40, 192, 308, 69, 50),
  ],
};

export const RAW_EMPTY_SCHEME = { mode: "analogic", count: "0", colors: [] };

export const RAW_ID = raw("6D28D9", "Purple Heart", 109, 40, 217, 262, 69, 50);
