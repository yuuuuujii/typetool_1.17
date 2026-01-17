// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––
// 
const svgText = document.getElementById("svg-text")

// Functions we need

// • Empty Canvas
// • Render Grid
// • Render  Glyph
// • Render Text

// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––
// Events / Interactions

// A function to clean up the canvas
const emptyCanvas = () => {
    // Remove the static text group
    const textGroup = document.getElementById('text-group')
    if (textGroup) textGroup.remove()

    // Remove any animation groups
    const animationGroups = document.querySelectorAll('.animation-group')
    animationGroups.forEach(g => g.remove())

    // Fallback: remove old glyph-groups if any exist (legacy cleanup)
    const previousGlyphs = document.querySelectorAll('[id="glyph-group"]')
    previousGlyphs.forEach(el => el.remove())
}


const renderGrid = () => {

    const width = bitmapFont.parameters.width
    const height = bitmapFont.parameters.height
    const columns = bitmapFont.parameters.columns
    const rows = bitmapFont.parameters.rows

    // const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    // svgText.appendChild(defs);


    const gridUnitWidth = width / columns
    const gridUnitHeight = height / rows
    // Lets create a group for order and organisation
    const gridGroup =
        // document.getElementById('grid-guide-lines') 
        // || 
        document.createElementNS('http://www.w3.org/2000/svg', 'g');

    // gridGroup.innerHTML = ''
    // Remove previous element if available!!

    // Lets give the grid a id, so we can show and hide it Later
    gridGroup.setAttribute('class', 'grid')

    // 同步控制交互式网格控制器的显示状态
    const gridController = document.getElementById('grid-controller');
    if (gridController) {
        gridController.style.display = bitmapFont.parameters.showGrid ? 'block' : 'none';
    }

    if (!bitmapFont.parameters.showGrid) return

    // Create the grid
    for (let i = 0; i < columns + 1; i++) {
        // Create a horizontal line
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
        line.setAttribute('x1', i * gridUnitWidth)
        line.setAttribute('x2', i * gridUnitWidth)
        line.setAttribute('y1', 0)
        line.setAttribute('y2', height)

        gridGroup.appendChild(line)
    }

    // Create the grid
    for (let i = 0; i < rows + 1; i++) {
        // Create a horizontal line
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')


        // Place the line
        line.setAttribute('x1', 0)
        line.setAttribute('x2', width)
        line.setAttribute('y1', i * gridUnitHeight)
        line.setAttribute('y2', i * gridUnitHeight)

        // Choose the color of the line

        gridGroup.appendChild(line)
    }
    // svgLetter.appendChild(gridGroup)

    return gridGroup
}




const renderGlyph = (character, radiusMap = null, opacityMap = null) => {

    const currentLetterObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
    const currentLetter = currentLetterObj.data

    // Lets create a group for later deletion
    const glyphGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    // Remove duplicate ID assignment, use class instead if needed
    glyphGroup.setAttribute('class', 'glyph-group')

    if ((bitmapFont.parameters.pixelShape || 'square') === 'circle') {
        glyphGroup.style.isolation = 'isolate';
    }

    const width = bitmapFont.parameters.width
    const height = bitmapFont.parameters.height
    const columns = bitmapFont.parameters.columns
    const rows = bitmapFont.parameters.rows

    const gridUnitWidth = width / columns
    const gridUnitHeight = height / rows

    const copies = bitmapFont.parameters.copies.count

    for (let copyIndex = 0; copyIndex < copies; copyIndex++) {

        let baseRadius = bitmapFont.parameters.radius - copyIndex * bitmapFont.parameters.copies.offset.scale

        const inc = copyIndex / copies

        const r = 255 - inc * 255
        const g = 255 - inc * 255
        const b = 255 - inc * 255

        const color = `rgb(${r}, ${g}, ${b})`

        for (let i = 0; i < columns; i++) {

            for (let k = 0; k < rows; k++) {

                const rowCount = k * columns
                const colCount = i
                const pixelIndex = rowCount + colCount
                const currentPixel = currentLetter[pixelIndex]
                
                // If we have a radius map, we might render even if currentPixel is 0 (if it's fading out)
                // But for simplicity, let's assume the 'animated' glyph has 1s where we need them.
                if (currentPixel !== 1) continue;

                const x = i * gridUnitWidth + gridUnitWidth / 2
                const y = k * gridUnitHeight + gridUnitHeight / 2

                let radius = baseRadius;
                let opacity = 1;

                if (radiusMap && radiusMap[pixelIndex] !== undefined) {
                    radius = radiusMap[pixelIndex];
                    // Adjust for copy index if needed, or just apply base scaling
                    // Let's assume radiusMap provides the base radius for the pixel
                    radius = radius - copyIndex * bitmapFont.parameters.copies.offset.scale
                }

                if (opacityMap && opacityMap[pixelIndex] !== undefined) {
                    opacity = opacityMap[pixelIndex];
                }

                // Skip if radius is too small
                if (radius < 0.1) continue;

                const pixel = renderPixel(x, y, radius, copyIndex, pixelIndex, character, opacity)

                glyphGroup.appendChild(pixel)
            }
        }
    }

    return glyphGroup
}


const renderText = () => {

    const text = bitmapFont.preview.text
    const spacing = bitmapFont.parameters.spacing
    const globalColumns = bitmapFont.parameters.columns
    const gridUnitWidth = bitmapFont.parameters.width / globalColumns
    const lineHeight = bitmapFont.parameters.height

    // Calculate padding to prevent clipping due to offsets or large radius
    // Estimate max offset based on copies count and offset scale
    let scaleMult = 1;
    if (bitmapFont.parameters.charScaleVariation) {
        scaleMult = 1 + (bitmapFont.parameters.charScaleVariation / 100);
    }

    const maxCopyOffset = bitmapFont.parameters.copies.count * Math.max(
        Math.abs(bitmapFont.parameters.copies.offset.x),
        Math.abs(bitmapFont.parameters.copies.offset.y)
    ) * scaleMult;
    
    const maxRadius = bitmapFont.parameters.radius * scaleMult;
    // Add some extra padding
    const padding = maxRadius + maxCopyOffset + 40; 

    // 按换行符分割文本
    const lines = text.split('\n')
    
    // 计算最长行的宽度
    // 需要遍历每一行来计算实际宽度
    let maxWidth = 0
    lines.forEach(line => {
        let lineWidth = 0
        line.split("").forEach((character, charIndex) => {
            const glyph = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
            const glyphColumns = glyph.columns
            lineWidth += glyphColumns * gridUnitWidth + spacing
        })
        maxWidth = Math.max(maxWidth, lineWidth)
    })
    
    const contentWidth = Math.max(maxWidth, gridUnitWidth)
    const contentHeight = lines.length * lineHeight
    
    // Adjust viewBox to include padding
    // We shift the viewBox origin to -padding, -padding to accommodate negative offsets
    const totalWidth = contentWidth + padding * 2
    const totalHeight = contentHeight + padding * 2
    
    const sizeScale = bitmapFont.parameters.size || 1

    svgText.setAttribute('viewBox', `${-padding} ${-padding} ${totalWidth} ${totalHeight}`)
    svgText.style.transformOrigin = 'top left'
    svgText.style.transform = `scale(${sizeScale})`
    
    // Clear previous content but keep defs if possible, or recreate
    // Better to clear innerHTML and recreate defs to ensure clean state
    svgText.innerHTML = ""

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.setAttribute('id', 'svg-defs')
    svgText.appendChild(defs);

    const textGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    textGroup.setAttribute('id', 'text-group') // Add ID for easy removal

    // 逐行渲染
    lines.forEach((lineIndex, lineIdx) => {
        const lineGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
        lineGroup.setAttribute('transform', `translate(${spacing / 2}, ${lineIdx * lineHeight})`)

        let currentX = 0
        lineIndex.split("").forEach((character) => {
            const glyph = renderGlyph(character)
            glyph.setAttribute('transform', `translate(${currentX}, 0)`)
            
            // 获取该字符的实际列数
            const glyphObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
            const glyphColumns = glyphObj.columns
            
            // 更新下一个字符的 x 坐标
            currentX += glyphColumns * gridUnitWidth + spacing
            
            lineGroup.appendChild(glyph)
        })

        textGroup.appendChild(lineGroup)
    })

    svgText.appendChild(textGroup)
}

// Actuall render the grid
renderGrid()
bitmapFont.preview.text = ""
renderText()

const svgContainer = document.getElementById('typing')

// 监听键盘输入
window.addEventListener('keydown', (event) => {
    const key = event.key
    
    // 处理退格键
    if (key === 'Backspace') {
        event.preventDefault()
        bitmapFont.preview.text = bitmapFont.preview.text.slice(0, -1)
        renderText()
        return
    }
    
    // 处理删除键
    if (key === 'Delete') {
        event.preventDefault()
        bitmapFont.preview.text = ""
        renderText()
        return
    }
    
    // 处理回车键换行
    if (key === 'Enter') {
        event.preventDefault()
        bitmapFont.preview.text += '\n'
        renderText()
        return
    }
    
    // 处理普通字符
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        bitmapFont.preview.text += key
        renderText()
    }
})

// 点击 SVG 聚焦
svgContainer.addEventListener('click', () => {
    svgContainer.focus()
})

// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––
// Animation Logic for a -> b -> c -> d
// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––

let isMorphing = false;

const startAnimation = () => {
    isMorphing = true;
    // Ensure Preset 1 is applied
    if (typeof applyPreset === 'function') {
        applyPreset('preset1');
    }

    // Define sequences for 5 positions: hello -> world
    const sequences = [
        ['a', 'f'], 
        ['b', 'g'],
        ['z', 'h'],
        ['d', 'j'],
        ['e', 'k']
    ];
    
    let startTime = Date.now();
    const duration = 2500; // Slower duration for smoother feel
    const pauseDuration = 200; // Shorter pause

    // Create placeholder glyphs for animation
    sequences.forEach((_, index) => {
        bitmapFont.glyphs[`animated${index}`] = {
            columns: 5,
            data: new Array(35).fill(0),
            gradientAngle: new Array(35).fill(0)
        };
    });

    const animate = () => {
        const now = Date.now();
        const totalCycleTime = duration + pauseDuration;
        const elapsed = now - startTime;
        
        // Calculate which transition we are in
        const totalSteps = 2; // 2 steps in the loop (e.g. b->c, then c->b)
        const stepIndex = Math.floor(elapsed / totalCycleTime) % totalSteps;
        const stepProgress = (elapsed % totalCycleTime) / duration;
        
        // If in pause period
        if (stepProgress > 1) {
            requestAnimationFrame(animate);
            return;
        }

        // Stagger Configuration
        // Reduced stagger strength for more cohesive, less "busy" motion
        const staggerStrength = 0.15; 
        const maxDiagonal = 4 + 6; 

        // Easing function: easeInOutSine for gentler acceleration
        const easeInOutSine = x => -(Math.cos(Math.PI * x) - 1) / 2;
        
        // Prepare rendering
        emptyCanvas();
        
        // Explicitly remove any grid lines
        const existingGrids = svgText.querySelectorAll('.grid');
        existingGrids.forEach(grid => grid.remove());

        // Ensure defs exists and is clear BEFORE rendering glyphs because renderPixel needs it
        let defs = document.getElementById('svg-defs');
        if (!defs) {
            defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            defs.setAttribute('id', 'svg-defs');
            svgText.appendChild(defs);
        }
        // 不要清空 defs！让渐变缓存以提高性能

        // Disable grid
        bitmapFont.parameters.showGrid = false;

        // Container for the animation group
        const animationGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        animationGroup.setAttribute('class', 'animation-group'); // Add class for cleanup
        
        let currentX = 0;
        const spacing = bitmapFont.parameters.spacing;
        const gridUnitWidth = bitmapFont.parameters.width / bitmapFont.parameters.columns;

        // Calculate padding for animation viewbox as well
        let scaleMult = 1;
        if (bitmapFont.parameters.charScaleVariation) {
            scaleMult = 1 + (bitmapFont.parameters.charScaleVariation / 100);
        }

        const maxCopyOffset = bitmapFont.parameters.copies.count * Math.max(
            Math.abs(bitmapFont.parameters.copies.offset.x),
            Math.abs(bitmapFont.parameters.copies.offset.y)
        ) * scaleMult;
        
        const maxRadius = bitmapFont.parameters.radius * scaleMult;
        const padding = maxRadius + maxCopyOffset + 40;

        // Process each character position
        sequences.forEach((seq, index) => {
            const fromChar = seq[stepIndex];
            const toChar = seq[(stepIndex + 1) % totalSteps];
            
            const fromGlyph = bitmapFont.glyphs[fromChar] || bitmapFont.glyphs['.notdef'];
            const toGlyph = bitmapFont.glyphs[toChar] || bitmapFont.glyphs['.notdef'];
            
            const animatedGlyphName = `animated${index}`;
            const animatedGlyph = bitmapFont.glyphs[animatedGlyphName];
            const radiusMap = [];
            const opacityMap = [];
            const baseRadius = bitmapFont.parameters.radius;

            for (let i = 0; i < 35; i++) {
                // Calculate stagger delay based on diagonal position (top-left to bottom-right)
                const col = i % 5;
                const row = Math.floor(i / 5);
                const diagonalIndex = col + row;
                
                // Normalize delay between 0 and staggerStrength
                const delay = (diagonalIndex / maxDiagonal) * staggerStrength;
                
                // Calculate local progress for this pixel
                let t = (stepProgress - delay) / (1 - staggerStrength);
                
                // Clamp t between 0 and 1
                t = Math.max(0, Math.min(1, t));
                
                // Apply easing
                const easedT = easeInOutSine(t);

                const existsA = fromGlyph.data[i];
                const existsB = toGlyph.data[i];
                
                const angleA = fromGlyph.gradientAngle[i] || 0;
                const angleB = toGlyph.gradientAngle[i] || 0;

                if (existsA && existsB) {
                    // Pixel exists in both: Interpolate angle
                    let diff = angleB - angleA;
                    while (diff < -180) diff += 360;
                    while (diff > 180) diff -= 360;
                    
                    animatedGlyph.gradientAngle[i] = angleA + diff * easedT;
                    animatedGlyph.data[i] = 1;
                    radiusMap[i] = baseRadius;
                    opacityMap[i] = 1;
                } else if (existsA && !existsB) {
                    // Fading out
                    animatedGlyph.gradientAngle[i] = angleA;
                    animatedGlyph.data[i] = 1;
                    radiusMap[i] = baseRadius; // Keep size constant!
                    opacityMap[i] = 1 - easedT; // Fade opacity (triggers gradient wipe)
                } else if (!existsA && existsB) {
                    // Fading in
                    animatedGlyph.gradientAngle[i] = angleB;
                    animatedGlyph.data[i] = 1;
                    radiusMap[i] = baseRadius; // Keep size constant!
                    opacityMap[i] = easedT; // Fade opacity (triggers gradient wipe)
                } else {
                    // Exists in neither
                    animatedGlyph.data[i] = 0;
                    radiusMap[i] = 0;
                    opacityMap[i] = 0;
                    animatedGlyph.gradientAngle[i] = 0;
                }
            }

            // Render Glyph
            const glyphGroup = renderGlyph(animatedGlyphName, radiusMap, opacityMap);
            
            // Position Glyph
            glyphGroup.setAttribute('transform', `translate(${currentX}, 0)`);
            animationGroup.appendChild(glyphGroup);
            
            // Update X for next glyph (assuming 5 columns per glyph)
            currentX += 5 * gridUnitWidth + spacing;
        });
        
        svgText.appendChild(animationGroup);

        // Update ViewBox to fit both
        const contentWidth = currentX - spacing; // Remove last spacing
        const contentHeight = bitmapFont.parameters.height;
        
        const totalWidth = contentWidth + padding * 2;
        const totalHeight = contentHeight + padding * 2;
        
        svgText.setAttribute('viewBox', `${-padding} ${-padding} ${totalWidth} ${totalHeight}`);

        // Apply scale and center origin for animation
        const sizeScale = bitmapFont.parameters.size || 1;
        svgText.style.transform = `scale(${sizeScale})`;
        svgText.style.transformOrigin = 'center';

        requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
};

// Start the animation after a short delay to ensure presets are loaded
setTimeout(startAnimation, 500);

// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––
// 动画循环：使 gradientAngleOffset 在 0-180 之间缓动
// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––

let animationStartTime = Date.now()
const animationDuration = 4000 // 4秒完整循环（0-180-0）

// 缓存：存储梯度ID到属性的映射
const gradientCache = new Map();

const updateGradientAngles = () => {
    const currentTime = Date.now()
    const elapsed = (currentTime - animationStartTime) % (animationDuration * 2)
    
    // 计算 0-180-0 的缓动值（三角波）
    let progress = elapsed / animationDuration
    let offset
    
    if (progress <= 1) {
        // 0 到 180
        offset = progress * 30
    } else {
        // 180 回到 0
        offset = (2 - progress) * 30
    }
    
    // 更新全局渐变角度偏移
    bitmapFont.parameters.gradientAngleOffset = offset
    
    // 如果正在进行形状变换动画，就不需要在这里更新 DOM 了
    // 因为 renderPixel 会在每一帧重建像素时使用最新的 offset
    if (isMorphing) return;
    
    // 更新所有渐变元素
    const gradients = document.querySelectorAll('#svg-defs linearGradient')
    gradients.forEach(gradient => {
        const gradientId = gradient.getAttribute('id')
        
        // 解析渐变ID：grad-{pixelIndex}-{character}-{index}-{opacityKey}
        const parts = gradientId.split('-')
        
        if (parts.length >= 4) {
            const pixelIndexStr = parts[1];
            const character = parts[2];
            
            // 处理可能包含'-'的像素索引
            let pixelIndex = parseInt(pixelIndexStr);
            if (pixelIndexStr.includes('-')) {
                pixelIndex = parseInt(pixelIndexStr.split('-')[0]);
            }
            
            // 获取该字符的字形对象和角度
            const characterObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef'];
            if (!characterObj || !characterObj.gradientAngle) return;
            
            const angleArray = characterObj.gradientAngle;
            let angle = angleArray[pixelIndex] || 0;
            angle = (angle + offset) % 360;
            
            // 更新渐变的方向
            const rad = angle * Math.PI / 180;
            const xx = Math.cos(rad);
            const yy = Math.sin(rad);
            
            const x1 = (50 - xx * 50).toFixed(2) + '%';
            const y1 = (50 - yy * 50).toFixed(2) + '%';
            const x2 = (50 + xx * 50).toFixed(2) + '%';
            const y2 = (50 + yy * 50).toFixed(2) + '%';
            
            gradient.setAttribute('x1', x1);
            gradient.setAttribute('y1', y1);
            gradient.setAttribute('x2', x2);
            gradient.setAttribute('y2', y2);
        }
    })
}

// 启用动画循环
const animationLoop = () => {
    updateGradientAngles();
    requestAnimationFrame(animationLoop);
};

animationLoop();

// 移除摄像头相关功能
/*
async function setupCameraAndHandTracking() {
    const video = document.createElement('video');
    video.style.position = 'absolute';
    video.style.top = '0';
    video.style.left = '0';
    video.style.opacity = '0.5'; // 可选：设置透明度以便调试
    document.body.appendChild(video);

    // 获取摄像头流
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    await video.play();

    // 加载手势识别模型（使用 TensorFlow.js 的 Handpose）
    const model = await handpose.load();

    // 监听视频帧
    video.addEventListener('loadeddata', async () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        document.body.appendChild(canvas);

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        async function detectHands() {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // 检测手部关键点
            const predictions = await model.estimateHands(video);

            if (predictions.length > 0) {
                const hand = predictions[0];
                const x = hand.boundingBox.topLeft[0]; // 获取手的水平位置
                const canvasWidth = canvas.width;

                // 根据手的位置计算角度
                const angle = Math.round((x / canvasWidth) * 180); // 角度范围 0-180
                updateAngle(angle);
            }

            requestAnimationFrame(detectHands);
        }

        detectHands();
    });
}

setupCameraAndHandTracking();
*/
