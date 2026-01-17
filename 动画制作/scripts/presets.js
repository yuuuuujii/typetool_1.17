// 预设配置管理器
const PRESETS = {
    preset1: {
        name: 'Preset 1',
        parameters: {
            spacing: 389,
            gradientAngleOffset: 0,
            width: 1222,
            radius: 266,
            size: 0.5,
            copies: {
                count: 1,
                offset: {
                    scale: -9,
                    x: 0,
                    y: 0,
                }
            },
            offset0: 20,
            offset1: 200,
            offset2: 60,
            characterScaleVariation: 0,
            showGrid: false, // 修改：默认关闭网格
            pixelShape: 'square',
            color0: 'hsla(60, 100%, 50%, 1.00)', // 纯黄色
            color1: 'hsla(320, 100%, 50%, 1.00)', // 鲜艳粉色
            color2: 'hsla(0, 0%, 0%, 1.00)', // 黑色
            backgroundColor: '#000000' // 黑色背景
        }
    },
    preset2: {
        name: 'Preset 2',
        parameters: {
            spacing: 150,
            gradientAngleOffset: 0,
            width: 800,
            radius: 100,
            size: 1,
            copies: {
                count: 1,
                offset: {
                    scale: 0,
                    x: 0,
                    y: 0,
                }
            },
            offset0: 20,
            offset1: 40,
            offset2: 60,
            pixelShape: 'circle',
            color0: 'hsla(0, 0%, 5%, 1.00)',
            color1: 'hsla(200, 70%, 50%, 1.00)',
            color2: 'hsla(0, 0%, 100%, 1.00)',
            backgroundColor: '#ffffff'
        }
    },
    preset3: {
        name: 'Preset 3',
        parameters: {
            spacing: 58,
            gradientAngleOffset: 0,
            width: 1000,
            radius: 130,
            size: 1,
            copies: {
                count: 30,
                offset: {
                    scale: 11,
                    x: 0,
                    y: 0,
                }
            },
            offset0: 0,
            offset1: 1,
            offset2: 100,
            charScaleVariation: 60,
            showGrid: false, // 修改：默认关闭网格
            pixelShape: 'circle',
            color0: 'hsla(124, 100%, 57%, 1.00)', // 红色
            color1: 'hsla(86, 100%, 63%, 1.00)', // 紫粉色
            color2: 'hsla(259, 100%, 79%, 1.00)', // 白色
            backgroundColor: '#000000ff' // 白色背景
        }
    }
};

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
        bitmapFont.parameters.offset0 = params.offset0;
        bitmapFont.parameters.offset1 = params.offset1;
        bitmapFont.parameters.offset2 = params.offset2;
        bitmapFont.parameters.charScaleVariation = params.charScaleVariation || 0;
        bitmapFont.parameters.showGrid = params.showGrid !== undefined ? params.showGrid : false; // 修改：默认值为 false
        bitmapFont.parameters.pixelShape = params.pixelShape;
        bitmapFont.parameters.color0 = params.color0;
        bitmapFont.parameters.color1 = params.color1;
        bitmapFont.parameters.color2 = params.color2;
        bitmapFont.parameters.backgroundColor = params.backgroundColor;

        // 设置主容器的背景颜色
        const mainElement = document.getElementById('main');
        if (mainElement) {
            mainElement.style.backgroundColor = params.backgroundColor;
        }
        const asideElement = document.querySelector('aside');
        if (asideElement) {
            asideElement.style.backgroundColor = params.backgroundColor;
        }
        document.documentElement.style.setProperty('--panel-bg-color', params.backgroundColor);

        // 更新 UI 控件
        updateControlsUI();

        // 重新渲染
        if (typeof emptyCanvas === 'function') emptyCanvas();
        if (typeof renderGrid === 'function') renderGrid();
        if (typeof renderText === 'function') renderText();

        // 更新预设按钮状态
        updatePresetButtonStates(presetKey);

        // 重新初始化网格控制器（如果存在）
        if (typeof gridController !== 'undefined' && gridController) {
            gridController = new GridController();
        }
    }
}

// 更新控制面板 UI
function updateControlsUI() {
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
        }
    });

    // 更新颜色输入框
    const colorInputs = document.querySelectorAll('input[type="color"]');
    colorInputs.forEach(input => {
        const path = input.id;
        // Skip if id is not a path (like backgroundColor which is handled separately below, 
        // but actually backgroundColor input has id='backgroundColor' which is not a path in bitmapFont directly if we use _.get)
        // However, let's handle backgroundColor explicitly.
        if (path === 'backgroundColor') return;

        const value = _.get(bitmapFont, path);
        if (value) {
            input.value = hslaToHex(value);
        }
    });

    // 更新 Pixel Shape 按钮状态 (替代原来的 select 更新)
    const pixelShapeValue = _.get(bitmapFont, 'parameters.pixelShape');
    if (pixelShapeValue) {
        const shapeButtons = document.querySelectorAll('.pixel-shape-btn');
        shapeButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.value === pixelShapeValue) {
                btn.classList.add('active');
            }
        });
    }

    // 更新 XY Pad 手柄位置
    const xyPad = document.querySelector('.xy-pad-container');
    if (xyPad && typeof xyPad.updateHandle === 'function') {
        xyPad.updateHandle();
    }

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
