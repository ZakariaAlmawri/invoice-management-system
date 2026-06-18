// convert-font.js
import fs from "fs";
import path from "path";

const fontPath = path.resolve("./src/assets/fonts/Amiri-Regular.ttf");
const outputPath = path.resolve("./src/assets/fonts/Amiri-Regular.js");

// قراءة وتحويل إلى base64
const fontData = fs.readFileSync(fontPath).toString("base64");

// إنشاء ملف JavaScript جاهز للتضمين
const jsContent = `export default "${fontData}";\n`;

fs.writeFileSync(outputPath, jsContent);
console.log("✅ تم إنشاء الملف:", outputPath);
