/**
 * HYW-001 海卫一号 官网交互脚本
 * 功能：语言切换、滚动动画、导航栏、移动菜单、光标追踪、科技线条
 */

(function() {
    'use strict';

    // ============================
    // 语言切换
    // ============================
    let currentLang = 'zh';

    function toggleLanguage() {
        currentLang = currentLang === 'zh' ? 'en' : 'zh';
        updateLanguage();
        updateLangButton();
    }

    function updateLanguage() {
        const elements = document.querySelectorAll('[data-zh][data-en]');
        elements.forEach(el => {
            const text = el.getAttribute('data-' + currentLang);
            if (text) {
                if (el.children.length === 0) {
                    el.textContent = text;
                } else {
                    const textNodes = Array.from(el.childNodes).filter(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
                    if (textNodes.length > 0) {
                        textNodes[0].textContent = text;
                    } else {
                        el.textContent = text;
                    }
                }
            }
        });
        document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    }

    function updateLangButton() {
        const btn = document.getElementById('lang-toggle');
        if (!btn) return;
        const current = btn.querySelector('.lang-current');
        const alt = btn.querySelector('.lang-alt');
        if (currentLang === 'zh') {
            current.textContent = '中文';
            alt.textContent = 'EN';
        } else {
            current.textContent = 'EN';
            alt.textContent = '中文';
        }
    }

    // ============================
    // 手风琴 / 可展开区块
    // ============================
    function initAccordion() {
        const toggles = document.querySelectorAll('.accordion-toggle');
        toggles.forEach(toggle => {
            toggle.addEventListener('click', () => {
                const content = toggle.nextElementSibling;
                if (!content || !content.classList.contains('accordion-content')) return;

                const isOpen = content.classList.contains('open');

                // 关闭同组其他（可选，当前不强制互斥）
                // toggle.closest('.industry-content')?.querySelectorAll('.accordion-content.open').forEach(el => {
                //     if (el !== content) { el.classList.remove('open'); el.previousElementSibling?.classList.remove('active'); }
                // });

                if (isOpen) {
                    content.classList.remove('open');
                    toggle.classList.remove('active');
                } else {
                    content.classList.add('open');
                    toggle.classList.add('active');
                }
            });
        });
    }

    // ============================
    // 行业板块二级导航（小屏或内容多时）
    // ============================
    function initSubNav() {
        const industrySection = document.getElementById('industry');
        if (!industrySection) return;

        const subSections = industrySection.querySelectorAll('.industry-block[id]');
        if (subSections.length < 2) return;

        const header = industrySection.querySelector('.section-header');
        if (!header) return;

        const subNav = document.createElement('div');
        subNav.className = 'sub-nav';
        subNav.innerHTML = '<div class="sub-nav-inner">' +
            Array.from(subSections).map(sec => {
                const h3 = sec.querySelector('h3, .accordion-toggle');
                const title = h3 ? (h3.textContent.replace('▸','').trim().split('\n')[0]) : sec.id;
                return '<a href="#' + sec.id + '" data-target="' + sec.id + '">' + title + '</a>';
            }).join('') +
        '</div>';

        // 插入到 section-header 内部，紧跟 section-title 后面
        const sectionTitle = header.querySelector('.section-title');
        if (sectionTitle) {
            sectionTitle.insertAdjacentElement('afterend', subNav);
        } else {
            header.appendChild(subNav);
        }

        // 点击平滑滚动
        subNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(link.getAttribute('data-target'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    // 如果目标有手风琴，自动展开
                    const toggle = target.querySelector('.accordion-toggle');
                    const content = target.querySelector('.accordion-content');
                    if (toggle && content && !content.classList.contains('open')) {
                        toggle.classList.add('active');
                        content.classList.add('open');
                    }
                }
            });
        });
    }

    // ============================
    // 加载动画
    // ============================
    function hideLoader() {
        const loader = document.getElementById('loader');
        if (loader) {
            setTimeout(() => {
                loader.classList.add('hidden');
            }, 600);
        }
    }

    // ============================
    // 导航栏滚动效果
    // ============================
    function initNavbar() {
        const navbar = document.getElementById('navbar');
        if (!navbar) return;
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    // ============================
    // 移动端菜单
    // ============================
    function initMobileMenu() {
        const toggle = document.querySelector('.menu-toggle');
        const menu = document.getElementById('mobile-menu');
        if (!toggle || !menu) return;
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            menu.classList.toggle('open');
        });
        menu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                toggle.classList.remove('active');
                menu.classList.remove('open');
            });
        });
    }

    // ============================
    // 滚动动画（Intersection Observer）
    // ============================
    function initScrollReveal() {
        const revealSelectors = [
            '.section-header',
            '.product-card',
            '.feature-card',
            '.spec-category',
            '.overview-card',
            '.driver-item',
            '.case-card',
            '.contact-card',
            '.cta-box',
            '.product-diag-inner',
            '.tech-diagram-inner',
            '.diag-img-wrapper',
            '.case-img-wrapper',
            '.tech-route-block',
            '.ecology-block',
            '.ecology-item',
            '.sub-nav'
        ];
        const revealElements = document.querySelectorAll(revealSelectors.join(', '));

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // 添加延迟效果，形成错落感
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, index * 80);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -60px 0px'
        });

        revealElements.forEach(el => {
            el.classList.add('reveal');
            observer.observe(el);
        });
    }

    // ============================
    // 图片浮动动画
    // ============================
    function initImageFloat() {
        const images = document.querySelectorAll('.product-img, .case-img, .diag-img');
        const imgObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    imgObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        images.forEach(img => {
            img.classList.add('float-up');
            imgObserver.observe(img);
        });
    }

    // ============================
    // 导航链接高亮
    // ============================
    function initActiveNav() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 100;
                if (window.scrollY >= sectionTop) {
                    current = section.getAttribute('id');
                }
            });
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + current);
            });
        });
    }

    // ============================
    // 统计数字动画
    // ============================
    function animateNumbers() {
        const statNums = document.querySelectorAll('.stat-num');
        statNums.forEach(num => {
            const target = parseInt(num.textContent);
            if (isNaN(target)) return;
            let current = 0;
            const duration = 2000;
            const step = target / (duration / 16);
            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    num.textContent = target;
                    clearInterval(timer);
                } else {
                    num.textContent = Math.floor(current);
                }
            }, 16);
        });
    }

    // ============================
    // 光标追踪发光效果
    // ============================
    function initCursorGlow() {
        const glow = document.getElementById('cursor-glow');
        if (!glow) return;

        // 检测是否为触摸设备，触摸设备不启用
        if (window.matchMedia('(pointer: coarse)').matches) return;

        let mouseX = 0, mouseY = 0;
        let glowX = 0, glowY = 0;
        let isMoving = false;
        let moveTimeout;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            isMoving = true;
            glow.style.opacity = '1';

            clearTimeout(moveTimeout);
            moveTimeout = setTimeout(() => {
                isMoving = false;
            }, 100);
        });

        document.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
        });

        // 平滑跟随动画
        function updateGlow() {
            if (isMoving) {
                glowX += (mouseX - glowX) * 0.1;
                glowY += (mouseY - glowY) * 0.1;
                glow.style.left = glowX + 'px';
                glow.style.top = glowY + 'px';
            }
            requestAnimationFrame(updateGlow);
        }
        updateGlow();
    }

    // ============================
    // 初始化
    // ============================
    document.addEventListener('DOMContentLoaded', () => {
        hideLoader();
        initNavbar();
        initMobileMenu();
        initScrollReveal();
        initImageFloat();
        initActiveNav();
        initCursorGlow();

        const langBtn = document.getElementById('lang-toggle');
        if (langBtn) {
            langBtn.addEventListener('click', toggleLanguage);
        }

        initAccordion();
        initSubNav();
    });

})();
