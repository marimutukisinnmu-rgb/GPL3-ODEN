(() => {
  "use strict";

  const ingredients = [
    "大根", "たまご", "こんにゃく", "ちくわ", "はんぺん",
    "餅巾着", "じゃがいも", "厚揚げ", "牛すじ", "ロールキャベツ",
    "トマト", "ウインナー", "ロール白菜", "しらたき", "ちくわぶ",
    "タピオカ", "昆布", "さつま揚げ", "ごぼう天", "つみれ", "がんもどき", "白菜"
  ];

  const button = document.querySelector("#pick-button");
  const result = document.querySelector("#pick-result");

  if (button && result) {
    let previousIndex = -1;

    button.addEventListener("click", () => {
      let index = Math.floor(Math.random() * ingredients.length);

      // 連続で同じ具材が出ないようにする
      if (ingredients.length > 1 && index === previousIndex) {
        index = (index + 1 + Math.floor(Math.random() * (ingredients.length - 1))) % ingredients.length;
      }

      previousIndex = index;
      result.textContent = "今日の候補は……「" + ingredients[index] + "」！！ 🍢";
      button.textContent = "もう一回まわす！ 🎲";
    });
  }

  // GitHub Issuesを取得して、おでん評議会の審議状況を表示する
  const issueList = document.querySelector("#issue-list");
  const issueTotal = document.querySelector("#issue-total");
  const issueOpen = document.querySelector("#issue-open");
  const issueClosed = document.querySelector("#issue-closed");
  const issueUpdated = document.querySelector("#issue-updated");
  const repository = "marimutukisinnmu-rgb/GPL3-ODEN";

  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function summarizeIssue(body) {
    const lines = String(body || "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const useful = lines.filter(line => !/^#{1,6}\s/.test(line));
    const text = useful.join(" ").replace(/\s+/g, " ");
    return text.slice(0, 210) + (text.length > 210 ? "…" : "") || "説明はまだありません。";
  }

  function renderIssues(issues) {
    const openCount = issues.filter(issue => issue.state === "open").length;
    const closedCount = issues.filter(issue => issue.state === "closed").length;

    if (issueTotal) issueTotal.textContent = String(issues.length);
    if (issueOpen) issueOpen.textContent = String(openCount);
    if (issueClosed) issueClosed.textContent = String(closedCount);

    if (!issueList) return;
    if (!issues.length) {
      issueList.innerHTML = '<div class="issue-empty">現在、評議会に提出された議題はありません。</div>';
      return;
    }

    issueList.innerHTML = issues.map(issue => {
      const isOpen = issue.state === "open";
      const stateLabel = isOpen ? "審議中" : "判定済み";
      const updated = new Date(issue.updated_at).toLocaleDateString("ja-JP");
      const title = escapeText(issue.title);
      const excerpt = escapeText(summarizeIssue(issue.body));
      const url = escapeText(issue.html_url);
      return `
        <article class="issue-card">
          <div class="issue-card-top">
            <span class="issue-number">ISSUE #${issue.number}</span>
            <span class="issue-state ${isOpen ? "" : "closed"}">${stateLabel}</span>
          </div>
          <h3><a href="${url}" target="_blank" rel="noreferrer">${title}</a></h3>
          <p class="issue-excerpt">${excerpt}</p>
          <div class="issue-card-footer">
            <span>更新：${updated}</span>
            <a href="${url}" target="_blank" rel="noreferrer">議事録を読む ↗</a>
          </div>
        </article>`;
    }).join("");
  }

  async function loadCouncilIssues() {
    if (!issueList) return;

    try {
      const response = await fetch(
        `https://api.github.com/repos/${repository}/issues?state=all&per_page=50&sort=updated&direction=desc`,
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (!response.ok) throw new Error("GitHub API returned " + response.status);

      const data = await response.json();
      // GitHubのIssues APIにはPull Requestも含まれるため除外する
      const issues = data.filter(item => !item.pull_request);
      renderIssues(issues);

      if (issueUpdated) {
        issueUpdated.textContent = "GitHub Issuesから取得 · 最終取得：" +
          new Date().toLocaleString("ja-JP") + " · 表示：最大50件";
      }
      issueList.setAttribute("aria-busy", "false");
    } catch (error) {
      issueList.innerHTML = '<div class="issue-error">議事録を取得できませんでした。<br><a href="https://github.com/marimutukisinnmu-rgb/GPL3-ODEN/issues" target="_blank" rel="noreferrer">GitHub Issuesを開く ↗</a></div>';
      issueList.setAttribute("aria-busy", "false");
      if (issueUpdated) {
        issueUpdated.textContent = "GitHub APIに接続できませんでした。時間をおいて再読み込みしてください。";
      }
    }
  }

  loadCouncilIssues();
})();
