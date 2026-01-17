// ––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––
// Copy functionality removed

// Download functionality
const downloadSVG = () => {
    const svg = document.getElementById('svg-text')
    if (!svg) return
    
    // Clone the SVG to not mess with the original
    const clone = svg.cloneNode(true)
    
    // Embed styles
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = `
        .grid line { stroke: none; }
        .showGrid .grid line { stroke: gray; }
        text { font-family: sans-serif; }
    `
    clone.insertBefore(style, clone.firstChild)
    
    // Ensure xmlns is present
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')

    const serializer = new XMLSerializer()
    let source = serializer.serializeToString(clone)
    
    // Add XML declaration
    if(!source.match(/^<\?xml/)) {
        source = '<?xml version="1.0" standalone="no"?>\r\n' + source
    }
    
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = 'typography_design.svg'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}
