# Text to Speech - Đọc văn bản tiếng Việt

Ứng dụng web đơn giản cho phép chuyển đổi văn bản tiếng Việt thành giọng nói sử dụng Web Speech API.

## Tính năng

- ✅ Nhập hoặc dán văn bản tiếng Việt
- ✅ Chọn giọng đọc tiếng Việt từ danh sách có sẵn
- ✅ Điều chỉnh tốc độ đọc (0.5x - 2.0x)
- ✅ Highlight văn bản đang được đọc
- ✅ Tự động cuộn trang đến vị trí đang đọc
- ✅ Điều khiển playback (bắt đầu, tạm dừng, tiếp tục, dừng)
- ✅ Hiển thị tiến trình đọc
- ✅ Giao diện responsive, hiện đại
- ✅ Cảnh báo khi không có giọng tiếng Việt

## Cách sử dụng

1. **Mở trang web**: Mở file `index.html` trong trình duyệt web
2. **Nhập văn bản**: Dán hoặc nhập văn bản tiếng Việt vào ô nhập liệu
3. **Chọn giọng đọc**: Chọn giọng đọc tiếng Việt từ danh sách (nếu có)
4. **Điều chỉnh tốc độ**: Kéo thanh trượt để thay đổi tốc độ đọc
5. **Bắt đầu đọc**: Nhấn nút "Đọc văn bản" để bắt đầu

## Điều khiển

- **▶️ Đọc văn bản**: Bắt đầu đọc từ đầu
- **⏸️ Tạm dừng**: Tạm dừng đọc hiện tại
- **▶️ Tiếp tục**: Tiếp tục đọc sau khi tạm dừng
- **⏹️ Dừng lại**: Dừng hoàn toàn và reset về trạng thái ban đầu

## Yêu cầu hệ thống

- Trình duyệt web hiện đại hỗ trợ Web Speech API
- Kết nối internet (để tải giọng đọc)
- Giọng đọc tiếng Việt được cài đặt trên hệ thống (tùy chọn)

## Cài đặt giọng đọc tiếng Việt

### Windows
1. Mở Settings > Time & Language > Speech
2. Chọn "Add voices"
3. Tìm và cài đặt "Vietnamese"

### macOS
1. Mở System Preferences > Accessibility > Speech
2. Chọn "System Voice" > "Customize"
3. Tìm và cài đặt giọng tiếng Việt

### Linux
```bash
# Ubuntu/Debian
sudo apt-get install speech-dispatcher
sudo apt-get install speech-dispatcher-flite
```

## Cấu trúc file

```
text_to_speech/
├── index.html      # Trang web chính
├── styles.css      # CSS styling
├── script.js       # JavaScript logic
└── README.md       # Hướng dẫn sử dụng
```

## Tính năng kỹ thuật

- **Web Speech API**: Sử dụng `speechSynthesis` để đọc văn bản
- **Lọc giọng đọc**: Chỉ hiển thị giọng tiếng Việt (`vi-VN`)
- **Chia câu**: Tự động chia văn bản thành các câu để highlight
- **Responsive Design**: Tương thích với mọi kích thước màn hình
- **Progress Tracking**: Hiển thị tiến trình đọc theo phần trăm

## Lưu ý

- Ứng dụng chỉ hoạt động trên HTTPS hoặc localhost (do yêu cầu bảo mật của Web Speech API)
- Chất lượng giọng đọc phụ thuộc vào giọng được cài đặt trên hệ thống
- Nếu không có giọng tiếng Việt, sẽ hiển thị cảnh báo và cho phép sử dụng giọng khác

## Hỗ trợ trình duyệt

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ❌ Internet Explorer (không hỗ trợ Web Speech API)

## Tác giả

Ứng dụng được tạo với mục đích học tập và sử dụng cá nhân. 