import { MdDeleteOutline, MdDownload } from "react-icons/md"
import actions from "~actions"
import useAlertMessage from "~hooks/useAlertMessage"
import store from "~store"
import type { Backup } from "~utils/types"
import "./BackupCard.scss"

const BackupCard = ({
  backup,
  loaded,
  setLoadedBackupId
}: {
  backup: Backup
  loaded: boolean
  setLoadedBackupId: React.Dispatch<React.SetStateAction<string>>
}) => {
  const { showAlert, renderAlert } = useAlertMessage()

  const removeBackup = async (id: string) => {
    const result = await store.backups.remove(id)
    if (!result) {
      showAlert({ text: "Backup removal failed", type: "error" })
    }
  }

  const _loadBackup = async (id: string) => {
    const result = await actions.backup.load(id)
    if (!result) {
      showAlert({ text: "Backup loading failed", type: "error" })
      return
    }
    setLoadedBackupId(backup.id)
  }

  const downloadBackupHandler = async (targetBackup: Backup) => {
    if (await chrome.permissions.request({ permissions: ["downloads"] })) {
      const result = await actions.backup.download(targetBackup)
      if (!result) {
        showAlert({ text: "Backup download failed", type: "error" })
      }
    } else {
      showAlert({ text: "Download permission is not granted", type: "error" })
    }
  }

  return (
    <div className="backup-card">
      {renderAlert()}
      <div className="details">
        <div className="title" title={backup.title}>
          {backup.title}
        </div>
        <div className="meta-row">
          <span className="status-pill">{backup.status}</span>
          <span className="date">{backup.date}</span>
        </div>
        {backup.relatedItem && (
          <div className="related-item">
            {backup.relatedItem.type === "session" ? "Session" : "Backup"}:{" "}
            {backup.relatedItem.title}
          </div>
        )}
      </div>
      <div className="buttons">
        <button
          type="button"
          className={loaded ? "load-backup loaded" : "load-backup"}
          onClick={() => _loadBackup(backup.id)}
        >
          {loaded ? "Loaded" : "Restore"}
        </button>
        <button
          type="button"
          className="icon-button"
          title="Download backup"
          onClick={() => downloadBackupHandler(backup)}
        >
          <MdDownload />
        </button>
        <button
          type="button"
          className="icon-button danger"
          title="Delete backup"
          onClick={() => removeBackup(backup.id)}
        >
          <MdDeleteOutline />
        </button>
      </div>
    </div>
  )
}

export default BackupCard
