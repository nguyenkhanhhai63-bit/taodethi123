# EngTest · Tạo đề thi tiếng Anh lớp 6–12

Website tĩnh chạy trực tiếp trên trình duyệt. Bản này có ba cách tạo đề giữa kỳ II gồm chọn Unit, dùng đề cương và chọn đề soạn sẵn. Bài đọc có đường dẫn đến tài liệu bên ngoài. Có thể xuất bản Word cho học sinh và giáo viên hoặc in thành PDF.

## Đưa mã nguồn lên GitHub bằng trình duyệt

1. Giải nén gói ZIP trên máy tính. Mở thư mục có `index.html`, `fonts` và `reader`.
2. [Tạo kho mã mới trên GitHub](https://github.com/new). Có thể đặt tên `engtest`. Nếu chỉ lưu mã nguồn để sử dụng riêng, hãy chọn **Private**.
3. Trong kho mới, chọn **uploading an existing file**. Nếu kho đã có tệp, chọn **Add file → Upload files**.
4. Kéo thả toàn bộ nội dung bên trong thư mục đã giải nén vào khung tải lên. Giữ nguyên cấu trúc thư mục `fonts` và `reader`.
5. Bấm **Commit changes**. Kiểm tra `index.html` đã nằm ngay ở cấp ngoài cùng của kho.

## Chạy web bằng GitHub Pages nếu muốn chia sẻ

**Lưu ý về quyền truy cập** — Trang GitHub Pages thông thường được công khai trên Internet. Người truy cập có thể xem mã JavaScript, ngân hàng câu hỏi và đáp án. Nếu cần giữ kín đề thi, hãy chọn cách triển khai có kiểm soát truy cập.

1. Mở **Settings → Pages** trong kho.
2. Ở mục **Source**, chọn **Deploy from a branch**.
3. Chọn nhánh vừa tải mã lên, thường là `main`, chọn thư mục **/(root)** rồi bấm **Save**.
4. Sau khi GitHub triển khai xong, mở **Visit site**. Dạng địa chỉ thường gặp là `https://ten-tai-khoan.github.io/engtest/`.

Trang dùng các đường dẫn tương đối và chạy được trong thư mục con. Không cần máy chủ ứng dụng, bước biên dịch hay khóa API.

## Kiểm tra sau khi đưa lên web

- Chọn **Lớp 10 → Unit 5 → Tạo đề giữa kỳ**. Vào **Đọc hiểu 2** và mở liên kết bên dưới bài đọc về đèn LED.
- Ở **Xuất đề**, thử tải Word cho học sinh và giáo viên.
- Để kiểm tra tính năng nhập đề cương từ PDF hoặc ảnh, dùng trang đã triển khai qua HTTPS. Nếu mở trực tiếp tệp HTML từ ổ đĩa, trình duyệt có thể chặn việc tải một số thành phần.

Đề đã lưu, thông tin giáo viên và câu hỏi cá nhân nằm trong bộ nhớ trình duyệt theo địa chỉ trang. Khi đổi sang tên miền khác, dữ liệu trên trang cũ không tự chuyển theo. Hãy tải bản Word của các đề cần giữ trước khi chuyển.

## Các tệp chính

| Tệp hoặc thư mục | Nội dung |
| --- | --- |
| `index.html`, `app.js` | Giao diện, điều hướng và quản lý đề |
| `style.css`, `midterm.css`, `outline.css` | Kiểu hiển thị và bố cục in |
| `bank.js`, `junior-units.js` | Ngân hàng câu hỏi |
| `external-readings.js`, `unit-readings.js`, `reading-source.js` | Bài đọc, câu hỏi và đường dẫn gốc |
| `outline-*.js`, `reader/` | Nhập đề cương, đọc PDF và nhận dạng chữ tiếng Anh |
| `export.js`, `midterm-doc.js` | Xuất Word và bố cục đề |
| `fonts/` | Phông chữ và giấy phép |

Giữ các tệp giấy phép đi kèm trong `fonts/` và `reader/` khi phân phối lại mã nguồn.

[Tải tệp bằng trình duyệt](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Cấu hình GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
