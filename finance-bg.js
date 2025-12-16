const canvas = document.createElement('canvas');
canvas.id = 'finance-bg'; // Assign ID to match CSS
const ctx = canvas.getContext('2d');
document.body.appendChild(canvas);

canvas.style.position = 'fixed';
canvas.style.top = '0';
canvas.style.left = '0';
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.zIndex = '-1'; // Place behind content
canvas.style.pointerEvents = 'none';
canvas.style.opacity = '1'; // Full opacity, handled by CSS or internal drawing alpha

let width, height;
const symbols = ['$', '€', '£', '¥', '%', '0', '1', '▲', '▼', '{ }', 'AMF', 'LCB-FT', 'KYC', 'COSO', 'COMITE DE BÂLE', 'LOI SAPIN II'];
let particles = [];

// 3D Configuration
const particleCount = 200;
const focalLength = 400;

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initParticles();
}

class Particle {
    constructor() {
        this.reset(true);
    }

    reset(randomZ = false) {
        this.x = (Math.random() - 0.5) * width * 2;
        this.y = (Math.random() - 0.5) * height * 2;
        // Start scattered in Z depth
        this.z = randomZ ? Math.random() * 2000 : 2000; 
        
        this.symbol = symbols[Math.floor(Math.random() * symbols.length)];
        this.baseSize = 12 + Math.random() * 8; // Slightly smaller size
        this.opacity = 0.05 + Math.random() * 0.3; // Much lower opacity (0.05 to 0.35)
    }

    update(scrollSpeed) {
        // Move towards viewer based on scroll/auto speed
        this.z -= (2 + scrollSpeed);

        // Reset if passed camera
        if (this.z < -focalLength + 50) {
            this.reset(false);
        }

        // Projection
        const scale = focalLength / (focalLength + this.z);
        const px = width / 2 + this.x * scale;
        const py = height / 2 + this.y * scale;

        return { px, py, scale };
    }

    draw(ctx, px, py, scale) {
        if (this.z > -focalLength && scale > 0) {
            ctx.fillStyle = `rgba(100, 255, 218, ${this.opacity})`; // Green tint
            ctx.font = `lighter ${this.baseSize * scale}px monospace`; // Added 'lighter' font-weight
            ctx.fillText(this.symbol, px, py);
        }
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

let scrollY = 0;
let lastScrollY = 0;
let scrollSpeed = 0;

window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
});

function animate() {
    ctx.clearRect(0, 0, width, height);
    
    // Calculate scroll speed impulse
    const delta = scrollY - lastScrollY;
    scrollSpeed = delta * 0.5; // Sensitivity
    
    // Dampen speed back to 0 (or a base speed)
    // Actually, let's keep a base speed so it's always moving "forward"
    // and scroll just accelerates it
    const baseSpeed = 1;
    const effectiveSpeed = baseSpeed + Math.abs(scrollSpeed);

    particles.forEach(p => {
        const { px, py, scale } = p.update(effectiveSpeed);
        p.draw(ctx, px, py, scale);
    });

    lastScrollY = scrollY;
    requestAnimationFrame(animate);
}

window.addEventListener('resize', resize);

// Initial call
width = window.innerWidth;
height = window.innerHeight;
resize();
animate();
