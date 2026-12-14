# Phần mềm quản lý xe ra vào xưởng

Ứng dụng desktop quản lý xe vào xưởng sửa chữa, bảo dưỡng: tiếp nhận xe, phân công tổ sửa chữa, theo dõi vật tư, bàn giao xe và thống kê.

## Chức năng

- **Tổng quan (Dashboard):** thống kê các xe đang trong xưởng.
- **Sửa chữa:** tiếp nhận xe, cập nhật trạng thái (Mới tiếp nhận → Chờ vật tư → Đang sửa chữa / Đang bảo dưỡng → Hoàn thành → Bàn giao), phân công thành viên và tổ trưởng, ghi vật tư sử dụng, bàn giao xe.
- **In phiếu:** in hoặc lưu PDF phiếu sửa chữa và biên bản bàn giao xe (khổ A4, có chỗ ký) từ trang phiếu.
- **Lịch sử:** tra cứu các phiếu đã bàn giao.
- **Báo cáo:** thống kê xe vào xưởng, bàn giao, còn trong xưởng và vật tư sử dụng theo khoảng thời gian và đơn vị; xuất ra file Excel.
- **Danh mục:** đơn vị, xe, nhân sự tổ sửa chữa.
- **Sao lưu dữ liệu:** sao lưu ra file, khôi phục từ file, tự sao lưu hằng ngày.
- **Tài khoản:** đăng nhập, đổi mật khẩu. Mỗi lần mở phần mềm đều phải đăng nhập lại.

## Công nghệ

Electron (Electron Forge + Vite), Vue 3, Ant Design Vue, Vue Router, Drizzle ORM, SQLite (better-sqlite3).

## Cài đặt

Yêu cầu: Node.js 22.13 trở lên (đã kiểm tra với Node 26) và npm 11.

```bash
npm install
```

Không cần Visual Studio hay công cụ biên dịch C++: `better-sqlite3` 13 kèm sẵn file nhị phân dùng được cho cả Node và Electron. Trường `allowScripts` trong `package.json` chặn npm tự biên dịch lại thư viện này; đừng xóa mục `"better-sqlite3": false`, nếu không `npm install` sẽ báo lỗi `Could not find any Visual Studio installation to use` trên máy chưa cài công cụ C++.

File chạy của Electron được tải về ở lần chạy `npm start` đầu tiên, nên lần đó cần có mạng.

## Chạy ứng dụng

```bash
npm start
```

### Tài khoản đăng nhập lần đầu

Khi cơ sở dữ liệu chưa có người dùng nào, ứng dụng tự tạo tài khoản **admin / 123456**. Hãy đổi mật khẩu ngay sau lần đăng nhập đầu tiên.

Khi phát triển, có thể tạo thêm dữ liệu mẫu (một đơn vị, một xe, một nhân sự):

```bash
npm run seed
```

Để xem thử đầy đủ chức năng, có thể thay dữ liệu bằng bộ dữ liệu mẫu (7 đơn vị, 29 xe, 12 thợ, khoảng 70 phiếu sửa chữa trong 4 tháng gần nhất). Dữ liệu cũ được sao lưu vào `data/backups/truoc-du-lieu-mau-*.db` trước khi thay, tài khoản đăng nhập giữ nguyên:

```bash
npm run seed:demo
```


## Kiểm tra

```bash
npm run typecheck   # kiểm tra kiểu TypeScript (tsc cho main/preload/IPC, vue-tsc cho giao diện)
npm run test:e2e    # build rồi chạy thử toàn bộ chức năng trên ứng dụng thật (Playwright)
```

`test:e2e` mở ứng dụng với một cơ sở dữ liệu trống trong thư mục tạm nên không ảnh hưởng tới `data/app.db`. Hãy đóng ứng dụng đang chạy (`npm start`) trước khi chạy test.


## Đóng gói

```bash
npm run make      # tạo bộ cài (Squirrel trên Windows), kết quả trong thư mục out/
npm run package   # chỉ đóng gói, không tạo bộ cài
```

## Phát hành và tự cập nhật

Bản cài trên Windows tự kiểm tra bản mới trên GitHub Releases của repo này (10 giây sau khi mở, sau đó 4 giờ một lần), tự tải về và hiện nút **Có bản mới** trên thanh tiêu đề. Người dùng bấm nút để khởi động lại và cập nhật; nếu không bấm, bản mới được áp dụng ở lần mở sau. Có thể tự kiểm tra bằng mục **Kiểm tra cập nhật** trong menu tài khoản. Dữ liệu không bị ảnh hưởng khi cập nhật.

Phát hành một bản mới:

1. Tăng số phiên bản: `npm version patch` (hoặc `minor` / `major`), rồi `git push --follow-tags`.
2. Tạo token GitHub có quyền ghi vào repo và đặt vào biến môi trường `GITHUB_TOKEN` (PowerShell: `$env:GITHUB_TOKEN = "..."`).
3. Chạy `npm run publish`. Lệnh này tạo bộ cài và đẩy lên GitHub thành một bản phát hành **nháp**.
4. Mở trang Releases trên GitHub, kiểm tra rồi bấm **Publish release**. Chỉ bản đã publish (không phải nháp, không phải pre-release) mới được gửi tới người dùng.

Lưu ý: repo phải để public, và không đổi `name` / `productName` trong `package.json` sau khi đã phát hành, nếu không các máy đã cài sẽ không nhận được bản cập nhật.

## Cơ sở dữ liệu

Dữ liệu là một file SQLite, **không đi kèm bộ cài và không bao giờ bị bộ cài ghi đè**:

- Khi phát triển: `data/app.db` (không lưu trong git).
- Bản đã cài: `app.db` trong thư mục dữ liệu người dùng (`%APPDATA%\garage_cms` trên Windows).

Mỗi lần khởi động, ứng dụng tự tạo file nếu chưa có và tự nâng cấp cấu trúc bằng các file migration trong `drizzle/`. Trước khi nâng cấp một file đã có dữ liệu, ứng dụng sao lưu nó thành `app.db.truoc-nang-cap-<thời gian>.bak` ngay bên cạnh.

### Sao lưu và khôi phục

Màn hình **Sao lưu dữ liệu** cho phép:

- **Sao lưu ra file:** lưu toàn bộ dữ liệu thành một file `.db` ở nơi người dùng chọn (USB, máy khác).
- **Khôi phục từ file:** thay dữ liệu hiện tại bằng một file sao lưu. Phần mềm kiểm tra file trước khi dùng, giữ lại dữ liệu đang dùng, rồi khởi động lại. File sao lưu từ phiên bản cũ được tự nâng cấp khi khởi động.
- **Bản sao lưu trên máy:** mỗi ngày một bản tự động khi khởi động (giữ 14 bản gần nhất), cùng các bản giữ lại trước mỗi lần khôi phục. Chúng nằm trong thư mục `backups` cạnh file dữ liệu.

Bản sao lưu trên máy không bảo vệ được khi ổ cứng hỏng; hãy định kỳ sao lưu ra file và cất ở nơi khác.

### Thay đổi cấu trúc dữ liệu

1. Sửa `src/db/schema.js`.
2. Chạy `npm run drizzle:generate` để tạo file migration mới trong `drizzle/`.
3. Commit file migration đó. Lần khởi động tiếp theo, ứng dụng (cả bản phát triển lẫn bản đã cài sau khi cập nhật) sẽ tự áp dụng.

Không dùng `drizzle-kit push` và không sửa các file migration đã phát hành: cấu trúc trong file dữ liệu sẽ lệch với lịch sử migration và lần nâng cấp sau sẽ lỗi.

`npm run drizzle:studio` mở công cụ xem dữ liệu.


## Cấu trúc thư mục

```
src/
  main.js        # tiến trình chính của Electron
  preload.ts     # cầu nối window.api giữa giao diện và tiến trình chính
  renderer.ts    # khởi tạo ứng dụng Vue
  shared/        # ipcContract.ts: kiểu dữ liệu của mọi kênh IPC, dùng chung cho main và preload
  types/         # khai báo kiểu cho window.api và file .vue
  ipc/           # xử lý IPC theo từng đối tượng (TypeScript)
  services/      # truy vấn cơ sở dữ liệu (Drizzle)
  db/            # kết nối, schema, quan hệ
  pages/         # các màn hình (Vue + TypeScript)
  layouts/       # khung giao diện quản trị
  router/        # định tuyến, kiểm tra đăng nhập
drizzle/         # file migration
data/app.db      # cơ sở dữ liệu khi phát triển (không lưu trong git, tự tạo khi chạy)
e2e/run.mjs      # test toàn bộ chức năng trên ứng dụng thật (npm run test:e2e)
scripts/vue-tsc.cjs # chạy vue-tsc trên TypeScript 6 (TypeScript 7 chưa hỗ trợ vue-tsc)
seedAdmin.js     # tạo dữ liệu mẫu cho môi trường phát triển
```
