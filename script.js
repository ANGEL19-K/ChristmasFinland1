class ChristmasPresentation {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 6;
        this.isAnimating = false;
        this.animationDuration = 600;
        
        this.elements = {
            slidesContainer: document.getElementById('slidesContainer'),
            progressBar: document.getElementById('progressBar'),
            navDots: document.querySelectorAll('.dot'),
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            indexCards: document.querySelectorAll('.index-card')
        };
        
        // Gallery images with your provided URLs
        this.galleryImages = [
            { 
                src: 'https://i.pinimg.com/originals/1c/13/a7/1c13a75115a4a24290f3a8c34aff5a5a.jpg', 
                alt: 'Cozy Finnish Christmas Home', 
                caption: 'Traditional Finnish home decorated for Christmas' 
            },
            { 
                src: 'https://media-cdn.tripadvisor.com/media/attractions-splice-spp-720x480/09/ae/b0/04.jpg', 
                alt: 'Reindeer in Lapland', 
                caption: 'Reindeer in Finnish Lapland during Christmas' 
            },
            { 
                src: 'https://asmmgz.es/wp-content/uploads/2023/12/turku-navidad-finlandia-asm-magazine-asmmagazine-asmmgz-asm-mgz-asm-mag-revista-lifestyle-lifestylemag.jpg', 
                alt: 'Snowy Finnish Landscape', 
                caption: 'Beautiful snowy landscape in Turku, Finland during Christmas' 
            },
            { 
                src: 'https://navidad.es/wp-content/uploads/2016/11/como-es-la-navidad-en-finlandia-7.jpg', 
                alt: 'Christmas Tree in Finland', 
                caption: 'Traditional Christmas tree decoration in Finland' 
            }
        ];
        
        this.currentImageIndex = 0;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupLightbox();
        this.createSnowflakes();
        this.updateUI();
    }
    
    setupEventListeners() {
        // Navigation buttons
        this.elements.prevBtn.addEventListener('click', () => this.prevSlide());
        this.elements.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Navigation dots
        this.elements.navDots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSlide(index));
        });
        
        // Index cards
        this.elements.indexCards.forEach(card => {
            card.addEventListener('click', () => {
                const target = parseInt(card.getAttribute('data-target'));
                this.goToSlide(target);
            });
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Mouse wheel navigation
        let scrollTimeout;
        document.addEventListener('wheel', (e) => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                if (e.deltaY > 0) this.nextSlide();
                else if (e.deltaY < 0) this.prevSlide();
            }, 100);
        });
        
        // Swipe for mobile
        let touchStartX = 0;
        let touchEndX = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });
    }
    
    setupLightbox() {
        // Get lightbox elements
        this.lightbox = {
            modal: document.getElementById('lightboxModal'),
            image: document.getElementById('lightboxImage'),
            caption: document.getElementById('lightboxCaption'),
            close: document.getElementById('lightboxClose'),
            prev: document.getElementById('lightboxPrev'),
            next: document.getElementById('lightboxNext')
        };
        
        // Add click events to gallery images
        const galleryImages = document.querySelectorAll('.gallery-image');
        galleryImages.forEach((item, index) => {
            if (index < this.galleryImages.length) {
                item.style.cursor = 'pointer';
                item.addEventListener('click', () => this.openLightbox(index));
            }
        });
        
        // Lightbox event listeners
        this.lightbox.close.addEventListener('click', () => this.closeLightbox());
        this.lightbox.prev.addEventListener('click', () => this.prevImage());
        this.lightbox.next.addEventListener('click', () => this.nextImage());
        this.lightbox.modal.addEventListener('click', (e) => {
            if (e.target === this.lightbox.modal) this.closeLightbox();
        });
        
        // Keyboard navigation for lightbox
        document.addEventListener('keydown', (e) => {
            if (this.lightbox.modal.classList.contains('active')) {
                e.preventDefault();
                switch(e.key) {
                    case 'Escape':
                        this.closeLightbox();
                        break;
                    case 'ArrowLeft':
                        this.prevImage();
                        break;
                    case 'ArrowRight':
                        this.nextImage();
                        break;
                }
            }
        });
        
        // Add error handling for images
        this.galleryImages.forEach((img, index) => {
            const galleryImg = galleryImages[index]?.querySelector('img');
            if (galleryImg) {
                galleryImg.addEventListener('error', () => {
                    galleryImg.style.display = 'none';
                    const fallback = document.createElement('div');
                    fallback.className = 'gallery-icon';
                    fallback.textContent = ['🏠', '🦌', '❄️', '🎄'][index] || '📷';
                    galleryImg.parentElement.appendChild(fallback);
                });
            }
        });
    }
    
    handleKeyPress(e) {
        if (this.lightbox.modal.classList.contains('active')) {
            // Lightbox is open, handle lightbox keys
            e.preventDefault();
            switch(e.key) {
                case 'Escape':
                    this.closeLightbox();
                    break;
                case 'ArrowLeft':
                    this.prevImage();
                    break;
                case 'ArrowRight':
                    this.nextImage();
                    break;
            }
        } else {
            // Lightbox is closed, handle presentation keys
            switch(e.key) {
                case 'ArrowRight':
                case 'PageDown':
                case ' ':
                    e.preventDefault();
                    this.nextSlide();
                    break;
                case 'ArrowLeft':
                case 'PageUp':
                    e.preventDefault();
                    this.prevSlide();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToSlide(0);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToSlide(this.totalSlides - 1);
                    break;
                case '1': case '2': case '3': case '4': case '5': case '6':
                    e.preventDefault();
                    this.goToSlide(parseInt(e.key) - 1);
                    break;
            }
        }
    }
    
    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) this.nextSlide();
            else this.prevSlide();
        }
    }
    
    prevSlide() {
        if (this.currentSlide > 0 && !this.isAnimating) {
            this.goToSlide(this.currentSlide - 1);
        }
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides - 1 && !this.isAnimating) {
            this.goToSlide(this.currentSlide + 1);
        }
    }
    
    goToSlide(slideIndex) {
        if (this.isAnimating || slideIndex < 0 || slideIndex >= this.totalSlides) return;
        
        this.isAnimating = true;
        this.currentSlide = slideIndex;
        
        // Update slides container position
        this.elements.slidesContainer.style.transform = `translateX(-${slideIndex * 100}vw)`;
        
        // Update progress bar
        const progressPercentage = ((slideIndex + 1) / this.totalSlides) * 100;
        this.elements.progressBar.style.width = `${progressPercentage}%`;
        
        // Update navigation dots
        this.elements.navDots.forEach((dot, index) => {
            dot.classList.toggle('active', index === slideIndex);
        });
        
        // Add visual feedback to current slide
        this.addSlideAnimation(slideIndex);
        
        // Reset animation flag after duration
        setTimeout(() => {
            this.isAnimating = false;
        }, this.animationDuration);
    }
    
    addSlideAnimation(slideIndex) {
        const currentSlide = document.querySelectorAll('.slide')[slideIndex];
        const content = currentSlide.querySelector('.slide-content');
        
        // Reset animation
        content.style.animation = 'none';
        void content.offsetWidth; // Trigger reflow
        
        // Apply animation
        content.style.animation = `slideIn 0.6s ease-out`;
    }
    
    openLightbox(index) {
        this.currentImageIndex = index;
        this.updateLightbox();
        this.lightbox.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    closeLightbox() {
        this.lightbox.modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    prevImage() {
        this.currentImageIndex = (this.currentImageIndex - 1 + this.galleryImages.length) % this.galleryImages.length;
        this.updateLightbox();
    }
    
    nextImage() {
        this.currentImageIndex = (this.currentImageIndex + 1) % this.galleryImages.length;
        this.updateLightbox();
    }
    
    updateLightbox() {
        const img = this.galleryImages[this.currentImageIndex];
        this.lightbox.image.src = img.src;
        this.lightbox.image.alt = img.alt;
        this.lightbox.caption.textContent = img.caption;
        
        // Add error handling
        this.lightbox.image.onerror = () => {
            this.lightbox.image.style.display = 'none';
            const fallback = document.createElement('div');
            fallback.style.fontSize = '5rem';
            fallback.style.color = 'white';
            fallback.style.textAlign = 'center';
            fallback.style.padding = '50px';
            fallback.textContent = ['🏠', '🦌', '❄️', '🎄'][this.currentImageIndex] || '📷';
            this.lightbox.image.parentElement.appendChild(fallback);
        };
    }
    
    updateUI() {
        // Add CSS for slide animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes fall {
                to {
                    transform: translateY(100vh) rotate(360deg);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    createSnowflakes() {
        const snowflakesContainer = document.createElement('div');
        snowflakesContainer.style.position = 'fixed';
        snowflakesContainer.style.top = '0';
        snowflakesContainer.style.left = '0';
        snowflakesContainer.style.width = '100%';
        snowflakesContainer.style.height = '100%';
        snowflakesContainer.style.pointerEvents = 'none';
        snowflakesContainer.style.zIndex = '1';
        document.body.appendChild(snowflakesContainer);
        
        // Create snowflakes
        for (let i = 0; i < 15; i++) {
            const snowflake = document.createElement('div');
            snowflake.innerHTML = '❄️';
            snowflake.style.position = 'absolute';
            snowflake.style.fontSize = `${Math.random() * 20 + 15}px`;
            snowflake.style.opacity = Math.random() * 0.5 + 0.3;
            snowflake.style.left = `${Math.random() * 100}vw`;
            snowflake.style.top = `${Math.random() * 100}vh`;
            snowflake.style.animation = `fall ${Math.random() * 10 + 10}s linear infinite`;
            snowflake.style.animationDelay = `${Math.random() * 5}s`;
            
            snowflakesContainer.appendChild(snowflake);
        }
    }
}

// Initialize the presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChristmasPresentation();
});