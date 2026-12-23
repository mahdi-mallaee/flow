import { MdArrowBack, MdHistory, MdOpenInNew, MdTune } from "react-icons/md"
import { useLocation, useNavigate } from "react-router-dom"
import actions from "~actions"
import Logo from "~components/Logo"
import type { Path } from "~utils/types"
import "./Header.scss"

const getSubpageInfo = (
  pathname: string,
  fallbackPath: Path
): { title: string; backPath: string } => {
  if (pathname.startsWith("/session/")) {
    return { title: "Session Tabs", backPath: "/" }
  }
  switch (pathname) {
    case "/backups":
      return { title: "Backups", backPath: "/" }
    case "/settings":
      return { title: "Settings", backPath: "/" }
    case "/additional-settings":
      return { title: "Window & Behavior", backPath: "/settings" }
    case "/permissions":
      return { title: "Permissions", backPath: "/settings" }
    case "/about-us":
      return { title: "About Flow", backPath: "/settings" }
    case "/donation":
      return { title: "Support Flow", backPath: "/settings" }
    default:
      return { title: "", backPath: fallbackPath }
  }
}

const Header = ({ headerButtonPath = "/" }: { headerButtonPath?: Path }) => {
  const nav = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === "/"
  const subpage = getSubpageInfo(location.pathname, headerButtonPath)

  return (
    <header className="popup-header">
      {isHome ? (
        <>
          <button
            type="button"
            className="brand"
            onClick={() => nav("/")}
            title="Flow - Tab Manager"
          >
            <span className="logo">
              <Logo />
            </span>
            <span className="title">Flow</span>
          </button>

          <div className="header-actions">
            <button
              type="button"
              className="workspace-btn"
              title="Open Full Session Manager"
              onClick={() => actions.session.openSessionsPage()}
            >
              <MdOpenInNew />
              <span>Workspace</span>
            </button>
            <button
              type="button"
              className="icon-button"
              title="Backups"
              aria-label="Backups"
              onClick={() => nav("/backups")}
            >
              <MdHistory />
            </button>
            <button
              type="button"
              className="icon-button"
              title="Settings"
              aria-label="Settings"
              onClick={() => nav("/settings")}
            >
              <MdTune />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="subpage-left">
            <button
              type="button"
              className="icon-button back-btn"
              title="Back"
              aria-label="Back"
              onClick={() => nav(subpage.backPath)}
            >
              <MdArrowBack />
            </button>
            {subpage.title && (
              <span className="subpage-title">{subpage.title}</span>
            )}
          </div>

          <button
            type="button"
            className="icon-button"
            title="Open Full Session Manager"
            aria-label="Open Full Session Manager"
            onClick={() => actions.session.openSessionsPage()}
          >
            <MdOpenInNew />
          </button>
        </>
      )}
    </header>
  )
}

export default Header
