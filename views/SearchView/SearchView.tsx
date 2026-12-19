import { useEffect, useMemo, useState, type ReactNode } from "react"
import { MdOpenInNew, MdSearchOff } from "react-icons/md"
import actions from "~actions"
import TabItem from "~components/TabItem"
import useSessions from "~hooks/useSessions"
import type { Session, Tab } from "~utils/types"
import "./SearchView.scss"

const SearchView = ({ searchQuery }: { searchQuery: string }) => {
  const sessions = useSessions()
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 120)

    return () => clearTimeout(handler)
  }, [searchQuery])

  const normalizedQuery = debouncedQuery.trim().toLowerCase()
  const rawQuery = debouncedQuery.trim()

  const highlightMatch = (text?: string): ReactNode => {
    if (!text) return null
    if (!rawQuery) return text
    const escaped = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const parts = text.split(new RegExp(`(${escaped})`, "gi"))
    return parts.map((part, i) =>
      part.toLowerCase() === normalizedQuery ? (
        <mark className="search-highlight" key={i}>
          {part}
        </mark>
      ) : (
        part
      )
    )
  }

  const matchingSessions = useMemo(() => {
    if (!normalizedQuery) return []
    return sessions.filter((s) =>
      s.title.toLowerCase().includes(normalizedQuery)
    )
  }, [normalizedQuery, sessions])

  const matchingTabsBySession = useMemo(() => {
    if (!normalizedQuery) return []
    return sessions
      .map((session) => ({
        session,
        tabs: session.tabs.filter(
          (tab) =>
            (tab.title
              ? tab.title.toLowerCase().includes(normalizedQuery)
              : false) ||
            (tab.url ? tab.url.toLowerCase().includes(normalizedQuery) : false)
        )
      }))
      .filter((entry) => entry.tabs.length > 0)
  }, [normalizedQuery, sessions])

  const sessionClickHandler = async (session: Session) => {
    if (session.isOpen && actions.window.checkId(session.windowId)) {
      await chrome.windows.update(session.windowId, { focused: true })
    } else {
      const windowId = (await chrome.windows.getCurrent()).id
      await actions.session.open(session.id, false, windowId)
    }
  }

  const tabClickHandler = async (session: Session, tab: Tab) => {
    if (session.isOpen && actions.window.checkId(tab.windowId)) {
      await chrome.windows.update(tab.windowId, { focused: true })
      await chrome.tabs.update(tab.id, { active: true })
    } else {
      const windowId = await actions.message.openSession({
        sessionId: session.id,
        exludedTabIndex: tab.index
      })
      if (actions.window.checkId(windowId)) {
        await chrome.windows.update(windowId, { focused: true })
        const tabs = await actions.window.getTabs(windowId)
        if (tabs[tab.index]) {
          await chrome.tabs.update(tabs[tab.index].id, { active: true })
        }
      }
    }
  }

  const hasResults =
    matchingSessions.length > 0 || matchingTabsBySession.length > 0

  return (
    <div className="search-view">
      {hasResults ? (
        <div className="search-items-container">
          {matchingSessions.length > 0 && (
            <div className="search-group">
              <div className="search-group-label">
                Sessions ({matchingSessions.length})
              </div>
              <div className="search-card-list">
                {matchingSessions.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    className="search-session-row"
                    onClick={() => sessionClickHandler(session)}
                  >
                    <span className={`tabs-count color-${session.colorCode}`}>
                      {session.tabs.length <= 99 ? session.tabs.length : "99+"}
                    </span>
                    <span className="session-name">
                      {highlightMatch(session.title)}
                    </span>
                    <MdOpenInNew className="open-icon" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingTabsBySession.map(({ session, tabs }) => (
            <div className="search-group" key={session.id}>
              <div className="search-group-label">
                <span className={`dot color-${session.colorCode}`} />
                <span className="label-title">{session.title}</span>
                <span className="label-count">{tabs.length}</span>
              </div>
              <div className="search-tabs">
                {tabs.map((tab) => (
                  <TabItem
                    key={tab.id}
                    tab={tab}
                    titleNode={highlightMatch(tab.title || tab.url || "Untitled Tab")}
                    urlNode={highlightMatch(tab.url)}
                    onClick={() => tabClickHandler(session, tab)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="not-found">
          <MdSearchOff className="empty-icon" aria-hidden="true" />
          <div className="empty-title">No matching sessions or tabs</div>
          <div className="empty-desc">
            Try a different title or URL keyword.
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchView
