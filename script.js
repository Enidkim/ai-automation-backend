// Global Variables
let currentSlide = 0;
const totalSlides = 4;
let isAnimating = false;

// DOM Elements
const sliderWrapper = document.getElementById('sliderWrapper');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dotsCanvas = document.getElementById('dotsCanvas');

// Moving Dots Animation
class MovingDots {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.dots = [];
        this.numDots = 50;
        this.mouse = { x: null, y: null };
        
        this.resize();
        this.createDots();
        this.animate();
        
        // Mouse tracking
        canvas.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        canvas.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });
        
        // Resize handling
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createDots() {
        this.dots = [];
        for (let i = 0; i < this.numDots; i++) {
            this.dots.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.2,
                color: this.getRandomColor()
            });
        }
    }
    
    getRandomColor() {
        const colors = [
            'rgba(115, 12, 24, 0.6)',   // Burgundy
            'rgba(244, 185, 66, 0.6)',  // Gold
            'rgba(0, 77, 77, 0.6)'      // Teal
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw dots
        this.dots.forEach((dot, index) => {
            // Move dots
            dot.x += dot.speedX;
            dot.y += dot.speedY;
            
            // Bounce off edges
            if (dot.x < 0 || dot.x > this.canvas.width) dot.speedX *= -1;
            if (dot.y < 0 || dot.y > this.canvas.height) dot.speedY *= -1;
            
            // Mouse interaction
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = this.mouse.x - dot.x;
                const dy = this.mouse.y - dot.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    dot.x -= dx * 0.02;
                    dot.y -= dy * 0.02;
                }
            }
            
            // Draw dot
            this.ctx.beginPath();
            this.ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
            this.ctx.fillStyle = dot.color;
            this.ctx.fill();
            
            // Connect nearby dots
            this.dots.slice(index + 1).forEach(otherDot => {
                const dx = dot.x - otherDot.x;
                const dy = dot.y - otherDot.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 80) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(dot.x, dot.y);
                    this.ctx.lineTo(otherDot.x, otherDot.y);
                    this.ctx.strokeStyle = `rgba(115, 12, 24, ${0.1 * (1 - distance / 80)})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize moving dots
const movingDots = new MovingDots(dotsCanvas);

// Slider Navigation Functions
function updateSlider() {
    if (isAnimating) return;
    
    isAnimating = true;
    const translateX = -currentSlide * 100;
    sliderWrapper.style.transform = `translateX(${translateX}vw)`;
    
    // Update dots
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
    
    // Show/hide moving dots canvas (only on home section)
    dotsCanvas.classList.toggle('active', currentSlide === 0);
    
    // Re-enable animation after transition
    setTimeout(() => {
        isAnimating = false;
    }, 800);
}

function goToSlide(index) {
    if (index >= 0 && index < totalSlides && index !== currentSlide) {
        currentSlide = index;
        updateSlider();
    }
}

function nextSlide() {
    const next = currentSlide + 1;
    goToSlide(next < totalSlides ? next : 0);
}

function prevSlide() {
    const prev = currentSlide - 1;
    goToSlide(prev >= 0 ? prev : totalSlides - 1);
}

// Event Listeners
prevBtn.addEventListener('click', prevSlide);
nextBtn.addEventListener('click', nextSlide);

dots.forEach((dot, index) => {
    dot.addEventListener('click', () => goToSlide(index));
});

// Keyboard Navigation
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowLeft':
            prevSlide();
            break;
        case 'ArrowRight':
            nextSlide();
            break;
        case '1':
        case '2':
        case '3':
        case '4':
            goToSlide(parseInt(e.key) - 1);
            break;
    }
});

// Touch/Swipe Support
let touchStartX = 0;
let touchEndX = 0;
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const deltaX = touchStartX - touchEndX;
    const deltaY = touchStartY - touchEndY;
    const minSwipeDistance = 50;
    
    // Only trigger swipe if horizontal movement is greater than vertical
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
            nextSlide(); // Swipe left = next slide
        } else {
            prevSlide(); // Swipe right = previous slide
        }
    }
}

// Smooth Scroll for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// CTA Button Actions
document.addEventListener('DOMContentLoaded', () => {
    // "Build with Us" button actions
    const primaryCTAs = document.querySelectorAll('.cta-primary');
    primaryCTAs.forEach(btn => {
        btn.addEventListener('click', () => {
            // Navigate to Future Lab section for project discussion
            if (btn.textContent.includes('Build with Us') || btn.textContent.includes('Start a Project')) {
                goToSlide(3); // Future Lab section
            }
        });
    });
    
    // "Explore Our Work" button action
    const secondaryCTAs = document.querySelectorAll('.cta-secondary');
    secondaryCTAs.forEach(btn => {
        if (btn.textContent.includes('Explore')) {
            btn.addEventListener('click', () => {
                goToSlide(1); // Services section
            });
        }
    });
    
    // Email link action
    const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
    emailLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // The default mailto behavior will work
            console.log('Opening email client...');
        });
    });
});

// Intersection Observer for Animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.service-card, .brand-item, .lab-project, .floating-card');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Auto-advance slides (optional - commented out by default)
/*
setInterval(() => {
    if (!isAnimating) {
        nextSlide();
    }
}, 15000); // Auto-advance every 15 seconds
*/

// Initialize
updateSlider();

// Performance optimization
let ticking = false;

function updateOnFrame() {
    // Any frame-based updates can go here
    ticking = false;
}

function requestTick() {
    if (!ticking) {
        requestAnimationFrame(updateOnFrame);
        ticking = true;
    }
}

// Optimize resize handling
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Handle resize-specific updates here
        movingDots.resize();
    }, 250);
});

console.log('Abien Serenity website initialized successfully! 🎨✨');
