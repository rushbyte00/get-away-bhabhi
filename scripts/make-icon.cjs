const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

(async () => {
  const pngPath = path.join(__dirname, "..", "src", "assets", "logo.png");
  const icoPath = path.join(__dirname, "..", "build", "icon.ico");

  fs.mkdirSync(path.join(__dirname, "..", "build"), { recursive: true });

  const sizes = [256, 128, 96, 64, 48, 32, 16];
  const buffers = await Promise.all(
    sizes.map((size) =>
      sharp(pngPath)
        .resize(size, size, { fit: "contain", background: { r: 7, g: 12, b: 10 } })
        .png()
        .toBuffer(),
    ),
  );

  const icoBuf = await sharp({
    create: {
      input: sizes.map((size, i) => ({
        type: "png",
        width: size,
        height: size,
        channels: buffers[i],
      })),
    },
  })
    .png()
    .toBuffer();

  fs.writeFileSync(icoPath, icoBuf);
  console.log("icon.ico created");
})();
