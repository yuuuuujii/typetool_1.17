// ===== 控制项配置 =====

const georgeControls = [
    {
        label: 'Width',
        min: 200,
        max: 2000,
        path: 'parameters.width',
    },
    {
        label: 'Size',
        min: 0.2,
        max: 3,
        step: 0.05,
        path: 'parameters.size',
    },
    {
        label: 'Spacing',
        min: 0,
        max: 1000,
        path: 'parameters.spacing',
    },
    {
        label: 'Radius',
        min: 20,
        max: 500,
        path: 'parameters.radius',
    },
    {
        label: 'Pixel Subdivision',
        min: 0,
        max: 100,
        path: 'parameters.pixelSubdivision',
    }
]

const depthControls = [
    {
        label: 'Gradient Angle Offset',
        min: 0,
        max: 360,
        path: 'parameters.gradientAngleOffset',
        animate: true
    },
    {
        label: 'Trail Depth',
        min: 1,
        max: 30,
        path: 'parameters.copies.count',
    },
    {
        label: 'Trail Scale',
        min: -10,
        max: 20,
        path: 'parameters.copies.offset.scale',
    },
    {
        label: 'Character Scale Variation',
        min: 0,
        max: 100,
        path: 'parameters.charScaleVariation',
    }
]

const colorNumberControls = [
    {
        label: 'Copy gradient offset0',
        min: 0,
        max: 100,
        path: 'parameters.offset0',
        animate: true
    },
    {
        label: 'Copy gradient offset1',
        min: 0,
        max: 100,
        path: 'parameters.offset1',
        animate: true
    },
    {
        label: 'Copy gradient offset2',
        min: 0,
        max: 100,
        path: 'parameters.offset2',
        animate: true
    }
]

const controlsSwitch = [
    {
        label: 'Pixel Shape',
        path: 'parameters.pixelShape',
        value: 'square',
        options: [
            { label: 'Circle', value: 'circle' },
            { label: 'Square', value: 'square' }
        ]
    }
]

const controlsToggle = [
    {
        label: 'Show Grid',
        path: 'parameters.showGrid'
    }
]

const controlsColor = [
    {
        label: 'Color 0',
        path: 'parameters.color0',
    },
    {
        label: 'Color 1',
        path: 'parameters.color1',
    },
    {
        label: 'Color 2',
        path: 'parameters.color2',
    }
]

// ===== 辅助函数 =====

function hslaToHex(hsla) {
    const match = hsla.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%/)
    if (!match) return '#000000'
    
    const h = parseInt(match[1])
    const s = parseInt(match[2])
    const l = parseInt(match[3])
    
    const c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100
    const x = c * (1 - Math.abs((h / 60) % 2 - 1))
    const m = l / 100 - c / 2
    
    let r = 0, g = 0, b = 0
    
    if (h >= 0 && h < 60) {
        r = c; g = x; b = 0
    } else if (h >= 60 && h < 120) {
        r = x; g = c; b = 0
    } else if (h >= 120 && h < 180) {
        r = 0; g = c; b = x
    } else if (h >= 180 && h < 240) {
        r = 0; g = x; b = c
    } else if (h >= 240 && h < 300) {
        r = x; g = 0; b = c
    } else if (h >= 300 && h < 360) {
        r = c; g = 0; b = x
    }
    
    r = Math.round((r + m) * 255)
    g = Math.round((g + m) * 255)
    b = Math.round((b + m) * 255)
    
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase()
}

function hexToHsla(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    
    let h = 0, s = 0
    
    if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
            case g: h = ((b - r) / d + 2) / 6; break
            case b: h = ((r - g) / d + 4) / 6; break
        }
    }
    
    h = Math.round(h * 360)
    s = Math.round(s * 100)
    const lValue = Math.round(l * 100)
    
    return `hsla(${h}, ${s}%, ${lValue}%, 1.00)`
}

function renderNumberControl(control, container) {
    const initialValue = _.get(bitmapFont, control.path)

    // 改为单行布局 (.control-row)
    const row = document.createElement('div')
    row.className = 'control-row'

    // 1. Label
    const label = document.createElement('span')
    label.className = 'control-label'
    label.textContent = control.label
    row.appendChild(label)

    // 2. Slider Container (Middle)
    const sliderContainer = document.createElement('div')
    sliderContainer.className = 'control-slider'
    sliderContainer.style.display = 'flex'
    sliderContainer.style.alignItems = 'center'
    sliderContainer.style.gap = '8px'

    // Value Span (Right) - Create it early to pass to slider
    const valueSpan = document.createElement('span')
    valueSpan.className = 'control-value'
    valueSpan.textContent = Math.round(initialValue * 100) / 100

    // Slider Input
    const slider = document.createElement('input')
    slider.type = 'range'
    slider.min = control.min
    slider.max = control.max
    slider.value = initialValue
    slider.id = control.path
    // Ensure slider takes available space in the flex container
    slider.style.flex = '1' 
    slider._valueSpan = valueSpan
    slider._stopAnimation = () => {}

    if (control.step !== undefined) {
        slider.step = control.step
    }

    const updateValue = (val) => {
        const displayValue = Math.round(val * 100) / 100
        valueSpan.textContent = displayValue
        _.set(bitmapFont, control.path, val)
        if (control.path === 'parameters.charScaleVariation') {
            bitmapFont.parameters.charScaleRandomness = {}
        }
        emptyCanvas()
        renderGrid()
        renderText()
    }

    let animationFrame = null
    let isPlaying = false
    let animationDirection = 1
    let lastTimestamp = 0

    slider.oninput = (e) => {
        const val = parseFloat(e.currentTarget.value)
        updateValue(val)
        if (control.animate) {
            lastTimestamp = 0
        }
    }

    if (control.animate) {
        const playBtn = document.createElement('button')
        playBtn.className = 'offset-play-btn'
        playBtn.type = 'button'
        playBtn.textContent = '▶'
        // Add play button to slider container
        sliderContainer.appendChild(playBtn)
        slider._playBtn = playBtn

        const halfCycleMs = 2000
        const stopAnimation = () => {
            if (animationFrame) {
                cancelAnimationFrame(animationFrame)
            }
            animationFrame = null
            isPlaying = false
            lastTimestamp = 0
            playBtn.classList.remove('playing')
            playBtn.textContent = '▶'
        }

        const step = (timestamp) => {
            if (!isPlaying) return
            if (!lastTimestamp) lastTimestamp = timestamp
            const delta = timestamp - lastTimestamp

            const range = control.max - control.min
            const speedPerMs = range / halfCycleMs
            let nextVal = parseFloat(slider.value) + animationDirection * speedPerMs * delta

            if (nextVal >= control.max) {
                nextVal = control.max
                animationDirection = -1
                lastTimestamp = timestamp
            } else if (nextVal <= control.min) {
                nextVal = control.min
                animationDirection = 1
                lastTimestamp = timestamp
            }

            slider.value = nextVal
            updateValue(nextVal)
            animationFrame = requestAnimationFrame(step)
        }

        playBtn.addEventListener('click', () => {
            if (isPlaying) {
                stopAnimation()
            } else {
                isPlaying = true
                playBtn.classList.add('playing')
                playBtn.textContent = '⏸'
                animationDirection = slider.value >= control.max ? -1 : slider.value <= control.min ? 1 : animationDirection
                lastTimestamp = 0
                animationFrame = requestAnimationFrame(step)
            }
        })

        slider._stopAnimation = stopAnimation
    }

    sliderContainer.appendChild(slider)
    row.appendChild(sliderContainer)
    row.appendChild(valueSpan)
    container.appendChild(row)
}

function renderToggleControl(control, container) {
    const initialValue = _.get(bitmapFont, control.path)

    const row = document.createElement('div')
    row.className = 'control-row'

    const label = document.createElement('span')
    label.className = 'control-label'
    label.textContent = control.label
    row.appendChild(label)

    // Toggle Switch (Checkbox styled)
    const toggleWrapper = document.createElement('div')
    toggleWrapper.className = 'control-slider' // Reuse alignment
    toggleWrapper.style.display = 'flex'
    toggleWrapper.style.alignItems = 'center'

    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = initialValue
    input.id = control.path
    input.style.width = '20px'
    input.style.height = '20px'
    input.style.cursor = 'pointer'
    
    input.onchange = (e) => {
        const val = e.currentTarget.checked
        _.set(bitmapFont, control.path, val)
        emptyCanvas()
        renderGrid()
        renderText()
    }

    toggleWrapper.appendChild(input)
    row.appendChild(toggleWrapper)
    container.appendChild(row)
}

function renderXYPad(container) {
    const wrapper = document.createElement('div')
    wrapper.className = 'xy-pad-wrapper'

    const label = document.createElement('span')
    label.className = 'xy-pad-label'
    label.textContent = 'Direction'

    const padContainer = document.createElement('div')
    padContainer.className = 'xy-pad-container'

    const axisH = document.createElement('div')
    axisH.className = 'xy-pad-axis-h'

    const axisV = document.createElement('div')
    axisV.className = 'xy-pad-axis-v'

    const handle = document.createElement('div')
    handle.className = 'xy-pad-handle'

    padContainer.appendChild(axisH)
    padContainer.appendChild(axisV)
    padContainer.appendChild(handle)

    wrapper.appendChild(label)
    wrapper.appendChild(padContainer)
    container.appendChild(wrapper)

    const rangeX = { min: -100, max: 100 }
    const rangeY = { min: -100, max: 100 }

    function updateHandle() {
        const xVal = _.get(bitmapFont, 'parameters.copies.offset.x')
        const yVal = _.get(bitmapFont, 'parameters.copies.offset.y')

        const left = ((xVal - rangeX.min) / (rangeX.max - rangeX.min)) * 100
        const top = ((yVal - rangeY.min) / (rangeY.max - rangeY.min)) * 100

        handle.style.left = `${left}%`
        handle.style.top = `${top}%`
    }

    padContainer.updateHandle = updateHandle
    updateHandle()

    let isDragging = false

    function handleMove(e) {
        if (!isDragging) return

        const rect = padContainer.getBoundingClientRect()
        let x = e.clientX - rect.left
        let y = e.clientY - rect.top

        x = Math.max(0, Math.min(x, rect.width))
        y = Math.max(0, Math.min(y, rect.height))

        const xPct = x / rect.width
        const yPct = y / rect.height

        const xVal = rangeX.min + xPct * (rangeX.max - rangeX.min)
        const yVal = rangeY.min + yPct * (rangeY.max - rangeY.min)

        _.set(bitmapFont, 'parameters.copies.offset.x', xVal)
        _.set(bitmapFont, 'parameters.copies.offset.y', yVal)

        updateHandle()

        emptyCanvas()
        renderGrid()
        renderText(bitmapFont.preview.character)
    }

    padContainer.addEventListener('mousedown', (e) => {
        isDragging = true
        handleMove(e)
    })

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', () => {
        isDragging = false
    })
}

// ===== DOM 生成 =====

const controlWrapper = document.getElementById('controls')

// George 部分
const georgeDetails = document.createElement('details')
const georgeSummary = document.createElement('summary')
georgeSummary.textContent = 'George'
georgeDetails.appendChild(georgeSummary)

const georgeContent = document.createElement('div')
georgeDetails.appendChild(georgeContent)
controlWrapper.appendChild(georgeDetails)

georgeControls.forEach((control) => {
    renderNumberControl(control, georgeContent)
})

controlsToggle.forEach((control) => {
    renderToggleControl(control, georgeContent)
})

// Depth & Effects 部分
const depthDetails = document.createElement('details')
depthDetails.open = false
const depthSummary = document.createElement('summary')
depthSummary.textContent = 'Depth & Effects'
depthDetails.appendChild(depthSummary)

const depthContent = document.createElement('div')
depthDetails.appendChild(depthContent)
controlWrapper.appendChild(depthDetails)

depthControls.forEach((control) => {
    renderNumberControl(control, depthContent)
})

renderXYPad(depthContent)

// Color 部分
const colorDetails = document.createElement('details')
colorDetails.open = false
const colorSummary = document.createElement('summary')
colorSummary.textContent = 'Color'
colorDetails.appendChild(colorSummary)

const colorContent = document.createElement('div')
colorDetails.appendChild(colorContent)
controlWrapper.appendChild(colorDetails)

// 颜色选择器
controlsColor.forEach((control) => {
    const initialValue = _.get(bitmapFont, control.path)

    const row = document.createElement('div')
    row.className = 'control-row'
    row.style.paddingBottom = '8px'

    const label = document.createElement('span')
    label.className = 'control-label'
    label.textContent = control.label

    const input = document.createElement('input')
    input.type = 'color'
    input.id = control.path
    input.value = hslaToHex(initialValue)
    input.style.width = '60px'
    input.style.height = '30px'
    input.style.padding = '2px'
    input.style.margin = '0'
    input.style.border = '1px solid #555555'
    input.style.cursor = 'pointer'

    input.oninput = (e) => {
        const hexColor = e.currentTarget.value
        const hslaColor = hexToHsla(hexColor)
        _.set(bitmapFont, control.path, hslaColor)
        emptyCanvas()
        renderGrid()
        renderText(bitmapFont.preview.character)
    }

    row.appendChild(label)
    row.appendChild(input)
    colorContent.appendChild(row)
})

// 背景颜色
const bgRow = document.createElement('div')
bgRow.className = 'control-row'
bgRow.style.paddingTop = '12px'
bgRow.style.borderTop = '1px solid #333333'
bgRow.style.marginTop = '8px'

const bgLabel = document.createElement('span')
bgLabel.className = 'control-label'
bgLabel.textContent = 'Background'

const bgInput = document.createElement('input')
bgInput.type = 'color'
bgInput.id = 'backgroundColor'
bgInput.value = bitmapFont.parameters.backgroundColor
bgInput.style.width = '60px'
bgInput.style.height = '30px'
bgInput.style.padding = '2px'
bgInput.style.margin = '0'
bgInput.style.border = '1px solid #555555'
bgInput.style.cursor = 'pointer'

bgInput.addEventListener('input', (e) => {
    const color = e.currentTarget.value
    bitmapFont.parameters.backgroundColor = color
    const mainElement = document.getElementById('main')
    if (mainElement) {
        mainElement.style.backgroundColor = color
    }
    const asideElement = document.querySelector('aside')
    if (asideElement) {
        asideElement.style.backgroundColor = color
    }
    document.documentElement.style.setProperty('--panel-bg-color', color)
})

bgRow.appendChild(bgLabel)
bgRow.appendChild(bgInput)
colorContent.appendChild(bgRow)

// 梯度偏移控件（放在 Color 区域下面）
colorNumberControls.forEach((control) => {
    renderNumberControl(control, colorContent)
})

// ===== Advanced Settings 部分（新增独立区域）=====

const advancedDetails = document.createElement('details')
advancedDetails.open = false
const advancedSummary = document.createElement('summary')
advancedSummary.textContent = 'Advanced Settings'
advancedDetails.appendChild(advancedSummary)

const advancedContent = document.createElement('div')
advancedDetails.appendChild(advancedContent)
controlWrapper.appendChild(advancedDetails)

// Pixel Shape 下拉菜单（独立放在 Advanced Settings）
controlsSwitch.forEach((control) => {
    const initialValue = _.get(bitmapFont, control.path)

    if (control.options) {
        const group = document.createElement('div')
        group.className = 'pixel-shape-group'

        const label = document.createElement('span')
        label.className = 'pixel-shape-label'
        label.textContent = control.label

        const buttonContainer = document.createElement('div')
        buttonContainer.className = 'pixel-shape-buttons'

        control.options.forEach((option) => {
            const btn = document.createElement('button')
            btn.className = `pixel-shape-btn ${option.value}-btn`
            btn.dataset.value = option.value
            if (option.value === initialValue) {
                btn.classList.add('active')
            }

            btn.addEventListener('click', () => {
                // 移除所有按钮的 active 状态
                buttonContainer.querySelectorAll('.pixel-shape-btn').forEach(b => {
                    b.classList.remove('active')
                })
                // 添加当前按钮的 active 状态
                btn.classList.add('active')

                const value = option.value
                _.set(bitmapFont, control.path, value)
                emptyCanvas()
                renderGrid()
                renderText(bitmapFont.preview.character)
            })

            buttonContainer.appendChild(btn)
        })

        group.appendChild(label)
        group.appendChild(buttonContainer)
        advancedContent.appendChild(group)
    }
})

// ===== 底部导航按钮 =====

const footerElement = document.getElementById('footer')

const aboutBtn = document.createElement('a')
aboutBtn.className = 'capsule-btn'
aboutBtn.textContent = 'About'
aboutBtn.href = '#'

const inUseBtn = document.createElement('a')
inUseBtn.className = 'capsule-btn'
inUseBtn.textContent = 'In Use'
inUseBtn.href = '#'

const downloadBtn = document.createElement('a')
downloadBtn.className = 'capsule-btn'
downloadBtn.textContent = 'Download'
downloadBtn.href = '#'

footerElement.appendChild(aboutBtn)
footerElement.appendChild(inUseBtn)
footerElement.appendChild(downloadBtn)

// Download functionality
downloadBtn.addEventListener('click', (e) => {
    e.preventDefault()
    if (typeof downloadSVG === 'function') {
        downloadSVG()
    } else {
        console.error('downloadSVG function not found')
    }
})
