# CMS App

Hệ thống quản lý trung tâm đào tạo (course management system) — Next.js App
Router + shadcn/ui (`base-nova`/base-ui) + Zustand. Dữ liệu hiện đang mock
(lưu trong `localStorage` qua Zustand `persist`), chưa có backend thật.

## Tính năng

### Đăng nhập theo vai trò (`/login`)

3 vai trò: **Admin**, **Giảng viên**, **Học viên** — mỗi vai trò thấy một
giao diện khác nhau sau khi đăng nhập. Xem tài khoản demo bên dưới.

### Admin

Sau khi đăng nhập, admin vào thẳng trang quản lý (không có trang tổng quan).
Các màn quản lý, đều hỗ trợ tìm kiếm + phân trang:

- **Giảng viên / Học viên / Phòng học** (`/dashboard/giang-vien`,
  `/hoc-vien`, `/phong-hoc`) — tìm kiếm, lọc theo trạng thái, sửa, xoá.
- **Lớp học** (`/dashboard/lop-hoc`) — mỗi lớp gắn 1 giảng viên, 1 phòng và
  danh sách học viên; sửa/xoá.
- **Khoá học** (`/dashboard/khoa-hoc`) — **tạo mới**, sửa, xoá khoá học. Mỗi
  khoá học gắn liền với 1 lớp học (giảng viên + phòng, tạo cùng lúc), có:
  - Lịch học lặp theo ngày trong tuần + khung giờ.
  - Ngày mở/đóng đăng ký, ngày khai giảng, ngày kết thúc khoá.
  - Sức chứa tối đa và số lượng đăng ký tối thiểu để mở khoá.
  - **Trạng thái tự động tính lại mỗi lần tải trang** (không cần cron):
    - *Sắp khai giảng* — chưa tới ngày khai giảng.
    - *Đang diễn ra* — đã tới/qua ngày khai giảng và đủ số đăng ký tối thiểu.
    - *Không mở khoá học* — đã tới/qua ngày khai giảng mà **chưa đủ** số
      đăng ký tối thiểu.

### Giảng viên

Trang "Khoá học của tôi" liệt kê các khoá học được gán cho giảng viên đang
đăng nhập (qua lớp học đi kèm), kèm danh sách học viên đã đăng ký.

### Học viên

Trang khoá học (tab "Khoá học" / "Đã đăng ký") hiển thị đầy đủ thông tin mỗi
khoá: giảng viên, phòng học, lịch học, ngày khai giảng/kết thúc, trạng thái
và số chỗ còn lại. Đăng ký khoá học được chặn nếu: đã đăng ký, chưa/hết hạn
đăng ký, đã đầy chỗ, trùng lịch với khoá đã đăng ký, hoặc khoá đã bắt
đầu/không mở.

## Tài khoản demo

| Vai trò    | Email               | Mật khẩu |
| ---------- | -------------------- | -------- |
| Admin      | `admin@cms.vn`        | `123456` |
| Giảng viên | `giangvien@cms.vn`    | `123456` |
| Học viên   | `hocvien@cms.vn`      | `123456` |

## Hướng dẫn chạy

Yêu cầu: Node.js + [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Mở [http://localhost:3000](http://localhost:3000).

Các lệnh khác:

```bash
pnpm typecheck   # kiểm tra kiểu TypeScript
pnpm lint        # eslint
pnpm format      # prettier --write
pnpm build       # build production
pnpm start       # chạy bản build production
```

> Dữ liệu là mock, lưu trong `localStorage` của trình duyệt — xoá
> localStorage (hoặc mở cửa sổ ẩn danh) để reset về dữ liệu seed ban đầu.

## Kiến trúc & quy ước code

Xem [`CLAUDE.md`](./CLAUDE.md) để biết đầy đủ quy ước: cấu trúc thư mục
`features/<feature>/`, form dùng `react-hook-form` + `zod`, state dùng
Zustand `persist` (một store/domain, có `hasHydrated`), UI chỉ dùng
component trong `components/ui/` (shadcn).

Sơ đồ quan hệ dữ liệu chính:

```
Course (khoá học) --classId--> Class (lớp học) --instructorId--> Instructor
                                            \----roomId--------> Room
                                             \---studentIds[]--> Student[]
```

`Class` là nguồn dữ liệu duy nhất cho quan hệ giảng viên/phòng/học viên —
các thông tin này luôn được suy ra (derive) tại thời điểm render, không
lưu trùng lặp ở nơi khác.
# CMS-SASUCO
