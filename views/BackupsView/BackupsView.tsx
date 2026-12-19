import { useStorage } from "@plasmohq/storage/hook"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"
import {
  MdAdd,
  MdClose,
  MdDeleteOutline,
  MdDone,
  MdHistory,
  MdUploadFile
} from "react-icons/md"
import actions from "~actions"
import BackupCard from "~components/BackupCard"
import useAlertMessage from "~hooks/useAlertMessage"
import store from "~store"
import { BACKUP_NUMBER_LIMIT, INPUT_MAX_LENGTH } from "~utils/constants"
import isFirefox from "~utils/isFirefox"
import { localStore } from "~utils/storageManager"
import { StoreKeys, type Backup } from "~utils/types"
import "./BackupsView.scss"

const BackupsView = () => {
  const [backups] = useStorage<Backup[]>(
    {
      key: StoreKeys.backups,
      instance: localStore
    },
    []
  )

  const { renderAlert, showAlert } = useAlertMessage()

  const [getBackupName, setGetBackupName] = useState(false)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)
  const [backupTitleInput, setBackupTitleInput] = useState("")
  const [loadedBackupId, setLoadedBackupId] = useState("")
  const [initialAnimation, setInitialAnimation] = useState(false)

  const _createNewBackup = async () => {
    const result = await actions.backup.create({
      status: "manual",
      title: backupTitleInput.trim()
    })
    setGetBackupName(false)
    setBackupTitleInput("")

    if (!result) {
      showAlert({ text: "Backup creation failed", type: "error" })
    } else {
      showAlert({ text: "Backup created", type: "info" })
    }
  }

  const onUploadError = (msg: string) => {
    showAlert({ text: msg, type: "error" })
  }

  const uploadBackupHandler = (file?: File) => {
    if (!file) return
    actions.backup.upload(file, onUploadError, () => {
      showAlert({ text: "Backup uploaded successfully", type: "info" })
    })
  }

  const deleteAllBackupsHandler = () => {
    store.backups.removeAll()
    setConfirmDeleteAll(false)
  }

  const openUploadWindow = () => {
    const url = chrome.runtime.getURL("tabs/upload.html")
    if (chrome.windows && chrome.windows.create) {
      chrome.windows.create({
        url,
        type: "popup",
        width: 600,
        height: 280
      })
    } else {
      chrome.tabs.create({ url })
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialAnimation(true)
    }, 200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="backups-view">
      {renderAlert()}

      <div className="backups-container">
        <div className="backup-actions-card">
          {getBackupName ? (
            <div className="get-backup-title-container">
              <input
                maxLength={INPUT_MAX_LENGTH}
                autoFocus
                type="text"
                value={backupTitleInput}
                onChange={(e) => setBackupTitleInput(e.target.value)}
                name="backup-title-input"
                placeholder="Backup name (optional)..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") _createNewBackup()
                  if (e.key === "Escape") {
                    setGetBackupName(false)
                    setBackupTitleInput("")
                  }
                }}
              />
              <button
                type="button"
                className="icon-button confirm-btn"
                title="Save backup"
                onClick={_createNewBackup}
              >
                <MdDone />
              </button>
              <button
                type="button"
                className="icon-button"
                title="Cancel"
                onClick={() => {
                  setGetBackupName(false)
                  setBackupTitleInput("")
                }}
              >
                <MdClose />
              </button>
            </div>
          ) : (
            <div className="action-buttons-row">
              <button
                type="button"
                className="backup-btn primary"
                onClick={() => setGetBackupName(true)}
              >
                <MdAdd />
                <span>Create Backup</span>
              </button>

              {isFirefox() ? (
                <button
                  type="button"
                  className="backup-btn secondary"
                  onClick={openUploadWindow}
                >
                  <MdUploadFile />
                  <span>Import JSON</span>
                </button>
              ) : (
                <label htmlFor="file-input" className="backup-btn secondary">
                  <MdUploadFile />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    id="file-input"
                    accept=".json"
                    onChange={(event) =>
                      uploadBackupHandler(event.target.files?.[0])
                    }
                  />
                </label>
              )}
            </div>
          )}

          <div className="backup-meta-row">
            <span className="limit-hint">
              Keeps up to {BACKUP_NUMBER_LIMIT} recent snapshots
            </span>

            {backups.length > 0 &&
              (confirmDeleteAll ? (
                <div className="confirm-delete-all">
                  <span>Clear all?</span>
                  <button
                    type="button"
                    className="mini-btn cancel"
                    onClick={() => setConfirmDeleteAll(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="mini-btn danger"
                    onClick={deleteAllBackupsHandler}
                  >
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="delete-all-link"
                  onClick={() => setConfirmDeleteAll(true)}
                >
                  <MdDeleteOutline />
                  <span>Clear all</span>
                </button>
              ))}
          </div>
        </div>

        {backups.length === 0 ? (
          <div className="empty-backups-card">
            <div className="empty-icon" aria-hidden="true">
              <MdHistory />
            </div>
            <div className="empty-title">No backups yet</div>
            <div className="empty-desc">
              Create a snapshot anytime or import a JSON backup to restore your
              sessions.
            </div>
          </div>
        ) : (
          <div className="backups-list">
            <AnimatePresence>
              {backups.map((backup) => (
                <motion.div
                  key={backup.id}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  initial={{
                    opacity: initialAnimation ? 0 : 1,
                    height: initialAnimation ? 0 : "auto"
                  }}
                  transition={{ duration: 0.18 }}
                >
                  <BackupCard
                    backup={backup}
                    loaded={loadedBackupId === backup.id}
                    setLoadedBackupId={setLoadedBackupId}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}

export default BackupsView
