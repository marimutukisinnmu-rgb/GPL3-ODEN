(() => {
  "use strict";

  const ingredients = [
    "大根", "たまご", "こんにゃく", "ちくわ", "はんぺん",
    "餅巾着", "じゃがいも", "厚揚げ", "牛すじ", "ロールキャベツ",
    "トマト", "ウインナー", "ロール白菜", "しらたき"
  ];

  const button = document.querySelector("#pick-button");
  const result = document.querySelector("#pick-result");

  if (!button || !result) return;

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
})();
