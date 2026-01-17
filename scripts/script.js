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
    // First delete previous letters
    const previousGlyph = document.getElementById('glyph-group')

    // Remove the element
    if (previousGlyph) previousGlyph.remove()
}


const renderGrid = () => {

    const width = bitmapFont.parameters.width
    const height = bitmapFont.parameters.height
    const { colPositions, rowPositions } = bitmapFont.parameters;

    const gridGroup =
        document.createElementNS('http://www.w3.org/2000/svg', 'g');

    gridGroup.setAttribute('class', 'grid')

    if (!bitmapFont.parameters.showGrid) return gridGroup; // Fix: return empty group instead of undefined

    // Create the grid - Vertical Lines
    // Fallback if colPositions is missing
    const cols = colPositions || Array.from({length: bitmapFont.parameters.columns + 1}, (_, i) => i / bitmapFont.parameters.columns);
    
    cols.forEach(pos => {
        const x = pos * width;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
        line.setAttribute('x1', x)
        line.setAttribute('x2', x)
        line.setAttribute('y1', 0)
        line.setAttribute('y2', height)
        gridGroup.appendChild(line)
    });

    // Create the grid - Horizontal Lines
    const rowsArr = rowPositions || Array.from({length: bitmapFont.parameters.rows + 1}, (_, i) => i / bitmapFont.parameters.rows);

    rowsArr.forEach(pos => {
        const y = pos * height;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
        line.setAttribute('x1', 0)
        line.setAttribute('x2', width)
        line.setAttribute('y1', y)
        line.setAttribute('y2', y)
        gridGroup.appendChild(line)
    });

    return gridGroup
}




const renderGlyph = (character, globalXOffset = 0) => {

    const currentLetterObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
    const currentLetter = currentLetterObj.data

    // Lets create a group for later deletion
    const glyphGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    glyphGroup.setAttribute('id', 'glyph-group')

    // 新增：创建一个内部 defs 区域，用于存放 0 像素的临时渐变
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    glyphGroup.appendChild(defs);

    if ((bitmapFont.parameters.pixelShape || 'square') === 'circle') {
        glyphGroup.style.isolation = 'isolate';
    }

    const width = bitmapFont.parameters.width
    const height = bitmapFont.parameters.height
    // 这里的 columns 指的是全局存储列数 (Storage Columns, e.g. 5)
    const columns = bitmapFont.parameters.columns
    const rows = bitmapFont.parameters.rows
    const { colPositions, rowPositions } = bitmapFont.parameters;

    const copies = bitmapFont.parameters.copies.count
    const slant = bitmapFont.parameters.slant || 0
    const noise = bitmapFont.parameters.noise || 0
    const waveAmplitude = bitmapFont.parameters.waveAmplitude || 0
    const waveFrequency = (bitmapFont.parameters.waveFrequency || 0) / 1000 // Scale down for reasonable frequency

    // 计算参考单元格大小 (均匀分布时)
    const uniformCellWidth = width / columns;
    const uniformCellHeight = height / rows;

    // 生成一个随机ID后缀，防止不同字符或重绘时ID冲突
    const renderId = Math.floor(Math.random() * 1000000);

    // 修改：计算实际渲染的列数范围
    // 1. 获取字符定义的有效列数 (Visual Columns)
    const glyphCols = currentLetterObj.columns !== undefined ? currentLetterObj.columns : columns;
    // 2. 根据需求，渲染范围限制为 "有效列数 + 1" (作为空白间隔)
    // 关键修正：不再使用 Math.min 限制，允许超出存储列数以绘制间距
    const renderColumnsLimit = glyphCols + 1;

    for (let copyIndex = 0; copyIndex < copies; copyIndex++) {

        // 计算当前的基准尺寸
        // 将 radius 转换为相对于均匀网格的"填充率" (Scaling Factors)
        // 这样无论网格如何变形，填充率保持一致，从而实现拉伸
        const currentTargetRadius = bitmapFont.parameters.radius - copyIndex * bitmapFont.parameters.copies.offset.scale
        
        // 计算水平和垂直方向的缩放比例
        // 如果 currentTargetRadius = uniformCellWidth/2，则 scaleX = 1 (填满)
        const scaleX = (currentTargetRadius * 2) / uniformCellWidth
        const scaleY = (currentTargetRadius * 2) / uniformCellHeight

        const inc = copyIndex / copies

        const r = 255 - inc * 255
        const g = 255 - inc * 255
        const b = 255 - inc * 255

        const color = `rgb(${r}, ${g}, ${b})`

        // 修改：循环只执行到 renderColumnsLimit
        for (let i = 0; i < renderColumnsLimit; i++) {

            for (let k = 0; k < rows; k++) {

                // 关键：计算数据索引时，必须仍然使用全局的 columns (Storage Columns)
                // 这样才能正确映射到 data 一维数组的位置
                const rowCount = k * columns 
                const colCount = i
                
                // 关键修正：防止跨距错位 (Stride Misalignment)
                // 如果当前列索引 i < 存储列数 (columns)，才读取数据
                // 否则（这是间距列），强制像素值为 0（背景）
                let currentPixel = 0;
                let pixelIndex = rowCount + colCount; 

                if (i < columns) {
                    // 确保不越界读取
                    if (pixelIndex < currentLetter.length) {
                        currentPixel = currentLetter[pixelIndex];
                    }
                } 
                // else: currentPixel remains 0
                
                // 修改此处：同时允许渲染 1 (前景) 和 0 (背景/0像素)
                if (currentPixel !== 1 && currentPixel !== 0) continue;

                // Calculate slant offset: top rows shift right (if slant > 0)
                // We use (rows - 1 - k) so the bottom row (k = rows-1) has 0 offset
                const slantOffset = (rows - 1 - k) * slant

                // New logic for variable grid dimensions
                let cellW, cellH, cellX, cellY;
                
                // 计算水平位置，支持超出 colPositions 定义的列
                if (!colPositions) {
                     // 临时的均匀计算
                    cellW = uniformCellWidth;
                    cellX = i * uniformCellWidth;
                } else {
                    // 获取位置的辅助函数，支持外插
                    const getPos = (idx) => {
                        if (idx < colPositions.length) return colPositions[idx];
                        // 如果超出定义范围，假设按照均匀分布外插 (使用最后一列的宽度或 1/columns)
                        // 例如 columns=5 (0~1.0), idx=6 -> 1.2
                        const lastPos = colPositions[colPositions.length - 1];
                        const extraCols = idx - (colPositions.length - 1);
                        return lastPos + extraCols * (1.0 / columns);
                    };

                    const cp1 = getPos(i + 1);
                    const cp0 = getPos(i);
                    cellW = (cp1 - cp0) * width;
                    cellX = cp0 * width;
                }

                if (!rowPositions || rowPositions.length <= k) {
                    const gridUnitHeight = height / rows;
                    cellH = gridUnitHeight;
                    cellY = k * gridUnitHeight;
                } else {
                    const rp1 = rowPositions[k+1] !== undefined ? rowPositions[k+1] : 1;
                    const rp0 = rowPositions[k] !== undefined ? rowPositions[k] : 0;
                    cellH = (rp1 - rp0) * height;
                    cellY = rp0 * height;
                }

                // 核心：像素尺寸 = 当前格子尺寸 * 填充比例
                // 格子变扁，像素就变扁；格子变长，像素就变长
                const pixelW = cellW * scaleX;
                const pixelH = cellH * scaleY;

                const x = cellX + cellW / 2 + slantOffset
                const y = cellY + cellH / 2

                // Apply Wave
                const waveY = Math.sin((globalXOffset + x) * waveFrequency) * waveAmplitude
                const noiseX = (Math.random() - 0.5) * 2 * noise
                const noiseY = (Math.random() - 0.5) * 2 * noise

                // 传递 pixelW 和 pixelH 代替原来的 radius
                const pixel = renderPixel(x + noiseX, y + waveY + noiseY, pixelW, pixelH, copyIndex, pixelIndex, character)

                // 新增：如果是 0 像素，使用渐变填充逻辑替代之前的纯色逻辑
                if (currentPixel === 0) {
                     if (pixel) {
                         // 1. 创建该 0 像素专属的渐变 ID
                         const gradId = `zgrad-${character}-${copyIndex}-${pixelIndex}-${globalXOffset}-${renderId}`;
                         const isRadial = bitmapFont.parameters.gradientType === 'radial';
                         
                         // 2. 创建渐变元素
                         const grad = document.createElementNS('http://www.w3.org/2000/svg', isRadial ? 'radialGradient' : 'linearGradient');
                         grad.setAttribute('id', gradId);
                         
                         // 3. 计算渐变角度 (复用原字符的角度定义，保持视觉一致性)
                         const charGlyph = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef'];
                         // 保护：角度数组越界处理
                         const safePixelIndex = pixelIndex % (charGlyph.gradientAngle?.length || 1);
                         const angleBase = (charGlyph.gradientAngle && charGlyph.gradientAngle[safePixelIndex]) || 0;
                         const angle = (angleBase + bitmapFont.parameters.gradientAngleOffset) % 360;
                         
                         const rad = angle * Math.PI / 180;
                         const xx = Math.cos(rad);
                         const yy = Math.sin(rad);

                         // 4. 设置渐变方向/焦点
                         if (isRadial) {
                            grad.setAttribute('fx', (0.5 - xx * 0.35) * 100 + '%');
                            grad.setAttribute('fy', (0.5 - yy * 0.35) * 100 + '%');
                            grad.setAttribute('cx', '50%'); grad.setAttribute('cy', '50%'); grad.setAttribute('r', '50%');
                         } else {
                            grad.setAttribute('x1', (50 - xx * 50) + '%');
                            grad.setAttribute('y1', (50 - yy * 50) + '%');
                            grad.setAttribute('x2', (50 + xx * 50) + '%');
                            grad.setAttribute('y2', (50 + yy * 50) + '%');
                         }
                         
                         // 5. 添加颜色停靠点 (Stops)，使用 zeroColor 和 zeroOffet 参数
                         const stopsData = [
                             { offset: bitmapFont.parameters.zeroOffet0, color: bitmapFont.parameters.zeroColor0 },
                             { offset: bitmapFont.parameters.zeroOffet1, color: bitmapFont.parameters.zeroColor1 },
                             { offset: bitmapFont.parameters.zeroOffet2, color: bitmapFont.parameters.zeroColor2 }
                         ];
                         
                         stopsData.forEach(s => {
                             const stop = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
                             stop.setAttribute('offset', (s.offset || 0) + '%');
                             stop.setAttribute('stop-color', s.color || '#eeeeee'); // 默认浅灰
                             grad.appendChild(stop);
                         });
                         
                         // 6. 将渐变定义加入 defs
                         defs.appendChild(grad);
                         
                         // 7. 应用渐变填充
                         const applyFill = (el) => {
                             el.setAttribute('fill', `url(#${gradId})`);
                             el.style.fill = `url(#${gradId})`;
                             el.style.stroke = 'none'; 
                             // 清除可能存在的旧样式
                             if (el.style.fill.indexOf('url') !== -1 && el.style.fill.indexOf(gradId) === -1) {
                                  // forced update
                             }
                         };

                         applyFill(pixel);
                         if (pixel.querySelectorAll) {
                             pixel.querySelectorAll('*').forEach(child => applyFill(child));
                         }
                     }
                }

                glyphGroup.appendChild(pixel)
            }
        }
    }

    return glyphGroup
}


const renderText = () => {

    const text = bitmapFont.preview.text || "" // Safety fallback
    const spacing = bitmapFont.parameters.spacing
    const globalColumns = bitmapFont.parameters.columns // Global columns
    const { colPositions, width: totalWidth } = bitmapFont.parameters;
    const lineHeight = bitmapFont.parameters.height

    // 按换行符分割文本
    const lines = text.split('\n')
    
    // 计算布局
    let maxWidth = 0
    lines.forEach(line => {
        let lineWidth = 0
        line.split("").forEach((character) => {
            const glyph = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
            
            // 修改：计算逻辑宽度
            const gCols = glyph.columns !== undefined ? glyph.columns : globalColumns;
            // 关键修正：不再限制最大宽度，允许显示 "列数+1" 的间距
            const effectiveCols = gCols + 1;
            
            // 安全获取位置
            let posVal;
            if (colPositions && colPositions.length > effectiveCols) {
                posVal = colPositions[effectiveCols];
            } else {
                // 如果超出 colPositions 范围，使用线性外插计算宽度比例 (e.g., 6/5 = 1.2)
                posVal = effectiveCols / globalColumns;
            }
            // 防止 undefined
            if (posVal === undefined) posVal = 1;

            const glyphWidth = posVal * totalWidth;
            lineWidth += glyphWidth + spacing
        })
        maxWidth = Math.max(maxWidth, lineWidth)
    })
    
    const width = Math.max(maxWidth, totalWidth) // use totalWidth as base min width
    const height = Math.max(lines.length * lineHeight, lineHeight) // Ensure height > 0
    const sizeScale = bitmapFont.parameters.size || 1

    svgText.setAttribute('viewBox', `0 0 ${width} ${height}`)
    svgText.style.width = '100%'
    svgText.style.height = '100%'
    svgText.style.transformOrigin = 'top left'
    svgText.style.transform = `scale(${sizeScale})`
    svgText.innerHTML = ""

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.setAttribute('id', 'svg-defs')
    svgText.appendChild(defs);

    // Render Grid inside SVG Text for alignment reference (optional, or rely on renderGrid function updating separate element)
    // Here we assume grid is separate. 
    // IF grid should be part of this SVG:
    const gridEl = renderGrid();
    if(gridEl) svgText.appendChild(gridEl);

    const textGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')

    // 逐行渲染
    lines.forEach((lineIndex, lineIdx) => {
        const lineGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
        lineGroup.setAttribute('transform', `translate(${spacing / 2}, ${lineIdx * lineHeight})`)

        let currentX = 0
        lineIndex.split("").forEach((character) => {
            const glyph = renderGlyph(character, currentX)
            glyph.setAttribute('transform', `translate(${currentX}, 0)`)
            
            // 修改：更新下一个字符 X 坐标逻辑，与上方计算保持一致
            const glyphObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
            const gCols = glyphObj.columns !== undefined ? glyphObj.columns : globalColumns;
            // 关键修正：移除 Math.min
            const effectiveCols = gCols + 1;
            
            let posVal;
            if (colPositions && colPositions.length > effectiveCols) {
                posVal = colPositions[effectiveCols];
            } else {
                posVal = effectiveCols / globalColumns;
            }
            if (posVal === undefined) posVal = 1;

            const glyphWidth = posVal * totalWidth;
            currentX += glyphWidth + spacing
            
            lineGroup.appendChild(glyph)
        })

        textGroup.appendChild(lineGroup)
    })

    svgText.appendChild(textGroup)
}

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
         // Rely on presets.js to trigger initial render
    });
} else {
    // If loaded late
    if (bitmapFont && bitmapFont.preview) {
         // renderGrid(); // Called by presets.js
         // renderText(); // Called by presets.js
    }
}

// Actuall render the grid
bitmapFont.preview.text = ""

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
// 动画循环：使 gradientAngleOffset 在 0-180 之间缓动
// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––

let animationStartTime = Date.now()
const animationDuration = 4000 // 4秒完整循环（0-180-0）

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
    
    // 更新所有渐变元素 (同时查找线性及径向渐变)
    const gradients = document.querySelectorAll('#svg-defs linearGradient, #svg-defs radialGradient')
    
    gradients.forEach(gradient => {
        const gradientId = gradient.getAttribute('id')
        
        // 从 gradientId 解析出 pixelIndex 和 character
        // 格式: grad-{pixelIndex}-{character}-{timestamp}-{random}
        const parts = gradientId.split('-')
        if (parts.length >= 3) {
            const pixelIndex = parseInt(parts[1])
            const character = parts[2]
            
            // 获取该字符的字形对象和角度
            const characterObj = bitmapFont.glyphs[character] || bitmapFont.glyphs['.notdef']
            const angleArray = characterObj.gradientAngle
            let angle = angleArray[pixelIndex] || 0
            angle = (angle + bitmapFont.parameters.gradientAngleOffset) % 360
            
            // 更新渐变的方向
            const rad = angle * Math.PI / 180
            const xx = Math.cos(rad)
            const yy = Math.sin(rad)
            
            if (gradient.tagName === 'radialGradient') {
                // 更新径向渐变的焦点
                const focusOffset = 0.35;
                const fx = 0.5 - xx * focusOffset;
                const fy = 0.5 - yy * focusOffset;
                
                gradient.setAttribute('fx', (fx * 100).toFixed(2) + '%');
                gradient.setAttribute('fy', (fy * 100).toFixed(2) + '%');
            } else {
                // 更新线性渐变的坐标
                const x1 = (50 - xx * 50).toFixed(2) + '%'
                const y1 = (50 - yy * 50).toFixed(2) + '%'
                const x2 = (50 + xx * 50).toFixed(2) + '%'
                const y2 = (50 + yy * 50).toFixed(2) + '%'
                
                gradient.setAttribute('x1', x1)
                gradient.setAttribute('y1', y1)
                gradient.setAttribute('x2', x2)
                gradient.setAttribute('y2', y2)
            }
        }
    })
}

// 注释掉动画循环的定义和调用
/*
const animationLoop = () => {
    updateGradientAngles();
    requestAnimationFrame(animationLoop);
};

animationLoop();
*/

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
