/**
 * Eid Greeting Card Generator - Application Logic
 * Powered by high-resolution HTML5 Canvas
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    const state = {
        name: '', // Recipient Name
        message: 'تقبل الله منا ومنكم صالح الأعمال', // Optional custom message
        fontFamily: 'Cairo', // Custom Arabic Google Font
        textColor: '#FFD700', // Selected text color
        templateId: 'luxury-gold', // Active template
        includePhoto: true, // Whether to render photo frame or alternative ornaments
        
        // Uploaded Photo State
        uploadedImage: null,
        imageName: '',
        imageScale: 1.0,
        imageRotation: 0, // In degrees
        imageX: 0, // Relative X coordinate offset from frame center
        imageY: 0, // Relative Y coordinate offset from frame center
        
        // Canvas Drag states
        isDragging: false,
        dragStart: { x: 0, y: 0 },
        initialImagePos: { x: 0, y: 0 }
    };

    // --- DOM Elements ---
    const canvas = document.getElementById('greetingCanvas');
    const ctx = canvas.getContext('2d');
    const canvasContainer = document.getElementById('canvasContainer');
    const canvasLoader = document.getElementById('canvasLoader');
    const dragHint = document.getElementById('dragHint');
    
    // Inputs
    const inputName = document.getElementById('inputName');
    const inputMessage = document.getElementById('inputMessage');
    const togglePhoto = document.getElementById('togglePhoto');
    const nameLimit = document.getElementById('nameLimit');
    const messageLimit = document.getElementById('messageLimit');
    const btnClearMessage = document.getElementById('btnClearMessage');
    
    // Uploader
    const dropZone = document.getElementById('dropZone');
    const fileUpload = document.getElementById('fileUpload');
    const uploadPrompt = document.getElementById('uploadPrompt');
    const uploadPreviewState = document.getElementById('uploadPreviewState');
    const imgThumbnail = document.getElementById('imgThumbnail');
    const btnRemoveImage = document.getElementById('btnRemoveImage');
    const uploadedFileName = document.getElementById('uploadedFileName');
    
    // Photo Controls
    const adjustPanel = document.getElementById('adjustPanel');
    const sliderScale = document.getElementById('sliderScale');
    const sliderRotate = document.getElementById('sliderRotate');
    const valScale = document.getElementById('valScale');
    const valRotate = document.getElementById('valRotate');
    
    // Template Selector
    const templateCards = document.querySelectorAll('.template-card');
    
    // Style settings
    const selectFont = document.getElementById('selectFont');
    const colorPresets = document.getElementById('colorPresets');
    const pickerCustomColor = document.getElementById('pickerCustomColor');
    
    // Actions
    const btnDownloadPNG = document.getElementById('btnDownloadPNG');
    const btnDownloadJPG = document.getElementById('btnDownloadJPG');
    const btnShare = document.getElementById('btnShare');
    const btnReset = document.getElementById('btnReset');
    const btnGenerateCard = document.getElementById('btnGenerateCard');

    // --- Template Specifications ---
    // Coordinates and configurations for rendering the high-res 1080x1350 Canvas
    const templates = {
        'luxury-gold': {
            name: 'قالب فاخر ذهبي',
            theme: 'dark',
            defaultTextColor: '#FFD700',
            bgGradient: {
                colors: ['#031713', '#06261f', '#031411'],
                type: 'radial'
            },
            frame: {
                x: 540,
                y: 430,
                radius: 180,
                shape: 'circle',
                strokeColor: '#D4AF37',
                strokeWidth: 5,
                doubleRing: true
            },
            textPositions: {
                greeting: { y: 770, size: 70, weight: 'bold', text: 'عيد أضحى مبارك', color: '#D4AF37' },
                name: { y: 920, size: 75, weight: 'bold' },
                message: { y: 1060, size: 36, weight: 'normal', color: '#cbd5e1' },
                subGreeting: { y: 1200, size: 28, weight: '300', text: 'كل عام وأنتم بخير وصحة وعافية', color: '#94a3b8' }
            }
        },
        'islamic-green': {
            name: 'قالب إسلامي تقليدي',
            theme: 'light',
            defaultTextColor: '#0F4C3A',
            bgGradient: {
                colors: ['#FAF6EC', '#F4EAD3'],
                type: 'linear'
            },
            frame: {
                x: 540,
                y: 440,
                width: 320,
                height: 340,
                shape: 'arch', // Traditional Islamic arch shape
                strokeColor: '#0F4C3A',
                strokeWidth: 6,
                innerShadow: true
            },
            textPositions: {
                greeting: { y: 790, size: 68, weight: 'bold', text: 'تقبل الله طاعتكم', color: '#8C4A32' },
                name: { y: 940, size: 75, weight: 'bold' },
                message: { y: 1070, size: 36, weight: 'normal', color: '#4A5568' },
                subGreeting: { y: 1190, size: 26, weight: 'normal', text: 'عيدكم مبارك وعساكم من عواده', color: '#0F4C3A' }
            }
        },
        'modern-minimal': {
            name: 'قالب حديث Minimal',
            theme: 'light',
            defaultTextColor: '#1E293B',
            bgGradient: {
                colors: ['#F8FAFC', '#E2E8F0'],
                type: 'linear'
            },
            frame: {
                x: 540,
                y: 440,
                width: 320,
                height: 320,
                radius: 40,
                shape: 'rounded-rect',
                strokeColor: '#94A3B8',
                strokeWidth: 4
            },
            textPositions: {
                greeting: { y: 790, size: 75, weight: '900', text: 'عيد أضحى سعيد', color: '#1E293B' },
                name: { y: 935, size: 75, weight: 'bold' },
                message: { y: 1060, size: 34, weight: 'normal', color: '#64748B' },
                subGreeting: { y: 1180, size: 28, weight: '500', text: 'Eid Mubarak', color: '#94A3B8' }
            }
        },
        'warm-family': {
            name: 'قالب عائلي دافئ',
            theme: 'warm',
            defaultTextColor: '#D96B43',
            bgGradient: {
                colors: ['#FFF8F5', '#FFE9DD'],
                type: 'radial'
            },
            frame: {
                x: 540,
                y: 430,
                radius: 175,
                shape: 'smooth-blob', // Pebble organic shape
                strokeColor: '#FFF',
                strokeWidth: 10,
                shadow: true
            },
            textPositions: {
                greeting: { y: 780, size: 68, weight: 'bold', text: ' عيد أضحى مبارك', color: '#D96B43' },
                name: { y: 925, size: 75, weight: 'bold' },
                message: { y: 1060, size: 34, weight: 'normal', color: '#4A2E2B' },
                subGreeting: { y: 1180, size: 26, weight: 'normal', text: 'من عواده في صحة وسعادة عائلية غامرة', color: '#A06D60' }
            }
        },
        'royal-sadu': {
            name: 'قالب عربي كلاسيكي',
            theme: 'sadu',
            defaultTextColor: '#FFD700',
            bgGradient: {
                colors: ['#3F050A', '#1E0003'],
                type: 'linear'
            },
            frame: {
                x: 540,
                y: 440,
                width: 310,
                height: 330,
                shape: 'diamond',
                strokeColor: '#C4942A',
                strokeWidth: 5
            },
            textPositions: {
                greeting: { y: 790, size: 60, weight: 'bold', text: 'تهنئة بمناسبة عيد الأضحى', color: '#C4942A' },
                name: { y: 935, size: 75, weight: 'bold' },
                message: { y: 1070, size: 36, weight: 'normal', color: '#F1F5F9' },
                subGreeting: { y: 1200, size: 28, weight: '300', text: 'أعاده الله عليكم باليمن والمسرات', color: '#C4942A' }
            }
        }
    };

    // --- Custom Toast Notification Engine ---
    function showNotification(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast-notification ${type}`;
        
        let icon = '<i class="fa-solid fa-circle-check"></i>';
        if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';
        if (type === 'info') icon = '<i class="fa-solid fa-circle-info"></i>';
        
        toast.innerHTML = `${icon} <span>${message}</span>`;
        document.body.appendChild(toast);
        
        // Force reflow
        toast.offsetHeight;
        
        // Show
        toast.classList.add('visible');
        
        // Auto remove
        setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 3500);
    }

    // Load custom styles for notification dynamically to ensure clean separation
    const notificationStyles = `
        .toast-notification {
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            background: rgba(13, 25, 47, 0.95);
            border: 1px solid var(--accent-gold);
            color: #fff;
            padding: 0.9rem 1.6rem;
            border-radius: var(--radius-md);
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5), 0 0 15px var(--accent-gold-glow);
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 0.8rem;
            font-family: var(--font-cairo);
            font-size: 0.9rem;
            direction: rtl;
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.4s ease, transform 0.4s ease;
            backdrop-filter: blur(8px);
        }
        .toast-notification.visible {
            opacity: 1;
            transform: translateY(0);
        }
        .toast-notification.success i { color: var(--accent-gold-bright); }
        .toast-notification.error { border-color: #ef4444; }
        .toast-notification.error i { color: #ef4444; }
        .toast-notification.info i { color: #3b82f6; }
    `;
    const styleSheet = document.createElement("style");
    styleSheet.innerText = notificationStyles;
    document.head.appendChild(styleSheet);

    // --- Initialization & Setup ---
    function init() {
        // Form limits setup
        updateLimit(inputName, nameLimit, 35);
        updateLimit(inputMessage, messageLimit, 80);
        
        // Listeners for drawing updates
        inputName.addEventListener('input', (e) => {
            state.name = e.target.value.trim();
            updateLimit(inputName, nameLimit, 35);
            drawCanvas();
        });
        
        inputMessage.addEventListener('input', (e) => {
            state.message = e.target.value;
            updateLimit(inputMessage, messageLimit, 80);
            drawCanvas();
        });

        togglePhoto.addEventListener('change', (e) => {
            state.includePhoto = e.target.checked;
            
            // Show/Hide photo uploader UI
            if (state.includePhoto) {
                dropZone.classList.remove('hidden');
                adjustPanel.classList.remove('hidden');
                if (state.uploadedImage) {
                    dragHint.classList.add('visible');
                }
            } else {
                dropZone.classList.add('hidden');
                adjustPanel.classList.add('hidden');
                dragHint.classList.remove('visible');
            }
            
            drawCanvas();
            showNotification(state.includePhoto ? 'تم تفعيل إطار الصورة الشخصية' : 'تم تفعيل نمط الزخرفة الإسلامية (بدون صورة)', 'info');
        });

        btnClearMessage.addEventListener('click', () => {
            inputMessage.value = '';
            state.message = '';
            updateLimit(inputMessage, messageLimit, 80);
            drawCanvas();
            showNotification('تم تفريغ العبارة الإضافية', 'info');
        });

        // Trigger Google Font Loader redrawing
        // This is key: Arabic fonts loaded asynchronously will fail to draw on first canvas rendering.
        // We listen to document.fonts changes or manually trigger after a slight delay.
        if (document.fonts) {
            document.fonts.ready.then(() => {
                drawCanvas();
            });
        }

        // Drop Zone drag operations
        setupDragAndDrop();

        // Canvas mouse adjustments
        setupCanvasInteraction();

        // Image controls update
        setupPhotoAdjusters();

        // Style configurations
        setupStylePanel();

        // Action handles
        setupActionButtons();

        // Initial draw
        setTimeout(drawCanvas, 500);
    }

    // Helper: update char counts
    function updateLimit(inputEl, limitEl, max) {
        const count = inputEl.value.length;
        limitEl.textContent = `${count} / ${max}`;
        if (count >= max) {
            limitEl.style.color = '#ef4444';
        } else {
            limitEl.style.color = 'var(--text-muted)';
        }
    }

    // --- Drag & Drop Image Handler ---
    function setupDragAndDrop() {
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
            }, false);
        });

        dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                handleImageFile(files[0]);
            }
        });

        fileUpload.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleImageFile(e.target.files[0]);
            }
        });

        btnRemoveImage.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent triggering click on fileUpload
            removeImage();
        });
    }

    function handleImageFile(file) {
        if (!file.type.startsWith('image/')) {
            showNotification('يرجى اختيار صورة صالحة فقط', 'error');
            return;
        }

        canvasLoader.classList.add('visible');
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                state.uploadedImage = img;
                state.imageName = file.name;
                
                // Reset translation/scaling offsets
                state.imageScale = 1.0;
                state.imageRotation = 0;
                state.imageX = 0;
                state.imageY = 0;
                
                // Update UI state
                sliderScale.value = 1.0;
                sliderRotate.value = 0;
                valScale.textContent = '100%';
                valRotate.textContent = '0°';
                
                uploadedFileName.textContent = file.name;
                imgThumbnail.src = e.target.result;
                
                uploadPrompt.classList.add('hidden');
                uploadPreviewState.classList.remove('hidden');
                adjustPanel.classList.remove('disabled');
                dragHint.classList.add('visible');
                
                canvasLoader.classList.remove('visible');
                drawCanvas();
                showNotification('تم تحميل صورتك بنجاح! يمكنك الآن سحبها وضبطها.');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function removeImage() {
        state.uploadedImage = null;
        state.imageName = '';
        state.imageScale = 1.0;
        state.imageRotation = 0;
        state.imageX = 0;
        state.imageY = 0;
        
        fileUpload.value = '';
        uploadPrompt.classList.remove('hidden');
        uploadPreviewState.classList.add('hidden');
        adjustPanel.classList.add('disabled');
        dragHint.classList.remove('visible');
        
        drawCanvas();
        showNotification('تم إزالة الصورة بنجاح', 'info');
    }

    // --- Photo Adjustment Sliders ---
    function setupPhotoAdjusters() {
        sliderScale.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            state.imageScale = val;
            valScale.textContent = `${Math.round(val * 100)}%`;
            drawCanvas();
        });

        sliderRotate.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            state.imageRotation = val;
            valRotate.textContent = `${val}°`;
            drawCanvas();
        });
    }

    // --- Template & Design Customizers ---
    function setupStylePanel() {
        // Template switching
        templateCards.forEach(card => {
            card.addEventListener('click', () => {
                templateCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                
                const id = card.getAttribute('data-template-id');
                state.templateId = id;
                
                // Preselect matching colors automatically for premium appearance
                const defaultColor = templates[id].defaultTextColor;
                state.textColor = defaultColor;
                
                // Update preset buttons state
                document.querySelectorAll('.preset-btn').forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.getAttribute('data-color').toLowerCase() === defaultColor.toLowerCase()) {
                        btn.classList.add('active');
                    }
                });
                
                pickerCustomColor.value = defaultColor;
                
                drawCanvas();
                showNotification(`تم تفعيل: ${templates[id].name}`, 'info');
            });
        });

        // Font family selection
        selectFont.addEventListener('change', (e) => {
            state.fontFamily = e.target.value;
            drawCanvas();
        });

        // Color preset circles
        colorPresets.addEventListener('click', (e) => {
            const btn = e.target.closest('.preset-btn');
            if (btn) {
                document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const color = btn.getAttribute('data-color');
                state.textColor = color;
                pickerCustomColor.value = color;
                drawCanvas();
            }
        });

        // Custom color picker
        pickerCustomColor.addEventListener('input', (e) => {
            // Remove active state on presets
            document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
            state.textColor = e.target.value;
            drawCanvas();
        });
    }

    // --- Interaction Logic: Squeezing / Dragging Image inside Frame ---
    function setupCanvasInteraction() {
        // Convert screen coordinates to canvas high-res (1080x1350)
        function getCanvasCoords(e) {
            const rect = canvas.getBoundingClientRect();
            // support touch elements
            const clientX = e.clientX || (e.touches && e.touches[0].clientX);
            const clientY = e.clientY || (e.touches && e.touches[0].clientY);
            
            return {
                x: (clientX - rect.left) * (canvas.width / rect.width),
                y: (clientY - rect.top) * (canvas.height / rect.height)
            };
        }

        function handleStart(e) {
            if (!state.uploadedImage) return;
            
            const coords = getCanvasCoords(e);
            const activeTemplate = templates[state.templateId];
            const frame = activeTemplate.frame;
            
            // Check if user clicked inside/close to the frame boundaries
            // Radius check for circle, general box check for rects
            let isInsideFrame = false;
            if (frame.shape === 'circle' || frame.shape === 'smooth-blob') {
                const dx = coords.x - frame.x;
                const dy = coords.y - frame.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                isInsideFrame = dist <= frame.radius + 30; // 30px padding for easy grab
            } else {
                const width = frame.width || (frame.radius * 2);
                const height = frame.height || (frame.radius * 2);
                isInsideFrame = (
                    coords.x >= frame.x - width/2 - 30 &&
                    coords.x <= frame.x + width/2 + 30 &&
                    coords.y >= frame.y - height/2 - 30 &&
                    coords.y <= frame.y + height/2 + 30
                );
            }

            if (isInsideFrame) {
                state.isDragging = true;
                state.dragStart = coords;
                state.initialImagePos = { x: state.imageX, y: state.imageY };
                canvasContainer.style.cursor = 'grabbing';
            }
        }

        function handleMove(e) {
            if (!state.isDragging || !state.uploadedImage) return;
            
            const coords = getCanvasCoords(e);
            
            // Calculate delta
            const dx = coords.x - state.dragStart.x;
            const dy = coords.y - state.dragStart.y;
            
            state.imageX = state.initialImagePos.x + dx;
            state.imageY = state.initialImagePos.y + dy;
            
            drawCanvas();
        }

        function handleEnd() {
            state.isDragging = false;
            canvasContainer.style.cursor = 'grab';
        }

        // Mouse listeners
        canvas.addEventListener('mousedown', handleStart);
        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleEnd);

        // Touch listeners
        canvas.addEventListener('touchstart', (e) => {
            handleStart(e);
            if (state.isDragging) e.preventDefault(); // stop screen drag
        }, { passive: false });
        
        window.addEventListener('touchmove', (e) => {
            if (state.isDragging) {
                handleMove(e);
                e.preventDefault();
            }
        }, { passive: false });
        
        window.addEventListener('touchend', handleEnd);
    }

    // --- High-Resolution Canvas Rendering Engine ---
    function drawCanvas() {
        // Clear canvas context
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const activeTemplate = templates[state.templateId];
        
        // 1. Draw Background
        drawBackground(ctx, canvas, activeTemplate);

        // 2. Draw Islamic Ornaments / Borders in Background layer
        drawTemplateOrnamentsBack(ctx, canvas, activeTemplate);

        // 3. Draw Uploaded Photo or Placeholder if included (otherwise draw nothing)
        if (state.includePhoto) {
            if (state.uploadedImage) {
                drawUserPhoto(ctx, activeTemplate);
            } else {
                drawPhotoPlaceholder(ctx, activeTemplate);
            }
        }

        // 4. Draw Template Foreground Borders / Overlays
        drawTemplateOrnamentsFront(ctx, canvas, activeTemplate);

        // 5. Draw Decorative Eid Calligraphy
        drawEidCalligraphy(ctx, activeTemplate);

        // 6. Draw Customizable Recipient Name (with auto-fitting)
        drawRecipientName(ctx, activeTemplate);

        // 7. Draw Custom Optional Message
        drawCustomMessage(ctx, activeTemplate);

        // 8. Draw Bottom Sub-Greeting & Brand Stamp
        drawBottomFooterText(ctx, activeTemplate);
    }

    // Renders gradients programmatically
    function drawBackground(ctx, canvas, template) {
        const gradSpec = template.bgGradient;
        let grad;
        
        if (gradSpec.type === 'radial') {
            grad = ctx.createRadialGradient(
                canvas.width/2, canvas.height/2, 50,
                canvas.width/2, canvas.height/2, canvas.width
            );
        } else {
            grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        }
        
        grad.addColorStop(0, gradSpec.colors[0]);
        grad.addColorStop(0.5, gradSpec.colors[1] || gradSpec.colors[0]);
        grad.addColorStop(1, gradSpec.colors[2] || gradSpec.colors[1] || gradSpec.colors[0]);
        
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // User Photo Masking logic
    function drawUserPhoto(ctx, template) {
        const frame = template.frame;
        ctx.save();

        // A. Draw Mask Shape
        ctx.beginPath();
        if (frame.shape === 'circle') {
            ctx.arc(frame.x, frame.y, frame.radius, 0, Math.PI * 2);
        } else if (frame.shape === 'smooth-blob') {
            // Pebble/Blob organic curves shape
            const r = frame.radius;
            ctx.moveTo(frame.x - r, frame.y);
            ctx.bezierCurveTo(frame.x - r, frame.y - r * 0.9, frame.x - r * 0.8, frame.y - r, frame.x, frame.y - r);
            ctx.bezierCurveTo(frame.x + r * 1.1, frame.y - r, frame.x + r, frame.y - r * 0.7, frame.x + r, frame.y);
            ctx.bezierCurveTo(frame.x + r, frame.y + r * 0.9, frame.x + r * 0.8, frame.y + r * 1.1, frame.x, frame.y + r);
            ctx.bezierCurveTo(frame.x - r * 0.9, frame.y + r, frame.x - r, frame.y + r * 0.8, frame.x - r, frame.y);
        } else if (frame.shape === 'arch') {
            // Traditional Mosque Arch Mask
            const w = frame.width;
            const h = frame.height;
            const rx = frame.x - w/2;
            const ry = frame.y - h/2;
            ctx.moveTo(rx, ry + h);
            ctx.lineTo(rx, ry + h * 0.35);
            // Curves for arches
            ctx.bezierCurveTo(rx, ry + h * 0.05, rx + w * 0.2, ry, frame.x, ry);
            ctx.bezierCurveTo(rx + w * 0.8, ry, rx + w, ry + h * 0.05, rx + w, ry + h * 0.35);
            ctx.lineTo(rx + w, ry + h);
            ctx.closePath();
        } else if (frame.shape === 'rounded-rect') {
            // Rounded Rectangle Mask
            const w = frame.width;
            const h = frame.height;
            const r = frame.radius || 30;
            const rx = frame.x - w/2;
            const ry = frame.y - h/2;
            ctx.roundRect(rx, ry, w, h, r);
        } else if (frame.shape === 'diamond') {
            // Elegant Diamond Mask
            const w = frame.width;
            const h = frame.height;
            ctx.moveTo(frame.x, frame.y - h/2);
            ctx.lineTo(frame.x + w/2, frame.y);
            ctx.lineTo(frame.x, frame.y + h/2);
            ctx.lineTo(frame.x - w/2, frame.y);
            ctx.closePath();
        }
        
        ctx.clip();

        // B. Calculate scale to fit inside frame elegantly
        const img = state.uploadedImage;
        const frameW = frame.width || (frame.radius * 2);
        const frameH = frame.height || (frame.radius * 2);
        
        // Find minimum scale that covers the frame
        const scaleX = frameW / img.width;
        const scaleY = frameH / img.height;
        const baseScale = Math.max(scaleX, scaleY);

        // C. Apply Translations and Draw Image
        ctx.translate(frame.x + state.imageX, frame.y + state.imageY);
        ctx.rotate(state.imageRotation * Math.PI / 180);
        ctx.scale(state.imageScale * baseScale, state.imageScale * baseScale);
        
        ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height);
        
        ctx.restore();
    }

    // Helper: Draws a elegant silhouette placeholder if no photo is uploaded
    function drawPhotoPlaceholder(ctx, template) {
        const frame = template.frame;
        ctx.save();

        // A. Draw Mask Shape to clip the placeholder
        ctx.beginPath();
        if (frame.shape === 'circle') {
            ctx.arc(frame.x, frame.y, frame.radius, 0, Math.PI * 2);
        } else if (frame.shape === 'smooth-blob') {
            const r = frame.radius;
            ctx.moveTo(frame.x - r, frame.y);
            ctx.bezierCurveTo(frame.x - r, frame.y - r * 0.9, frame.x - r * 0.8, frame.y - r, frame.x, frame.y - r);
            ctx.bezierCurveTo(frame.x + r * 1.1, frame.y - r, frame.x + r, frame.y - r * 0.7, frame.x + r, frame.y);
            ctx.bezierCurveTo(frame.x + r, frame.y + r * 0.9, frame.x + r * 0.8, frame.y + r * 1.1, frame.x, frame.y + r);
            ctx.bezierCurveTo(frame.x - r * 0.9, frame.y + r, frame.x - r, frame.y + r * 0.8, frame.x - r, frame.y);
        } else if (frame.shape === 'arch') {
            const w = frame.width;
            const h = frame.height;
            const rx = frame.x - w/2;
            const ry = frame.y - h/2;
            ctx.moveTo(rx, ry + h);
            ctx.lineTo(rx, ry + h * 0.35);
            ctx.bezierCurveTo(rx, ry + h * 0.05, rx + w * 0.2, ry, frame.x, ry);
            ctx.bezierCurveTo(rx + w * 0.8, ry, rx + w, ry + h * 0.05, rx + w, ry + h * 0.35);
            ctx.lineTo(rx + w, ry + h);
            ctx.closePath();
        } else if (frame.shape === 'rounded-rect') {
            ctx.roundRect(frame.x - frame.width/2, frame.y - frame.height/2, frame.width, frame.height, frame.radius);
        } else if (frame.shape === 'diamond') {
            ctx.moveTo(frame.x, frame.y - frame.height/2);
            ctx.lineTo(frame.x + frame.width/2, frame.y);
            ctx.lineTo(frame.x, frame.y + frame.height/2);
            ctx.lineTo(frame.x - frame.width/2, frame.y);
            ctx.closePath();
        }
        ctx.clip();

        // B. Draw stylish placeholder background
        const lightTheme = template.theme === 'light' || template.theme === 'warm';
        ctx.fillStyle = lightTheme ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)';
        ctx.fill();

        // C. Draw subtle ornamental lines & photo icon inside
        ctx.strokeStyle = lightTheme ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = lightTheme ? 'rgba(0, 0, 0, 0.35)' : 'rgba(255, 255, 255, 0.35)';
        ctx.font = '900 65px "Font Awesome 6 Free"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('\uf03e', frame.x, frame.y - 15); // FontAwesome photo icon

        ctx.font = `600 16px ${state.fontFamily}`;
        ctx.fillText('أضف صورتك هنا', frame.x, frame.y + 45);
        ctx.font = `300 12px ${state.fontFamily}`;
        ctx.fillStyle = lightTheme ? 'rgba(0, 0, 0, 0.25)' : 'rgba(255, 255, 255, 0.25)';
        ctx.fillText('(اختياري)', frame.x, frame.y + 70);

        ctx.restore();
    }

    // --- Programmatic Drawings for Elements (Lanterns, Crescents, Stars) ---

    function drawCrescent(ctx, x, y, radius, angle = 0, color = '#FFD700') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, radius, -Math.PI*0.4, Math.PI*0.8);
        // Inner arc subtracting
        ctx.arc(radius * 0.35, -radius * 0.15, radius * 0.9, Math.PI*0.8, -Math.PI*0.4, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function drawSparkle(ctx, x, y, size, color = '#FFD700') {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(size * 0.2, size * 0.2, size, 0);
            ctx.quadraticCurveTo(size * 0.2, -size * 0.2, 0, 0);
        }
        ctx.fill();
        ctx.restore();
    }

    function drawLantern(ctx, x, y, width, height, color = '#FFD700') {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2.5;

        // Top hanging line
        ctx.beginPath();
        ctx.moveTo(x, y - height/2);
        ctx.lineTo(x, y - height * 0.35);
        ctx.stroke();

        // Lantern Top Cap
        ctx.beginPath();
        ctx.moveTo(x - width * 0.2, y - height * 0.35);
        ctx.lineTo(x + width * 0.2, y - height * 0.35);
        ctx.lineTo(x + width * 0.35, y - height * 0.2);
        ctx.lineTo(x - width * 0.35, y - height * 0.2);
        ctx.closePath();
        ctx.fill();

        // Glass Body
        ctx.beginPath();
        ctx.moveTo(x - width * 0.35, y - height * 0.2);
        ctx.lineTo(x - width * 0.5, y + height * 0.15);
        ctx.lineTo(x - width * 0.25, y + height * 0.3);
        ctx.lineTo(x + width * 0.25, y + height * 0.3);
        ctx.lineTo(x + width * 0.5, y + height * 0.15);
        ctx.lineTo(x + width * 0.35, y - height * 0.2);
        ctx.stroke();

        // Middle candle flame highlight
        ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
        ctx.beginPath();
        ctx.arc(x, y, width*0.25, 0, Math.PI*2);
        ctx.fill();
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y - height*0.08);
        ctx.quadraticCurveTo(x + width*0.12, y + height*0.05, x, y + height*0.12);
        ctx.quadraticCurveTo(x - width*0.12, y + height*0.05, x, y - height*0.08);
        ctx.fill();

        // Lantern Bottom
        ctx.beginPath();
        ctx.moveTo(x - width * 0.25, y + height * 0.3);
        ctx.lineTo(x + width * 0.25, y + height * 0.3);
        ctx.lineTo(x + width * 0.15, y + height * 0.42);
        ctx.lineTo(x - width * 0.15, y + height * 0.42);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    // Draw ornaments strictly underneath/background to the texts
    function drawTemplateOrnamentsBack(ctx, canvas, template) {
        const id = state.templateId;
        const width = canvas.width;
        const height = canvas.height;

        if (id === 'luxury-gold') {
            // Ornate geometric background lines
            ctx.save();
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.08)';
            ctx.lineWidth = 2.5;

            // Draw abstract golden mandala star in center
            ctx.beginPath();
            ctx.arc(width/2, 430, 240, 0, Math.PI*2);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(width/2, 430, 260, 0, Math.PI*2);
            ctx.stroke();

            // Programmatically draw 8-pointed star in background behind frame
            ctx.beginPath();
            const cx = width/2;
            const cy = 430;
            const innerR = 210;
            const outerR = 265;
            for (let i = 0; i < 16; i++) {
                const angle = (Math.PI / 8) * i;
                const r = i % 2 === 0 ? outerR : innerR;
                ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
            }
            ctx.closePath();
            ctx.stroke();

            // Elegant outer frame borders with gold corner ornaments
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
            ctx.lineWidth = 4;
            ctx.strokeRect(40, 40, width - 80, height - 80);
            
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(52, 52, width - 104, height - 104);

            // Gold Corner Ornaments
            const borderOffsets = [40, width - 40];
            ctx.fillStyle = '#D4AF37';
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#D4AF37';

            // Top-Right Corner
            ctx.beginPath(); ctx.arc(40, 40, 25, 0, Math.PI * 0.5); ctx.stroke();
            ctx.beginPath(); ctx.arc(40, 40, 15, 0, Math.PI * 0.5); ctx.stroke();

            // Top-Left Corner
            ctx.beginPath(); ctx.arc(width - 40, 40, 25, Math.PI * 0.5, Math.PI); ctx.stroke();
            ctx.beginPath(); ctx.arc(width - 40, 40, 15, Math.PI * 0.5, Math.PI); ctx.stroke();

            // Bottom-Right Corner
            ctx.beginPath(); ctx.arc(40, height - 40, 25, Math.PI * 1.5, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(40, height - 40, 15, Math.PI * 1.5, Math.PI * 2); ctx.stroke();

            // Bottom-Left Corner
            ctx.beginPath(); ctx.arc(width - 40, height - 40, 25, Math.PI, Math.PI * 1.5); ctx.stroke();
            ctx.beginPath(); ctx.arc(width - 40, height - 40, 15, Math.PI, Math.PI * 1.5); ctx.stroke();

            ctx.restore();

        } else if (id === 'islamic-green') {
            // Elegant traditional emerald green frame border
            ctx.save();
            
            // Traditional Arabesque arches drawn in corners
            ctx.fillStyle = 'rgba(15, 76, 58, 0.05)';
            ctx.beginPath();
            ctx.arc(0, 0, 180, 0, Math.PI * 0.5);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.arc(width, 0, 180, Math.PI * 0.5, Math.PI);
            ctx.closePath();
            ctx.fill();

            // Beautiful mosque dome visual backdrop
            ctx.fillStyle = 'rgba(15, 76, 58, 0.03)';
            ctx.beginPath();
            ctx.moveTo(0, height);
            ctx.lineTo(0, height - 200);
            ctx.bezierCurveTo(width*0.2, height - 300, width*0.3, height - 350, width*0.5, height - 350);
            ctx.bezierCurveTo(width*0.7, height - 350, width*0.8, height - 300, width, height - 200);
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fill();

            // Classic borders
            ctx.strokeStyle = '#0F4C3A';
            ctx.lineWidth = 3;
            ctx.strokeRect(40, 40, width - 80, height - 80);

            // Double border line
            ctx.strokeStyle = 'rgba(140, 74, 50, 0.4)';
            ctx.lineWidth = 1;
            ctx.strokeRect(48, 48, width - 96, height - 96);

            ctx.restore();

        } else if (id === 'modern-minimal') {
            // Elegant thin geometric lines and soft circles in background
            ctx.save();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
            ctx.lineWidth = 2;

            // Draw clean offset circle in center
            ctx.beginPath();
            ctx.arc(width/2 - 40, 440, 220, 0, Math.PI*2);
            ctx.stroke();

            // Soft grid
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
            for (let i = 80; i < width; i += 120) {
                ctx.beginPath();
                ctx.moveTo(i, 80);
                ctx.lineTo(i, height - 80);
                ctx.stroke();
            }

            ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
            ctx.strokeRect(40, 40, width - 80, height - 80);

            ctx.restore();

        } else if (id === 'warm-family') {
            // Soft organic blobs and shapes
            ctx.save();
            
            // Soft pastel abstract blobs in top-right and bottom-left
            ctx.fillStyle = 'rgba(217, 107, 67, 0.05)';
            ctx.beginPath();
            ctx.arc(width - 80, 200, 300, 0, Math.PI*2);
            ctx.fill();

            ctx.fillStyle = 'rgba(217, 107, 67, 0.03)';
            ctx.beginPath();
            ctx.arc(100, height - 150, 250, 0, Math.PI*2);
            ctx.fill();

            // Ornate border using soft double lines
            ctx.strokeStyle = '#D96B43';
            ctx.lineWidth = 4;
            ctx.strokeRect(40, 40, width - 80, height - 80);

            ctx.restore();

        } else if (id === 'royal-sadu') {
            // High-end traditional Sadu patterns on the left and right border areas!
            ctx.save();
            const saduWidth = 35;
            
            // Draw Sadu repeating geometric shapes on the right edge
            drawSaduVerticalBand(ctx, 40, 40, height - 80);
            drawSaduVerticalBand(ctx, width - 75, 40, height - 80);

            // Double border line
            ctx.strokeStyle = 'rgba(196, 148, 42, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(78, 40, width - 156, height - 80);

            ctx.restore();
        }
    }

    // Helper: Draws a vertical Sadu geometric weave
    function drawSaduVerticalBand(ctx, x, yStart, length) {
        ctx.save();
        ctx.fillStyle = '#C4942A'; // Golden
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;

        const boxH = 40;
        const steps = Math.floor(length / boxH);

        for (let i = 0; i < steps; i++) {
            const cy = yStart + i * boxH;
            
            // Draw colorful pattern block
            ctx.fillStyle = i % 2 === 0 ? '#800C19' : '#0B0203';
            ctx.fillRect(x, cy, 35, boxH);

            // Draw traditional geometric diamond inside
            ctx.strokeStyle = '#C4942A';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 17.5, cy + 5);
            ctx.lineTo(x + 30, cy + 20);
            ctx.lineTo(x + 17.5, cy + 35);
            ctx.lineTo(x + 5, cy + 20);
            ctx.closePath();
            ctx.stroke();

            // Draw white inner lines
            ctx.fillStyle = '#FFF';
            ctx.beginPath();
            ctx.arc(x + 17.5, cy + 20, 2.5, 0, Math.PI*2);
            ctx.fill();
        }

        ctx.restore();
    }

    // Draw ornaments in foreground (layered on top of clipped user image, e.g. frames, hanging lanterns, stars)
    function drawTemplateOrnamentsFront(ctx, canvas, template) {
        const id = state.templateId;
        const width = canvas.width;
        const height = canvas.height;
        const frame = template.frame;

        // A. DRAW FRAMING BORDER OUTLINES
        if (state.includePhoto) {
            ctx.save();
            ctx.strokeStyle = frame.strokeColor;
            ctx.lineWidth = frame.strokeWidth;

            // Apply shadows if template dictates
            if (template.theme === 'dark' || frame.shadow) {
                ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
                ctx.shadowBlur = 15;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 6;
            }

            ctx.beginPath();
            if (frame.shape === 'circle') {
                ctx.arc(frame.x, frame.y, frame.radius, 0, Math.PI * 2);
                ctx.stroke();
                
                if (frame.doubleRing) {
                    ctx.shadowColor = 'transparent';
                    ctx.strokeStyle = 'rgba(255,215,0,0.4)';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(frame.x, frame.y, frame.radius + 10, 0, Math.PI * 2);
                    ctx.stroke();
                    
                    // Draw little dots along the outer ring
                    ctx.fillStyle = '#D4AF37';
                    for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
                        const dotX = frame.x + Math.cos(a) * (frame.radius + 10);
                        const dotY = frame.y + Math.sin(a) * (frame.radius + 10);
                        ctx.beginPath();
                        ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            } else if (frame.shape === 'smooth-blob') {
                const r = frame.radius;
                ctx.moveTo(frame.x - r, frame.y);
                ctx.bezierCurveTo(frame.x - r, frame.y - r * 0.9, frame.x - r * 0.8, frame.y - r, frame.x, frame.y - r);
                ctx.bezierCurveTo(frame.x + r * 1.1, frame.y - r, frame.x + r, frame.y - r * 0.7, frame.x + r, frame.y);
                ctx.bezierCurveTo(frame.x + r, frame.y + r * 0.9, frame.x + r * 0.8, frame.y + r * 1.1, frame.x, frame.y + r);
                ctx.bezierCurveTo(frame.x - r * 0.9, frame.y + r, frame.x - r, frame.y + r * 0.8, frame.x - r, frame.y);
                ctx.stroke();
            } else if (frame.shape === 'arch') {
                const w = frame.width;
                const h = frame.height;
                const rx = frame.x - w/2;
                const ry = frame.y - h/2;
                ctx.moveTo(rx, ry + h);
                ctx.lineTo(rx, ry + h * 0.35);
                ctx.bezierCurveTo(rx, ry + h * 0.05, rx + w * 0.2, ry, frame.x, ry);
                ctx.bezierCurveTo(rx + w * 0.8, ry, rx + w, ry + h * 0.05, rx + w, ry + h * 0.35);
                ctx.lineTo(rx + w, ry + h);
                ctx.closePath();
                ctx.stroke();

                // Outer Arch Accent Ring
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = 'rgba(140, 74, 50, 0.4)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(rx - 8, ry + h);
                ctx.lineTo(rx - 8, ry + h * 0.34);
                ctx.bezierCurveTo(rx - 8, ry + h * 0.04, rx + w * 0.18, ry - 8, frame.x, ry - 8);
                ctx.bezierCurveTo(rx + w * 0.82, ry - 8, rx + w + 8, ry + h * 0.04, rx + w + 8, ry + h * 0.34);
                ctx.lineTo(rx + w + 8, ry + h);
                ctx.stroke();

            } else if (frame.shape === 'rounded-rect') {
                ctx.roundRect(frame.x - frame.width/2, frame.y - frame.height/2, frame.width, frame.height, frame.radius);
                ctx.stroke();
            } else if (frame.shape === 'diamond') {
                ctx.moveTo(frame.x, frame.y - frame.height/2);
                ctx.lineTo(frame.x + frame.width/2, frame.y);
                ctx.lineTo(frame.x, frame.y + frame.height/2);
                ctx.lineTo(frame.x - frame.width/2, frame.y);
                ctx.closePath();
                ctx.stroke();
                
                // Diamond corner spikes
                ctx.fillStyle = '#C4942A';
                ctx.beginPath(); ctx.arc(frame.x, frame.y - frame.height/2, 8, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(frame.x + frame.width/2, frame.y, 8, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(frame.x, frame.y + frame.height/2, 8, 0, Math.PI*2); ctx.fill();
                ctx.beginPath(); ctx.arc(frame.x - frame.width/2, frame.y, 8, 0, Math.PI*2); ctx.fill();
            }
            ctx.restore();
        }

        // B. DRAW ORNAMENTAL GRAPHICS ON TOP OF CANVAS LAYERS
        ctx.save();
        if (id === 'luxury-gold') {
            // Premium Hanging Lanterns on top corners
            drawLantern(ctx, 160, 200, 48, 120, '#D4AF37');
            drawLantern(ctx, width - 160, 200, 48, 120, '#D4AF37');

            // Crescent Moon behind top border
            drawCrescent(ctx, width/2, 175, 60, -Math.PI*0.12, '#FFD700');
            
            // Shining Sparkle Stars
            drawSparkle(ctx, 240, 280, 25, '#FFD700');
            drawSparkle(ctx, width - 240, 280, 25, '#FFD700');
            drawSparkle(ctx, width/2 + 90, 160, 16, '#FFF');
            drawSparkle(ctx, width/2 - 120, 210, 12, '#FFD700');
            
            // Little stars at bottom
            drawSparkle(ctx, 150, 770, 20, '#D4AF37');
            drawSparkle(ctx, width - 150, 770, 20, '#D4AF37');

        } else if (id === 'islamic-green') {
            // Elegant green/beige hanging mosque lamp in top center
            drawLantern(ctx, width/2, 175, 45, 100, '#0F4C3A');

            // Left/Right traditional stars
            drawSparkle(ctx, 180, 220, 20, '#8C4A32');
            drawSparkle(ctx, width - 180, 220, 20, '#8C4A32');
            
            // Islamic crescent top right
            drawCrescent(ctx, width/2 - 100, 150, 32, -Math.PI*0.05, '#8C4A32');

        } else if (id === 'modern-minimal') {
            // Clean fine lines geometric crescent moon
            drawCrescent(ctx, width/2, 180, 45, -Math.PI*0.15, '#1E293B');
            
            // Subtle geometric minimal 4-point stars
            drawSparkle(ctx, width/2 + 80, 170, 15, '#1E293B');
            drawSparkle(ctx, 150, 250, 18, '#94A3B8');
            drawSparkle(ctx, width - 150, 250, 18, '#94A3B8');

        } else if (id === 'warm-family') {
            // Organic warm clouds and cute sheep outline at the bottom right
            ctx.fillStyle = '#FFF';
            ctx.shadowColor = 'rgba(217, 107, 67, 0.1)';
            ctx.shadowBlur = 8;
            
            // Draw a cute abstract sheep silhouette in bottom right corner!
            drawStylizedSheep(ctx, width - 190, 740, 75, '#FFF');

            // Draw organic cloud in top left
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.beginPath();
            ctx.arc(140, 180, 30, 0, Math.PI*2);
            ctx.arc(175, 170, 40, 0, Math.PI*2);
            ctx.arc(215, 180, 30, 0, Math.PI*2);
            ctx.closePath();
            ctx.fill();

            // Warm star sparks
            drawSparkle(ctx, width - 140, 160, 20, '#D96B43');
            drawSparkle(ctx, width/2 + 100, 210, 14, '#FFAE8F');
            
            // Crescent moon
            drawCrescent(ctx, width/2, 170, 45, -Math.PI*0.18, '#D96B43');

        } else if (id === 'royal-sadu') {
            // Golden classic brass Dallal (coffee pot) on bottom left, palm tree on right
            drawDallahCoffeePot(ctx, 140, 760, 60, 120, '#C4942A');
            drawPalmTreeSilhouette(ctx, width - 150, 760, 50, 120, '#C4942A');

            // Golden crescent at the top
            drawCrescent(ctx, width/2, 180, 50, -Math.PI*0.08, '#C4942A');
            drawSparkle(ctx, width/2 + 90, 160, 20, '#FFF');
        }
        ctx.restore();
    }

    // Programmatic Sheep Drawing
    function drawStylizedSheep(ctx, x, y, size, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(217, 107, 67, 0.15)';
        ctx.lineWidth = 3;

        // Cute cloud-like body
        ctx.beginPath();
        const rx = x + size/2;
        const ry = y + size/2;
        ctx.arc(rx - 20, ry, 22, 0, Math.PI*2);
        ctx.arc(rx + 15, ry, 22, 0, Math.PI*2);
        ctx.arc(rx, ry - 20, 25, 0, Math.PI*2);
        ctx.arc(rx, ry + 15, 23, 0, Math.PI*2);
        ctx.arc(rx - 15, ry - 15, 20, 0, Math.PI*2);
        ctx.arc(rx + 15, ry - 15, 20, 0, Math.PI*2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sheep head (black/brown cute pebble)
        ctx.fillStyle = '#4A2E2B';
        ctx.beginPath();
        ctx.arc(rx - 25, ry - 8, 14, 0, Math.PI*2);
        ctx.fill();

        // Little ears
        ctx.beginPath();
        ctx.ellipse(rx - 38, ry - 12, 4, 10, -Math.PI/6, 0, Math.PI*2);
        ctx.fill();

        // Little legs
        ctx.strokeStyle = '#4A2E2B';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(rx - 10, ry + 25); ctx.lineTo(rx - 10, ry + 42);
        ctx.moveTo(rx + 8, ry + 25); ctx.lineTo(rx + 8, ry + 42);
        ctx.stroke();

        ctx.restore();
    }

    // Programmatic traditional Dallah coffee pot drawing
    function drawDallahCoffeePot(ctx, x, y, w, h, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;

        const bx = x;
        const by = y + h * 0.1;

        // Base stand
        ctx.fillRect(bx - w * 0.35, by + h * 0.3, w * 0.7, h * 0.08);

        // Body bulb
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.3, by + h * 0.3);
        ctx.bezierCurveTo(bx - w * 0.5, by + h * 0.3, bx - w * 0.45, by + h * 0.05, bx - w * 0.2, by + h * 0.05);
        ctx.lineTo(bx + w * 0.2, by + h * 0.05);
        ctx.bezierCurveTo(bx + w * 0.45, by + h * 0.05, bx + w * 0.5, by + h * 0.3, bx + w * 0.3, by + h * 0.3);
        ctx.closePath();
        ctx.fill();

        // Neck
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.2, by + h * 0.05);
        ctx.lineTo(bx - w * 0.12, by - h * 0.2);
        ctx.lineTo(bx + w * 0.12, by - h * 0.2);
        ctx.lineTo(bx + w * 0.2, by + h * 0.05);
        ctx.closePath();
        ctx.fill();

        // Ornate beak (Spout)
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.08, by - h * 0.15);
        ctx.quadraticCurveTo(bx - w * 0.5, by - h * 0.22, bx - w * 0.6, by - h * 0.32);
        ctx.quadraticCurveTo(bx - w * 0.35, by - h * 0.12, bx - w * 0.08, by - h * 0.05);
        ctx.closePath();
        ctx.fill();

        // Lid cap (pointed cone)
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.13, by - h * 0.2);
        ctx.lineTo(bx, by - h * 0.45);
        ctx.lineTo(bx + w * 0.13, by - h * 0.2);
        ctx.closePath();
        ctx.fill();

        // Spout tip sphere
        ctx.beginPath();
        ctx.arc(bx, by - h * 0.45, 4, 0, Math.PI*2);
        ctx.fill();

        // Curved Handle
        ctx.beginPath();
        ctx.arc(bx + w * 0.2, by + h * 0.05, w * 0.3, -Math.PI*0.5, Math.PI*0.5);
        ctx.stroke();

        ctx.restore();
    }

    // Programmatic palm tree drawing
    function drawPalmTreeSilhouette(ctx, x, y, w, h, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;

        // Curved Trunk
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x, y + h * 0.38);
        ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.1, x + w * 0.1, y - h * 0.12);
        ctx.stroke();

        // Palm Leaves
        ctx.translate(x + w * 0.1, y - h * 0.12);
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
            ctx.rotate(Math.PI / 4);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(w * 0.5, h * 0.08, w * 0.9, 0);
            ctx.stroke();

            // Feather lines on leaves
            ctx.beginPath();
            ctx.moveTo(w * 0.3, h * 0.02); ctx.lineTo(w * 0.25, h * 0.08);
            ctx.moveTo(w * 0.5, h * 0.04); ctx.lineTo(w * 0.44, h * 0.11);
            ctx.moveTo(w * 0.7, h * 0.03); ctx.lineTo(w * 0.65, h * 0.09);
            ctx.stroke();
        }

        ctx.restore();
    }

    // --- Elegant Typography Rendering Systems ---

    function drawEidCalligraphy(ctx, template) {
        const spec = template.textPositions.greeting;
        ctx.save();
        
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Premium golden shadow for dark titles
        if (template.theme === 'dark' || template.theme === 'sadu') {
            ctx.shadowColor = 'rgba(212, 175, 55, 0.4)';
            ctx.shadowBlur = 10;
        }

        // Elegant Amiri Calligraphy default styling if Amiri is chosen or for templates
        ctx.font = `bold ${spec.size}px ${state.fontFamily}`;
        
        // Draw Text
        ctx.fillStyle = spec.color;
        ctx.fillText(spec.text, canvas.width/2, spec.y);

        // Sub decorative underlines
        ctx.strokeStyle = spec.color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.5;
        
        ctx.beginPath();
        ctx.moveTo(canvas.width/2 - 120, spec.y + spec.size*0.6);
        ctx.lineTo(canvas.width/2 + 120, spec.y + spec.size*0.6);
        ctx.stroke();

        // Draw diamond spark center of underline
        ctx.fillStyle = spec.color;
        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.arc(canvas.width/2, spec.y + spec.size*0.6, 5, 0, Math.PI*2);
        ctx.fill();

        ctx.restore();
    }

    // Smart Auto-fitting Recipient Name Drawing
    function drawRecipientName(ctx, template) {
        const spec = template.textPositions.name;
        
        // Render Gorgeous Arabic Placeholder if input is empty
        const nameText = state.name ? state.name : 'يوسف مرعي';
        const isPlaceholder = !state.name;

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Glow effect
        ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;

        // Custom Font & Custom color from control panel
        const font = state.fontFamily;
        let color = state.textColor;
        
        if (isPlaceholder) {
            // dim placeholders for premium aesthetics
            color = template.theme === 'light' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';
        }

        // Perform smart canvas bounds measurement
        const maxWidth = canvas.width - 240; // 120px padding left/right bounds
        const baseSize = spec.size;
        let currentSize = baseSize;
        
        ctx.font = `bold ${currentSize}px ${font}`;
        let width = ctx.measureText(nameText).width;
        
        // Shrink step loop
        while (width > maxWidth && currentSize > 25) {
            currentSize -= 2;
            ctx.font = `bold ${currentSize}px ${font}`;
            width = ctx.measureText(nameText).width;
        }

        // Handle luxury metallic gold text gradient manually on Canvas!
        if (color.toUpperCase() === '#FFD700' || color.toUpperCase() === '#D4AF37') {
            const goldGrad = ctx.createLinearGradient(
                canvas.width/2 - width/2, spec.y,
                canvas.width/2 + width/2, spec.y
            );
            goldGrad.addColorStop(0, '#FFE893');
            goldGrad.addColorStop(0.3, '#E5B734');
            goldGrad.addColorStop(0.6, '#FAD054');
            goldGrad.addColorStop(1, '#B98A11');
            ctx.fillStyle = goldGrad;
        } else {
            ctx.fillStyle = color;
        }

        ctx.fillText(nameText, canvas.width/2, spec.y);
        ctx.restore();
    }

    // Optional additional message
    function drawCustomMessage(ctx, template) {
        const spec = template.textPositions.message;
        if (!state.message) return; // skip if cleared

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.font = `normal ${spec.size}px ${state.fontFamily}`;
        ctx.fillStyle = spec.color;
        
        // Wrap text nicely if extremely long (or rely on input char limits to guarantee clean single-line center)
        ctx.fillText(state.message, canvas.width/2, spec.y);
        ctx.restore();
    }

    // Bottom structural text and brand stamp
    function drawBottomFooterText(ctx, template) {
        const spec = template.textPositions.subGreeting;
        ctx.save();
        
        // Draw Sub greeting line
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `300 ${spec.size}px ${state.fontFamily}`;
        ctx.fillStyle = spec.color;
        ctx.fillText(spec.text, canvas.width/2, spec.y);

        // Draw premium glowing micro-branding stamp at the absolute bottom
        ctx.font = '300 13px Cairo';
        ctx.fillStyle = template.theme === 'light' ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.18)';
        ctx.fillText('صُنع عبر: بوابة بطاقات تهنئة العيد', canvas.width/2, 1310);

        ctx.restore();
    }

    // --- Action Handlers: PNG & JPG Downloads ---

    function setupActionButtons() {
        btnDownloadPNG.addEventListener('click', () => {
            triggerDownload('png');
        });

        btnDownloadJPG.addEventListener('click', () => {
            triggerDownload('jpg');
        });

        btnShare.addEventListener('click', () => {
            shareCard();
        });

        btnReset.addEventListener('click', () => {
            resetAllInputs();
        });

        btnGenerateCard.addEventListener('click', () => {
            // Highlight action
            canvasLoader.classList.add('visible');
            setTimeout(() => {
                canvasLoader.classList.remove('visible');
                drawCanvas();
                showNotification('تم توليد وتحديث بطاقتك بنجاح! جاهزة الآن للتحميل.');
            }, 600);
        });
    }

    function triggerDownload(format) {
        if (!state.name) {
            showNotification('يرجى كتابة الاسم أولاً قبل التحميل لتخصيص البرقية', 'error');
            inputName.focus();
            return;
        }

        canvasLoader.classList.add('visible');

        setTimeout(() => {
            try {
                const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
                const extension = format === 'jpg' ? 'jpg' : 'png';
                
                // For JPEG we should double-check opaque background, but Canvas is already filled solid in step 1!
                const dataURL = canvas.toDataURL(mimeType, 0.95);
                
                const link = document.createElement('a');
                // Save name file elegantly
                const sanitizedName = state.name.replace(/[^\w\s\u0600-\u06FF]/gi, '').substring(0, 15);
                link.download = `تهنئة_عيد_الأضحى_${sanitizedName}.${extension}`;
                link.href = dataURL;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                canvasLoader.classList.remove('visible');
                showNotification(`تم تحميل بطاقة التهنئة بصيغة ${format.toUpperCase()} بنجاح!`);
            } catch (err) {
                canvasLoader.classList.remove('visible');
                showNotification('فشل تحميل الصورة محلياً في هذا المتصفح', 'error');
                console.error(err);
            }
        }, 300);
    }

    // --- Web Share API and Clipboard Copy fallbacks ---
    function shareCard() {
        if (!state.name) {
            showNotification('يرجى كتابة الاسم لتتمكن من مشاركة التهنئة', 'error');
            inputName.focus();
            return;
        }

        canvasLoader.classList.add('visible');

        setTimeout(() => {
            try {
                canvas.toBlob((blob) => {
                    const file = new File([blob], `eid-greeting.png`, { type: 'image/png' });
                    
                    // A. Check for Web Share API
                    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                        navigator.share({
                            files: [file],
                            title: 'بطاقة تهنئة بعيد الأضحى المبارك',
                            text: `كل عام وأنتم بخير! صممت لك برقية تهنئة مخصصة باسمك بمناسبة حلول عيد الأضحى المبارك. أعاده الله علينا وعليكم باليمن والخير والبركات.`
                        })
                        .then(() => {
                            canvasLoader.classList.remove('visible');
                            showNotification('تمت مشاركة البرقية بنجاح!');
                        })
                        .catch((err) => {
                            canvasLoader.classList.remove('visible');
                            // user cancel share is normal, ignore
                            console.log('Share prompt dismissed', err);
                        });
                    } 
                    // B. Fallback: Copy directly to user clipboard for instant paste
                    else {
                        try {
                            const item = new ClipboardItem({ 'image/png': blob });
                            navigator.clipboard.write([item]).then(() => {
                                canvasLoader.classList.remove('visible');
                                showNotification('مشاركتك غير مدعومة بالكامل، ولكن تم نسخ صورة التهنئة للحافظة! الصقها مباشرة (Paste) في محادثات الواتساب أو التليجرام.', 'info');
                            }).catch(() => {
                                canvasLoader.classList.remove('visible');
                                // Direct download instead
                                triggerDownload('png');
                                showNotification('تم تحميل التهنئة بنجاح، يمكنك إرسالها الآن يدوياً!', 'info');
                            });
                        } catch (clipErr) {
                            canvasLoader.classList.remove('visible');
                            triggerDownload('png');
                            showNotification('تم تحميل التهنئة بنجاح، يمكنك إرسالها الآن يدوياً!', 'info');
                        }
                    }
                }, 'image/png');
            } catch (err) {
                canvasLoader.classList.remove('visible');
                console.error(err);
                triggerDownload('png');
            }
        }, 300);
    }

    // --- Reset Action ---
    function resetAllInputs() {
        // Reset state
        state.name = '';
        state.message = 'تقبل الله منا ومنكم صالح الأعمال';
        state.fontFamily = 'Cairo';
        state.includePhoto = true;
        
        // Reset Inputs
        inputName.value = '';
        inputMessage.value = 'تقبل الله منا ومنكم صالح الأعمال';
        selectFont.value = 'Cairo';
        togglePhoto.checked = true;
        
        // Show photo uploader UI
        dropZone.classList.remove('hidden');
        adjustPanel.classList.remove('hidden');
        
        // Remove Photo
        if (state.uploadedImage) {
            removeImage();
        }

        // Reset limit text counters
        updateLimit(inputName, nameLimit, 35);
        updateLimit(inputMessage, messageLimit, 80);

        // Reset Template to luxury-gold
        templateCards.forEach(c => c.classList.remove('active'));
        const defaultCard = document.querySelector('[data-template-id="luxury-gold"]');
        if (defaultCard) defaultCard.classList.add('active');
        state.templateId = 'luxury-gold';
        state.textColor = '#FFD700';

        // Reset color preset
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        const activePreset = document.querySelector('[data-color="#FFD700"]');
        if (activePreset) activePreset.classList.add('active');
        pickerCustomColor.value = '#FFD700';

        // Redraw
        drawCanvas();
        showNotification('تم إعادة ضبط جميع الحقول والقوالب بنجاح', 'info');
    }

    // Launch!
    init();
});
