import ToggleSwitch from "~components/ToggleSwitch"
import usePermissions from "~hooks/usePermissions"
import isFirefox from "~utils/isFirefox"

const PermissionsView = () => {
  const { permissions, setPermissions } = usePermissions()

  const handlePermissionToggle = async (
    permission: string,
    checked: boolean,
    key?: string
  ) => {
    if (checked) {
      const granted = await chrome.permissions.request({
        permissions: [permission as chrome.runtime.ManifestPermission]
      })
      setPermissions({ [key || permission]: granted })
    } else {
      await chrome.permissions.remove({
        permissions: [permission as chrome.runtime.ManifestPermission]
      })
      setPermissions({ [key || permission]: false })
    }
  }

  return (
    <div className="settings-view">
      <div className="items-container">
        <div className="settings-group">
          <div className="group-label">Optional Browser Permissions</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Downloads</span>
                <div className="desc">
                  Required for exporting local backup files
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="Downloads permission"
                checked={permissions.downloads}
                onChange={(checked) =>
                  handlePermissionToggle("downloads", checked)
                }
              />
            </div>

            <div className="item">
              <div className="title">
                <span>History</span>
                <div className="desc">
                  Required for clearing duplicate history when opening sessions
                </div>
              </div>
              <ToggleSwitch
                ariaLabel="History permission"
                checked={permissions.history}
                onChange={(checked) =>
                  handlePermissionToggle("history", checked)
                }
              />
            </div>

            {!isFirefox() && (
              <div className="item">
                <div className="title">
                  <span>Display</span>
                  <div className="desc">
                    Required for saving and restoring window positions
                  </div>
                </div>
                <ToggleSwitch
                  ariaLabel="Display permission"
                  checked={permissions.display}
                  onChange={(checked) =>
                    handlePermissionToggle(
                      "system.display",
                      checked,
                      "display"
                    )
                  }
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PermissionsView
