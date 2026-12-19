export async function fetchUserRate(username, signal) {
  const url = `/api/atcoder/users/${encodeURIComponent(username)}/history/json?contestType=algo/json`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Failed to fetch user data: ${res.status}`);
  }
  const data = await res.json();
  if (!data.length) {
    throw new Error("ユーザーが見つかりません");
  }
  const latest = data[data.length - 1];
  return latest.NewRating;
}
