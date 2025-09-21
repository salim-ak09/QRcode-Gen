// Initialize Lucide icons
lucide.createIcons();

// Global variables
let qrCode = null;
let isGenerating = false;
let currentCenterImage = '';

// Themes configuration
const themes = {
    modern: { dark: '#0891b2', bg: '#ffffff', name: 'Modern Cyan' },
    dark: { dark: '#1f2937', bg: '#f9fafb', name: 'Professional Dark' },
    vibrant: { dark: '#f59e0b', bg: '#1f2937', name: 'Vibrant Amber' },
    minimal: { dark: '#374151', bg: '#ffffff', name: 'Minimal Gray' },
    neon: { dark: '#06b6d4', bg: '#0f172a', name: 'Neon Blue' },
    sunset: { dark: '#f97316', bg: '#1c1917', name: 'Sunset Orange' }
};

// Dot styles configuration
const dotStyles = [
    { value: 'square', label: 'Square', icon: '⬜' },
    { value: 'dots', label: 'Dots', icon: '⚫' },
    { value: 'rounded', label: 'Rounded', icon: '🔘' },
    { value: 'extra-rounded', label: 'Extra Rounded', icon: '🟢' },
    { value: 'classy', label: 'Classy', icon: '💎' },
    { value: 'classy-rounded', label: 'Classy Rounded', icon: '✨' }
];

// Current settings
let settings = {
    data: 'https://github.com/salim-ak09',
    size: 400,
    theme: 'modern',
    dotColor: '#0891b2',
    bgColor: '#ffffff',
    errorCorrection: 'H',
    margin: 2,
    imageSize: 0.22,
    imageMargin: 10,
    dotStyle: 'rounded',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'square',
    exportFormat: 'png'
};

// Initialize the application
function init() {
    setupTabs();
    setupThemes();
    setupDotStyles();
    setupEventListeners();
    initQR();
}

// Setup tab functionality
function setupTabs() {
    const tabTriggers = document.querySelectorAll('.tab-trigger');
    const tabContents = document.querySelectorAll('.tab-content');

    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const tabId = trigger.dataset.tab;
            
            // Remove active class from all triggers and contents
            tabTriggers.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked trigger and corresponding content
            trigger.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// Setup theme buttons
function setupThemes() {
    const themeGrid = document.getElementById('themeGrid');
    
    Object.entries(themes).forEach(([key, theme]) => {
        const button = document.createElement('div');
        button.className = `theme-button ${settings.theme === key ? 'active' : ''}`;
        button.dataset.theme = key;
        button.innerHTML = `
            <div class="theme-color" style="background-color: ${theme.dark}"></div>
            <span style="font-size: 0.75rem; text-align: center;">${theme.name}</span>
        `;
        
        button.addEventListener('click', () => {
            document.querySelectorAll('.theme-button').forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            settings.theme = key;
            if (key !== 'custom') {
                settings.dotColor = theme.dark;
                settings.bgColor = theme.bg;
                updateColorInputs();
            }
            updateQR();
        });
        
        themeGrid.appendChild(button);
    });
}

// Setup dot style buttons
function setupDotStyles() {
    const dotStyleGrid = document.getElementById('dotStyleGrid');
    
    dotStyles.forEach(style => {
        const button = document.createElement('div');
        button.className = `style-button ${settings.dotStyle === style.value ? 'active' : ''}`;
        button.dataset.style = style.value;
        button.innerHTML = `
            <span style="font-size: 1.125rem;">${style.icon}</span>
            <span style="font-size: 0.75rem;">${style.label}</span>
        `;
        
        button.addEventListener('click', () => {
            document.querySelectorAll('.style-button').forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            settings.dotStyle = style.value;
            updateQR();
        });
        
        dotStyleGrid.appendChild(button);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Data input
    document.getElementById('dataInput').addEventListener('input', (e) => {
        settings.data = e.target.value;
        debounceUpdateQR();
    });

    // Center image URL
    document.getElementById('centerImageUrl').addEventListener('input', (e) => {
        if (e.target.value.trim()) {
            currentCenterImage = e.target.value.trim();
            updateCenterImagePreview();
            debounceUpdateQR();
        }
    });

    // Center image file upload
    document.getElementById('centerImageFile').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                currentCenterImage = event.target.result;
                updateCenterImagePreview();
                updateQR();
            };
            reader.readAsDataURL(file);
        }
    });

    // Color inputs
    setupColorInputs();

    // Advanced settings
    document.getElementById('sizeSelect').addEventListener('change', (e) => {
        settings.size = parseInt(e.target.value);
        updateQR();
    });

    document.getElementById('errorCorrection').addEventListener('change', (e) => {
        settings.errorCorrection = e.target.value;
        updateQR();
    });

    document.getElementById('margin').addEventListener('input', (e) => {
        settings.margin = parseInt(e.target.value) || 0;
        debounceUpdateQR();
    });

    document.getElementById('imageSize').addEventListener('input', (e) => {
        settings.imageSize = parseFloat(e.target.value) || 0.22;
        debounceUpdateQR();
    });

    document.getElementById('imageMargin').addEventListener('input', (e) => {
        settings.imageMargin = parseInt(e.target.value) || 0;
        debounceUpdateQR();
    });

    // Export format
    document.getElementById('exportFormat').addEventListener('change', (e) => {
        settings.exportFormat = e.target.value;
    });

    // Format buttons
    document.querySelectorAll('.format-button').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.format-button').forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            settings.exportFormat = button.dataset.format;
            document.getElementById('exportFormat').value = settings.exportFormat;
        });
    });

    // Download buttons
    document.getElementById('downloadBtn').addEventListener('click', downloadQR);
    document.getElementById('downloadBtnMain').addEventListener('click', downloadQR);

    // Reset button
    document.getElementById('resetBtn').addEventListener('click', resetSettings);
}

// Setup color input synchronization
function setupColorInputs() {
    const dotColorPicker = document.getElementById('dotColorPicker');
    const dotColorInput = document.getElementById('dotColor');
    const bgColorPicker = document.getElementById('bgColorPicker');
    const bgColorInput = document.getElementById('bgColor');

    // Dot color
    dotColorPicker.addEventListener('input', (e) => {
        settings.dotColor = e.target.value;
        dotColorInput.value = e.target.value;
        updateQR();
    });

    dotColorInput.addEventListener('input', (e) => {
        settings.dotColor = e.target.value;
        dotColorPicker.value = e.target.value;
        debounceUpdateQR();
    });

    // Background color
    bgColorPicker.addEventListener('input', (e) => {
        settings.bgColor = e.target.value;
        bgColorInput.value = e.target.value;
        updateQR();
    });

    bgColorInput.addEventListener('input', (e) => {
        settings.bgColor = e.target.value;
        bgColorPicker.value = e.target.value;
        debounceUpdateQR();
    });
}

// Update color inputs when theme changes
function updateColorInputs() {
    document.getElementById('dotColor').value = settings.dotColor;
    document.getElementById('dotColorPicker').value = settings.dotColor;
    document.getElementById('bgColor').value = settings.bgColor;
    document.getElementById('bgColorPicker').value = settings.bgColor;
}

// Get QR options
function getQROptions() {
    const selectedTheme = themes[settings.theme];
    let currentDotColor = settings.dotColor;
    let currentBgColor = settings.bgColor;

    if (settings.theme !== 'custom' && selectedTheme) {
        currentDotColor = selectedTheme.dark;
        currentBgColor = selectedTheme.bg;
    }

    return {
        width: settings.size,
        height: settings.size,
        data: settings.data.trim() || 'https://example.com',
        image: currentCenterImage || undefined,
        margin: settings.margin,
        qrOptions: {
            errorCorrectionLevel: settings.errorCorrection
        },
        dotsOptions: {
            color: currentDotColor,
            type: settings.dotStyle
        },
        backgroundOptions: {
            color: currentBgColor
        },
        cornersSquareOptions: {
            type: settings.cornerSquareStyle,
            color: currentDotColor
        },
        cornersDotOptions: {
            type: settings.cornerDotStyle,
            color: currentDotColor
        },
        imageOptions: {
            crossOrigin: 'anonymous',
            margin: settings.imageMargin,
            imageSize: settings.imageSize
        }
    };
}

// Initialize QR code
function initQR() {
    if (!window.QRCodeStyling) {
        setTimeout(initQR, 100);
        return;
    }

    const qrContainer = document.getElementById('qrCode');
    qrContainer.innerHTML = '';
    
    qrCode = new QRCodeStyling(getQROptions());
    qrCode.append(qrContainer);
}

// Update QR code
function updateQR() {
    if (!qrCode) {
        initQR();
        return;
    }

    showLoading();
    
    setTimeout(() => {
        qrCode.update(getQROptions());
        hideLoading();
    }, 300);
}

// Debounced update for better performance
let updateTimeout;
function debounceUpdateQR() {
    clearTimeout(updateTimeout);
    updateTimeout = setTimeout(updateQR, 500);
}

// Show loading state
function showLoading() {
    isGenerating = true;
    document.getElementById('loadingOverlay').classList.remove('hidden');
    document.getElementById('qrPreview').classList.add('generating');
    document.getElementById('downloadBtn').disabled = true;
    document.getElementById('downloadBtnMain').disabled = true;
}

// Hide loading state
function hideLoading() {
    isGenerating = false;
    document.getElementById('loadingOverlay').classList.add('hidden');
    document.getElementById('qrPreview').classList.remove('generating');
    document.getElementById('downloadBtn').disabled = false;
    document.getElementById('downloadBtnMain').disabled = false;
}

// Update center image preview
function updateCenterImagePreview() {
    const preview = document.getElementById('centerImagePreview');
    const thumb = document.getElementById('centerImageThumb');
    
    if (currentCenterImage) {
        thumb.src = currentCenterImage;
        preview.classList.remove('hidden');
    } else {
        preview.classList.add('hidden');
    }
}

// Download QR code
async function downloadQR() {
    if (!qrCode || isGenerating) return;

    showLoading();
    
    try {
        const blob = await qrCode.getRawData(settings.exportFormat);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `advanced-qrcode.${settings.exportFormat}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Download failed:', error);
    }
    
    hideLoading();
}

// Reset all settings
function resetSettings() {
    settings = {
        data: 'https://github.com/salim-ak09',
        size: 400,
        theme: 'modern',
        dotColor: '#0891b2',
        bgColor: '#ffffff',
        errorCorrection: 'H',
        margin: 2,
        imageSize: 0.22,
        imageMargin: 10,
        dotStyle: 'rounded',
        cornerSquareStyle: 'extra-rounded',
        cornerDotStyle: 'square',
        exportFormat: 'png'
    };

    currentCenterImage = '';

    // Reset form inputs
    document.getElementById('dataInput').value = settings.data;
    document.getElementById('centerImageUrl').value = '';
    document.getElementById('centerImageFile').value = '';
    document.getElementById('sizeSelect').value = settings.size;
    document.getElementById('errorCorrection').value = settings.errorCorrection;
    document.getElementById('margin').value = settings.margin;
    document.getElementById('imageSize').value = settings.imageSize;
    document.getElementById('imageMargin').value = settings.imageMargin;
    document.getElementById('exportFormat').value = settings.exportFormat;

    // Reset theme buttons
    document.querySelectorAll('.theme-button').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-theme="${settings.theme}"]`).classList.add('active');

    // Reset dot style buttons
    document.querySelectorAll('.style-button').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-style="${settings.dotStyle}"]`).classList.add('active');

    // Reset format buttons
    document.querySelectorAll('.format-button').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-format="${settings.exportFormat}"]`).classList.add('active');

    updateColorInputs();
    updateCenterImagePreview();
    updateQR();
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
