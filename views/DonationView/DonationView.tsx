import CopyButton from "~components/CopyButton"
import "./DonationView.scss"

const WALLETS = [
  {
    name: "BNB (BSC)",
    address: "0x7b73eB5BfC2716D3551e3d5521a92Eb82F7DaC71",
    preferred: false
  },
  {
    name: "USDT (BSC)",
    address: "0x7b73eB5BfC2716D3551e3d5521a92Eb82F7DaC71",
    preferred: false
  },
  {
    name: "Ethereum (ETH)",
    address: "0x7b73eB5BfC2716D3551e3d5521a92Eb82F7DaC71",
    preferred: false
  },
  {
    name: "XRP",
    address: "rPiSeByB5DyFrQio8QMvafvV1JQ1fGGkAp",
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
