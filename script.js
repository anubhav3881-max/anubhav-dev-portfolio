/**
 * Portfolio Website JavaScript
 * Handles: Theme toggle, Navigation, Smooth scroll, 
 * Reveal animations, and Form validation
 */

// ==========================================
// DOM Elements
// ==========================================
const navbar = document.getElementById('navbar');
const navMenu = document.getElementById('nav-menu');
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelectorAll('.nav-link');
const themeSwitch = document.getElementById('theme-switch');
const contactForm = document.getElementById('contact-form');
const revealElements = document.querySelectorAll('.reveal');

// ==========================================
// Theme Toggle
// ==========================================
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeSwitch.checked = true;
    }
}

function toggleTheme() {
    if (themeSwitch.checked) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
    }
}

themeSwitch.addEventListener('change', toggleTheme);
initTheme();

// ==========================================
// Mobile Navigation
// ==========================================
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
}

function closeMobileMenu() {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
    document.body.style.overflow = '';
}

hamburger.addEventListener('click', toggleMobileMenu);

navLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

// ==========================================
// Navbar Scroll Effect
// ==========================================
let lastScrollY = window.scrollY;

function handleNavbarScroll() {
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScrollY = currentScrollY;
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });

// ==========================================
// Active Navigation Link
// ==========================================
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id], header[id]');
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNavLink, { passive: true });

// ==========================================
// Smooth Scroll
// ==========================================
function smoothScroll(e) {
    const href = this.getAttribute('href');
    
    if (href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            const navbarHeight = navbar.offsetHeight;
            const targetPosition = targetElement.offsetTop - navbarHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', smoothScroll);
});

// ==========================================
// Reveal on Scroll Animation
// ==========================================
function revealOnScroll() {
    const windowHeight = window.innerHeight;
    const revealPoint = 150;
    
    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        
        if (elementTop < windowHeight - revealPoint) {
            element.classList.add('active');
        }
    });
}

// Initial check for elements already in view
revealOnScroll();
window.addEventListener('scroll', revealOnScroll, { passive: true });

// ==========================================
// Form Validation
// ==========================================
const formFields = {
    name: {
        element: document.getElementById('name'),
        errorElement: document.getElementById('name-error'),
        validate: (value) => {
            if (!value.trim()) return 'Name is required';
            if (value.trim().length < 2) return 'Name must be at least 2 characters';
            return '';
        }
    },
    email: {
        element: document.getElementById('email'),
        errorElement: document.getElementById('email-error'),
        validate: (value) => {
            if (!value.trim()) return 'Email is required';
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) return 'Please enter a valid email address';
            return '';
        }
    },
    subject: {
        element: document.getElementById('subject'),
        errorElement: document.getElementById('subject-error'),
        validate: (value) => {
            if (!value.trim()) return 'Subject is required';
            if (value.trim().length < 3) return 'Subject must be at least 3 characters';
            return '';
        }
    },
    message: {
        element: document.getElementById('message'),
        errorElement: document.getElementById('message-error'),
        validate: (value) => {
            if (!value.trim()) return 'Message is required';
            if (value.trim().length < 10) return 'Message must be at least 10 characters';
            return '';
        }
    }
};

function validateField(fieldName) {
    const field = formFields[fieldName];
    const value = field.element.value;
    const error = field.validate(value);
    
    field.errorElement.textContent = error;
    
    if (error) {
        field.element.classList.add('error');
        return false;
    } else {
        field.element.classList.remove('error');
        return true;
    }
}

function validateForm() {
    let isValid = true;
    
    Object.keys(formFields).forEach(fieldName => {
        if (!validateField(fieldName)) {
            isValid = false;
        }
    });
    
    return isValid;
}

// Real-time validation on blur
Object.keys(formFields).forEach(fieldName => {
    formFields[fieldName].element.addEventListener('blur', () => {
        validateField(fieldName);
    });
    
    // Clear error on input
    formFields[fieldName].element.addEventListener('input', () => {
        const field = formFields[fieldName];
        if (field.element.classList.contains('error')) {
            validateField(fieldName);
        }
    });
});

// Form submission
contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
        // Focus first invalid field
        const firstInvalid = Object.values(formFields).find(
            field => field.element.classList.contains('error')
        );
        if (firstInvalid) {
            firstInvalid.element.focus();
        }
        return;
    }
    
    const submitBtn = contactForm.querySelector('.btn-submit');
    const successMessage = document.getElementById('form-success');
    
    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    // Simulate form submission (replace with actual API call)
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Show success message
        successMessage.classList.add('show');
        
        // Reset form
        contactForm.reset();
        
        // Hide success message after 5 seconds
        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 5000);
        
    } catch (error) {
        console.error('Form submission error:', error);
        alert('An error occurred. Please try again.');
    } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
});

// ==========================================
// Keyboard Navigation
// ==========================================
document.addEventListener('keydown', (e) => {
    // Close mobile menu on Escape
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        closeMobileMenu();
    }
});

// ==========================================
// Intersection Observer for Performance
// ==========================================
if ('IntersectionObserver' in window) {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

// ==========================================
// Preloader (Optional)
// ==========================================
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // Trigger initial reveal
    setTimeout(() => {
        revealOnScroll();
    }, 100);
});

// ==========================================
// Console Welcome Message
// ==========================================
console.log(
    '%c👋 Hello, curious developer!',
    'color: #3b82f6; font-size: 24px; font-weight: bold;'
);
console.log(
    '%cThis portfolio was built with vanilla HTML, CSS, and JavaScript.',
    'color: #64748b; font-size: 14px;'
);

// resume JavaScript
const openResume = document.getElementById("openResume");
const closeResume = document.getElementById("closeResume");
const resumeModal = document.getElementById("resumeModal");


// Open Modal

openResume.addEventListener("click", () => {
    
    resumeModal.style.display = "flex";

    // Lock Background Scroll
    document.body.classList.add("modal-open");
});


// Close Modal

closeResume.addEventListener("click", () => {

    resumeModal.style.display = "none";

    // Unlock Background Scroll
    document.body.classList.remove("modal-open");
});
