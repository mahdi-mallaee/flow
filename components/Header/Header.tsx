import type { ReactNode } from "react"
import {
  MdArrowBack,
  MdHistory,
  MdLayers,
  MdOpenInNew,
  MdTune
} from "react-icons/md"
import { useLocation, useNavigate } from "react-router-dom"
import actions from "~actions"
import Logo from "~components/Logo"
import type { Path } from "~utils/types"
import "./Header.scss"

const TOP_LEVEL_PATHS = new Set(["/", "/backups", "/settings"])

const getSubpageInfo = (
  pathname: string,
  fallbackPath: Path
): { title: string; backLabel: string; backPath: string } => {
  if (pathname.startsWith("/session/")) {
    return {
      title: "Session Tabs",
      backLabel: "Sessions",
      backPath: "/"
    }
  }
  switch (pathname) {
    case "/additional-settings":
      return {
        title: "Window & Behavior",
        backLabel: "Settings",
        backPath: "/settings"
      }
    case "/permissions":
      return {
        title: "Permissions",
        backLabel: "Settings",
        backPath: "/settings"
      }
    case "/about-us":
      return {
        title: "About Flow",
        backLabel: "Settings",
        backPath: "/settings"
      }
    case "/donation":
      return {
        title: "Support Flow",
        backLabel: "Settings",
        backPath: "/settings"
      }
    default:
      return {
        title: "",
        backLabel: fallbackPath === "/" ? "Sessions" : "Settings",
        backPath: fallbackPath
      }
  }
}

const Header = ({ headerButtonPath = "/" }: { headerButtonPath?: Path }) => {
  const nav = useNavigate()
  const location = useLocation()
  const isTopLevel = TOP_LEVEL_PATHS.has(location.pathname)
  const subpage = getSubpageInfo(location.pathname, headerButtonPath)

  const navItems: { path: Path; label: string; icon: ReactNode }[] = [
    { path: "/", label: "Sessions", icon: <MdLayers /> },
    { path: "/backups", label: "Backups", icon: <MdHistory /> },
    { path: "/settings", label: "Settings", icon: <MdTune /> }
  ]

  return (
    <header className="popup-header">
      <div className="header-top">
        <button
          type="button"
          className="brand"
          onClick={() => nav("/")}
          title="Go to Sessions"
        >
          <span className="logo">
            <Logo />
          </span>
          <span className="title">Flow</span>
        </button>

        <button
          type="button"
          className="workspace-btn"
          title="Open Full Session Manager"
          onClick={() => actions.session.openSessionsPage()}
        >
          <MdOpenInNew />
          <span>Workspace</span>
        </button>
      </div>

      {isTopLevel ? (
        <nav className="popup-nav" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <button
                key={item.path}
                type="button"
                className={`nav-tab ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => nav(item.path)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      ) : (
        <div className="subpage-nav">
          <button
            type="button"
            className="back-link-btn"
            onClick={() => nav(subpage.backPath)}
          >
            <MdArrowBack />
            <span>{subpage.backLabel}</span>
          </button>
          {subpage.title && (
            <span className="subpage-title">{subpage.title}</span>
          )}
        </div>
      )}
    </header>
  )
}

export default Header
