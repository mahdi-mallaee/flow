import { useEffect, useRef, useState } from "react"
import { MdClose, MdSearch } from "react-icons/md"
import Header from "~components/Header"
import SearchView from "~views/SearchView"
import SessionsContainer from "~views/SessionsContainer"
import UnsavedWindowsContainer from "~views/UnsavedWindowsContainer"
import "./MainView.scss"

export default function MainView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null)
  const [highlightedSessionId, setHighlightedSessionId] = useState<
    string | null
  >(null)
  const highlightTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  const handleSessionSaved = (sessionId: string) => {
    setRenamingSessionId(sessionId)
    setHighlightedSessionId(sessionId)
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current)
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedSessionId(null)
      highlightTimerRef.current = null
    }, 1800)
  }

  return (
    <div className="main-tab-view">
      <Header headerButtonPath="/settings" />

      <div className="popup-searchbar">
        <MdSearch className="search-icon" aria-hidden="true" />
        <input
          type="text"
          value={searchQuery}
          placeholder="Search sessions & tabs..."
          aria-label="Search sessions and tabs"
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && searchQuery) {
              setSearchQuery("")
            }
          }}
        />
        {searchQuery && (
          <button
            type="button"
            className="clear-search-btn"
            title="Clear search"
            aria-label="Clear search"
            onClick={() => setSearchQuery("")}
          >
            <MdClose />
          </button>
        )}
      </div>

      {searchQuery.trim() ? (
        <SearchView searchQuery={searchQuery} />
      ) : (
        <>
          <div className="main-scroll-body">
            <SessionsContainer
              autoRenameSessionId={renamingSessionId}
              onAutoRenameHandled={() => setRenamingSessionId(null)}
              highlightedSessionId={highlightedSessionId}
            />
          </div>
          <UnsavedWindowsContainer onSessionSaved={handleSessionSaved} />
        </>
      )}
    </div>
  )
}
