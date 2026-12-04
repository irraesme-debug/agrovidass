const fs = require('fs');

let content = fs.readFileSync('agrovida/js/analisis.js', 'utf8');

// Replace high thresholds in perfilesPatologicos
// E.g. necrosis < 0.14 -> necrosis < 0.03
content = content.replace(/necrosis < 0\.(1[0-9]|2[0-9])/g, 'necrosis < 0.03');
content = content.replace(/clorosis < 0\.(1[0-9]|2[0-9])/g, 'clorosis < 0.04');
content = content.replace(/blanco < 0\.(1[0-9]|2[0-9])/g, 'blanco < 0.04');
content = content.replace(/oscuro < 0\.(1[0-9]|2[0-9])/g, 'oscuro < 0.04');
content = content.replace(/verde < 0\.(2[5-9]|3[0-9]|4[0-9])/g, 'verde < 0.12');
content = content.replace(/mohoGris < 0\.(1[0-9]|2[0-9])/g, 'mohoGris < 0.04');

// Update UMBRAL_COINCIDENCIA from 0.76 to 0.55
content = content.replace(/UMBRAL_COINCIDENCIA: 0\.76,/, 'UMBRAL_COINCIDENCIA: 0.55,');
content = content.replace(/UMBRAL_ALTA: 0\.86,/, 'UMBRAL_ALTA: 0.75,');

fs.writeFileSync('agrovida/js/analisis.js', content, 'utf8');
console.log('Thresholds updated successfully');
