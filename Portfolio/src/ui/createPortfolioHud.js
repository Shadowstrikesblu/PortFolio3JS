export function createPortfolioHud(container) {
  const navbar = document.createElement('nav')
  navbar.className = 'navbar'
  navbar.innerHTML = `
    <div class="navbar-content">
      <a href="#acceuil" class="nav-link">Acceuil</a>
      <a href="#apropos" class="nav-link">A propos</a>
      <a href="#portfolio" class="nav-link">Portfolio</a>
    </div>
  `

  const crosshair = document.createElement('div')
  crosshair.className = 'crosshair'
  crosshair.setAttribute('aria-hidden', 'true')
  crosshair.innerHTML = '<span></span><span></span>'

  container.append(navbar, crosshair)

  return { navbar }
}

