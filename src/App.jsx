import { useEffect, useMemo, useState, useCallback, useRef } from "react";

import { computeBeeswarm } from "./utils/beeswarm";
import { computeAnchoredClassicalMds, DEFAULT_LOWER_FRACTION } from "./utils/classicalMds";
import { computeOptimalLowerFraction } from "./utils/optimizeLowerFraction";
import { loadCsv, findColumn } from "./utils/loadCsv";
import { groupByAlgorithm, countBandsByAlgorithm, createSummary } from "./utils/statistics";
import { fetchUserRate } from "./api/loadUser";
import { fetchAllUserSubmissions } from "./api/loadUserSubmissions";
import { buildSubmissionMap } from "./utils/submissions";
import { loadPeerBaselines } from "./utils/peerBaselines";

import Header from "./components/Header";
import Main from "./components/Main";
import UsageOverlay from "./components/UsageOverlay";

const USAGE_SEEN_KEY = "atcompass:usage-seen";

function shouldShowUsageOnLoad() {
  try {
    return window.localStorage.getItem(USAGE_SEEN_KEY) !== "true";
  } catch {
    return true;
  }
}

export default function App() {
  const [summaryData, setSummaryData] = useState([]);
  const [algorithmGroups, setAlgorithmGroups] = useState({});
  const [allRows, setAllRows] = useState([]);
  const [lowerFraction, setLowerFraction] = useState(DEFAULT_LOWER_FRACTION);

  // ユーザー情報
  const [username, setUsername] = useState("");
  const [rate, setRate] = useState(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState(null);
  const [submissionsMap, setSubmissionsMap] = useState(new Map());
  const [submissionsLoaded, setSubmissionsLoaded] = useState(false);
  const [peerBaselines, setPeerBaselines] = useState(null);

  // 自動最適化（都度計算）
  const [isOptimized, setIsOptimized] = useState(false);
  const [showUsageOverlay, setShowUsageOverlay] = useState(shouldShowUsageOnLoad);
  const isOptimizingRef = useRef(false);
  const optimizationGenerationRef = useRef(0);
  const userRequestRef = useRef(null);

  // 入力やユーザー情報が変わった場合、予約済みの古い計算結果を無効化する
  const invalidateOptimization = useCallback(() => {
    optimizationGenerationRef.current += 1;
    isOptimizingRef.current = false;
    setIsOptimized(false);
  }, []);

  // 最適化計算の共通処理
  const runOptimize = useCallback(() => {
    if (rate == null || !submissionsLoaded || summaryData.length === 0 || isOptimizingRef.current) {
      return;
    }

    const generation = ++optimizationGenerationRef.current;
    isOptimizingRef.current = true;
    // requestAnimationFrame でブラウザが「計算中...」を描画してから計算を開始する
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (generation !== optimizationGenerationRef.current) {
          return;
        }

        const { optimalFraction } = computeOptimalLowerFraction({
          summary: summaryData,
          groups: algorithmGroups,
          rate,
          submissionsMap,
          allRows,
        });

        if (generation !== optimizationGenerationRef.current) {
          return;
        }

        if (optimalFraction != null) {
          setLowerFraction(optimalFraction);
          setIsOptimized(true);
        }
        isOptimizingRef.current = false;
      }, 0);
    });
  }, [rate, submissionsLoaded, summaryData, algorithmGroups, submissionsMap, allRows]);

  const resetUserData = useCallback(() => {
    userRequestRef.current?.abort();
    invalidateOptimization();
    setLowerFraction(DEFAULT_LOWER_FRACTION);
    setRate(null);
    setRateLoading(false);
    setRateError(null);
    setSubmissionsMap(new Map());
    setSubmissionsLoaded(false);
  }, [invalidateOptimization]);

  const handleUsernameChange = useCallback(
    (value) => {
      resetUserData();
      setUsername(value);
    },
    [resetUserData],
  );

  const handleFetchUser = useCallback(() => {
    const trimmed = username.trim();
    if (!trimmed) return;

    resetUserData();
    const controller = new AbortController();
    userRequestRef.current = controller;
    const { signal } = controller;
    setRateLoading(true);

    fetchUserRate(trimmed, signal)
      .then((userRate) => {
        if (!signal.aborted) setRate(userRate);
      })
      .catch((error) => {
        if (!signal.aborted) setRateError(error.message);
      })
      .finally(() => {
        if (!signal.aborted) setRateLoading(false);
      });

    fetchAllUserSubmissions(trimmed, signal)
      .then((submissions) => {
        if (signal.aborted) return;
        setSubmissionsMap(buildSubmissionMap(submissions));
        setSubmissionsLoaded(true);
      })
      .catch(() => {
        if (!signal.aborted) setSubmissionsLoaded(false);
      });
  }, [resetUserData, username]);

  useEffect(() => () => userRequestRef.current?.abort(), []);

  const summary = useMemo(() => {
    if (summaryData.length === 0) {
      return [];
    }

    const mdsData = computeAnchoredClassicalMds(summaryData, algorithmGroups, lowerFraction);
    return computeBeeswarm(mdsData);
  }, [algorithmGroups, lowerFraction, summaryData]);

  const openUsageOverlay = () => {
    setShowUsageOverlay(true);
  };

  const handleCloseUsageOverlay = () => {
    setShowUsageOverlay(false);
    try {
      window.localStorage.setItem(USAGE_SEEN_KEY, "true");
    } catch {
      // ストレージが利用できない環境でも、現在の画面では閉じられるようにする。
    }
  };

  useEffect(() => {
    if (!isOptimized) runOptimize();
  }, [isOptimized, runOptimize]);

  useEffect(() => {
    if (rate == null || peerBaselines) {
      return;
    }

    const controller = new AbortController();

    loadPeerBaselines(controller.signal)
      .then(setPeerBaselines)
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });

    return () => controller.abort();
  }, [peerBaselines, rate]);

  useEffect(() => {
    async function init() {
      try {
        const rows = await loadCsv("/all_problems.csv");

        const columns = Object.keys(rows[0]);

        const algoCol = findColumn(
          columns,
          ["tag", "algorithm", "algorithm_name", "name", "アルゴリズム", "タグ"],
          "アルゴリズム名",
        );

        const diffCol = findColumn(
          columns,
          ["difficulty", "diff", "problem_difficulty", "Difficulty"],
          "difficulty",
        );

        const problemCol = ["problem_id", "id", "problem", "problem_name", "title", "url"].find(
          (column) => columns.includes(column),
        );
        const seenProblems = new Set();

        const processedRows = rows
          .filter((row) => row[algoCol] && row[diffCol] != null && row[diffCol] !== "")
          .filter((row) => {
            if (!problemCol) {
              return true;
            }

            const key = JSON.stringify([row[algoCol], row[problemCol]]);
            if (seenProblems.has(key)) {
              return false;
            }

            seenProblems.add(key);
            return true;
          })
          .map((row) => ({
            ...row,
            // all_problems.csv の difficulty は生成時点で補正済み。
            diffCalc: Number(row[diffCol]),
          }))
          .filter((row) => row.diffCalc < 2000);

        const groups = groupByAlgorithm(processedRows, algoCol);
        const bandCounts = countBandsByAlgorithm(processedRows, algoCol);

        const summaryData = createSummary(groups, bandCounts);
        setSummaryData(summaryData);
        setAlgorithmGroups(groups);
        setAllRows(processedRows);
      } catch (error) {
        console.error(error);
      }
    }

    init();
  }, []);

  return (
    <div className="app">
      <Header
        onOpenUsage={openUsageOverlay}
        username={username}
        onUsernameChange={handleUsernameChange}
        rateLoading={rateLoading}
        rateError={rateError}
        onFetchUser={handleFetchUser}
      />
      {showUsageOverlay && <UsageOverlay onClose={handleCloseUsageOverlay} />}
      <Main
        summary={summary}
        allRows={allRows}
        hasUsername={Boolean(username.trim())}
        rate={rate}
        rateLoading={rateLoading}
        submissionsMap={submissionsMap}
        submissionsLoaded={submissionsLoaded}
        peerBaselines={peerBaselines}
      />
    </div>
  );
}
