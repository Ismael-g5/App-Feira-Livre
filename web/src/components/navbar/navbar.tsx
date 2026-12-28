import { useState } from "react";
import "./navbar.css";

const NAV_ITEMS = [
  { label: "Início", href: "#inicio" },
  { label: "Sobre nós", href: "#sobre" },
  { label: "Calendário de eventos", href: "#calendario" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="feecaf-header">
      <nav className="feecaf-nav" aria-label="Navegação principal">
        <a href="#inicio" className="feecaf-brand" onClick={closeMenu}>
          FEECAF
        </a>

        <button
          type="button"
          className={`feecaf-burger ${menuOpen ? "is-open" : ""}`}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`feecaf-menu ${menuOpen ? "is-open" : ""}`}>
          <ul className="feecaf-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="feecaf-link" onClick={closeMenu}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <a href="#participe" className="feecaf-cta" onClick={closeMenu}>
            Participe
          </a>
        </div>
      </nav>
    </header>
  );
}