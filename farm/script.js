document.addEventListener('DOMContentLoaded', function () {
    // =========================
    // GLOBAL ELEMENTS
    // =========================
    const slides = document.querySelectorAll('.slide');
    const navDots = document.querySelectorAll('.nav-dot');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const progressBar = document.querySelector('.progress-bar');
    const timelineProgress = document.querySelector('.timeline-progress');
    const contentItems = document.querySelectorAll('.content-item');

    const fullScreenToggles = document.querySelectorAll('.full-screen-toggle');
    const diagramOverlay = document.getElementById('diagram-overlay');
    const videoOverlay = document.getElementById('video-overlay');
    const fullscreenDiagram = document.getElementById('fullscreen-diagram');
    const fullscreenVideo = document.getElementById('fullscreen-video');
    const closeOverlayBtns = document.querySelectorAll('.close-overlay');

    const cursorFollower = document.querySelector('.cursor-follower');
    const cursorDot = document.querySelector('.cursor-dot');

    // Generic image modal (already used by many slides)
    const imageModal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');

    let currentSlide = 0;
    const totalSlides = slides.length;

    // =========================
    // SLIDE NUMBERS
    // =========================
    function updateSlideNumbers() {
        let slideCounter = 1;
        slides.forEach(slide => {
            const num = slide.querySelector('.slide-number');
            if (num) num.textContent = `${slideCounter} / ${totalSlides}`;
            slideCounter++;
        });
    }
    updateSlideNumbers(); // [attached_file:9]

    // =========================
    // TIMELINE MARKERS & PROGRESS
    // =========================
    const timelineMarkersContainer = document.querySelector('.timeline-markers');
    let markers = [];

    if (timelineMarkersContainer) {
        for (let i = 0; i < totalSlides; i++) {
            const m = document.createElement('div');
            m.classList.add('timeline-marker');
            if (i === 0) m.classList.add('active');
            timelineMarkersContainer.appendChild(m);
        }
        markers = document.querySelectorAll('.timeline-marker');
    } // [attached_file:9]

    function updateProgress() {
        const progress = (currentSlide / Math.max(totalSlides - 1, 1)) * 100;
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (timelineProgress) timelineProgress.style.width = `${progress}%`;

        markers.forEach((m, index) => {
            if (index <= currentSlide) m.classList.add('active');
            else m.classList.remove('active');
        });
    }

    // =========================
    // SLIDE NAVIGATION
    // =========================
    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        if (slides[index]) slides[index].classList.add('active');

        navDots.forEach(d => d.classList.remove('active'));
        if (navDots[index]) navDots[index].classList.add('active');

        currentSlide = index;
        updateProgress();
        adjustCurrentSlideHeight();
    }

    function nextSlide() {
        if (currentSlide < totalSlides - 1) showSlide(currentSlide + 1);
    }

    function prevSlide() {
        if (currentSlide > 0) showSlide(currentSlide - 1);
    }

    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    document.addEventListener('keydown', e => {
        // When any fullscreen modal is open, ignore slide arrow keys
        const promoModalOpen = document.getElementById('promoActivityModal')?.classList.contains('active');
        if ((imageModal && imageModal.style.display === 'flex') || promoModalOpen) return;
        if (e.key === 'ArrowRight') nextSlide();
        if (e.key === 'ArrowLeft') prevSlide();
    });

    navDots.forEach((dot, index) => {
        dot.addEventListener('click', () => showSlide(index));
    });

    contentItems.forEach(item => {
        item.addEventListener('click', function () {
            const idx = parseInt(this.getAttribute('data-slide'), 10) - 1;
            if (!isNaN(idx)) showSlide(idx);
        });
    }); // [attached_file:9]

    // =========================
    // DIAGRAM / VIDEO FULLSCREEN OVERLAYS
    // =========================
    fullScreenToggles.forEach(toggle => {
        toggle.addEventListener('click', function () {
            const type = this.getAttribute('data-diagram') || this.getAttribute('data-video');

            if (this.hasAttribute('data-diagram')) {
                const img = this.closest('.slide')?.querySelector('.diagram-img');
                if (!img || !fullscreenDiagram || !diagramOverlay) return;
                fullscreenDiagram.src = img.src;
                diagramOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            } else if (this.hasAttribute('data-video')) {
                const video = document.getElementById(`${type}-video`);
                const src = video?.querySelector('source')?.src;
                if (!src || !fullscreenVideo || !videoOverlay) return;
                fullscreenVideo.src = src;
                fullscreenVideo.load();
                videoOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    closeOverlayBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (diagramOverlay) diagramOverlay.classList.remove('active');
            if (videoOverlay) videoOverlay.classList.remove('active');
            if (fullscreenVideo) fullscreenVideo.pause();
            document.body.style.overflow = '';
        });
    });

    document.querySelectorAll('.diagram-img').forEach(img => {
        img.addEventListener('click', function () {
            if (!diagramOverlay || !fullscreenDiagram) return;
            fullscreenDiagram.src = this.src;
            diagramOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    if (diagramOverlay && fullscreenDiagram) {
        fullscreenDiagram.addEventListener('click', e => {
            e.stopPropagation();
            diagramOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
        diagramOverlay.addEventListener('click', () => {
            diagramOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    } // [attached_file:9]

    // =========================
    // CUSTOM CURSOR
    // =========================
    if (cursorFollower && cursorDot) {
        document.addEventListener('mousemove', e => {
            cursorFollower.style.left = e.clientX + 'px';
            cursorFollower.style.top = e.clientY + 'px';
            cursorDot.style.left = e.clientX + 'px';
            cursorDot.style.top = e.clientY + 'px';
        });

        document.addEventListener('mousedown', () => {
            cursorFollower.style.width = '35px';
            cursorFollower.style.height = '35px';
        });

        document.addEventListener('mouseup', () => {
            cursorFollower.style.width = '40px';
            cursorFollower.style.height = '40px';
        });

        const clickables = document.querySelectorAll(
            'button, .nav-dot, .content-item, .full-screen-toggle, .close-overlay'
        );
        clickables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorFollower.style.width = '50px';
                cursorFollower.style.height = '50px';
                cursorFollower.style.borderColor = 'white';
            });
            el.addEventListener('mouseleave', () => {
                cursorFollower.style.width = '40px';
                cursorFollower.style.height = '40px';
                cursorFollower.style.borderColor = 'var(--primary-color)';
            });
        });
    } // [attached_file:9]

    // =========================
    // BACKGROUND PARTICLES
    // =========================
    function createParticles() {
        const container = document.getElementById('particles-container');
        if (!container) return;
        const count = 20;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.classList.add('particle');
            const size = Math.random() * 20 + 5;
            p.style.width = `${size}px`;
            p.style.height = `${size}px`;
            const posX = Math.random() * 100;
            const posY = Math.random() * 100;
            p.style.left = `${posX}%`;
            p.style.top = `${posY}%`;
            const delay = Math.random() * 10;
            p.style.animationDelay = `${delay}s`;
            container.appendChild(p);
        }
    }
    createParticles(); // [attached_file:9]

    // =========================
    // RESIZE HANDLING
    // =========================
    function adjustCurrentSlideHeight() {
        const slide = slides[currentSlide];
        if (!slide) return;
        const content = slide.querySelector('.slide-content');
        if (!content) return;

        content.style.maxHeight = 'none';
        const contentHeight = content.scrollHeight;
        const viewportHeight = window.innerHeight * 0.85;

        if (contentHeight > viewportHeight) {
            content.style.maxHeight = `${viewportHeight}px`;
            content.style.overflowY = 'auto';
        } else {
            content.style.maxHeight = 'none';
            content.style.overflowY = 'visible';
        }
    }

    window.addEventListener('resize', adjustCurrentSlideHeight);

    // =========================
    // TECH ITEMS EFFECTS
    // =========================
    const techItems = document.querySelectorAll('.tech-item');
    techItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, 100 * index);

        item.addEventListener('mousemove', e => {
            const rect = item.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const deltaX = (x - centerX) / centerX;
            const deltaY = (y - centerY) / centerY;
            item.style.transform = `perspective(800px) rotateX(${-deltaY * 10}deg) rotateY(${deltaX * 10}deg) translateZ(10px)`;
        });

        item.addEventListener('mouseleave', () => {
            item.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });

    function addSparkleEffect() {
        const items = document.querySelectorAll('.tech-item');
        if (!items.length) return;
        const randomIndex = Math.floor(Math.random() * items.length);
        const target = items[randomIndex];
        target.classList.add('highlight-tech');
        setTimeout(() => target.classList.remove('highlight-tech'), 700);
        setTimeout(addSparkleEffect, 2000 + Math.random() * 3000);
    }
    setTimeout(addSparkleEffect, 2000); // [attached_file:9]

    // =========================
    // THANK YOU PARTICLES
    // =========================
    function createThankYouParticles() {
        const container = document.getElementById('particles-thank-you');
        if (!container) return;
        const count = 30;
        const colors = ['#ff6b00', '#ff8c3f', '#ffa76a', '#ffbd8b'];

        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.classList.add('thank-you-particle');

            const size = Math.random() * 8 + 2;
            p.style.width = `${size}px`;
            p.style.height = `${size}px`;

            const posX = Math.random() * 100;
            const posY = Math.random() * 100;
            p.style.left = `${posX}%`;
            p.style.top = `${posY}%`;

            const color = colors[Math.floor(Math.random() * colors.length)];
            p.style.backgroundColor = color;

            const delay = Math.random() * 5;
            p.style.animationDelay = `${delay}s`;

            const duration = Math.random() * 10 + 10;
            p.style.animationDuration = `${duration}s`;

            container.appendChild(p);
        }
    }
    createThankYouParticles(); // [attached_file:9]

    // =========================
    // PRODUCTS GALLERY
    // =========================
    const productImages = [
        { src: 'assets/Robotic assit.png', name: 'Robotic Assistance', price: '5,000 DHS- 8,000 DHS', desc: 'Assistance robot for household and light industrial tasks.' },
        { src: 'assets/smart irrigation.png', name: 'Smart Irrigation', price: '3,000 DHS- 5,000 DHS', desc: 'Automated irrigation with smart sensors.' },
        { src: 'assets/caisse auto.png', name: 'Automated Checkout', price: '8,000 DHS- 12,000 DHS', desc: 'Self-service checkout systems for retail.' },
        { src: 'assets/stress detection.png', name: 'Stress Detection Robot', price: '6,000 DHS- 9,000 DHS', desc: 'Wearable-assisted stress monitoring solutions.' },
        { src: 'assets/security detection.png', name: 'Security Detection System', price: '7,000 DHS- 10,000 DHS', desc: 'AI-based perimeter and intruder detection.' }
    ]; // [attached_file:9]

    let currentProductIndex = 0;
    const thumbsContainer = document.getElementById('product-thumbnails');

    function updateProductDisplay(index) {
        if (index < 0 || index >= productImages.length) return;
        currentProductIndex = index;
        const product = productImages[index];

        const mainImg = document.getElementById('main-product-image');
        const nameEl = document.getElementById('product-name');
        const priceEl = document.getElementById('product-price');

        if (mainImg) mainImg.src = product.src;
        if (nameEl) nameEl.textContent = product.name;
        if (priceEl) priceEl.innerHTML = `Price: ${product.price}`;

        document.querySelectorAll('.thumbnail').forEach((t, i) => {
            t.classList.toggle('active', i === index);
            t.style.opacity = i === index ? '1' : '0.6';
            t.style.border = i === index ? '3px solid var(--primary-color)' : '3px solid transparent';
        });
    }

    if (thumbsContainer) {
        productImages.forEach((p, i) => {
            const img = document.createElement('img');
            img.className = 'thumbnail';
            img.dataset.index = String(i);
            img.src = p.src;
            img.alt = p.name;
            img.style.width = '80px';
            img.style.height = '80px';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '8px';
            img.style.cursor = 'pointer';
            img.addEventListener('click', () => updateProductDisplay(i));
            thumbsContainer.appendChild(img);
        });
    }

    document.querySelector('.gallery-prev-product')?.addEventListener('click', () => {
        updateProductDisplay((currentProductIndex - 1 + productImages.length) % productImages.length);
    });
    document.querySelector('.gallery-next-product')?.addEventListener('click', () => {
        updateProductDisplay((currentProductIndex + 1) % productImages.length);
    });

    const mainProductDisplay = document.getElementById('main-product-display');
    const productModal = document.getElementById('productModal');
    const productModalImage = document.getElementById('productModalImage');
    const productModalName = document.getElementById('productModalName');
    const productModalPrice = document.getElementById('productModalPrice');
    const productModalDesc = document.getElementById('productModalDesc');
    const productModalPrev = document.getElementById('productModalPrev');
    const productModalNext = document.getElementById('productModalNext');
    const productModalClose = document.getElementById('productModalClose'); // [attached_file:9]

    function openProductFullscreen(index) {
        if (!productModal) return;
        currentProductIndex = index;
        const p = productImages[currentProductIndex];
        productModalImage.src = p.src;
        productModalName.textContent = p.name;
        productModalPrice.textContent = p.price;
        productModalDesc.textContent = p.desc || '';
        productModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    function closeProductModal() {
        if (!productModal) return;
        productModal.style.display = 'none';
        document.body.style.overflow = '';
    }

    mainProductDisplay?.addEventListener('click', () => openProductFullscreen(currentProductIndex));

    productModalPrev?.addEventListener('click', e => {
        e.stopPropagation();
        openProductFullscreen((currentProductIndex - 1 + productImages.length) % productImages.length);
    });
    productModalNext?.addEventListener('click', e => {
        e.stopPropagation();
        openProductFullscreen((currentProductIndex + 1) % productImages.length);
    });
    productModalClose?.addEventListener('click', closeProductModal);

    productModalImage?.addEventListener('click', e => {
        e.stopPropagation();
        productModalNext?.click();
    });

    productModal?.addEventListener('click', e => {
        if (e.target === productModal) closeProductModal();
    });

    document.addEventListener('keydown', e => {
        if (!productModal || productModal.style.display !== 'flex') return;
        if (e.key === 'Escape') closeProductModal();
        if (e.key === 'ArrowRight') productModalNext?.click();
        if (e.key === 'ArrowLeft') productModalPrev?.click();
    });

    updateProductDisplay(0); // [attached_file:9]

    // =========================
    // GENERIC IMAGE MODAL (OLD BEHAVIOR)
    // =========================
    function openSimpleImageModal(src, alt) {
        if (!imageModal || !modalImg) return;
        modalImg.src = src;
        modalImg.alt = alt || '';
        imageModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    // Distribution images
    document.querySelectorAll('.distribution-img').forEach(img => {
        img.addEventListener('click', function () {
            openSimpleImageModal(this.src, this.alt || 'Distribution Channel');
        });
    });

    // Promo strategy and generic promo fullscreen images
    document
        .querySelectorAll('#slide-promotions-strategy .promo-strategy-img[data-fullscreen]')
        .forEach(img => {
            img.addEventListener('click', function () {
                openSimpleImageModal(this.src, this.alt || 'Promotional Material');
            });
        });

    document
        .querySelectorAll('.promo-image-fullscreen[data-fullscreen], .usp-image-compact[data-fullscreen], .packaging-img[data-fullscreen], .expansion-map[data-fullscreen]')
        .forEach(img => {
            img.addEventListener('click', function () {
                openSimpleImageModal(this.src, this.alt || '');
            });
        });

    // Close generic modal
    if (imageModal) {
        imageModal.addEventListener('click', e => {
            if (e.target === imageModal || e.target.classList.contains('close-overlay')) {
                imageModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });

        document.addEventListener('keydown', e => {
            if (imageModal.style.display !== 'flex') return;
            if (e.key === 'Escape') {
                imageModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    } // [attached_file:9]

    // =========================
    // PROMOTIONAL ACTIVITIES CAROUSEL (SLIDE 6.8)
    // =========================
    let promoActivityIndex = 0;
    const promoCards = document.querySelectorAll('#slide-promotional-activities .promo-activity-card');
    const promoDots = document.querySelectorAll('#slide-promotional-activities .promo-nav-dot');
    const promoNavPrev = document.querySelector('#slide-promotional-activities .promo-nav-prev');
    const promoNavNext = document.querySelector('#slide-promotional-activities .promo-nav-next'); // [attached_file:7][attached_file:9]

    function updatePromoActivitySlide(index) {
        if (!promoCards.length) return;
        promoActivityIndex = (index + promoCards.length) % promoCards.length;
        promoCards.forEach((card, i) => card.classList.toggle('active', i === promoActivityIndex));
        promoDots.forEach((dot, i) => dot.classList.toggle('active', i === promoActivityIndex));
    }

    promoNavPrev?.addEventListener('click', () => updatePromoActivitySlide(promoActivityIndex - 1));
    promoNavNext?.addEventListener('click', () => updatePromoActivitySlide(promoActivityIndex + 1));
    promoDots.forEach(dot => {
        dot.addEventListener('click', function () {
            updatePromoActivitySlide(parseInt(this.dataset.index, 10));
        });
    });

    // =========================
    // SEPARATE PROMO FULLSCREEN MODAL (WITH TEXT + ARROWS)
    // =========================
    const promoModal = document.getElementById('promoActivityModal');
    const promoModalImage = document.getElementById('promoModalImage');
    const promoModalTitle = document.getElementById('promoModalTitle');
    const promoModalList = document.getElementById('promoModalList');
    const promoModalPrev = document.getElementById('promoModalPrev');
    const promoModalNext = document.getElementById('promoModalNext');

    let promoFullscreenIndex = 0;
    const promoFullscreenCards = Array.from(promoCards);

    function openPromoModalByIndex(index) {
        if (!promoModal || !promoModalImage || !promoFullscreenCards.length) return;

        promoFullscreenIndex = (index + promoFullscreenCards.length) % promoFullscreenCards.length;
        const card = promoFullscreenCards[promoFullscreenIndex];

        const img = card.querySelector('.promo-activity-image');
        const titleEl = card.querySelector('.promo-activity-overlay h3');
        const pointEls = card.querySelectorAll('.promo-activity-points li');

        if (img) {
            promoModalImage.src = img.src;
            promoModalImage.alt = img.alt || 'Promotional Activity';
        }

        if (promoModalTitle) {
            promoModalTitle.textContent = titleEl ? titleEl.textContent : '';
        }
        if (promoModalList) {
            promoModalList.innerHTML = '';
            pointEls.forEach(li => {
                const item = document.createElement('li');
                item.textContent = li.textContent;
                promoModalList.appendChild(item);
            });
        }

        promoModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Open promo modal when clicking any promo card
    promoFullscreenCards.forEach((card, index) => {
        card.addEventListener('click', () => {
            openPromoModalByIndex(index);
        });
    });

    promoModalPrev?.addEventListener('click', e => {
        e.stopPropagation();
        openPromoModalByIndex(promoFullscreenIndex - 1);
    });

    promoModalNext?.addEventListener('click', e => {
        e.stopPropagation();
        openPromoModalByIndex(promoFullscreenIndex + 1);
    });

    promoModal?.addEventListener('click', e => {
        if (e.target === promoModal || e.target.classList.contains('close-overlay')) {
            promoModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    document.addEventListener('keydown', e => {
        if (!promoModal || !promoModal.classList.contains('active')) return;
        if (e.key === 'Escape') {
            promoModal.classList.remove('active');
            document.body.style.overflow = '';
        } else if (e.key === 'ArrowLeft') {
            openPromoModalByIndex(promoFullscreenIndex - 1);
        } else if (e.key === 'ArrowRight') {
            openPromoModalByIndex(promoFullscreenIndex + 1);
        }
    });

    // =========================
    // INITIALIZE
    // =========================
    showSlide(0);
    adjustCurrentSlideHeight();
    window.dispatchEvent(new Event('resize'));
});
