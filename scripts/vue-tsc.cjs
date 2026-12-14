// vue-tsc cần JS API của TypeScript, bản 7 (viết bằng Go) không còn nên chạy nó trên bản 6.
require("vue-tsc").run(require.resolve("@typescript/typescript6/lib/tsc.js"));
