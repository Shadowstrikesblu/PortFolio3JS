import { portfolioData } from '../data/portfolioData.js'

export function createPortfolioHud(container) {
  const navbar = document.createElement('nav')
  navbar.className = 'navbar'
  navbar.innerHTML = `
    <div class="navbar-content">
      <div class="nav-left">
        <a href="#acceuil" class="nav-link">Acceuil</a>
        <a href="#apropos" class="nav-link">A propos</a>
        <a href="#portfolio" class="nav-link">Portfolio</a>
      </div>
      <div class="nav-right">
        <button type="button" class="nav-link nav-button" data-action="open-dashboard">Dashboard</button>
        <button type="button" class="nav-link nav-button" data-action="open-contact">Contact</button>
        <button type="button" class="nav-link nav-button" data-panel="resume">Resume</button>
      </div>
    </div>
  `

  const resumeDrawer = document.createElement('aside')
  resumeDrawer.className = 'resume-drawer'
  resumeDrawer.setAttribute('aria-hidden', 'true')
  resumeDrawer.innerHTML = `
    <div class="resume-drawer-header">
      <p class="resume-eyebrow">Profile data</p>
      <h2>Resume</h2>
      <button type="button" class="resume-close" aria-label="Close resume panel">Close</button>
    </div>
    <p class="resume-description">
      Quick access to your full CV right inside the experience. Scroll to preview and use download for the original file.
    </p>
    <div class="resume-actions">
      <a href="/CV_Harvey_Kereth_Mouloundou%20Angular.pdf" target="_blank" rel="noreferrer" class="resume-link">Open full resume</a>
      <a href="/CV_Harvey_Kereth_Mouloundou%20Angular.pdf" download class="resume-link resume-link-muted">Download PDF</a>
    </div>
    <div class="resume-preview">
      <iframe title="Resume preview" src="/CV_Harvey_Kereth_Mouloundou%20Angular.pdf"></iframe>
    </div>
  `

  const resumeToggle = document.createElement('button')
  resumeToggle.type = 'button'
  resumeToggle.className = 'resume-toggle'
  resumeToggle.textContent = 'CV'

  // Hero header
  const hero = document.createElement('header')
  hero.className = 'hero'
  hero.innerHTML = `
    <div class="hero-inner">
      <div class="hero-copy">
        <h1 class="hero-title">${portfolioData.home.name}</h1>
        <p class="hero-subtitle">${portfolioData.home.title}</p>
      </div>
      <div class="hero-actions">
        <button type="button" class="hero-cta" data-action="open-contact">Contact</button>
      </div>
    </div>
  `

  const hotspotHint = document.createElement('div')
  hotspotHint.className = 'hotspot-hint'
  hotspotHint.setAttribute('aria-live', 'polite')
  hotspotHint.setAttribute('aria-hidden', 'true')
  hotspotHint.innerHTML = '<span class="hotspot-label"></span><span class="hotspot-action">Press E</span>'

  const crosshair = document.createElement('div')
  crosshair.className = 'crosshair'
  crosshair.setAttribute('aria-hidden', 'true')
  crosshair.innerHTML = '<span></span><span></span>'

  const setResumeOpen = (isOpen) => {
    resumeDrawer.classList.toggle('is-open', isOpen)
    resumeDrawer.setAttribute('aria-hidden', String(!isOpen))
    resumeToggle.textContent = isOpen ? 'Fermer CV' : 'Ouvrir CV'
  }

  const toggleResume = () => {
    setResumeOpen(!resumeDrawer.classList.contains('is-open'))
  }

  const setNearbyHotspot = (hotspot) => {
    if (hotspot) {
      const label = hotspot.mesh.userData.label
      hotspotHint.querySelector('.hotspot-label').textContent = label
      hotspotHint.setAttribute('aria-hidden', 'false')
      hotspotHint.classList.add('is-visible')
    } else {
      hotspotHint.setAttribute('aria-hidden', 'true')
      hotspotHint.classList.remove('is-visible')
    }
  }

  resumeToggle.addEventListener('click', toggleResume)
  resumeDrawer.querySelector('.resume-close')?.addEventListener('click', () => setResumeOpen(false))
  navbar.querySelector('[data-panel="resume"]')?.addEventListener('click', toggleResume)

  // wire resume close already added above

  container.append(navbar, hero, resumeDrawer, resumeToggle, hotspotHint, crosshair)

  return {
    navbar,
    toggleResume,
    setNearbyHotspot,
    hero,
  }
}

