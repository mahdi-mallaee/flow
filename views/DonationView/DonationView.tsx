import CopyButton from "~components/CopyButton"
import "./DonationView.scss"

const WALLETS = [
  {
    name: "TON (TON)",
    address: "UQCCZ6f08W50b34T9HeKWEj04IRmKsOgOs29jPfpWGThM48d",
    preferred: true
  },
  {
    name: "Bitcoin (BTC)",
    address: "bc1qs57qa2urys0d8wxgjsprwa5xjqqscs8q9ek98n",
    preferred: false
  },
  {
    name: "Ethereum (ETH)",
    address: "0x1EFC03903C4ccf9E1b37622654BEFFb03299ab47",
    preferred: false
  },
  {
    name: "Litecoin (LTC)",
    address: "ltc1qskd2deamjaqv3fupap4ckv5n5zpg5j4y8q6z66",
    preferred: false
  }
]

const truncateAddress = (address: string) =>
  `${address.slice(0, 10)}...${address.slice(-6)}`

const DonationView = () => {
  return (
    <div className="settings-view donation-view">
      <div className="items-container">
        <div className="settings-group">
          <div className="group-label">Support Development</div>
          <div className="group-card">
            <div className="item">
              <div className="title">
                <span>Help Keep Flow Growing</span>
                <div className="desc">
                  Your support helps fund ongoing updates, bug fixes, and new
                  features. Currently only crypto transfers are available.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="settings-group">
          <div className="group-label">Wallet Addresses</div>
          <div className="group-card">
            {WALLETS.map((wallet) => (
              <div className="item" key={wallet.name}>
                <div className="title">
                  <div className="wallet-name-row">
                    <span>{wallet.name}</span>
                    {wallet.preferred && (
                      <span className="preferred-pill">Preferred</span>
                    )}
                  </div>
                  <div className="desc wallet-preview" title={wallet.address}>
                    {truncateAddress(wallet.address)}
                  </div>
                </div>
                <CopyButton text={wallet.address} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DonationView
