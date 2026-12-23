import { useState } from "react"
import { BiWindowOpen } from "react-icons/bi"
import { FaArrowRightToBracket } from "react-icons/fa6"
import { MdClose, MdDelete, MdOpenInNew, MdPublic } from "react-icons/md"
import { useParams } from "react-router-dom"
import actions from "~actions"
import TabItem from "~components/TabItem"
import useSessions from "~hooks/useSessions"
import store from "~store"
import type { Tab } from "~utils/types"
import "./SessionDetailsView.scss"

const SessionDetailsView = () => {
  const { id } = useParams()
  const sessions = useSessions()
  const selectedSession = sessions?.find((s) => s.id === id)
  const [selectedTabIds, setSelectedTabIds] = useState<number[]>([])
  const [moveToSession, setMoveToSession] = useState(false)

  const handleOpenTab = async (tab: Tab) => {
    if (!selectedSession) return
    if (selectedSession.isOpen && actions.window.checkId(selectedSession.windowId)) {
      await chrome.windows.update(selectedSession.windowId, { focused: true })
      if (tab.id > 0) {
        await chrome.tabs.update(tab.id, { active: true })
      }
    } else {
      await actions.session.open(selectedSession.id, false, undefined, tab.index)
    }
  }

  const toggleSelectTab = (tabId: number) => {
    setSelectedTabIds((current) =>
      current.includes(tabId)
        ? current.filter((existingId) => existingId !== tabId)
        : [...current, tabId]
    )
  }

  const otherSessions = sessions.filter((s) => s.id !== selectedSession?.id)

  return (
    <div className="session-details-view">
      {selectedSession && (
        <div className="session-details-header">
          <span className={`tabs-count color-${selectedSession.colorCode}`}>
            {selectedSession.tabs.length <= 99
              ? selectedSession.tabs.length
              : "99+"}
          </span>
          <div className="header-meta">
            <div className="header-title" title={selectedSession.title}>
              {selectedSession.title}
            </div>
            <div className="header-sub">
              {selectedSession.tabs.length}{" "}
              {selectedSession.tabs.length === 1 ? "tab" : "tabs"} · Click a tab
              to open
            </div>
          </div>
          <button
            type="button"
            className="workspace-mini-btn"
            title="Open in Full Session Manager"
            onClick={() =>
              actions.session.openSessionsPage({
                sessionId: selectedSession.id
              })
            }
          >
            <MdOpenInNew />
            <span>Manage</span>
          </button>
        </div>
      )}

      {moveToSession ? (
        <div className="move-session-panel">
          <div className="panel-label">Move selected tabs to:</div>
          <div className="move-session-list">
            {otherSessions.map((s) => (
              <button
                key={s.id}
                type="button"
                className="move-session-row"
                onClick={async () => {
                  if (selectedSession && s.id !== selectedSession.id) {
                    const movingTabs = selectedSession.tabs.filter((t) =>
                      selectedTabIds.includes(t.id)
                    )
                    await actions.session.moveTabs({
                      sourceSession: selectedSession,
                      targetSession: s,
                      tabs: movingTabs
                    })
                    setSelectedTabIds([])
                    setMoveToSession(false)
                  }
                }}
              >
                <span className={`tabs-count color-${s.colorCode}`}>
                  {s.tabs.length}
                </span>
                <span className="title">{s.title}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="details-scroll-area">
          {selectedSession && selectedSession.tabs.length > 0 ? (
            <div className="tabs-list-card">
              {selectedSession.tabs.map((t) => (
                <TabItem
                  key={t.id}
                  tab={t}
                  selected={selectedTabIds.includes(t.id)}
                  onToggleSelect={() => toggleSelectTab(t.id)}
                  onClick={() => handleOpenTab(t)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-details">
              <MdPublic className="empty-icon" aria-hidden="true" />
              <div className="empty-title">No tabs in this session</div>
              <div className="empty-desc">
                Open this session window to start adding tabs.
              </div>
            </div>
          )}
        </div>
      )}

      {selectedTabIds.length > 0 && selectedSession && (
        <div className="tab-actions">
          <button
            type="button"
            className="select-action"
            onClick={() => {
              if (moveToSession) return
              if (selectedTabIds.length < selectedSession.tabs.length) {
                setSelectedTabIds(selectedSession.tabs.map((t) => t.id))
              } else {
                setSelectedTabIds([])
              }
            }}
          >
            {selectedTabIds.length} of {selectedSession.tabs.length} selected
          </button>

          <div className="action-buttons-container">
            {!moveToSession && (
              <>
                <button
                  type="button"
                  className="icon-button"
                  title="Open selected tabs"
                  onClick={async () => {
                    const settings = await store.settings.getAll()
                    if (settings.openSessionInCurrentWindow) {
                      await Promise.all(
                        selectedTabIds.map(async (tabId) => {
                          const tab = selectedSession.tabs.find(
                            (t) => t.id === tabId
                          )
                          if (tab) {
                            await chrome.tabs.create({
                              url: tab.url,
                              active: false
                            })
                          }
                        })
                      )
                    } else {
                      const windowId = await actions.window.create()
                      if (actions.window.checkId(windowId)) {
                        await actions.window.update(
                          windowId,
                          selectedSession.tabs.filter((t) =>
                            selectedTabIds.includes(t.id)
                          ),
                          []
                        )
                      }
                    }
                    setSelectedTabIds([])
                  }}
                >
                  <BiWindowOpen />
                </button>

                <button
                  type="button"
                  className="icon-button danger"
                  title="Delete selected tabs"
                  onClick={async () => {
                    if (!selectedSession.isOpen) {
                      const newTabs = selectedSession.tabs.filter(
                        (t) => !selectedTabIds.includes(t.id)
                      )
                      await store.sessions.setTabs(selectedSession.id, newTabs)
                      setSelectedTabIds([])
                    } else {
                      await chrome.tabs.remove(selectedTabIds)
                      setSelectedTabIds([])
                    }
                  }}
                >
                  <MdDelete />
                </button>
              </>
            )}

            <button
              type="button"
              className="icon-button"
              title={moveToSession ? "Cancel move" : "Move to another session"}
              disabled={!moveToSession && otherSessions.length === 0}
              onClick={() => setMoveToSession((prev) => !prev)}
            >
              {moveToSession ? <MdClose /> : <FaArrowRightToBracket />}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default SessionDetailsView
