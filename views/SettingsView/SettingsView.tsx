import { MdChevronRight, MdFavoriteBorder } from "react-icons/md"
import { useNavigate } from "react-router-dom"
import actions from "~actions"
import Dropdown from "~components/Dropdown"
import ToggleSwitch from "~components/ToggleSwitch"
import useAlertMessage from "~hooks/useAlertMessage"
import useSettings from "~hooks/useSettings"
import store from "~store"
import {
  DefaultAction,
  Theme,
  type BackupIntervalTime,
  type Settings
} from "~utils/types"
import "./SettingsView.scss"

const THEME_LABELS: Record<Theme, string> = {
  [Theme.osDefault]: "System",
  [Theme.light]: "Light",
  [Theme.dark]: "Dark",
  [Theme.deepBlue]: "Deep Blue",
  [Theme.magicalPurple]: "Purple"
}

const SettingsView = () => {
  const settings = useSettings()
  const nav = useNavigate()
  const { showAlert, renderAlert } = useAlertMessage()

  const autoBackupsIntervalDropdownOptions = [
    { value: "0", label: "Never" },
    { value: "10", label: "10 min" },
    { value: "30", label: "30 min" },
    { value: "60", label: "1 hour" },
    { value: "120", label: "2 hours" }
  ]

  const themeOptions = Object.values(Theme).map((value) => ({
    label: THEME_LABELS[value] || value,
    value
  }))

  const defaultActionOptions = [
    { value: DefaultAction.popup, label: "Popup" },
    { value: DefaultAction.sessionManager, label: "Workspace" },
    ...(chrome.sidePanel
      ? [{ value: DefaultAction.sidepanel, label: "Side Panel" }]
      : [])
  ]

  const setSettingsHandler = async (newSettings: Partial<Settings>) => {
    const result = await store.settings.set(newSettings)
    if (!result) {
      showAlert({ text: "Settings update failed", type: "error" })
    }
  }

  const defaultActionHandler = async (option: DefaultAction) => {
    await setSettingsHandler({ defaultAction: option })
    await actions.background.syncActionBehavior()

    const windowId = (await chrome.windows.getCurrent()).id || -1
    if (chrome.sidePanel && option === DefaultAction.sidepanel) {
      try {
        await chrome.sidePanel.open({ windowId })
      } catch {
        // ignore if not supported in current context
      }
    }
  }

  const resetSettingsHandler = async () => {
    await store.settings.reset()
    await actions.background.syncActionBehavior()
    showAlert({ text: "Settings reset to defaults", type: "info" })
  }

  return (
    <div className="settings-view">
      {renderAlert()}

      <div className="items-container">
        <div className="settings-group">
          <div className="group-label">Appearance &amp; Action</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Theme</span>
                <div className="desc">Choose your preferred color palette</div>
              </div>
              <Dropdown
                value={settings.theme}
                options={themeOptions}
                onChange={(option: Theme) =>
                  setSettingsHandler({ theme: option })
                }
              />
            </div>

            <div className="item">
              <div className="title">
                <span>Toolbar Click Action</span>
                <div className="desc">
                  What opens when you click the Flow icon
                </div>
              </div>
              <Dropdown
                value={settings.defaultAction}
                options={defaultActionOptions}
                onChange={defaultActionHandler}
              />
            </div>
          </div>
        </div>

        <div className="settings-group">
          <div className="group-label">Automation &amp; Modes</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Auto-Backup Interval</span>
                <div className="desc">
                  Periodically snapshots all sessions locally
                </div>
              </div>
              <Dropdown
                value={settings.autoBackupsInterval}
                options={autoBackupsIntervalDropdownOptions}
                onChange={(option: BackupIntervalTime) => {
                  setSettingsHandler({ autoBackupsInterval: option }).then(
                    () => {
                      actions.backup.runInterval()
                    }
                  )
                }}
              />
            </div>

            <div className="item">
              <div className="title">
                <span>Zen Mode</span>
                <div className="desc">Open sessions in the current window</div>
              </div>
              <ToggleSwitch
                ariaLabel="Zen Mode"
                checked={settings.openSessionInCurrentWindow}
                onChange={(checked) => {
                  setSettingsHandler({ openSessionInCurrentWindow: checked })
                }}
              />
            </div>
          </div>
        </div>

        <div className="settings-group">
          <div className="group-label">More</div>
          <div className="group-card">
            <button
              type="button"
              className="item nav"
              onClick={() => nav("/additional-settings")}
            >
              <div className="title">
                <span>Window &amp; Behavior</span>
                <div className="desc">
                  Window size, badge, delete backups, history
                </div>
              </div>
              <MdChevronRight className="chevron" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="item nav"
              onClick={() => nav("/backups")}
            >
              <div className="title">
                <span>Backups</span>
                <div className="desc">
                  Create, restore, upload, or download snapshots
                </div>
              </div>
              <MdChevronRight className="chevron" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="item nav"
              onClick={() => nav("/permissions")}
            >
              <div className="title">
                <span>Permissions</span>
                <div className="desc">Manage optional browser permissions</div>
              </div>
              <MdChevronRight className="chevron" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="item nav"
              onClick={() => actions.session.openOnboardingPage()}
            >
              <div className="title">
                <span>Getting Started Guide</span>
                <div className="desc">
                  Replay the onboarding wizard &amp; quick tour
                </div>
              </div>
              <MdChevronRight className="chevron" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="item nav"
              onClick={() => nav("/about-us")}
            >
              <div className="title">
                <span>About Flow</span>
              </div>
              <MdChevronRight className="chevron" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="item nav"
              onClick={() => nav("/donation")}
            >
              <MdFavoriteBorder className="heart-icon" aria-hidden="true" />
              <div className="title">
                <span>Support Flow</span>
              </div>
              <MdChevronRight className="chevron" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="settings-group">
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Reset Settings</span>
                <div className="desc">Restore all preferences to defaults</div>
              </div>
              <button
                type="button"
                className="reset-button"
                onClick={resetSettingsHandler}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsView
