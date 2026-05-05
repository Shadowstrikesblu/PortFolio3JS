import { portfolioData } from '../data/portfolioData.js'

export function createPortfolioSections(container) {
  const sections = {}

  // Home Section
  sections.home = createSection('home', `
    <div class="section-home">
      <div class="home-header">
        <h1>${portfolioData.home.name}</h1>
        <p class="subtitle">${portfolioData.home.title}</p>
      </div>
      <p class="tagline">"${portfolioData.home.tagline}"</p>
      <p class="intro">${portfolioData.home.intro}</p>
      <div class="home-cta">
        <button type="button" class="home-contact-btn" data-action="open-contact">Commencer</button>
      </div>
      <div class="section-hint">↓ Explorez les autres zones pour continuer</div>
    </div>
  `)

  // About Section
  sections.about = createSection('about', `
    <div class="section-about">
      <h2>À Propos</h2>
      <p class="bio">${portfolioData.about.bio}</p>
      <p class="aspirations"><strong>Vision :</strong> ${portfolioData.about.aspirations}</p>
      
      <h3>Compétences</h3>
      <div class="skills-grid">
        ${portfolioData.about.skills
          .map(
            (skill) => `
          <div class="skill-item">
            <span class="skill-name">${skill.name}</span>
            <div class="skill-bar">
              <div class="skill-progress" style="width: ${skill.level}%"></div>
            </div>
            <span class="skill-level">${skill.level}%</span>
          </div>
        `,
          )
          .join('')}
      </div>

      <h3>Parcours</h3>
      <div class="timeline">
        ${portfolioData.about.timeline
          .map(
            (item) => `
          <div class="timeline-item">
            <span class="timeline-year">${item.year}</span>
            <p>${item.event}</p>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `)

  // Portfolio Section
  sections.portfolio = createSection('portfolio', `
    <div class="section-portfolio">
      <h2>Projets</h2>
      <div class="projects-grid">
        ${portfolioData.portfolio.projects
          .map(
            (project) => `
          <div class="project-card">
            <div class="project-header">
              <h4>${project.title}</h4>
            </div>
            <p class="project-description">${project.description}</p>
            <div class="project-tags">
              ${project.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
            </div>
            <a href="${project.link}" class="project-link">En savoir plus →</a>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `)

  // Contact Section
  sections.contact = createSection('contact', `
    <div class="section-contact">
      <h2>Contact</h2>
      <p>${portfolioData.contact.message}</p>
      
      <form class="contact-form" id="contact-form">
        <div class="form-group">
          <input type="text" id="contact-name" placeholder="Votre nom" required>
          <span class="form-error"></span>
        </div>
        <div class="form-group">
          <input type="email" id="contact-email" placeholder="Votre email" required>
          <span class="form-error"></span>
        </div>
        <div class="form-group">
          <textarea id="contact-message" placeholder="Votre message" rows="4" required></textarea>
          <span class="form-error"></span>
        </div>
        <button type="submit" class="form-submit">Envoyer</button>
      </form>

      <div class="contact-info">
        <p><strong>Email :</strong> ${portfolioData.contact.email}</p>
        <p><strong>Téléphone :</strong> ${portfolioData.contact.phone}</p>
      </div>
    </div>
  `)

  // Dashboard Section
  sections.dashboard = createSection('dashboard', `
    <div class="section-dashboard">
      <h2>Mes Projets</h2>
      <p class="dashboard-intro">Découvrez mes réalisations récentes et explorez les technologies utilisées.</p>
      <div class="dashboard-grid">
        ${portfolioData.portfolio.projects
          .map(
            (project) => `
          <div class="dashboard-card">
            <div class="dashboard-card-header">
              <h3>${project.title}</h3>
              <span class="dashboard-category">${project.tags?.[0] || 'Web'}</span>
            </div>
            <p class="dashboard-card-desc">${project.description}</p>
            <div class="dashboard-tech">
              ${project.tags.map((tag) => `<span class="tech-tag">${tag}</span>`).join('')}
            </div>
            <div class="dashboard-links">
              ${project.link && project.link !== '#' ? `<a href="${project.link}" target="_blank" rel="noreferrer" class="dashboard-link">Voir le projet →</a>` : ''}
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `)

  function createSection(id, html) {
    const panel = document.createElement('aside')
    panel.className = 'section-panel'
    panel.id = `section-${id}`
    panel.setAttribute('aria-hidden', 'true')
    panel.innerHTML = html
    
    // Add close button to panel header or top
    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'section-close'
    closeBtn.setAttribute('aria-label', 'Close section')
    closeBtn.innerHTML = '×'
    closeBtn.addEventListener('click', () => closeSection(panel))
    panel.appendChild(closeBtn)
    
    container.appendChild(panel)

    // Setup contact form if this is the contact section
    if (id === 'contact') {
      const form = panel.querySelector('#contact-form')
      if (form) {
        form.addEventListener('submit', (event) => {
          event.preventDefault()

          const nameInput = form.querySelector('#contact-name')
          const emailInput = form.querySelector('#contact-email')
          const messageInput = form.querySelector('#contact-message')

          let isValid = true

          // Reset errors
          form.querySelectorAll('.form-group').forEach((group) => {
            group.classList.remove('has-error')
            group.querySelector('.form-error').textContent = ''
          })

          // Validate name
          if (!nameInput.value.trim()) {
            showFieldError(nameInput, 'Le nom est requis')
            isValid = false
          }

          // Validate email
          if (!emailInput.value.trim()) {
            showFieldError(emailInput, 'L\'email est requis')
            isValid = false
          } else if (!isValidEmail(emailInput.value)) {
            showFieldError(emailInput, 'Email invalide')
            isValid = false
          }

          // Validate message
          if (!messageInput.value.trim()) {
            showFieldError(messageInput, 'Le message est requis')
            isValid = false
          }

          if (isValid) {
            // Show success message
            const submitButton = form.querySelector('.form-submit')
            const originalText = submitButton.textContent
            submitButton.textContent = '✓ Message envoyé'
            submitButton.disabled = true

            // Simulate sending (in real app, this would be AJAX)
            setTimeout(() => {
              form.reset()
              submitButton.textContent = originalText
              submitButton.disabled = false
              alert('Merci pour votre message!')
            }, 1500)
          }
        })
      }
    }

    return {
      panel,
      open: () => openSection(panel),
      close: () => closeSection(panel),
      isOpen: () => panel.classList.contains('is-open'),
      closeBtn,
    }
  }

  function showFieldError(input, message) {
    const group = input.closest('.form-group')
    if (group) {
      group.classList.add('has-error')
      group.querySelector('.form-error').textContent = message
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }

  function openSection(panel) {
    Object.values(sections).forEach((s) => closeSection(s.panel))
    panel.classList.add('is-open')
    panel.setAttribute('aria-hidden', 'false')
  }

  function closeSection(panel) {
    panel.classList.remove('is-open')
    panel.setAttribute('aria-hidden', 'true')
  }

  // Wire home contact button to contact section
  setTimeout(() => {
    const homeContactBtn = sections.home.panel.querySelector('[data-action="open-contact"]')
    if (homeContactBtn && sections.contact) {
      homeContactBtn.addEventListener('click', () => {
        closeSection(sections.home.panel)
        sections.contact.open()
      })
    }
  }, 0)

  // Close section on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      Object.values(sections).forEach((s) => closeSection(s.panel))
    }
  })

  return sections
}
