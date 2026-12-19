import OptionCheckbox from "./OptionCheckbox";
import HoverHint from "./HoverHint";

export default function ControlPannel({
  showCurrentRate,
  onShowCurrentRateChange,
  showProgressRing,
  onShowProgressRingChange,
  showPeerProgressRing,
  onShowPeerProgressRingChange,
  showLabels,
  onShowLabelsChange,
  peerStatistic,
  onPeerStatisticChange,
  hasRate,
  hasPeerProgress,
  submissionsLoaded,
  usernameHint,
}) {
  const peerStatisticHint = showPeerProgressRing ? undefined : usernameHint;

  return (
    <div className="control-pannel">
      <div className="top-controls">
        <div className="top-controls-tools">
          <div className="display-options display-options--inline">
            <div className="checkboxes">
              <OptionCheckbox
                checked={showCurrentRate}
                disabled={!hasRate}
                disabledHint={usernameHint}
                onChange={onShowCurrentRateChange}
              >
                現在レート線
              </OptionCheckbox>
              <OptionCheckbox
                checked={showProgressRing}
                disabled={!submissionsLoaded}
                disabledHint={usernameHint}
                onChange={onShowProgressRingChange}
              >
                AC状況
              </OptionCheckbox>
              <OptionCheckbox
                checked={showPeerProgressRing}
                disabled={!hasPeerProgress}
                disabledHint={usernameHint}
                onChange={onShowPeerProgressRingChange}
              >
                同レート帯リング
              </OptionCheckbox>
              <OptionCheckbox checked={showLabels} onChange={onShowLabelsChange}>
                ラベル
              </OptionCheckbox>
            </div>
            <HoverHint message={peerStatisticHint}>
              <div
                className={`peer-statistic-control${
                  showPeerProgressRing ? "" : " peer-statistic-control--disabled"
                }`}
                role="radiogroup"
                aria-label="同レート帯リングの集計方法"
                aria-description={peerStatisticHint}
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
            </HoverHint>
          </div>
        </div>
      </div>
    </div>
  );
}
