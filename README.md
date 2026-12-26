# 柑會赴？

柑仔店，來得及嗎？瀏覽器 3D 小遊戲：騎著載滿 30 種雜貨的三輪車，從基隆山城一路下坡到海邊，看最後剩幾件能開店。

**玩：https://yuchiangko.github.io/gam-e-hu/**

← → 閃障礙，到沙灘按空白鍵甩尾，P 暫停，R 重來，M 靜音。

用 Three.js（畫面）和 cannon-es（物理）寫成，音效與音樂都在瀏覽器裡即時合成，沒有音檔。

## 檔案

- `index.html`：遊戲本體，由 `src/` 組合出來，不要直接改
- `src/js/`：程式，依檔名編號順序組合
- `blender/`、`models/`：Blender 模型的產生程式，和遊戲載入的成品
- `src/style.css`、`src/page.html`：介面樣式與文字
- `build.mjs`：改完 `src/` 後執行 `node build.mjs`，重新產生 `index.html`
