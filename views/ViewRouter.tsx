import { Route, Routes } from "react-router-dom"
import Header from "~components/Header"
import AboutUsView from "~views/AboutUsView"
import BackupsView from "~views/BackupsView"
import DonationView from "~views/DonationView"
import SettingsView from "~views/SettingsView"
import AdditionalSettingsView from "./AdditionalSettingsView"
import MainView from "./MainView/MainView"
import PermissionsView from "./PermissionsView"
import SessionDetailsView from "./SessionDetailsView"

const ViewRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<MainView />} />

      <Route
        path="/settings"
        element={
          <>
            <Header headerButtonPath="/" />
            <SettingsView />
          </>
        }
      />

      <Route
        path="/backups"
        element={
          <>
            <Header headerButtonPath="/" />
            <BackupsView />
          </>
        }
      />

      <Route
        path="/about-us"
        element={
          <>
            <Header headerButtonPath="/settings" />
            <AboutUsView />
          </>
        }
      />

      <Route
        path="/donation"
        element={
          <>
            <Header headerButtonPath="/settings" />
            <DonationView />
          </>
        }
      />

      <Route
        path="/additional-settings"
        element={
          <>
            <Header headerButtonPath="/settings" />
            <AdditionalSettingsView />
          </>
        }
      />

      <Route
        path="/permissions"
        element={
          <>
            <Header headerButtonPath="/settings" />
            <PermissionsView />
          </>
        }
      />

      <Route
        path="/session/:id"
        element={
          <>
            <Header headerButtonPath="/" />
            <SessionDetailsView />
          </>
        }
      />
    </Routes>
  )
}

export default ViewRouter
