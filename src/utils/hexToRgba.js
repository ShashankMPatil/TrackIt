export const hexToRgba = (hex, opacity) => {
	let c = hex.replace("#", "");
	if (c.length === 3) {
		c = c
			.split("")
			.map((ch) => ch + ch)
			.join("");
	}
	const bigint = parseInt(c, 16);
	const r = (bigint >> 16) & 255;
	const g = (bigint >> 8) & 255;
	const b = bigint & 255;
	return `rgba(${r},${g},${b},${opacity})`;
};
