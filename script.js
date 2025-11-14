// 타이핑 애니메이션 함수
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    element.classList.add('typing');
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            element.classList.remove('typing');
        }
    }
    
    type();
}

// 스크롤 애니메이션
function observeElements() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    });

    document.querySelectorAll('.section-content, .experience-item, .project-card').forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// 네비게이션 활성화
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    // 스크롤 시 활성 섹션 감지
    function updateActiveNav() {
        let current = '';
        const scrollPosition = window.pageYOffset + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = sectionId;
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === current) {
                link.classList.add('active');
            }
        });
    }

    // 네비게이션 링크 클릭 이벤트
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-section');
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 50;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 스크롤 이벤트
    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();
}

// 자기소개서 데이터 로드 및 파싱
async function loadResumeData() {
    try {
        const response = await fetch('[바이브 코딩 04] 자기소개서 텍스트 파일/자기소개서 실습용.txt');
        if (response.ok) {
            const text = await response.text();
            parseResumeData(text);
        } else {
            throw new Error('파일을 읽을 수 없습니다.');
        }
    } catch (error) {
        console.log('파일을 직접 읽을 수 없습니다. 기본 데이터를 사용합니다.');
        useDefaultData();
    }
}

// 텍스트 파일 파싱
function parseResumeData(text) {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    
    const data = {
        name: '',
        subtitle: '',
        about: [],
        experience: [],
        skills: [],
        projects: [],
        contact: []
    };

    let currentSection = '';
    let isInSection = false;

    lines.forEach((line, index) => {
        const trimmedLine = line.trim();
        
        if (!trimmedLine) return;

        // 섹션 헤더 감지
        if (trimmedLine.includes('이름') || trimmedLine.includes('성명')) {
            const parts = trimmedLine.split(/[:：]/);
            if (parts.length > 1) {
                data.name = parts[1].trim();
            }
        } else if (trimmedLine.includes('직업') || trimmedLine.includes('직책') || trimmedLine.includes('직무')) {
            const parts = trimmedLine.split(/[:：]/);
            if (parts.length > 1) {
                data.subtitle = parts[1].trim();
            }
        } else if (trimmedLine.includes('자기소개') || trimmedLine.includes('소개') || trimmedLine.includes('About')) {
            currentSection = 'about';
            isInSection = true;
        } else if (trimmedLine.includes('경력') || trimmedLine.includes('경험') || trimmedLine.includes('Experience')) {
            currentSection = 'experience';
            isInSection = true;
        } else if (trimmedLine.includes('기술') || trimmedLine.includes('스킬') || trimmedLine.includes('Skills')) {
            currentSection = 'skills';
            isInSection = true;
        } else if (trimmedLine.includes('프로젝트') || trimmedLine.includes('Projects')) {
            currentSection = 'projects';
            isInSection = true;
        } else if (trimmedLine.includes('연락처') || trimmedLine.includes('연락') || trimmedLine.includes('Contact')) {
            currentSection = 'contact';
            isInSection = true;
        } else if (isInSection && currentSection && trimmedLine) {
            data[currentSection].push(trimmedLine);
        } else if (!isInSection && trimmedLine) {
            // 섹션이 명시되지 않은 경우 자동 분류
            if (index < lines.length / 3) {
                data.about.push(trimmedLine);
            } else if (index < lines.length * 2 / 3) {
                data.experience.push(trimmedLine);
            } else {
                data.contact.push(trimmedLine);
            }
        }
    });

    applyResumeData(data);
}

// 데이터 적용
function applyResumeData(data) {
    // 이름 적용
    if (data.name) {
        const nameElement = document.getElementById('typingName');
        if (nameElement) {
            setTimeout(() => {
                typeWriter(nameElement, data.name, 150);
            }, 500);
        }
        const footerName = document.getElementById('footerName');
        if (footerName) {
            footerName.textContent = data.name;
        }
    }

    // 부제목 적용
    if (data.subtitle) {
        const subtitleElement = document.getElementById('typingSubtitle');
        if (subtitleElement) {
            setTimeout(() => {
                typeWriter(subtitleElement, data.subtitle + '입니다.', 100);
            }, 2000);
        }
    }

    // 소개 섹션
    if (data.about.length > 0) {
        const aboutContent = document.getElementById('aboutContent');
        if (aboutContent) {
            let html = '';
            data.about.forEach(line => {
                if (line.trim()) {
                    html += `<p>${line}</p>`;
                }
            });
            aboutContent.innerHTML = html;
        }
    }

    // 경력 섹션
    if (data.experience.length > 0) {
        const experienceContent = document.getElementById('experienceContent');
        if (experienceContent) {
            let html = '';
            data.experience.forEach((line, index) => {
                if (line.includes('·') || line.includes('-') || line.includes('~')) {
                    // 날짜 형식 감지
                    const parts = line.split(/[·\-~]/);
                    if (parts.length >= 2) {
                        html += `
                            <div class="experience-item">
                                <div class="experience-header">
                                    <h3 class="job-title">${parts[0].trim()}</h3>
                                    <span class="company">${parts[1].trim()}</span>
                                    ${parts[2] ? `<span class="period">${parts[2].trim()}</span>` : ''}
                                </div>
                            </div>
                        `;
                    } else {
                        html += `<div class="experience-item"><p>${line}</p></div>`;
                    }
                } else {
                    html += `<div class="experience-item"><p>${line}</p></div>`;
                }
            });
            experienceContent.innerHTML = html;
        }
    }

    // 기술 스택
    if (data.skills.length > 0) {
        const techList = document.getElementById('techList');
        if (techList) {
            techList.innerHTML = data.skills.map(skill => `<li>${skill}</li>`).join('');
        }
    }

    // 프로젝트
    if (data.projects.length > 0) {
        const projectsContent = document.getElementById('projectsContent');
        if (projectsContent) {
            projectsContent.innerHTML = data.projects.map(project => `
                <div class="project-card">
                    <div class="project-header">
                        <h3 class="project-title">${project}</h3>
                    </div>
                    <p class="project-description">프로젝트 설명</p>
                    <div class="project-tech">
                        <span class="tech-tag">React</span>
                        <span class="tech-tag">JavaScript</span>
                    </div>
                </div>
            `).join('');
        }
    }

    // 연락처
    if (data.contact.length > 0) {
        const contactContent = document.getElementById('contactContent');
        if (contactContent) {
            const email = data.contact.find(line => line.includes('@') || line.includes('이메일') || line.includes('email'));
            const phone = data.contact.find(line => line.includes('010') || line.includes('전화') || line.includes('phone'));
            
            let html = '<p class="contact-text">';
            data.contact.forEach(line => {
                if (line.trim() && !line.includes('@') && !line.includes('010')) {
                    html += line + '<br>';
                }
            });
            html += '</p>';
            
            if (email) {
                const emailAddr = email.match(/[\w\.-]+@[\w\.-]+\.\w+/)?.[0] || email.split(/[:：]/)[1]?.trim() || 'example@email.com';
                html += `<a href="mailto:${emailAddr}" class="contact-button">이메일 보내기</a>`;
            } else {
                html += '<a href="mailto:example@email.com" class="contact-button">이메일 보내기</a>';
            }
            
            contactContent.innerHTML = html;
        }
    }
}

// 기본 데이터 사용
function useDefaultData() {
    const defaultData = {
        name: '홍길동',
        subtitle: '프론트엔드 개발자',
        about: [
            '안녕하세요! 저는 웹 개발에 열정을 가진 개발자입니다.',
            '새로운 기술을 배우고 적용하는 것을 좋아하며, 사용자 중심의 디자인과 개발을 추구합니다.',
            '현재 다음과 같은 기술 스택을 사용하고 있습니다:'
        ],
        experience: [
            '프론트엔드 개발자 · 회사명 · 2020 - 현재',
            '주요 업무: 웹 애플리케이션 개발 및 유지보수'
        ],
        skills: [
            'JavaScript (ES6+)',
            'React',
            'HTML & CSS',
            'Node.js',
            'Git',
            'TypeScript'
        ],
        contact: [
            '새로운 기회나 협업에 관심이 있으시다면, 언제든지 연락주세요!',
            '이메일: example@email.com'
        ]
    };

    applyResumeData(defaultData);
}

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    setupNavigation();
    observeElements();
    loadResumeData();
    
    // Hero 섹션 설명 텍스트 애니메이션
    setTimeout(() => {
        const heroDesc = document.getElementById('heroDescription');
        if (heroDesc) {
            heroDesc.classList.add('fade-in', 'visible');
        }
        
        // 프로필 이미지 애니메이션
        const profileImages = document.querySelectorAll('.profile-image, .profile-image-small');
        profileImages.forEach((img, index) => {
            setTimeout(() => {
                img.style.opacity = '0';
                img.style.transform = 'translateY(20px)';
                img.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                
                setTimeout(() => {
                    img.style.opacity = '1';
                    img.style.transform = 'translateY(0)';
                }, 100);
            }, index * 200);
        });
    }, 1000);
});
