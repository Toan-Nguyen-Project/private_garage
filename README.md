# Phần mềm quản lý xe ra vào xưởng

Ứng dụng desktop quản lý xe vào xưởng sửa chữa, bảo dưỡng: tiếp nhận xe, phân công tổ sửa chữa, theo dõi vật tư, bàn giao xe và thống kê.

## Chức năng

- **Tổng quan (Dashboard):** thống kê các xe đang trong xưởng.
- **Sửa chữa:** tiếp nhận xe, cập nhật trạng thái (Mới tiếp nhận → Chờ vật tư → Đang sửa chữa / Đang bảo dưỡng → Hoàn thành → Bàn giao), phân công thành viên và tổ trưởng, ghi vật tư sử dụng, bàn giao xe.
- **Lịch sử:** tra cứu các phiếu đã bàn giao.
- **Báo cáo.**
- **Danh mục:** đơn vị, xe, nhân sự tổ sửa chữa.
- **Tài khoản:** đăng nhập, đổi mật khẩu.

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

### Tạo tài khoản quản trị

```bash
npm run seed
```

Lệnh này tạo tài khoản **admin / 123456** cùng một đơn vị, một xe và một nhân sự mẫu. Nếu tài khoản admin đã tồn tại, lệnh sẽ dừng mà không thay đổi gì. Hãy đổi mật khẩu sau lần đăng nhập đầu tiên.

## Đóng gói

```bash
npm run make      # tạo bộ cài (Squirrel trên Windows), kết quả trong thư mục out/
npm run package   # chỉ đóng gói, không tạo bộ cài
```

## Cơ sở dữ liệu

- File dữ liệu: `data/app.db` (SQLite), được lưu trong git và đóng kèm vào bộ cài.
- Schema: `src/db/schema.js`. Sau khi sửa schema, cập nhật vào `data/app.db`:

  ```bash
  npm run drizzle:push       # áp dụng schema trực tiếp vào data/app.db
  npm run drizzle:generate   # tạo file migration SQL trong drizzle/
  npm run drizzle:studio     # xem dữ liệu
  ```

  Ứng dụng không tự chạy migration khi khởi động.

- **Lưu ý khi cập nhật bản cài:** khi chạy, ứng dụng dùng bản sao `app.db` trong thư mục dữ liệu người dùng (`userData`). Nếu file `app.db` trong bộ cài mới hơn hoặc lớn hơn, nó sẽ **ghi đè** bản sao này. Hãy sao lưu dữ liệu trước khi cài bản mới.

## Cấu trúc thư mục

```
src/
  main.js        # tiến trình chính của Electron
  preload.js     # cầu nối window.api giữa giao diện và tiến trình chính
  renderer.js    # khởi tạo ứng dụng Vue
  ipc/           # xử lý IPC theo từng đối tượng
  services/      # truy vấn cơ sở dữ liệu (Drizzle)
  db/            # kết nối, schema, quan hệ
  pages/         # các màn hình
  layouts/       # khung giao diện quản trị
  router/        # định tuyến, kiểm tra đăng nhập
drizzle/         # file migration
data/app.db      # cơ sở dữ liệu
seedAdmin.js     # tạo dữ liệu ban đầu
```
