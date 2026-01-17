// Rendering a Pixel

// Parameters
// x – Position
// y - Position
// radius – Scale
// index – Each iteration


const renderPixel = (x, y, radius, index, pixelIndex, character, opacity = 1) => {
    // Offset per item
    const xOfst = bitmapFont.parameters.copies.offset.x * (index)
    const yOfst = bitmapFont.parameters.copies.offset.y * (index)

    // 获取字符的缩放因子
    let charScale = 1
    if (bitmapFont.parameters.charScaleVariation > 0) {
        // 如果该字符还没有随机缩放值，则生成一个
        if (!bitmapFont.parameters.charScaleRandomness[character]) {
            // 生成 -charScaleVariation 到 +charScaleVariation 的随机缩放
            const variation = (Math.random() - 0.5) * 2 * bitmapFont.parameters.charScaleVariation / 100
            bitmapFont.parameters.charScaleRandomness[character] = 1 + variation
        }
        charScale = bitmapFont.parameters.charScaleRandomness[character]
    }

    // 应用缩放到半径和偏移
    const scaledRadius = radius * charScale
    const scaledXOfst = xOfst * charScale
    const scaledYOfst = yOfst * charScale

    // 获取像素分割参数 (0-100)
    const subdivisionLevel = bitmapFont.parameters.pixelSubdivision / 100

    // 创建像素组容器
    const pixelGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');

    // 如果分割参数为0，渲染单个像素
    if (subdivisionLevel === 0) {
        const pixel = createSinglePixel(x + scaledXOfst, y + scaledYOfst, scaledRadius, index, pixelIndex, character, opacity);
        pixelGroup.appendChild(pixel);
        return pixelGroup;
    }

    // 计算子像素的大小和位置
    // 当subdivisionLevel为1时，4个子像素完全填充原像素区域
    const subPixelRadius = scaledRadius * (0.5 + 0.5 * (1 - subdivisionLevel));
    const offsetDistance = scaledRadius * subdivisionLevel * 0.5;

    // 4个子像素的相对位置（左上、右上、左下、右下）
    const subPixelPositions = [
        { x: x + scaledXOfst - offsetDistance, y: y + scaledYOfst - offsetDistance }, // 左上
        { x: x + scaledXOfst + offsetDistance, y: y + scaledYOfst - offsetDistance }, // 右上
        { x: x + scaledXOfst - offsetDistance, y: y + scaledYOfst + offsetDistance }, // 左下
        { x: x + scaledXOfst + offsetDistance, y: y + scaledYOfst + offsetDistance }  // 右下
    ];

    // 创建4个子像素
    subPixelPositions.forEach((pos, subIndex) => {
        const subPixel = createSinglePixel(pos.x, pos.y, subPixelRadius, index, `${pixelIndex}-${subIndex}`, character, opacity);
        pixelGroup.appendChild(subPixel);
    });

    return pixelGroup;
}

// 创建单个像素的辅助函数
function createSinglePixel(x, y, radius, index, pixelIndex, character, opacity = 1) {
    // 根据 pixelShape 参数选择形状
    let pixel;
    
    // 确定使用的形状 (只支持: circle, square)
    let shapeType = bitmapFont.parameters.pixelShape || 'square';
    
    if (shapeType === 'circle') {
        pixel = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        pixel.setAttribute('r', radius);
        pixel.setAttribute('cx', x);
        pixel.setAttribute('cy', y);
        // pixel.style.mixBlendMode = 'multiply'; // Removed to fix visibility on dark background
    } else {
        // 默认创建方形 (square)
        pixel = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        pixel.setAttribute('width', radius * 2);
        pixel.setAttribute('height', radius * 2);
        pixel.setAttribute('x', x - radius);
        pixel.setAttribute('y', y - radius);
        
        // 方形不使用混合模式，保持默认的正常混合
    }

    // 为每个像素生成稳定的渐变ID（不使用时间戳，也不使用 opacity，以便复用 DOM 节点）
    // 使用 pixelIndex, character, index 生成稳定的 ID
    // 注意：character 在动画中可能是 'animated0' 等，这正是我们想要的
    const uniqueGradientId = `grad-${pixelIndex}-${character}-${index}`;

    // 创建或更新唯一的渐变色
    // 这个函数现在会负责将渐变添加到 defs 中（如果还没有的话）
    createUniqueGradient(uniqueGradientId, index, x, y, pixelIndex, character, opacity);

    // 将渐变添加到像素的父元素
    // pixel._gradient = gradient; // 不再需要引用 DOM 元素，只需要 ID
    pixel.setAttribute('fill', `url(#${uniqueGradientId})`);
    pixel.setAttribute('opacity', 1);
    
    return pixel;
}

// Helper functions for color interpolation
function parseHsla(hsla) {
    if (!hsla) return { h: 0, s: 0, l: 0, a: 0 }; // Default to transparent if undefined
    // More robust regex to handle spaces and decimals
    const match = hsla.match(/hsla\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*,\s*([\d.]+)\s*\)/);
    if (!match) return { h: 0, s: 0, l: 0, a: 1 };
    return { 
        h: parseFloat(match[1]), 
        s: parseFloat(match[2]), 
        l: parseFloat(match[3]), 
        a: parseFloat(match[4]) 
    };
}

function hslToRgb(h, s, l) {
    s /= 100;
    l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}

function interpolateColor(c1, c2, t) {
    const rgb1 = hslToRgb(c1.h, c1.s, c1.l);
    const rgb2 = hslToRgb(c2.h, c2.s, c2.l);
    
    const r = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * t);
    const g = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * t);
    const b = Math.round(rgb2[2] - (rgb2[2] - rgb1[2]) * t);
    const a = c1.a + (c2.a - c1.a) * t;
    
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

// 创建唯一渐变的函数
function createUniqueGradient(gradientId, index, x, y, pixelIndex, character, opacity = 1) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svgDefs = document.getElementById('svg-defs');
    
    // 如果找不到 defs，就无法创建渐变
    if (!svgDefs) return null;

    // 尝试查找现有的渐变
    let gradient = document.getElementById(gradientId);
    
    // 如果不存在，创建新的
    if (!gradient) {
        gradient = document.createElementNS(svgNS, 'linearGradient');
        gradient.setAttribute('id', gradientId);
        svgDefs.appendChild(gradient);
    }

    // 无论是否新建，都更新属性
    
    // 获取该字符的字形对象
    const characterObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef'];
    const angleArray = characterObj.gradientAngle;
    
    // 处理分割后的索引，例如 "5-0" 应该对应索引 5
    // 这样可以确保子像素继承父像素的渐变角度
    let lookupIndex = pixelIndex;
    if (typeof pixelIndex === 'string' && pixelIndex.indexOf('-') !== -1) {
        lookupIndex = parseInt(pixelIndex.split('-')[0]);
    }
    
    // 根据像素索引获取对应的角度，并加上全局偏移
    let angle = angleArray[lookupIndex] || 0;
    angle = (angle + bitmapFont.parameters.gradientAngleOffset) % 360;
    
    const rad = angle * Math.PI / 180;
    const xx = Math.cos(rad);
    const yy = Math.sin(rad);

    // SVG y 轴向下为正，所以 y 需要反向
    const x1 = (50 - xx * 50).toFixed(2) + '%';
    const y1 = (50 - yy * 50).toFixed(2) + '%';
    const x2 = (50 + xx * 50).toFixed(2) + '%';
    const y2 = (50 + yy * 50).toFixed(2) + '%';

    gradient.setAttribute('x1', x1);
    gradient.setAttribute('y1', y1);
    gradient.setAttribute('x2', x2);
    gradient.setAttribute('y2', y2);

    // 清空现有的 stops，以便重新填充
    while (gradient.firstChild) {
        gradient.removeChild(gradient.firstChild);
    }

    // 基于索引、位置等生成唯一颜色

    const offset0 = bitmapFont.parameters.offset0;
    const offset1 = bitmapFont.parameters.offset1;
    const color0Str = bitmapFont.parameters.color0;
    const color1Str = bitmapFont.parameters.color1;
    const color2Str = bitmapFont.parameters.color2;

    // Optimization: If opacity is effectively 1, just return base gradient
    // This ensures 100% fidelity to the static design when not animating
    if (opacity >= 0.99) {
        const s1 = document.createElementNS(svgNS, 'stop');
        s1.setAttribute('offset', offset0 / 100);
        s1.setAttribute('stop-color', color0Str);
        s1.setAttribute('stop-opacity', 1);
        
        const s2 = document.createElementNS(svgNS, 'stop');
        s2.setAttribute('offset', offset1 / 100);
        s2.setAttribute('stop-color', color1Str);
        s2.setAttribute('stop-opacity', 1);
        
        gradient.appendChild(s1);
        gradient.appendChild(s2);
        return gradient;
    }

    // Increase range and softness for smoother transition
    const softness = 200;
    const wipePosition = (opacity * 600) - 150; 
    const limit = wipePosition - softness;

    const c0 = parseHsla(color0Str);
    const c1 = parseHsla(color1Str);
    // Force c2 (the wipe target color) to be fully transparent to avoid black blocks
    // We keep the hue/sat/lightness of color2 but force alpha to 0
    const rawC2 = parseHsla(color2Str);
    const c2 = { ...rawC2, a: 0 }; 

    // Helper to interpolate objects
    const interpolateObj = (c1, c2, t) => {
        const rgb1 = c1.isRgb ? c1 : hslToRgbObj(c1);
        const rgb2 = c2.isRgb ? c2 : hslToRgbObj(c2);
        
        const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * t);
        const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * t);
        const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * t);
        const a = rgb1.a + (rgb2.a - rgb1.a) * t;
        return { r, g, b, a, isRgb: true };
    };

    const hslToRgbObj = (c) => {
        const rgb = hslToRgb(c.h, c.s, c.l);
        return { r: rgb[0], g: rgb[1], b: rgb[2], a: c.a, isRgb: true };
    };

    const objToString = (c) => `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})`;

    // Safety check: ensure all points are finite numbers
    if (!Number.isFinite(offset0) || !Number.isFinite(offset1) || !Number.isFinite(limit) || !Number.isFinite(wipePosition)) {
        // Fallback to simple gradient if math fails
        const s1 = document.createElementNS(svgNS, 'stop');
        s1.setAttribute('offset', '0');
        s1.setAttribute('stop-color', color0Str);
        const s2 = document.createElementNS(svgNS, 'stop');
        s2.setAttribute('offset', '1');
        s2.setAttribute('stop-color', color1Str);
        gradient.appendChild(s1);
        gradient.appendChild(s2);
        return gradient;
    }

    // 1. Define Key Points
    // We need points where the gradient behavior changes:
    // - offset0: Start of transition from c0 to c1
    // - offset1: End of transition from c0 to c1
    // - limit: Start of wipe (transition to c2)
    // - wipePosition: End of wipe (fully c2)
    // - 0, 100: Viewport boundaries (optional but good for clamping)
    
    let points = [offset0, offset1, limit, wipePosition, 0, 100];
    
    // Add midpoint of offset0-offset1 if it overlaps with wipe transition
    // to approximate the quadratic mixing better
    if (limit < offset1 && wipePosition > offset0) {
        points.push((offset0 + offset1) / 2);
    }

    // Sort and deduplicate
    points = [...new Set(points)].sort((a, b) => a - b);

    // 2. Calculate Color at Each Point
    const getBaseColor = (t) => {
        if (t <= offset0) return c0;
        if (t >= offset1) return c1;
        const ratio = (t - offset0) / (offset1 - offset0);
        return interpolateObj(c0, c1, ratio);
    };

    const getWipeFactor = (t) => {
        if (t <= limit) return 0;
        if (t >= wipePosition) return 1;
        return (t - limit) / (wipePosition - limit);
    };

    const virtualStops = points.map(p => {
        const base = getBaseColor(p);
        const wipe = getWipeFactor(p);
        const finalCol = interpolateObj(base, c2, wipe);
        return { off: p, colObj: finalCol, colStr: objToString(finalCol) };
    });

    // 3. Generate Final SVG Stops for [0, 100]
    // We can reuse the previous clipping logic, but now we have correct colors at all key points.
    // Since we included 0 and 100 in points, we just need to filter.
    
    const finalStops = [];

    for (let i = 0; i < virtualStops.length - 1; i++) {
        const s1 = virtualStops[i];
        const s2 = virtualStops[i+1];
        
        // We only care about segments that overlap with [0, 100]
        // Since we added 0 and 100 to points, there will be exact matches.
        
        if (s1.off >= 0 && s1.off < 100) {
             finalStops.push({ off: s1.off, col: s1.colStr });
        }
        // If s1 is exactly 100, it will be handled by the next iteration or end check?
        // Actually, if s1.off is 100, we want it.
        if (s1.off === 100) {
             finalStops.push({ off: 100, col: s1.colStr });
        }
    }
    
    // Add the last point if it's <= 100 (and >= 0)
    const lastS = virtualStops[virtualStops.length - 1];
    if (lastS.off >= 0 && lastS.off <= 100) {
        // Avoid duplicate if already added
        if (finalStops.length === 0 || finalStops[finalStops.length-1].off !== lastS.off) {
            finalStops.push({ off: lastS.off, col: lastS.colStr });
        }
    }

    // Create SVG stops
    finalStops.forEach(s => {
        const stop = document.createElementNS(svgNS, 'stop');
        stop.setAttribute('offset', s.off / 100);
        stop.setAttribute('stop-color', s.col);
        stop.setAttribute('stop-opacity', 1);
        gradient.appendChild(stop);
    });

    return gradient;
}

const renderPixel2 = (x, y, radius, index) => {



    const scale = radius / 100 - index * 0.01 * 2

    // Ofset per item
    const xOfst = (bitmapFont.parameters.copies.offset.x * (index)) - scale * 50
    const yOfst = (bitmapFont.parameters.copies.offset.y * (index)) - scale * 50

    // now we are handling the logic for placing the circles
    const newPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');

    // Storing path as string
    const path = `M39.17,40.89c2.39,31.35-23.87,69.37-30.71,40.26S62.71,2.86,41.39,16.71C20.07,30.55.34,60.62.5,39.14c.16-21.48,56.01-58.55,63.01-25.46,7,33.1-1.59,35.8,16.55,28.16,18.14-7.64,8.59,78.92-14.64,49.96-23.23-28.96-26.25-50.92-26.25-50.92Z`

    // Adding Path as attribute
    newPath.setAttribute('d', path)

    // transforming path
    newPath.setAttribute('transform', `translate(${x + xOfst}, ${y + yOfst}) scale(${scale})`)

    return newPath
}

// const renderPixel = (x, y, radius, index) => {

//     x = x - radius + bitmapFont.parameters.copies.offset.x
//     y = y - radius + bitmapFont.parameters.copies.offset.y
//     // now we are handling the logic for placing the circles
//     const newCircle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
//     newCircle.setAttribute('width', radius*2);
//     newCircle.setAttribute('height', radius*2);
//     newCircle.setAttribute('x', x)
//     newCircle.setAttribute('y', y)
//     newCircle.setAttribute('transform', `rotate(${index * 10}, ${x}, ${y})`)

//     return newCircle
// }




