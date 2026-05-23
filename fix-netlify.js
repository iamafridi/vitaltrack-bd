const fs = require('fs');
const path = require('path');

const handlerPath = path.join(__dirname, '.netlify', 'functions-internal', '___netlify-server-handler', '___netlify-server-handler.mjs');

if (fs.existsSync(handlerPath)) {
    let content = fs.readFileSync(handlerPath, 'utf8');
    
    console.log("Original content snippet:", content.substring(0, 500));

    // We need to fix the backslashes that were incorrectly injected.
    // Since \v and \t are interpreted as escape characters, we search for them specifically.
    // \v is \x0B (Vertical Tab), \t is \x09 (Horizontal Tab)
    
    // Replace all backslashes with forward slashes first
    // In the actual file content, if it's '\var', it's actually [quote, \v, a, r, ...]
    // But sometimes it might be literal backslashes if they were escaped.
    
    // Let's do a broad replacement of the known problematic patterns
    content = content.replace(/\x0bar/g, '/var'); // \v + ar -> /var
    content = content.replace(/\x09ask/g, '/task'); // \t + ask -> /task
    content = content.replace(/\x0bitaltrack-bd/g, '/vitaltrack-bd'); // \v + italtrack-bd -> /vitaltrack-bd
    
    // Also catch any literal backslashes that might be left
    content = content.replace(/\\/g, '/');

    fs.writeFileSync(handlerPath, content);
    console.log("Successfully patched Netlify handler with aggressive replacement!");
} else {
    console.log("Handler file not found at " + handlerPath);
}
