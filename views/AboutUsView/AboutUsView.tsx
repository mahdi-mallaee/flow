import { MdOpenInNew } from "react-icons/md"
import CopyButton from "~components/CopyButton"
import { EMAIL } from "~utils/constants"
import "./AboutUsView.scss"

const AboutUsView = () => {
  const version =
    typeof chrome !== "undefined" && chrome.runtime?.getManifest
      ? chrome.runtime.getManifest().version
      : ""

  return (
    <div className="settings-view about-us-view">
      <div className="items-container">
        <div className="settings-group">
          <div className="group-label">Flow Tab Manager</div>
          <div className="group-card">
            {version && (
              <div className="item">
                <div className="title">
                  <span>Version</span>
                </div>
                <span className="meta-pill">v{version}</span>
              </div>
            )}

            <div className="item">
              <div className="title">
                <span>Feedback &amp; Bug Reports</span>
                <div className="desc">
                  Found a bug or have an idea? Reach out anytime — every message
                  helps improve Flow.
                </div>
              </div>
            </div>

            <a
              className="item nav"
              href="https://github.com/mahdi-mallaee/flow/"
              target="_blank"
              rel="noreferrer"
            >
              <div className="title">
                <span>Source Code on GitHub</span>
                <div className="desc">mahdi-mallaee/flow</div>
              </div>
              <MdOpenInNew className="chevron" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="settings-group">
          <div className="group-label">Credits</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Developer</span>
              </div>
              <span className="meta-value">Mahdi Mallaee</span>
            </div>

            <div className="item">
              <div className="title">
                <span>Designer</span>
              </div>
              <span className="meta-value">Mohammad Mallaee</span>
            </div>
          </div>
        </div>

        <div className="settings-group">
          <div className="group-label">Contact</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Email</span>
                <div className="desc">{EMAIL}</div>
              </div>
              <CopyButton text={EMAIL} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutUsView
