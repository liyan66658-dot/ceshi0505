var TS = TS || {};

// PRNG
TS.mulberry32 = function(a) {
    return function() {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
};

// Math utilities
TS.hexToRgb = function(hex) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16)
    ] : [255, 255, 255];
};

TS.pingPongIndex = function(i, n) {
    var m = n - 1;
    var cycle = m * 2;
    var phase = i % cycle;
    return phase <= m ? phase : cycle - phase;
};

// Grid types
TS.Hex = 0;
TS.Square = 1;
TS.Tri = 2;

// Build chunk
TS.buildTownscaperChunk = function(n, seed, tolerance, relax) {
    var rng = TS.mulberry32(seed);
    var vertices = [];
    var indices = [];
    
    // Generate a simple grid for demonstration
    var size = n * 2 + 1;
    var scale = 1;
    
    for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
            vertices.push({
                x: (x - n) * scale,
                y: (y - n) * scale * 0.866,
                z: 0
            });
        }
    }
    
    // Create quads
    for (var y = 0; y < size - 1; y++) {
        for (var x = 0; x < size - 1; x++) {
            var i0 = y * size + x;
            var i1 = y * size + x + 1;
            var i2 = (y + 1) * size + x + 1;
            var i3 = (y + 1) * size + x;
            indices.push(i0, i1, i2, i3);
        }
    }
    
    return { vertices: vertices, indices: indices };
};

// Build adjacency
TS.buildQuadAdjacency = function(mesh) {
    var quadCount = mesh.indices.length / 4;
    var neighbors = Array(quadCount).fill().map(() => []);
    
    // Simple grid adjacency
    var size = Math.sqrt(mesh.vertices.length);
    
    for (var i = 0; i < quadCount; i++) {
        var row = Math.floor(i / (size - 1));
        var col = i % (size - 1);
        
        if (col > 0) neighbors[i].push(i - 1);
        if (col < size - 2) neighbors[i].push(i + 1);
        if (row > 0) neighbors[i].push(i - (size - 1));
        if (row < size - 2) neighbors[i].push(i + (size - 1));
    }
    
    return neighbors;
};

// Flip functions
TS.getFlippedQuadCorners2D = function(vertices, i0, i1, i2, i3, diagonal, t, eyeZ) {
    var v0 = vertices[i0];
    var v1 = vertices[i1];
    var v2 = vertices[i2];
    var v3 = vertices[i3];
    
    var cx = (v0.x + v1.x + v2.x + v3.x) / 4;
    var cy = (v0.y + v1.y + v2.y + v3.y) / 4;
    
    var flipT = Math.sin((t - 0.5) * Math.PI);
    var z = flipT * eyeZ * 0.5;
    
    if (diagonal === 0) {
        return [
            { x: cx + (v0.x - cx) + z * 0.1, y: cy + (v0.y - cy) + z * 0.1 },
            { x: cx + (v2.x - cx) + z * 0.1, y: cy + (v2.y - cy) + z * 0.1 },
            { x: cx + (v1.x - cx) + z * 0.1, y: cy + (v1.y - cy) + z * 0.1 },
            { x: cx + (v3.x - cx) + z * 0.1, y: cy + (v3.y - cy) + z * 0.1 }
        ];
    } else {
        return [
            { x: cx + (v1.x - cx) + z * 0.1, y: cy + (v1.y - cy) + z * 0.1 },
            { x: cx + (v3.x - cx) + z * 0.1, y: cy + (v3.y - cy) + z * 0.1 },
            { x: cx + (v0.x - cx) + z * 0.1, y: cy + (v0.y - cy) + z * 0.1 },
            { x: cx + (v2.x - cx) + z * 0.1, y: cy + (v2.y - cy) + z * 0.1 }
        ];
    }
};