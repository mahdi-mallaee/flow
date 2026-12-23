import actions from "~actions"
import Dropdown from "~components/Dropdown"
import ToggleSwitch from "~components/ToggleSwitch"
import useAlertMessage from "~hooks/useAlertMessage"
import usePermissions from "~hooks/usePermissions"
import useSettings from "~hooks/useSettings"
import store from "~store"
import isFirefox from "~utils/isFirefox"
import type { Settings, WindowState } from "~utils/types"

const AdditionalSettingsView = () => {
  const { showAlert, renderAlert } = useAlertMessage()
  const settings = useSettings()
  const { permissions, setPermissions } = usePermissions()

  const newSessionWindowStateDropdownOptions = [
    { value: "normal", label: "Normal" },
    { value: "minimized", label: "Minimized" },
    { value: "maximized", label: "Maximized" }
  ]

  const setSettingsHandler = async (newSettings: Partial<Settings>) => {
    const result = await store.settings.set(newSettings)
    if (!result) {
      showAlert({ text: "Settings update failed", type: "error" })
    }
  }

  const handlePermissionSettingToggle = async ({
    checked,
    hasPermission,
    permissionName,
    permissionKey,
    settingKey,
    label
  }: {
    checked: boolean
    hasPermission: boolean
    permissionName: chrome.runtime.ManifestPermission
    permissionKey: "display" | "history"
    settingKey: "saveWindowsPosition" | "clearHistoryAfterSessionOpening"
    label: string
  }) => {
    if (checked && !hasPermission) {
      const granted = await chrome.permissions.request({
        permissions: [permissionName]
      })
      setPermissions({ [permissionKey]: granted })
      if (granted) {
        await setSettingsHandler({ [settingKey]: true })
      } else {
        showAlert({
          text: `${label} permission is required to enable this setting`,
          type: "info"
        })
      }
      return
    }
    await setSettingsHandler({ [settingKey]: checked })
  }

  return (
    <div className="settings-view">
      {renderAlert()}

      <div className="items-container">
        <div className="settings-group">
          <div className="group-label">Window Behavior</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Window Size</span>
                <div className="desc">Default state when opening sessions</div>
              </div>
              <Dropdown
                value={settings.newSessionWindowState}
                options={newSessionWindowStateDropdownOptions}
                onChange={(option: WindowState) =>
                  setSettingsHandler({ newSessionWindowState: option })
                }
              />
            </div>

            <div className="item">
              <div className="title">
                <span>Create in Current Window</span>
                <div className="desc">
                  Reuse the active window when creating a new session
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="Create in Current Window"
                checked={settings.createSessionInCurrentWindow}
                onChange={(checked) =>
                  setSettingsHandler({ createSessionInCurrentWindow: checked })
                }
              />
            </div>

            <div className="item">
              <div className="title">
                <span>Delete Empty Tabs</span>
                <div className="desc">
                  Remove blank new tabs when restoring a session
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="Delete Empty Tabs"
                checked={settings.deleteNewTabsWhenOpeningSession}
                onChange={(checked) =>
                  setSettingsHandler({
                    deleteNewTabsWhenOpeningSession: checked
                  })
                }
              />
            </div>

            {!isFirefox() && (
              <div className="item">
                <div className="title">
                  <span>Save Window Positions</span>
                  <div
                    className={`desc ${!permissions.display ? "action-hint" : ""}`}
                  >
                    {permissions.display
                      ? "Restore window size and screen coordinates"
                      : "Click to grant Display permission"}
                  </div>
                </div>
                <ToggleSwitch
                  ariaLabel="Save Window Positions"
                  checked={settings.saveWindowsPosition && permissions.display}
                  onChange={(checked) =>
                    handlePermissionSettingToggle({
                      checked,
                      hasPermission: permissions.display,
                      permissionName:
                        "system.display" as chrome.runtime.ManifestPermission,
                      permissionKey: "display",
                      settingKey: "saveWindowsPosition",
                      label: "Display"
                    })
                  }
                />
              </div>
            )}
          </div>
        </div>

        <div className="settings-group">
          <div className="group-label">Safety &amp; Toolbar</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Show Session Badge</span>
                <div className="desc">
                  Shows the session initial on the extension icon
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="Show Session Badge"
                checked={settings.showSessionBadge}
                onChange={async (checked) => {
                  if (checked) {
                    const currentWindow = await chrome.windows.getCurrent()
                    actions.window.setBadgeColors({
                      windowId: currentWindow.id
                    })
                  } else {
                    chrome.action.setBadgeText({ text: "" })
                  }
                  setSettingsHandler({ showSessionBadge: checked })
                }}
              />
            </div>

            <div className="item">
              <div className="title">
                <span>Backup Before Delete</span>
                <div className="desc">
                  Automatically snapshot before deleting a session
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="Backup Before Delete"
                checked={settings.createBackupBeforeSessionDelete}
                onChange={(checked) =>
                  setSettingsHandler({
                    createBackupBeforeSessionDelete: checked
                  })
                }
              />
            </div>

            <div className="item">
              <div className="title">
                <span>Clear History After Open</span>
                <div
                  className={`desc ${!permissions.history ? "action-hint" : ""}`}
                >
                  {permissions.history
                    ? "Avoid duplicate history entries when opening sessions"
                    : "Click to grant History permission"}
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="Clear History After Open"
                checked={
                  settings.clearHistoryAfterSessionOpening && permissions.history
                }
                onChange={(checked) =>
                  handlePermissionSettingToggle({
                    checked,
                    hasPermission: permissions.history,
                    permissionName:
                      "history" as chrome.runtime.ManifestPermission,
                    permissionKey: "history",
                    settingKey: "clearHistoryAfterSessionOpening",
                    label: "History"
                  })
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdditionalSettingsView
