const fs = require('fs');
const path = require('path');

const handlerPath = path.join(__dirname, '.netlify', 'functions-internal', '___netlify-server-handler', '___netlify-server-handler.mjs');

if (fs.existsSync(handlerPath)) {
    const content = fs.readFileSync(handlerPath, 'utf8');
    fs.writeFileSync(path.join(__dirname, 'inspect.txt'), content.substring(0, 1000));
    console.log("Inspection file created.");
} else {
    console.log("File not found.");
}
