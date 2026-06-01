# Camera LAN SFTP Listener

App Python này chạy như một SFTP server nội bộ để camera trong LAN đẩy ảnh/video vào máy tính.

## Cài đặt

1. Cài Python 3.11+ cho Windows.
2. Copy cấu hình mẫu:

```powershell
Copy-Item config.example.json config.json
```

3. Mở `config.json` và đổi ít nhất:

```json
{
  "username": "camera",
  "password": "mat-khau-manh",
  "listen_port": 2222,
  "storage_dir": "received"
}
```

4. Chạy:

```powershell
.\run.bat
```

Lần chạy đầu app sẽ tạo virtualenv, cài `paramiko`, tạo `host_key.pem`, rồi bắt đầu lắng nghe SFTP.

## Cấu hình camera

Trong phần FTP/SFTP/NAS upload của camera, nhập:

- Protocol: `SFTP`
- Server/IP: IP LAN của máy đang chạy app, ví dụ `192.168.1.50`
- Port: `2222`
- Username: giá trị `username` trong `config.json`
- Password: giá trị `password` trong `config.json`
- Remote path: `/` hoặc thư mục con như `/camera-01`

File nhận được nằm trong thư mục `received`.

## Kiểm tra từ máy khác

```powershell
sftp -P 2222 camera@192.168.1.50
put test.jpg
```

## Lưu ý Windows Firewall

Nếu camera không kết nối được, mở inbound rule cho TCP port đang dùng, ví dụ `2222`.

Port `22` thường cần quyền Administrator và có thể xung đột với OpenSSH Server của Windows, nên mặc định app dùng `2222`.

## Log

Log chạy ở:

```text
logs/sftp-listener.log
```

Terminal cũng in trực tiếp trạng thái hoạt động:

- Server đang lắng nghe ở IP/port nào.
- IP và port của thiết bị vừa kết nối.
- Cipher SSH client đề xuất trong `KEXINIT`.
- Cipher SSH đã thương lượng cho chiều `client->server` và `server->client`.
- File upload đã nhận và số byte.

Lưu ý: SFTP chạy trên SSH, không dùng TLS, nên sẽ không có `Client Hello` /
`Server Hello` đúng nghĩa TLS. Tool này hiển thị thông tin tương đương trong
SSH handshake: client `KEXINIT` và thuật toán server/client đã thương lượng.
