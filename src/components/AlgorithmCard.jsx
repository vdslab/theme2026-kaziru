import { useState } from "react";
import DiffCircle from "./DiffCircle/DiffCircle";
import OptionCheckbox from "./OptionCheckbox";
import { getDiffColor } from "../utils/diffColors";

export default function AlgorithmCard({
  algo,
  problems,
  submissionsMap,
  submissionsLoaded,
  usernameHint,
}) {
  const [hideAccepted, setHideAccepted] = useState(false);

  const getProblemStatusClass = (problemId) => {
    const status = submissionsMap.get(problemId);
    if (status === true) return "problem-item--ac";
    if (status === false) return "problem-item--wa";
    return "";
  };

  if (!algo) {
    return (
      <div className="legend">
        <div className="legend-title">選択したアルゴリズム</div>
        <div className="selected-algo-card">
          <div className="selected-algo-info">
            <div className="selected-algo-header">
              <div className="selected-algo-name">---</div>
            </div>
            <div className="selected-algo-stats">
              <div className="stat-row">
                <span className="stat-label">問題数</span>
                <span className="stat-value">---</span>
              </div>
            </div>
          </div>
          <div className="problems-list">
            <div className="problems-list-title">問題一覧</div>
            <div className="problems-list--empty">ノード（アルゴリズム）を選択してください</div>
          </div>
        </div>
      </div>
    );
  }

  const shouldHideAccepted = submissionsLoaded && hideAccepted;
  const visibleProblems = shouldHideAccepted
    ? problems.filter((problem) => submissionsMap.get(problem.problem_id) !== true)
    : problems;

  return (
    <div className="legend">
      <div className="legend-title">選択したアルゴリズム</div>
      <div className="selected-algo-card">
        <div className="selected-algo-info">
          <div className="selected-algo-header">
            <div className="selected-algo-name">{algo.algo}</div>
          </div>
          <div className="selected-algo-stats">
            <div className="stat-row">
              <span className="stat-label">問題数</span>
              <span className="stat-value">{algo.n} 問</span>
            </div>
          </div>
        </div>
        <div className="problems-list">
          <div className="problems-list-title">
            問題一覧
            <OptionCheckbox
              checked={shouldHideAccepted}
              disabled={!submissionsLoaded}
              disabledHint={usernameHint}
              onChange={setHideAccepted}
            >
              AC済を非表示
            </OptionCheckbox>
          </div>
          {visibleProblems.length === 0 && (
            <div className="problems-list--empty">表示する問題がありません</div>
          )}
          {visibleProblems.map((problem) => (
            <a
              key={problem.problem_id}
              href={problem.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`problem-item ${getProblemStatusClass(problem.problem_id)}`}
            >
              <DiffCircle difficulty={problem.difficulty} diffBand={problem.diff_band} />
              <span className="problem-id" style={{ color: getDiffColor(problem.diff_band) }}>
                {problem.problem_id}
              </span>
              <span className="problem-title" style={{ color: getDiffColor(problem.diff_band) }}>
                {problem.title}
              </span>
              <svg
                className="problem-link-icon"
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 3h6v6" />
                <path d="M10 14 21 3" />
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
