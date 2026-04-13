/**
 * Main JavaScript File
 * Designed for extreme simplicity and performance.
 * No heavy frameworks, vanilla actions only.
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Waitlist Form Submission Handling
    const waitlistForm = document.getElementById('hero-waitlist-form');
    
    if (waitlistForm) {
        waitlistForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const emailInput = document.getElementById('hero-email');
            const emailValue = emailInput.value.trim();
            const submitBtn = waitlistForm.querySelector('button[type="submit"]');
            
            if (!emailValue) return;
            
            // UI Feedback state
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Отправка...';
            
            // Mock API request for waitlist submission
            setTimeout(() => {
                // Success state
                submitBtn.textContent = 'Вы в списке!';
                submitBtn.style.backgroundColor = '#16a34a'; // Success green
                submitBtn.style.color = '#fff';
                
                emailInput.value = '';
                emailInput.disabled = true;
                
                // Keep success state, do not reset for now.
                // In real world, we would handle errors and revert if necessary.
                console.log(`Email [${emailValue}] joined the waitlist.`);
            }, 800);
        });
    }

    // 2. Stats Section Scroll Animation
    const statsSection = document.querySelector('.stats-section');
    const numberRows = document.querySelectorAll('.stats-number-row');
    
    if (statsSection && numberRows.length > 0) {
        let ticking = false;

        const updateAnimations = () => {
            const rect = statsSection.getBoundingClientRect();
            const scrollRange = rect.height - window.innerHeight;
            
            let progress = -rect.top / scrollRange;
            progress = Math.max(0, Math.min(1, progress));
            
            numberRows.forEach((row, index) => {
                const startOffset = 0.1;
                const gap = 0.2;
                const duration = 0.3;
                
                const start = startOffset + (index * gap);
                const end = start + duration;
                
                let rowProgress = (progress - start) / (end - start);
                rowProgress = Math.max(0, Math.min(1, rowProgress));
                
                row.style.opacity = rowProgress;
                
                const easeOut = 1 - Math.pow(1 - rowProgress, 3);
                const yPos = 80 * (1 - easeOut);
                row.style.transform = `translateY(${yPos}px)`;
            });
            
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(updateAnimations);
                ticking = true;
            }
        });
        
        updateAnimations();
    }

    // Steps Section Scroll Animation
    const stepsSection = document.querySelector('.steps-section');
    const stepsList = document.querySelector('.steps-list');
    const stepItems = document.querySelectorAll('.step-item');
    const stepVisuals = document.querySelectorAll('.step-visual');
    
    if (stepsSection && stepsList && stepItems.length === stepVisuals.length) {
        let tickingSteps = false;

        const updateSteps = () => {
            const rect = stepsSection.getBoundingClientRect();
            // scrollRange is total sticky height minus viewport
            const scrollRange = rect.height - window.innerHeight;
            
            let progress = -rect.top / scrollRange;
            
            // Allow bounds
            if (progress >= -0.1 && progress <= 1.1) {
                // Determine translation (move up)
                const maxTranslate = stepsList.scrollHeight + 200; 
                const clampedProgress = Math.max(0, Math.min(progress, 1));
                const yOffset = clampedProgress * maxTranslate;
                stepsList.style.transform = `translateY(-${yOffset}px)`;
                
                // Determine item height to calculate accurate active index
                const itemHeight = stepItems.length > 1 ? stepItems[1].offsetTop - stepItems[0].offsetTop : 200;
                
                // Which step is active? We want it to activate BEFORE it reaches the top spot
                let activeIndex = 0;
                for (let i = 0; i < stepItems.length; i++) {
                    if (yOffset > (i * itemHeight) - (itemHeight * 0.7)) {
                        activeIndex = i;
                    }
                }
                activeIndex = Math.max(0, Math.min(stepItems.length - 1, activeIndex));
                
                stepItems.forEach((item, i) => {
                    if (i <= activeIndex) {
                        item.classList.add('is-active');
                    } else {
                        item.classList.remove('is-active');
                    }
                });
                
                stepVisuals.forEach((visual, i) => {
                    if (i === activeIndex) {
                        visual.classList.add('step-visual--active');
                    } else {
                        visual.classList.remove('step-visual--active');
                    }
                });
            }
            
            tickingSteps = false;
        };

        window.addEventListener('scroll', () => {
            if (!tickingSteps) {
                window.requestAnimationFrame(updateSteps);
                tickingSteps = true;
            }
        });
        
        updateSteps();
    }

    // Footer Parallax Effect
    const mainContent = document.querySelector('main');
    const footerElement = document.querySelector('.footer-dark');
    
    if (mainContent && footerElement) {
        const updateParallax = () => {
            const footerHeight = footerElement.offsetHeight;
            if (footerHeight < window.innerHeight) {
                // Parallax safe
                footerElement.style.position = 'fixed';
                mainContent.style.marginBottom = `${footerHeight}px`;
            } else {
                // Footer too tall, disable parallax
                footerElement.style.position = 'static';
                mainContent.style.marginBottom = '0';
            }
        };

        const resizeObserver = new window.ResizeObserver(updateParallax);
        resizeObserver.observe(footerElement);
        window.addEventListener('resize', updateParallax);
        updateParallax();
    }

    // FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.open) {
                        otherItem.removeAttribute('open');
                    }
                });
            }
        });
    });

    // Convert ~50% of regular cards into dropzones dynamically
    Array.from(document.querySelectorAll('.marquee-content .ui-card:not(.ui-card--drop)')).forEach((card, index) => {
        if (index % 2 === 0) {
            const liveHtml = card.innerHTML;
            card.innerHTML = '';
            card.classList.add('ui-card--drop');
            
            const placeholder = document.createElement('div');
            placeholder.className = 'ui-card__placeholder';
            placeholder.innerHTML = '<div class="pulse-ring"></div><span>Ожидание новой заявки...</span>';
            
            const live = document.createElement('div');
            live.className = 'ui-card__live';
            live.innerHTML = liveHtml;
            
            const header = live.querySelector('.ui-card__header');
            if (header) {
                const oldBadges = header.querySelectorAll('.ui-badge');
                oldBadges.forEach(b => b.remove());
                const newBadge = document.createElement('span');
                newBadge.className = 'ui-badge ui-badge--new ' + (Math.random() > 0.5 ? 'ui-badge--urgent' : '');
                newBadge.textContent = 'Новая заявка';
                header.appendChild(newBadge);
                const timeEl = header.querySelector('.ui-card__time');
                if (timeEl) timeEl.textContent = 'Только что';
            }
            const btn = live.querySelector('.btn');
            if (btn) {
                btn.className = 'btn btn--outline btn--sm';
                btn.textContent = 'Детали';
            }
            
            card.appendChild(placeholder);
            card.appendChild(live);
        }
    });

    // Dynamic Live Request Illusion (Observer for Marquee)
    const dropZoneCards = document.querySelectorAll('.ui-card--drop');
    if (dropZoneCards.length > 0 && window.IntersectionObserver) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio > 0.8) {
                    // Trigger the 'pop' animation when mostly visible
                    // Add random delay to make it feel natural
                    setTimeout(() => {
                        entry.target.classList.add('is-populated');
                    }, 500 + Math.random() * 800);
                } else if (!entry.isIntersecting) {
                    // Reset when completely out of view
                    entry.target.classList.remove('is-populated');
                }
            });
        }, { threshold: [0, 0.9] });

        dropZoneCards.forEach(card => observer.observe(card));
    }

    // Modal Logic
    const modalTriggers = document.querySelectorAll('[data-modal-target]');
    const closeButtons = document.querySelectorAll('[data-modal-close]');
    const earlyAccessModal = document.getElementById('early-access-modal');
    
    function openModal() {
        if (!earlyAccessModal) return;
        earlyAccessModal.classList.add('is-open');
        earlyAccessModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; 
    }

    function closeModal() {
        if (!earlyAccessModal) return;
        earlyAccessModal.classList.remove('is-open');
        earlyAccessModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; 
        
        setTimeout(() => {
            const formPanel = earlyAccessModal.querySelector('.modal__panel--form');
            const successPanel = earlyAccessModal.querySelector('.modal__panel--success');
            if (formPanel && successPanel) {
                formPanel.style.display = 'block';
                successPanel.style.display = 'none';
            }
        }, 300);
    }

    modalTriggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal();
        });
    });

    closeButtons.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    // Mock form submission 
    const earlyAccessForm = document.getElementById('early-access-form');
    if (earlyAccessForm) {
        earlyAccessForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = earlyAccessForm.querySelector('.modal__submit');
            
            const originalText = btn.textContent;
            btn.textContent = 'Отправка...';
            btn.disabled = true;
            
            setTimeout(() => {
                const formPanel = earlyAccessModal.querySelector('.modal__panel--form');
                const successPanel = earlyAccessModal.querySelector('.modal__panel--success');
                if (formPanel && successPanel) {
                    formPanel.style.display = 'none';
                    successPanel.style.display = 'flex';
                }
                
                // Reset button internally for next time
                btn.textContent = originalText;
                btn.disabled = false;
                earlyAccessForm.reset();
            }, 800);
        });
    }
});
