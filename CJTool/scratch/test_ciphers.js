// Mock environment
global.currentLang = 'vi';

function escapeHtml(str) {
    if (typeof str !== 'string') return String(str);
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function parseSslCipher(cipherSuite) {
    let kex = "RSA";
    let method = "RSA";
    let encryption = "Unknown";
    
    let suite = String(cipherSuite).toUpperCase();
    
    if (suite.includes("ECDHE")) {
        kex = "ECDHE";
        suite = suite.replace("ECDHE", "");
    } else if (suite.includes("ECDH")) {
        kex = "ECDH";
        suite = suite.replace("ECDH", "");
    } else if (suite.includes("EDH") || suite.includes("DHE")) {
        kex = "DHE";
        suite = suite.replace(/EDH|DHE/, "");
    } else if (suite.includes("DH")) {
        kex = "DH";
        suite = suite.replace("DH", "");
    } else if (suite.includes("RSA")) {
        kex = "RSA";
    }
    
    suite = suite.replace(/^[-_]+/, "");
    
    if (suite.startsWith("RSA")) {
        method = "RSA";
        suite = suite.replace("RSA", "");
    } else if (suite.startsWith("ECDSA")) {
        method = "ECDSA";
        suite = suite.replace("ECDSA", "");
    } else if (suite.startsWith("DSS")) {
        method = "DSS";
        suite = suite.replace("DSS", "");
    } else {
        method = kex;
    }
    
    suite = suite.replace(/^[-_]+/, "");
    
    let encMatch = suite.match(/AES\d+|CAMELLIA\d+|3DES|DES|RC4|CHACHA20|POLY1305|RC2|IDEA/i);
    if (encMatch) {
        encryption = encMatch[0];
        if (suite.includes("GCM")) encryption += " (GCM)";
        else if (suite.includes("CBC")) encryption += " (CBC)";
    } else {
        encryption = suite.split("-")[0] || "Unknown";
    }
    
    return { kex, method, encryption };
}

function formatCipherCell(cipherStr) {
    if (!cipherStr) return '<span style="color: var(--ink-gray);">Plaintext</span>';
    
    const str = String(cipherStr).trim();
    const strLower = str.toLowerCase();
    
    if (strLower === 'closed' || strLower === 'none' || strLower === '-' || 
        strLower.includes('không') || strLower.includes('plaintext') ||
        strLower === 'unencrypted' || strLower === 'cleartext') {
        return '<span style="color: var(--ink-gray);">Plaintext</span>';
    }
    
    let cipherName = str;
    
    const parenMatch = str.match(/\(([^)]+)\)/);
    if (parenMatch) {
        cipherName = parenMatch[1];
    } else {
        // Strip TLS/SSL version prefixes (requiring version digits so we don't strip TLS from cipher names like TLS_AES_128)
        cipherName = str.replace(/^(TLSv\d+\.?\d*|SSLv\d+\.?\d*|TLS\s*v?\d+\.?\d*|SSL\s*v?\d+\.?\d*)\s*/i, '').trim();
    }
    cipherName = cipherName.replace(/^[-_]+/, "").replace(/[-_]+$/, "");
    
    const isSsl = strLower.includes('ssl') && !strLower.includes('tls');
    
    if (isSsl) {
        let verNum = "";
        const sslMatch = str.match(/SSLv(\d+\.?\d*)/i);
        if (sslMatch) verNum = sslMatch[1];
        let verText = verNum ? `SSL v${verNum}` : "SSL";
        
        const parsed = parseSslCipher(cipherName);
        console.log(`[SSL DETECTED] input: "${cipherStr}" => KEX: ${parsed.kex}, Method: ${parsed.method}, Encryption: ${parsed.encryption}`);
        return `SSL`;
    }
    
    let versionText = "TLS v1.2";
    
    const tlsMatch = str.match(/TLS[v\s_-]?(1\.[0-3]|1)/i);
    if (tlsMatch) {
        const verNum = tlsMatch[1];
        if (verNum === "1.3") versionText = "TLS v1.3";
        else if (verNum === "1.2") versionText = "TLS v1.2";
        else if (verNum === "1.1") versionText = "TLS v1.1";
        else if (verNum === "1.0" || verNum === "1") versionText = "TLS v1.0";
        else versionText = `TLS v${verNum}`;
    } else {
        if (strLower.includes("tls_aes_") || strLower.includes("tls_chacha20_") || strLower.includes("tls_aes_128")) {
            versionText = "TLS v1.3";
        }
    }
    
    console.log(`[TLS DETECTED] input: "${cipherStr}" => output text: "${versionText}" (cipher suite name: "${cipherName}")`);
    return versionText;
}

// Run test cases
console.log("--- Plaintext cases ---");
console.log("Expect Plaintext:", formatCipherCell(""));
console.log("Expect Plaintext:", formatCipherCell("closed"));
console.log("Expect Plaintext:", formatCipherCell("plaintext / không mã hoá"));
console.log("Expect Plaintext:", formatCipherCell("none"));

console.log("\n--- SSL cases ---");
console.log("Expect SSL:", formatCipherCell("SSLv3 (DES-CBC3-SHA)"));
console.log("Expect SSL:", formatCipherCell("SSLv2 (RC4-MD5)"));
console.log("Expect SSL:", formatCipherCell("SSL (AES128-SHA)"));

console.log("\n--- TLS cases ---");
console.log("Expect TLS v1.3:", formatCipherCell("TLSv1.3 (TLS_AES_256_GCM_SHA384)"));
console.log("Expect TLS v1.2:", formatCipherCell("TLSv1.2 (ECDHE-RSA-AES256-GCM-SHA384)"));
console.log("Expect TLS v1.0:", formatCipherCell("TLSv1 (ECDHE-RSA-AES128-SHA)"));
console.log("Expect TLS v1.2:", formatCipherCell("ECDHE-RSA-AES128-GCM-SHA256"));
console.log("Expect TLS v1.3:", formatCipherCell("TLS_CHACHA20_POLY1305_SHA256"));
console.log("Expect TLS v1.2:", formatCipherCell("TLS 1.2 (AES128-SHA256)"));
console.log("Expect TLS v1.3:", formatCipherCell("TLS 1.3 (TLS_AES_128_GCM_SHA256)"));
