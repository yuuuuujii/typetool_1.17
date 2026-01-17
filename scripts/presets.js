// 预设配置管理器
const PRESETS = {
    preset1: {
        name: 'Preset 1',
        parameters: {
            // Geometry
            width: 989,
            size: 0.95,
            spacing: 214.9,
            radius: 100.3,
            slant: 0,
            pixelSubdivision: 0,
            gradientRepetition: 1,
            
            showGrid: true,
            randomGrid: false, 

            // Depth & Effects
            gradientAngleOffset: 0,
            copies: {
                count: 16,
                offset: {
                    scale: 10,
                    x: 0,
                    y: 0,
                }
            },
            charScaleVariation: 0, // Scale Variation
            noise: 0,
            waveAmplitude: 0,
            waveFrequency: 0,

            // Color
            offet0: 1,
            offet1: 66,
            offet2: 56,
            
            pixelShape: 'square',
            gradientType: 'linear', 
            
            color0: '#bbff00',
            color1: '#001fbd', // Transparent
            color2: 'hsl(0, 0%, 0%)', // Transparent

            // Zero Pixels colors (Hidden)
            zeroColor0: 'hsla(0, 0%, 0%, 0)',
            zeroColor1: 'hsla(0, 0%, 0%, 0)',
            zeroColor2: 'hsla(0, 0%, 0%, 0)',
            
            backgroundColor: '#000000',
            
            // Auto-play animation
            _animates: []
        }
    },
    preset2: {
        name: 'Preset 2',
        parameters: {
            // Geometry
            width: 1004,
            size: 1.05,
            spacing: 150,
            radius: 101,
            slant: 0,
            gradientRepetition: 1,
            pixelSubdivision: 0,

            showGrid: true,
            randomGrid: true, 

            // Depth & Effects
            gradientAngleOffset: 0,
            copies: {
                count: 1,
                offset: {
                    scale: 0,
                    x: 0,
                    y: 0,
                }
            },
            charScaleVariation: 0,
            noise: 0,
            waveAmplitude: 0,
            waveFrequency: 10,

            // Color
            offet0: 25,
            offet1: 20.84,
            offet2: 100,
            
            pixelShape: 'square', // Modified: Square
            gradientType: 'linear', // Modified: Linear
            
            color0: '#000000', // Black
            color1: '#FFFFFF', // White
            // Red diagonal line box usually implies transparent
            color2: 'hsla(0, 0%, 0%, 0)', // Transparent
            
            backgroundColor: '#ffffff',
            
            // Auto-play animation for Gradient Offset 2
            _animates: ['parameters.offet1']
        }
    },
    preset3: {
        name: 'Preset 3',
        parameters: {
            // Geometry (From Screenshot)
            width: 918,
            size: 1.1,
            spacing: 312,
            radius: 253,
            slant: 0,
            pixelSubdivision: 0,
            
            showGrid: true,
            randomGrid: false, // Modified: Disable random grid, use initial uniform state
            
            // Depth & Effects
            gradientAngleOffset: 285.01,
            copies: {
                count: 1, 
                offset: {
                    scale: -10, 
                    x: 0,
                    y: 0,
                }
            },
            charScaleVariation: 84, // Scale Variation
            noise: 0,
            waveAmplitude: 0,
            waveFrequency: 10,

            // Color
            offet0: 18,
            offet1: 0,
            offet2: 100,
            
            pixelShape: 'circle', // 修改：改为圆形
            gradientType: 'radial', // 修改：改为径向渐变
            
            color0: '#000000', // Black
            color1: '#FFFFFF', // White
            color2: '#FFFFFF', // White
            
            backgroundColor: '#00B140', // Green Background
            
            // Custom Meta: Auto-play list
            _animates: ['parameters.gradientAngleOffset']
        }
    },
    preset4: {
        name: 'Preset 4',
        parameters: {
            // Geometry (From Screenshot)
            width: 1004,
            size: 1,
            spacing: 165,
            radius: 101,
            slant: 0,
            pixelSubdivision: 0,
            
            showGrid: true,

            // Grid Layout (Custom Logic: Squeezed center)
            // 修改：微调为中间非常密集，两边较宽的布局，模拟图示效果
            colPositions: [0, 0.22, 0.44, 0.56, 0.78, 1],
            rowPositions: [0, 0.25, 0.38, 0.48, 0.52, 0.62, 0.75, 1],

            // Depth & Effects (Defaulting as not fully visible)
            gradientAngleOffset: 0,
            copies: {
                count: 1,
                offset: {
                    scale: 0,
                    x: 0,
                    y: 0,
                }
            },
            charScaleVariation: 0,
            noise: 0,
            waveAmplitude: 0,
            waveFrequency: 0,

            // Color (From Screenshot)
            offet0: 0,
            offet1: 200,
            offet2: 100,
            
            pixelShape: 'circle',
            gradientType: 'linear',
            
            color0: '#FF0000', // Red
            color1: '#5E610B', // Dark Olive/Yellow-Green
            color2: '#050505', // Almost Black
            
            backgroundColor: '#000000' // Black Background
        }
    },
    preset5: {
        name: 'Preset 5',
        parameters: {
            // Original Preset 1 Content
            spacing: 389,
            gradientAngleOffset: 0,
            width: 950,
            radius: 266,
            size: 1,
            copies: {
                count: 1,
                offset: {
                    scale: -9,
                    x: 0,
                    y: 0,
                }
            },
            offet0: 20,
            offet1: 200,
            offet2: 60,
            characterScaleVariation: 0,
            showGrid: true,
            pixelShape: 'square',
            color0: 'hsl(0, 71%, 26%)', // RGB(255, 234, 97) -> 黄色
            color1: 'hsla(299, 99%, 70%, 1.00)', // RGB(255, 0, 187) -> 紫色
            color2: 'hsla(0, 0%, 0%, 1.00)', // 黑色
            backgroundColor: '#000000' // 黑色背景
        }
    },
    preset6: {
        name: 'Preset 6',
        parameters: {
            // Geometry (From Screenshot)
            width: 1139,
            size: 1,
            spacing: 161,
            radius: 88,
            slant: 0,
            pixelSubdivision: 0,
            
            showGrid: true,
            randomGrid: false, 

            // Depth & Effects
            gradientAngleOffset: 0,
            copies: {
                count: 13, 
                offset: {
                    scale: -2, 
                    x: -35, // Direction: Left of center (From Screenshot)
                    y: 0,   // Direction: Vertically centered
                }
            },
            charScaleVariation: 0,
            noise: 0,
            waveAmplitude: 0,
            waveFrequency: 10,

            // Color
            offet0: 58,
            offet1: 0,
            offet2: 87,
            
            pixelShape: 'square',
            gradientType: 'linear',
            
            color0: '#AEAEAE', // Light Grey
            color1: '#000000', // Black
            color2: '#000000', // Black
            
            backgroundColor: '#000000'
        }
    }
};

function getContrastColor(hexColor) {
    if (!hexColor) return '#FFFFFF';
    // Handle shorthand hex
    if (hexColor.length === 4) {
        hexColor = '#' + hexColor[1] + hexColor[1] + hexColor[2] + hexColor[2] + hexColor[3] + hexColor[3];
    }
    const r = parseInt(hexColor.substr(1, 2), 16);
    const g = parseInt(hexColor.substr(3, 2), 16);
    const b = parseInt(hexColor.substr(5, 2), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#FFFFFF';
}

// 应用预设
function applyPreset(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;

    // 更新所有参数
    const params = preset.parameters;
    
    // 更新基本参数
    if (bitmapFont && bitmapFont.parameters) {
        bitmapFont.parameters.spacing = params.spacing;
        bitmapFont.parameters.gradientAngleOffset = params.gradientAngleOffset;
        bitmapFont.parameters.width = params.width;
        bitmapFont.parameters.radius = params.radius;
        bitmapFont.parameters.size = params.size || 1;
        bitmapFont.parameters.pixelSubdivision = params.pixelSubdivision || 0;
        bitmapFont.parameters.copies = JSON.parse(JSON.stringify(params.copies));
        bitmapFont.parameters.offet0 = params.offet0;
        bitmapFont.parameters.offet1 = params.offet1;
        bitmapFont.parameters.offet2 = params.offet2;
        bitmapFont.parameters.charScaleVariation = params.charScaleVariation || 0;
        bitmapFont.parameters.showGrid = params.showGrid !== undefined ? params.showGrid : true;
        
        // 修复：确保应用 pixelShape 和 gradientType
        bitmapFont.parameters.pixelShape = params.pixelShape;
        bitmapFont.parameters.gradientType = params.gradientType; 
        
        // 新增：应用渐变重复参数，默认为 1
        bitmapFont.parameters.gradientRepetition = params.gradientRepetition || 1;

        bitmapFont.parameters.color0 = params.color0;
        bitmapFont.parameters.color1 = params.color1;
        bitmapFont.parameters.color2 = params.color2;

        // Apply Zero Pixels colors if present
        if (params.zeroColor0) bitmapFont.parameters.zeroColor0 = params.zeroColor0;
        if (params.zeroColor1) bitmapFont.parameters.zeroColor1 = params.zeroColor1;
        if (params.zeroColor2) bitmapFont.parameters.zeroColor2 = params.zeroColor2;

        bitmapFont.parameters.backgroundColor = params.backgroundColor;

        // 关键修复：切换预设时，重置网格位置数据
        const cols = bitmapFont.parameters.columns || 10;
        const rows = bitmapFont.parameters.rows || 1;
        
        // 特殊处理：如果预设开启了 randomGrid (如 Preset 2)
        if (params.randomGrid) {
            const generateRandoms = (count) => {
                let arr = [];
                // 生成内部线条的位置 (数量 = count - 1)
                for(let i=0; i<parseInt(count)-1; i++) {
                    // 在 0.05 到 0.95 之间生成，避免太靠边
                    arr.push(0.05 + Math.random() * 0.9);
                }
                arr.sort((a, b) => a - b);
                return [0, ...arr, 1];
            };
            bitmapFont.parameters.colPositions = generateRandoms(cols);
            bitmapFont.parameters.rowPositions = generateRandoms(rows);
        } 
        // 如果预设中定义了 positions，直接使用预设的
        else if (params.colPositions) {
            bitmapFont.parameters.colPositions = [...params.colPositions];
        } else {
            // 否则重置为均匀分布
            bitmapFont.parameters.colPositions = Array.from({length: parseInt(cols) + 1}, (_, i) => i / cols);
        }

        if (!params.randomGrid) {
            if (params.rowPositions) {
                bitmapFont.parameters.rowPositions = [...params.rowPositions];
            } else {
                bitmapFont.parameters.rowPositions = Array.from({length: parseInt(rows) + 1}, (_, i) => i / rows);
            }
        }

        // 设置主容器的背景颜色
        const bgColor = params.backgroundColor;
        const textColor = getContrastColor(bgColor);

        const mainElement = document.getElementById('main');
        if (mainElement) {
            mainElement.style.backgroundColor = bgColor;
        }
        const asideElement = document.querySelector('aside');
        if (asideElement) {
            asideElement.style.backgroundColor = bgColor;
        }
        document.documentElement.style.setProperty('--panel-bg-color', bgColor);
        document.documentElement.style.setProperty('--text-color', textColor);

        // 新增：同步 controls.js 中的逻辑，更新胶囊边框和文字颜色
        const summaryColor = (textColor === '#FFFFFF') ? '#9AA3A9' : '#000000';
        document.documentElement.style.setProperty('--summary-text-color', summaryColor);

        // 新增：强制更新所有已被 CSS !important 锁定的文本颜色
        document.querySelectorAll('.control-label, .control-value, .xy-pad-label, .pixel-shape-label, .preset-header, label, span').forEach(el => {
            el.style.setProperty('color', textColor, 'important');
        });

        // 更新 UI 控件 (传递动画列表)
        updateControlsUI(params._animates || []);

        // 重新渲染
        if (typeof emptyCanvas === 'function') emptyCanvas();
        if (typeof renderGrid === 'function') renderGrid();
        if (typeof renderText === 'function') renderText();

        // 更新预设按钮状态
        updatePresetButtonStates(presetKey);

        // 修复：使用全局实例 window.gridControllerInstance 强制重绘网格
        if (window.gridControllerInstance) {
            // 更新控制器内部参数引用，防止引用旧对象
            if (window.gridControllerInstance.params !== bitmapFont.parameters) {
                window.gridControllerInstance.params = bitmapFont.parameters;
            }
            requestAnimationFrame(() => {
                // 确保 resize 被调用以适应新布局
                window.gridControllerInstance.resize();
            });
        }
    }
}

// 更新控制面板 UI
function updateControlsUI(activeAnimations = []) {
    // 更新所有滑块
    const sliders = document.querySelectorAll('input[type="range"]');
    sliders.forEach(slider => {
        const path = slider.id;
        const value = _.get(bitmapFont, path);

        if (value !== undefined) {
            slider.value = value;
            if (slider._valueSpan) {
                slider._valueSpan.textContent = Math.round(value * 100) / 100;
            }
        }

        if (typeof slider._stopAnimation === 'function') {
            slider._stopAnimation();
        }

        if (slider._playBtn) {
            slider._playBtn.classList.remove('playing');
            slider._playBtn.textContent = '▶';
            
            // 如果此参数在自动播放列表中，则触发点击以开始播放
            if (activeAnimations.includes(path)) {
                // 使用 timeout 确保 stopAnimation 完成后执行
                setTimeout(() => {
                    slider._playBtn.click();
                }, 50);
            }
        }
    });

    // 更新颜色输入框
    const colorInputs = document.querySelectorAll('input[type="color"]');
    colorInputs.forEach(input => {
        const path = input.id;
        const value = _.get(bitmapFont, path);
        if (value) {
            input.value = hslaToHex(value);
        }
    });

    // 新增：更新按钮组状态 (替代原来的 select 逻辑)
    // 处理 Pixel Shape 和 Gradient Type 的按钮高亮同步
    const updateButtonState = (paramPath, currentValue) => {
        if (!currentValue) return;
        
        const targetBtnClass = `${currentValue}-btn`;
        
        if (paramPath === 'parameters.pixelShape') {
           const buttons = document.querySelectorAll('.circle-btn, .square-btn');
           buttons.forEach(btn => {
               btn.classList.toggle('active', btn.classList.contains(targetBtnClass));
           });
        } else if (paramPath === 'parameters.gradientType') {
           const buttons = document.querySelectorAll('.linear-btn, .radial-btn');
           buttons.forEach(btn => {
               btn.classList.toggle('active', btn.classList.contains(targetBtnClass));
           });
        }
    };

    updateButtonState('parameters.pixelShape', bitmapFont.parameters.pixelShape);
    updateButtonState('parameters.gradientType', bitmapFont.parameters.gradientType);

    // 更新下拉菜单 (对于剩下的普通 select)
    const selects = document.querySelectorAll('select');
    selects.forEach(select => {
        const path = select.id;
        const value = _.get(bitmapFont, path);
        if (value) select.value = value;
    });

    // 更新背景颜色
    const bgColorInput = document.getElementById('backgroundColor');
    if (bgColorInput) {
        bgColorInput.value = bitmapFont.parameters.backgroundColor;
        const mainElement = document.getElementById('main');
        mainElement.style.backgroundColor = bitmapFont.parameters.backgroundColor;
        const asideElement = document.querySelector('aside');
        if (asideElement) {
            asideElement.style.backgroundColor = bitmapFont.parameters.backgroundColor;
        }
        document.documentElement.style.setProperty('--panel-bg-color', bitmapFont.parameters.backgroundColor);
        document.documentElement.style.setProperty('--text-color', getContrastColor(bitmapFont.parameters.backgroundColor));
    }
}

// 更新预设按钮状态
function updatePresetButtonStates(activePresetKey) {
    const buttons = document.querySelectorAll('.preset-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.preset === activePresetKey) {
            btn.classList.add('active');
        }
    });
}

// 初始化预设面板
function initPresetPanel() {
    const presetButtonsContainer = document.getElementById('preset-buttons');

    // ensure header is English
    const presetHeader = document.querySelector('#preset-panel .preset-header');
    if (presetHeader) presetHeader.textContent = 'Presets';

    Object.keys(PRESETS).forEach(presetKey => {
        const preset = PRESETS[presetKey];
        const btn = document.createElement('button');
        btn.className = 'preset-btn';
        btn.textContent = preset.name;
        btn.dataset.preset = presetKey;

        btn.addEventListener('click', () => {
            applyPreset(presetKey);
        });

        presetButtonsContainer.appendChild(btn);
    });
}

// 页面加载完成后初始化
function initializeApp() {
    initPresetPanel();
    // 自动应用预设1
    setTimeout(() => {
        applyPreset('preset1');
    }, 100);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
