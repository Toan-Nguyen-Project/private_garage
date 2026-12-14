// tsc 7 không đọc được file .vue; vue-tsc dùng kiểu thật của từng file thay cho khai báo này.
declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent;
  export default component;
}

declare module "*.css";
