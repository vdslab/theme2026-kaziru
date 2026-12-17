export default function ControlPannel({
  showCurrentRate,
  onShowCurrentRateChange,
  showProgressRing,
  onShowProgressRingChange,
  showPeerProgressRing,
  onShowPeerProgressRingChange,
  hideAccepted,
  onHideAcceptedChange,
  showLabels,
  onShowLabelsChange,
  peerStatistic,
  onPeerStatisticChange,
  hasRate,
  hasPeerProgress,
  submissionsLoaded,
}) {
  return (
    <div className="control-pannel">
      <div className="top-controls">
        <div className="top-controls-tools">
          <div className="display-options display-options--inline">
            <div className="checkboxes">
              <label>
                <input
                  type="checkbox"
                  checked={showCurrentRate}
                  disabled={!hasRate}
                  onChange={(e) => onShowCurrentRateChange(e.target.checked)}
                />
                <span>現在レート線</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={showProgressRing}
                  disabled={!submissionsLoaded}
                  onChange={(e) => onShowProgressRingChange(e.target.checked)}
                />
                <span>AC状況</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={hideAccepted}
                  disabled={!submissionsLoaded}
                  onChange={(e) => onHideAcceptedChange(e.target.checked)}
                />
                <span>AC済を非表示</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={showPeerProgressRing}
                  disabled={!hasPeerProgress}
                  onChange={(e) => onShowPeerProgressRingChange(e.target.checked)}
                />
                <span>同レート帯リング</span>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={showLabels}
                  onChange={(e) => onShowLabelsChange(e.target.checked)}
                />
                <span>ラベル</span>
              </label>
            </div>
            <div
              className={`peer-statistic-control${
                showPeerProgressRing ? "" : " peer-statistic-control--disabled"
              }`}
              role="radiogroup"
              aria-label="同レート帯リングの集計方法"
            >
              <span className="peer-statistic-control-label">外周</span>
              <div className="peer-statistic-toggle">
                <label>
                  <input
                    type="radio"
                    name="peer-statistic"
                    value="mean"
                    checked={peerStatistic === "mean"}
                    disabled={!showPeerProgressRing}
                    onChange={(e) => onPeerStatisticChange(e.target.value)}
                  />
                  <span>平均</span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="peer-statistic"
                    value="median"
                    checked={peerStatistic === "median"}
                    disabled={!showPeerProgressRing}
                    onChange={(e) => onPeerStatisticChange(e.target.value)}
                  />
                  <span>中央値</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
