# FSEL Demo Deck

Bản thuyết trình HTML dùng khi demo nền tảng **FSEL (Five-Star E-Learning)** tại các trường: LMS học viên và LMS Admin dành cho nhà trường.

**Xem trực tuyến:** https://jackyphan201.github.io/fsel-demo-deck/

## Phím tắt

| Phím | Tác dụng |
|---|---|
| ← → / Space | Chuyển slide |
| ↑ ↓ | Đổi ảnh trong slide |
| Enter | Phóng to ảnh |
| N | Lời dẫn cho người trình bày |
| G | Ghi chép câu hỏi, nhận xét, việc cần làm |
| S | Thiết lập buổi demo |
| O | Mục lục |
| F | Toàn màn hình |

## Trước buổi demo

Lần đầu mở link, bảng **Thiết lập buổi demo** tự hiện (sau đó bấm S hoặc nút Thiết lập):

- Tên trường và ngày demo: hiện ở slide đầu, tên trường hiện cả ở slide cuối
- Người trình bày: thêm hoặc bớt người, mỗi người có vị trí và họ tên
- Đối tượng: *Cao đẳng, đại học* hoặc *Trường phổ thông*, đổi cách gọi và bộ slide

## Trong và sau buổi demo

Bấm G để ghi chép. Mỗi ghi chép tự gắn slide và giờ. Bấm **Cửa sổ riêng** nếu không muốn người xem thấy ghi chép trên màn chiếu. Cuối buổi tải file Word hoặc Excel (CSV).

Thiết lập và ghi chép chỉ lưu trong trình duyệt đang dùng, không gửi lên đâu. Nhớ tải về trước khi đổi máy hoặc xoá dữ liệu trình duyệt.

## Cấu trúc

- `index.html`: nội dung và giao diện deck (không cần build)
- `assets/demo-tools.js`: thiết lập buổi demo và ghi chép
- `demo-screenshots/`: ảnh chụp màn hình sản phẩm
- `assets/`: logo FSEL và sticker Techie, ảnh sự kiện

Dữ liệu cá nhân của học sinh trong ảnh chụp đã được thay bằng dữ liệu giả trước khi chụp.
