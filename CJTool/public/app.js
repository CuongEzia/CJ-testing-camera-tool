let currentResultData = null;
let currentLang = 'ja';

const TRANSLATIONS = {
    vi: {
        theme_label: "GIAO DIỆN:",
        status_label: "Trạng thái: Sẵn sàng // READY",
        target_params: "Tham số chẩn đoán // TARGET PARAMETERS",
        host_label: "Địa chỉ IP / HOST",
        ip_placeholder: "Ví dụ: 192.168.1.100",
        port_label: "Cổng / PORT",
        user_label: "Tên đăng nhập / USER",
        pass_label: "Mật khẩu / PASS",
        protocol_label: "Giao thức thiết bị // BRAND PROTOCOL",
        opt_auto: "Tự động nhận diện // Auto-Detect Brand",
        secure_ssl_label: "Kết nối bảo mật // SECURE SSL (HTTPS)",
        btn_initiate_scan: "Bắt đầu quét // INITIATE SCAN",
        btn_port_scan: "Quét cổng // PORT SCAN",
        tab_core_specs: "Thông số cơ bản // CORE SPECS",
        tab_all_fields: "Tất cả thuộc tính // ALL ATTRIBUTES",
        tab_smtp_server: "Máy chủ SMTP // SMTP SERVER",
        tab_stream_servers: "Máy chủ truyền phát // STREAM SERVERS",
        empty_state_h3: "Hệ thống: Ngoại tuyến // SYSTEM OFFLINE",
        empty_state_p: "Vui lòng nhập địa chỉ IP, tên đăng nhập, mật khẩu của camera và bắt đầu quét.",
        lbl_brand: "Thương hiệu / BRAND",
        lbl_model: "Dòng máy / MODEL",
        lbl_uid: "Mã định danh / UID",
        lbl_sn: "Số sê-ri / SERIAL NUMBER",
        lbl_mac: "Địa chỉ MAC / MAC ADDRESS",
        lbl_firmware: "Phần mềm hệ thống / FIRMWARE",
        lbl_open_ports: "Cổng đang mở / OPEN PORTS",
        copy_btn_text: "Sao chép",
        ports_status_title: "Kiểm tra trạng thái cổng // Open Ports Status",
        th_port: "Cổng // PORT",
        th_description: "Mô tả // SERVICE DESCRIPTION",
        th_status: "Trạng thái // STATUS",
        th_cipher: "Mã hóa // CIPHER & TLS",
        services_analysis_title: "Phân tích dịch vụ kích hoạt // Enabled Services & API Capabilities",
        nmap_report_title: "Báo cáo kiểu Nmap // Nmap-style Scan Report",
        fields_search_placeholder: "Lọc theo thuộc tính (Ví dụ: mac, model, ip)...",
        th_parameter_key: "Tên thuộc tính // PARAMETER KEY",
        th_value: "Giá trị // VALUE",
        th_actions: "Hành động // ACTIONS",
        btn_clear_mails: "Xóa hết / CLEAR MAILS",
        th_time: "Thời gian // TIME",
        th_from: "Người gửi // FROM",
        th_to: "Người nhận // TO",
        th_subject: "Tiêu đề // SUBJECT",
        th_smtp_cipher: "Mã hóa // CIPHER",
        th_content: "Nội dung // CONTENT",
        smtp_placeholder_row: "Email từ camera sẽ hiển thị ở đây // Waiting for incoming emails...",
        btn_clear_history: "Xóa lịch sử / CLEAR HISTORY",
        th_start_time: "Thời gian bắt đầu // TIME",
        th_type: "Loại // TYPE",
        th_client: "Thiết bị gửi // CLIENT",
        th_stream_cipher: "Mã hóa // CIPHER",
        th_data: "Dữ liệu nhận // DATA",
        th_stream_status: "Trạng thái // STATUS",
        stream_placeholder_row: "Chưa có thiết bị truyền phát // Waiting for active stream connections...",
        terminal_title: "Nhật ký hệ thống // SYSTEM DIAGNOSTIC LOGS",
        
        log_connecting: "Đang kết nối: {0}:{1}...",
        log_mode: "Giao thức quét: {0}",
        log_bypass: "Đang bỏ qua xác thực chứng chỉ SSL/TLS...",
        log_authenticating: "Đang thực hiện xác thực...",
        log_scan_failed: "Chẩn đoán thất bại: {0}",
        log_scan_suggestion: "Gợi ý: Hãy kiểm tra lại cổng kết nối, thông tin đăng nhập và đảm bảo CGI/API/ONVIF đã được kích hoạt trên camera.",
        log_success: "Kết nối thành công! Nhận diện thương hiệu: {0}",
        log_complete: "Đã tải xong toàn bộ tham số.",
        log_init_error: "Khởi động quét thất bại: {0}",
        log_starting_nmap: "Bắt đầu quét cổng kiểu Nmap trên {0}...",
        log_scanning_range: "Đang quét dải cổng 1-1024 + cổng camera thông dụng (Mất khoảng 2 giây)...",
        log_analyzing_services: "Đang phân tích dịch vụ...",
        log_scan_success: "Quét cổng thành công.",
        log_scan_error: "Quét cổng gặp lỗi: {0}",
        log_alert_ip: "Vui lòng nhập địa chỉ IP!",
        alert_invalid_port: "Vui lòng nhập cổng hợp lệ (1-65535) / Please enter a valid port number (1-65535)",
        
        btn_scanning_status: "Đang quét... // SCANNING...",
        btn_scan_init: "Bắt đầu quét // INITIATE SCAN",
        
        status_ready: "Trạng thái: Sẵn sàng // READY",
        status_offline: "Tắt // OFFLINE",
        status_online: "Bật // ONLINE",
        status_online_port: "Bật // ONLINE (Cổng {0})",
        status_online_rtmp: "Bật // ONLINE (RTMP:{0} RTMPS:{1})",
        
        copied_text: "Đã chép",
        
        confirm_clear_mails: "Bạn có chắc chắn muốn xóa tất cả email đã nhận không?",
        confirm_clear_streams: "Bạn có chắc chắn muốn xóa toàn bộ lịch sử truyền phát không?",
        
        fields_count: "Thuộc tính phát hiện: {0}",
        fields_count_filtered: "Lọc được {0} thuộc tính",
        
        ports_table_scanning: "Đang quét...",
        ports_table_no_ports: "Không phát hiện cổng nào mở trong dải đã quét.",
        
        smtp_waiting_mails: "Đang chờ email từ camera... // Waiting for incoming emails...",
        stream_waiting_connections: "Đang chờ kết nối truyền phát... // Waiting for active stream connections...",
        
        stream_type_streaming: "Đang phát // STREAMING",
        stream_type_completed: "Hoàn thành // COMPLETED",
        
        port_status_open: "OPEN // Mở",
        port_status_closed: "CLOSED // Đóng",
        
        no_services_detected: "Không phát hiện thấy dịch vụ camera tiêu chuẩn nào đang mở.",
        service_web_gui: "Cổng {0}: Giao diện quản trị Web & ONVIF / CGI APIs (Quản lý/API) - {1}",
        service_rtsp: "Cổng {0}: Dịch vụ truyền phát video RTSP (Xem trực tiếp) - {1}",
        service_hik_sdk: "Cổng {0}: Cổng tích hợp SDK của Hikvision (Kết nối đầu ghi) - {1}",
        service_dahua_sdk: "Cổng {0}: Cổng SDK riêng của Dahua (Kết nối đầu ghi) - {1}",
        service_active_proto: "Cổng {0}: Dịch vụ {1} đang hoạt động - {2}",
        tab_sftp_server: "Máy chủ SFTP // SFTP SERVER",
        th_file_name: "Tên tệp // FILE NAME",
        th_file_size: "Kích thước // SIZE",
        th_upload_time: "Thời gian tải lên // UPLOAD TIME",
        sftp_placeholder_row: "Đang chờ tệp tin từ camera... // Waiting for incoming files..."
    },
    ja: {
        theme_label: "STYLE:",
        status_label: "状態: 準備完了 // READY",
        target_params: "診断パラメータ // TARGET PARAMETERS",
        host_label: "IPアドレス / HOST",
        ip_placeholder: "例: 192.168.1.100",
        port_label: "ポート / PORT",
        user_label: "ユーザー名 / USER",
        pass_label: "パスワード / PASS",
        protocol_label: "ブランドプロトコル // BRAND PROTOCOL",
        opt_auto: "自動検出 // Auto-Detect Brand",
        secure_ssl_label: "暗号化通信 // SECURE SSL (HTTPS)",
        btn_initiate_scan: "診断開始 // INITIATE SCAN",
        btn_port_scan: "ポートスキャン // PORT SCAN",
        tab_core_specs: "基本仕様 // CORE SPECS",
        tab_all_fields: "全属性 // ALL ATTRIBUTES",
        tab_smtp_server: "SMTP サーバー // SMTP SERVER",
        tab_stream_servers: "配信サーバー // STREAM SERVERS",
        tab_sftp_server: "SFTP サーバー // SFTP SERVER",
        empty_state_h3: "診断機: 待機中 // SYSTEM OFFLINE",
        empty_state_p: "カメラのIPアドレス、ユーザー名、パスワードを入力し、診断を開始してください。",
        lbl_brand: "ブランド / BRAND",
        lbl_model: "モデル / MODEL",
        lbl_uid: "一意識別子 / UID",
        lbl_sn: "シリアル番号 / SERIAL NUMBER",
        lbl_mac: "MACアドレス / MAC ADDRESS",
        lbl_firmware: "ファームウェア / FIRMWARE",
        lbl_open_ports: "開放ポート / OPEN PORTS",
        copy_btn_text: "コピー",
        ports_status_title: "開放ポート確認 // Open Ports Status",
        th_port: "ポート // PORT",
        th_description: "説明 // SERVICE DESCRIPTION",
        th_status: "状態 // STATUS",
        th_cipher: "暗号化 // CIPHER & TLS",
        services_analysis_title: "有効化サービス分析 // Enabled Services & API Capabilities",
        nmap_report_title: "Nmap方式 報告 // Nmap-style Scan Report",
        fields_search_placeholder: "パラメータでフィルタ (例: mac, model, ip)...",
        th_parameter_key: "パラメータ名 // PARAMETER KEY",
        th_value: "値 // VALUE",
        th_actions: "操作 // ACTIONS",
        btn_clear_mails: "全削除 / CLEAR MAILS",
        th_time: "時間 // TIME",
        th_from: "差出人 // FROM",
        th_to: "宛先 // TO",
        th_subject: "件名 // SUBJECT",
        th_smtp_cipher: "暗号化 // CIPHER",
        th_content: "本文 // CONTENT",
        smtp_placeholder_row: "メール của camera sẽ hiển thị ở đây // Waiting for incoming emails...",
        btn_clear_history: "履歴クリア / CLEAR HISTORY",
        th_start_time: "開始時間 // TIME",
        th_type: "種類 // TYPE",
        th_client: "送信元アドレス // CLIENT",
        th_stream_cipher: "暗号化 // CIPHER",
        th_data: "受信量 // DATA",
        th_stream_status: "状態 // STATUS",
        stream_placeholder_row: "Chưa có thiết bị phát sóng // Waiting for active stream connections...",
        terminal_title: "診断ログ // SYSTEM DIAGNOSTIC LOGS",
        
        log_connecting: "接続先ノード: {0}:{1}...",
        log_mode: "診断モード: {0}",
        log_bypass: "SSL/TLS証明書検証をバイパス中...",
        log_authenticating: "認証を実行中...",
        log_scan_failed: "診断終了: {0}",
        log_scan_suggestion: "提案: 接続ポート（80/443）、認証情報を確認し、カメラ của CGI/API/ONVIFが有効であることを確認してください。",
        log_success: "接続成功！識別ブランド: {0}",
        log_complete: "パラメータ取得完了。",
        log_init_error: "診断の初期化に失敗しました: {0}",
        log_starting_nmap: "Starting Tokyo Cyberpunk Nmap-style port scan on {0}...",
        log_scanning_range: "Scanning ports 1-1024 + common device ports (Please wait ~2 seconds)...",
        log_analyzing_services: "Analyzing services...",
        log_scan_success: "Scan completed successfully.",
        log_scan_error: "Error initiating scan: {0}",
        log_alert_ip: "IPアドレスを入力してください / IP address is required",
        alert_invalid_port: "有効なポート番号を入力してください (1-65535) / Please enter a valid port number (1-65535)",
        
        btn_scanning_status: "診断中... // SCANNING...",
        btn_scan_init: "診断開始 // INITIATE SCAN",
        
        status_ready: "状態: 準備完了 // READY",
        status_offline: "無効 // OFFLINE",
        status_online: "有効 // ONLINE",
        status_online_port: "有効 // ONLINE (PORT {0})",
        status_online_rtmp: "有効 // ONLINE (RTMP:{0} RTMPS:{1})",
        
        copied_text: "コピー済",
        
        confirm_clear_mails: "受信メールをすべて削除しますか？ / Are you sure you want to clear received mails?",
        confirm_clear_streams: "配信履歴をクリアしますか？ / Are you sure you want to clear completed stream history?",
        
        fields_count: "検出パラメータ: {0}",
        fields_count_filtered: "{0} match(es) filtered",
        
        ports_table_scanning: "Scanning...",
        ports_table_no_ports: "No open ports detected in the scanned range.",
        
        smtp_waiting_mails: "メールの受信を待機中 // Waiting for incoming emails...",
        stream_waiting_connections: "ストリーム接続を待機中 // Waiting for active streams...",
        
        stream_type_streaming: "配信中 // STREAMING",
        stream_type_completed: "完了 // COMPLETED",
        
        port_status_open: "OPEN // 開放",
        port_status_closed: "CLOSED // 閉鎖",
        
        no_services_detected: "有効化されている標準カメラサービスが見つかりませんでした // No standard services detected.",
        service_web_gui: "Port {0}: Web GUI & ONVIF / CGI APIs (管理画面/API) - {1}",
        service_rtsp: "Port {0}: RTSP Video Stream Service (動画配信) - {1}",
        service_hik_sdk: "Port {0}: Hikvision SDK Protocol Integration (SDK接続) - {1}",
        service_dahua_sdk: "Port {0}: Dahua Private SDK Service (SDK接続) - {1}",
        service_active_proto: "Port {0}: Active {1} service - {2}",
        th_file_name: "ファイル名 // FILE NAME",
        th_file_size: "サイズ // SIZE",
        th_upload_time: "アップロード時間 // UPLOAD TIME",
        sftp_placeholder_row: "ファイルのアップロードを待機中... // Waiting for incoming files..."
    }
};

function formatString(tmpl, ...args) {
    if (!tmpl) return '';
    return tmpl.replace(/{(\d+)}/g, (match, index) => {
        return typeof args[index] !== 'undefined' ? args[index] : match;
    });
}

function t(key, ...args) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS['ja'];
    const val = dict[key] || TRANSLATIONS['ja'][key] || '';
    if (args.length > 0) {
        return formatString(val, ...args);
    }
    return val;
}

function changeLanguage(langCode) {
    currentLang = langCode;
    localStorage.setItem('cjerome_lang', langCode);
    
    // Sync select dropdown
    const langSelect = document.getElementById('langSelect');
    if (langSelect && langSelect.value !== langCode) {
        langSelect.value = langCode;
    }
    
    // Update all elements with data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(elem => {
        const key = elem.getAttribute('data-i18n');
        const translation = t(key);
        if (translation) {
            const childSvg = elem.querySelector('svg');
            if (childSvg) {
                const textSpan = elem.querySelector('span');
                if (textSpan) {
                    textSpan.textContent = translation;
                } else {
                    elem.textContent = '';
                    const newSpan = document.createElement('span');
                    newSpan.textContent = translation;
                    elem.appendChild(newSpan);
                    elem.appendChild(childSvg);
                }
            } else {
                elem.textContent = translation;
            }
        }
    });
    
    // Update placeholders
    const placeholders = document.querySelectorAll('[data-i18n-placeholder]');
    placeholders.forEach(elem => {
        const key = elem.getAttribute('data-i18n-placeholder');
        const translation = t(key);
        if (translation) {
            elem.placeholder = translation;
        }
    });
    
    // Refresh servers status texts dynamically if they are running
    fetchSmtpStatus();
    fetchRtmpStatus();
}

// Initialize high-tech system clock in header
function updateClock() {
    const sysTime = document.getElementById('sysTime');
    if (!sysTime) return;
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    sysTime.textContent = `${hrs}:${mins}:${secs}`;
}
setInterval(updateClock, 1000);
updateClock();

// Terminal console logger helper
function addLogLine(text, type = 'status') {
    const logsContainer = document.getElementById('terminalLogs');
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    
    line.innerHTML = `<span style="color: #4b5563; font-size: 0.75rem;">[${timeStr}]</span> ${text}`;
    logsContainer.appendChild(line);
    logsContainer.scrollTop = logsContainer.scrollHeight;
}

function clearLogs() {
    const logsContainer = document.getElementById('terminalLogs');
    logsContainer.innerHTML = '';
}

// Tab Switching
function switchTab(tabId) {
    // Hide all tab contents
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => content.classList.remove('active'));
    
    // Remove active class from all tab buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab content
    const targetContent = document.getElementById('tab' + tabId.charAt(0).toUpperCase() + tabId.slice(1));
    if (targetContent) {
        targetContent.classList.add('active');
    }
    
    // Set selected tab button active
    const targetBtn = document.getElementById('btnTab' + tabId.charAt(0).toUpperCase() + tabId.slice(1));
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
}

// Form Submission & API Scanning
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const ip = document.getElementById('cameraIp').value.trim();
    const port = document.getElementById('cameraPort').value.trim();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const protocol = document.getElementById('protocol').value;
    const useHttps = document.getElementById('useHttps').checked;
    
    const submitBtn = document.getElementById('submitBtn');
    const emptyState = document.getElementById('emptyState');
    const coreSpecsContent = document.getElementById('coreSpecsContent');
    const terminalCard = document.getElementById('terminalCard');
    
    // Toggle Loading State
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.querySelector('span').textContent = t('btn_scanning_status');
    
    // UI Layout state
    emptyState.style.display = 'flex';
    coreSpecsContent.style.display = 'none';
    terminalCard.style.display = 'block';
    clearLogs();
    
    // Reset tabs
    switchTab('coreSpecs');
    
    addLogLine(t('log_connecting', ip, port), 'status');
    addLogLine(t('log_mode', protocol.toUpperCase()), 'status');
    if (useHttps) {
        addLogLine(t('log_bypass'), 'status');
    }
    
    try {
        addLogLine(t('log_authenticating'), 'status');
        
        const response = await fetch('/api/fetch-camera-info', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ip,
                port: parseInt(port, 10),
                username,
                password,
                protocol,
                useHttps
            })
        });
        
        if (!response.ok) {
            throw new Error(`サーバーがエラーコードを返しました: ${response.status}`);
        }
        
        const res = await response.json();
        
        // Extract diagnostics depending on success/failure structure
        let ports = null;
        let services = null;
        if (res.success && res.data) {
            ports = res.data.ports;
            services = res.data.services;
        } else {
            ports = res.ports;
            services = res.services;
        }
        
        // Always render diagnostics if returned
        if (ports && ports.length > 0) {
            renderDiagnostics(ports, services || []);
            
            // Also populate the Open Ports field in Core Specs!
            const openPortsList = ports
                .filter(p => p.status.includes('OPEN'))
                .map(p => p.port)
                .join(', ');
            document.getElementById('resOpenPorts').textContent = openPortsList || 'None';
        } else {
            document.getElementById('resOpenPorts').textContent = 'None';
        }
        
        if (res.success) {
            addLogLine(t('log_success', res.data.brand), 'success');
            addLogLine(t('log_complete'), 'success');
            
            // Smart MAC address parsing fallback
            function findMacAddress(val, allowRaw = false) {
                if (!val) return null;
                let valStr = String(val).trim();
                
                // 1. Standard MAC with colons or hyphens
                let match = valStr.match(/([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})/);
                if (match) {
                    return match[0].replace(/-/g, ':').toUpperCase();
                }
                
                // 2. Cisco format
                let matchCisco = valStr.match(/([0-9A-Fa-f]{4}\.){2}([0-9A-Fa-f]{4})/);
                if (matchCisco) {
                    let clean = matchCisco[0].replace(/\./g, '').toUpperCase();
                    let formatted = [];
                    for (let i = 0; i < 12; i += 2) {
                        formatted.push(clean.substr(i, 2));
                    }
                    return formatted.join(':');
                }
                
                // 3. Raw hex string of length 12
                if (allowRaw) {
                    let stripped = valStr.replace(/["'\[\]]/g, '').trim();
                    let clean = stripped.replace(/[^0-9A-Fa-f]/g, '');
                    if (clean.length === 12 && stripped.length === 12) {
                        let formatted = [];
                        for (let i = 0; i < 12; i += 2) {
                            formatted.push(clean.substr(i, 2));
                        }
                        return formatted.join(':').toUpperCase();
                    }
                }
                
                return null;
            }

            let mac = findMacAddress(res.data.macAddress, true);
            if (!mac) {
                const fields = res.data.all_fields || {};
                const macKeyTerms = ["mac", "physical", "hardware", "phys", "hw", "ethernet", "eth"];
                
                // Try keys first (with normalization)
                for (const key of Object.keys(fields)) {
                    const lowerKey = key.toLowerCase();
                    const normalizedKey = lowerKey.replace(/[^a-z0-9]/g, '');
                    if (macKeyTerms.some(term => normalizedKey.includes(term))) {
                        let extracted = findMacAddress(fields[key], true);
                        if (extracted) {
                            mac = extracted;
                            break;
                        }
                    }
                }
                
                // Try values next
                if (!mac) {
                    for (const val of Object.values(fields)) {
                        let extracted = findMacAddress(val, false);
                        if (extracted) {
                            mac = extracted;
                            break;
                        }
                    }
                }
            }
            res.data.macAddress = mac || "Unknown";

            currentResultData = res.data;
            
            // Populate Core Specs Tab
            document.getElementById('resBrand').textContent = res.data.brand;
            document.getElementById('resModel').textContent = res.data.model;
            document.getElementById('resUid').textContent = res.data.uid;
            document.getElementById('resSerialNumber').textContent = res.data.serialNumber;
            document.getElementById('resMac').textContent = res.data.macAddress;
            document.getElementById('resFirmware').textContent = res.data.firmware;
            
            // Populate All Detected Fields Tab
            const tableBody = document.getElementById('fieldsTableBody');
            tableBody.innerHTML = '';
            
            const fields = res.data.all_fields || {};
            const keys = Object.keys(fields).sort();
            
            keys.forEach((key, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="fields-key" title="${escapeHtml(formatParameterKey(key))}">${escapeHtml(key)}</td>
                    <td class="fields-value" id="val-field-${index}">${escapeHtml(fields[key])}</td>
                    <td>
                        <button class="copy-btn" onclick="copyToClipboard('val-field-${index}', this)">コピー</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
            
            document.getElementById('fieldsSearch').value = '';
            document.getElementById('fieldsCount').textContent = t('fields_count', keys.length);
            
            // Reveal coreSpecsContent
            emptyState.style.display = 'none';
            coreSpecsContent.style.display = 'block';
            document.getElementById('exportActions').style.display = 'flex';
        } else {
            addLogLine(t('log_scan_failed', res.error), 'error');
            addLogLine(t('log_scan_suggestion'), 'status');
            
            if (ports && ports.length > 0) {
                emptyState.style.display = 'none';
                coreSpecsContent.style.display = 'block';
            } else {
                emptyState.style.display = 'flex';
                coreSpecsContent.style.display = 'none';
            }
        }
    } catch (err) {
        addLogLine(t('log_init_error', err.message), 'error');
        emptyState.style.display = 'flex';
        coreSpecsContent.style.display = 'none';
    } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        submitBtn.querySelector('span').textContent = t('btn_scan_init');
    }
}

// Helper to format parameter keys for clean readability
function formatParameterKey(key) {
    // 1. Remove XML attribute tags/prefix characters like @ or #text
    let clean = key.replace(/[@#]/g, '');
    
    // 2. Split path into parts
    let parts = clean.split('.');
    
    // 3. Remove common soap/wsdl wrapper and redundancy elements
    const noise = new Set([
        'envelope', 'body', 'header', 'soap',
        'getdeviceinformationresponse', 'getdeviceinformationresult',
        'getnetworkinterfacesresponse', 'getnetworkinterfacesresult',
        'getsysteminforesponse', 'getsysteminforesult',
        'getsoftwareversionresponse', 'getsoftwareversionresult',
        'deviceinfo', 'systeminfo'
    ]);
    
    parts = parts.filter(p => {
        let low = p.toLowerCase();
        let base = low.replace(/\[\d+\]/g, ''); // strip index arrays
        return !noise.has(base);
    });
    
    if (parts.length === 0) {
        parts = clean.split('.');
    }
    
    // 4. Join parts with spaces
    let joined = parts.join(' ');
    
    // 5. Expand CamelCase / PascalCase into spaced words
    joined = joined.replace(/([a-z])([A-Z])/g, '$1 $2');
    joined = joined.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    
    // 6. Normalize multiple spaces and return trimmed result
    return joined.replace(/\s+/g, ' ').trim();
}

// Render Diagnostics helper
function renderDiagnostics(ports, services) {
    const portsBody = document.getElementById('portsTableBody');
    portsBody.innerHTML = '';
    ports.forEach(p => {
        const tr = document.createElement('tr');
        const statusClass = p.status.includes('OPEN') || p.status.includes('開放') || p.status.includes('Mở') ? 'style="color: var(--jade-green); font-weight: bold;"' : 'style="color: var(--ink-gray);"';
        
        let localStatus = p.status;
        if (p.status.includes('OPEN') || p.status.includes('開放')) {
            localStatus = t('port_status_open');
        } else if (p.status.includes('CLOSED') || p.status.includes('閉鎖')) {
            localStatus = t('port_status_closed');
        }
        
        tr.innerHTML = `
            <td style="font-weight: bold;">${p.port}</td>
            <td style="color: var(--ink-gray);">${escapeHtml(p.name)}</td>
            <td ${statusClass}>${escapeHtml(localStatus)}</td>
            <td>${formatCipherCell(p.cipher)}</td>
        `;
        portsBody.appendChild(tr);
    });

    const servicesList = document.getElementById('servicesList');
    servicesList.innerHTML = '';
    if (services.length > 0) {
        services.forEach(s => {
            let localService = s;
            const match = s.match(/Port (\d+):\s*(.*?)\s*-\s*(.*)/i);
            if (match) {
                const portNum = parseInt(match[1], 10);
                const desc = match[2];
                const cipherSuite = match[3];
                
                if (desc.includes('Web GUI') || desc.includes('HTTP/HTTPS Web')) {
                    localService = t('service_web_gui', portNum, cipherSuite);
                } else if (desc.includes('RTSP')) {
                    localService = t('service_rtsp', portNum, cipherSuite);
                } else if (desc.includes('Hikvision SDK') || desc.includes('Hikvision')) {
                    localService = t('service_hik_sdk', portNum, cipherSuite);
                } else if (desc.includes('Dahua Private') || desc.includes('Dahua')) {
                    localService = t('service_dahua_sdk', portNum, cipherSuite);
                } else {
                    let proto = desc;
                    proto = proto.replace(/Active /i, '').replace(/ service/i, '');
                    localService = t('service_active_proto', portNum, proto, cipherSuite);
                }
            } else {
                if (currentLang === 'vi') {
                    if (s.includes('HTTP/HTTPS Web')) {
                        localService = "Cổng quản trị HTTP/HTTPS Web // HTTP/HTTPS Web Management Interface";
                    } else if (s.includes('ONVIF Device')) {
                        localService = "Dịch vụ mạng thiết bị ONVIF // ONVIF Device Web Services";
                    } else if (s.includes('Vendor-Specific')) {
                        localService = "API / CGI riêng của hãng // Vendor-Specific HTTP API / CGI";
                    } else if (s.includes('RTSP Real-time')) {
                        localService = "Truyền phát Video/Audio RTSP thời gian thực // RTSP Real-time Video/Audio Streaming";
                    } else if (s.includes('Hikvision SDK')) {
                        localService = "Kết nối tích hợp Hikvision SDK // Hikvision SDK integration connection";
                    } else if (s.includes('Dahua Private')) {
                        localService = "Giao thức Dahua Private SDK // Dahua Private SDK protocol";
                    }
                }
            }
            const li = document.createElement('li');
            li.textContent = localService;
            servicesList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = t('no_services_detected');
        servicesList.appendChild(li);
    }
}

// Copy to Clipboard Utility
function copyToClipboard(elementId, btn) {
    const text = document.getElementById(elementId).textContent;
    if (text === '-' || text === 'Unknown') return;
    
    navigator.clipboard.writeText(text).then(() => {
        const originalText = btn.textContent;
        btn.textContent = t('copied_text');
        btn.classList.add('copied');
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('copied');
        }, 1500);
    }).catch(err => {
        console.error('Clipboard error:', err);
    });
}

// Filter All Response Fields Table
function filterFieldsTable() {
    const query = document.getElementById('fieldsSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#fieldsTableBody tr');
    let visibleCount = 0;
    
    rows.forEach(row => {
        const key = row.querySelector('.fields-key').textContent.toLowerCase();
        const val = row.querySelector('.fields-value').textContent.toLowerCase();
        
        if (key.includes(query) || val.includes(query)) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });
    
    document.getElementById('fieldsCount').textContent = t('fields_count_filtered', visibleCount);
}

// Download Results
function exportResult(type) {
    if (!currentResultData) return;
    
    let content = '';
    let filename = '';
    let mimeType = '';
    
    if (type === 'json') {
        content = JSON.stringify(currentResultData, null, 4);
        filename = `cam_diagnostic_${currentResultData.serialNumber || 'export'}.json`;
        mimeType = 'application/json';
    } else {
        content = `====================================================\n`;
        content += `          CAMERA DIAGNOSTICS DEEP SCAN REPORT       \n`;
        content += `====================================================\n`;
        content += `Brand:           ${currentResultData.brand}\n`;
        content += `Model:           ${currentResultData.model}\n`;
        content += `Unique ID:       ${currentResultData.uid}\n`;
        content += `Serial Number:   ${currentResultData.serialNumber}\n`;
        content += `MAC Address:     ${currentResultData.macAddress}\n`;
        content += `Firmware:        ${currentResultData.firmware}\n`;
        content += `====================================================\n`;
        content += `          ALL EXTRACTED RAW ATTRIBUTES               \n`;
        content += `====================================================\n`;
        
        const fields = currentResultData.all_fields || {};
        const keys = Object.keys(fields).sort();
        keys.forEach(k => {
            content += `${k.padEnd(45)} : ${fields[k]}\n`;
        });
        
        content += `====================================================\n`;
        content += `Scan timestamp:   ${new Date().toISOString()}\n`;
        
        filename = `cam_diagnostic_${currentResultData.serialNumber || 'export'}.txt`;
        mimeType = 'text/plain';
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Helper to parse key exchange, signature method, and symmetric encryption from SSL cipher suite strings
function parseSslCipher(cipherSuite) {
    let kex = "RSA";
    let method = "RSA";
    let encryption = "Unknown";
    
    let suite = String(cipherSuite).toUpperCase();
    
    if (suite.includes("ECDHE")) {
        kex = "ECDHE";
        suite = suite.replace("ECDHE", "");
    } else if (suite.includes("ECDH")) {
        kex = "ECDH";
        suite = suite.replace("ECDH", "");
    } else if (suite.includes("EDH") || suite.includes("DHE")) {
        kex = "DHE";
        suite = suite.replace(/EDH|DHE/, "");
    } else if (suite.includes("DH")) {
        kex = "DH";
        suite = suite.replace("DH", "");
    } else if (suite.includes("RSA")) {
        kex = "RSA";
    }
    
    suite = suite.replace(/^[-_]+/, "");
    
    if (suite.startsWith("RSA")) {
        method = "RSA";
        suite = suite.replace("RSA", "");
    } else if (suite.startsWith("ECDSA")) {
        method = "ECDSA";
        suite = suite.replace("ECDSA", "");
    } else if (suite.startsWith("DSS")) {
        method = "DSS";
        suite = suite.replace("DSS", "");
    } else {
        method = kex;
    }
    
    suite = suite.replace(/^[-_]+/, "");
    
    let encMatch = suite.match(/AES\d+|CAMELLIA\d+|3DES|DES|RC4|CHACHA20|POLY1305|RC2|IDEA/i);
    if (encMatch) {
        encryption = encMatch[0];
        if (suite.includes("GCM")) encryption += " (GCM)";
        else if (suite.includes("CBC")) encryption += " (CBC)";
    } else {
        encryption = suite.split("-")[0] || "Unknown";
    }
    
    return { kex, method, encryption };
}

// Spawns a custom theme-styled dialog modal for ciphersuite diagnostic details
function showCipherDetailsModal(title, detailsHtml) {
    const existing = document.getElementById('cipher-details-modal');
    if (existing) existing.remove();
    
    const modal = document.createElement('div');
    modal.id = 'cipher-details-modal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.75)';
    modal.style.display = 'flex';
    modal.style.justifyContent = 'center';
    modal.style.alignItems = 'center';
    modal.style.zIndex = '100000';
    modal.style.backdropFilter = 'blur(4px)';
    
    const isCyber = document.body.classList.contains('theme-cyberpunk');
    
    // Dynamically retrieve colors from current theme stylesheet variables
    let themeBg = '#101116';
    let themeBorder = '1px solid #00f0ff';
    let themeTitleColor = '#fcee0a';
    let themeTextColor = '#ffffff';
    let themeBtnBg = '#fcee0a';
    let themeBtnColor = '#08080c';
    let borderRadius = '0px';
    let font = "'JetBrains Mono', monospace";
    
    if (document.body.classList.contains('theme-razer')) {
        themeBg = '#0a0a0a';
        themeBorder = '1px solid #44d62c';
        themeTitleColor = '#44d62c';
        themeTextColor = '#ffffff';
        themeBtnBg = '#44d62c';
        themeBtnColor = '#000000';
        borderRadius = '4px';
        font = "'JetBrains Mono', monospace";
    } else if (document.body.classList.contains('theme-japanese')) {
        themeBg = '#fbfaf5';
        themeBorder = '1px solid #bfa36f';
        themeTitleColor = '#8a1f11';
        themeTextColor = '#1c1812';
        themeBtnBg = '#a6242b';
        themeBtnColor = '#ffffff';
        borderRadius = '4px';
        font = "'EB Garamond', serif";
    } else if (document.body.classList.contains('theme-minimal')) {
        themeBg = '#ffffff';
        themeBorder = '1px solid #e2e8f0';
        themeTitleColor = '#2563eb';
        themeTextColor = '#0f172a';
        themeBtnBg = '#2563eb';
        themeBtnColor = '#ffffff';
        borderRadius = '12px';
        font = "system-ui, sans-serif";
    } else if (document.body.classList.contains('theme-minimal-black')) {
        themeBg = '#0a0a0a';
        themeBorder = '1px solid #262626';
        themeTitleColor = '#ffffff';
        themeTextColor = '#ffffff';
        themeBtnBg = '#ffffff';
        themeBtnColor = '#000000';
        borderRadius = '8px';
        font = "system-ui, sans-serif";
    }
    
    let clipPath = 'none';
    if (isCyber) {
        clipPath = 'polygon(0px 0px, calc(100% - 15px) 0px, 100% 15px, 100% 100%, 15px 100%, 0px calc(100% - 15px))';
    }
    
    let closeText = "Close";
    if (currentLang === 'vi') {
        closeText = "Đóng // CLOSE";
    } else if (currentLang === 'ja') {
        closeText = "閉じる // CLOSE";
    }
    
    modal.innerHTML = `
        <div style="
            background: ${themeBg};
            border: ${themeBorder};
            border-radius: ${isCyber ? '0' : borderRadius};
            clip-path: ${clipPath};
            padding: 1.75rem;
            max-width: 420px;
            width: 85%;
            box-shadow: 0 15px 30px rgba(0,0,0,0.6);
            font-family: ${font};
            color: ${themeTextColor};
            position: relative;
        ">
            <h3 style="
                margin-top: 0;
                margin-bottom: 1rem;
                font-size: 1.1rem;
                font-weight: 700;
                color: ${themeTitleColor};
                text-transform: uppercase;
                letter-spacing: 0.5px;
                border-bottom: 1px solid rgba(255,255,255,0.08);
                padding-bottom: 0.5rem;
            ">${title}</h3>
            <div style="font-size: 0.85rem; line-height: 1.5; margin-bottom: 1.5rem; color: ${themeTextColor};">
                ${detailsHtml}
            </div>
            <div style="display: flex; justify-content: flex-end;">
                <button onclick="document.getElementById('cipher-details-modal').remove()" class="btn cyber-button" style="
                    width: auto;
                    padding: 0.5rem 1.25rem;
                    font-size: 0.72rem;
                    background: ${themeBtnBg};
                    color: ${themeBtnColor};
                    border: none;
                    cursor: pointer;
                    font-weight: bold;
                    text-transform: uppercase;
                    clip-path: ${isCyber ? 'polygon(0 0, 90% 0, 100% 4px, 100% 100%, 10% 100%, 0 92%)' : 'none'};
                    border-radius: ${isCyber ? '0' : '4px'};
                ">${closeText}</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Main logic to parse cipher strings and output HTML for active SSL/TLS elements or plain text
function formatCipherCell(cipherStr) {
    if (!cipherStr) return '<span style="color: var(--ink-gray);">Plaintext</span>';
    
    const str = String(cipherStr).trim();
    const strLower = str.toLowerCase();
    
    if (strLower === 'closed' || strLower === 'none' || strLower === '-' || 
        strLower.includes('không') || strLower.includes('plaintext') ||
        strLower === 'unencrypted' || strLower === 'cleartext') {
        return '<span style="color: var(--ink-gray);">Plaintext</span>';
    }
    
    let cipherName = str;
    
    // Extract parenthesized contents as specific suite, if present
    const parenMatch = str.match(/\(([^)]+)\)/);
    if (parenMatch) {
        cipherName = parenMatch[1];
    } else {
        // Strip TLS/SSL version prefixes (requiring version digits so we don't strip TLS from cipher names like TLS_AES_128)
        cipherName = str.replace(/^(TLSv\d+\.?\d*|SSLv\d+\.?\d*|TLS\s*v?\d+\.?\d*|SSL\s*v?\d+\.?\d*)\s*/i, '').trim();
    }
    cipherName = cipherName.replace(/^[-_]+/, "").replace(/[-_]+$/, "");
    
    // Check if SSL
    const isSsl = strLower.includes('ssl') && !strLower.includes('tls');
    
    if (isSsl) {
        let verNum = "";
        const sslMatch = str.match(/SSLv(\d+\.?\d*)/i);
        if (sslMatch) verNum = sslMatch[1];
        let verText = verNum ? `SSL v${verNum}` : "SSL";
        
        const parsed = parseSslCipher(cipherName);
        const escKex = escapeHtml(parsed.kex);
        const escMethod = escapeHtml(parsed.method);
        const escEnc = escapeHtml(parsed.encryption);
        const escSuite = escapeHtml(cipherName);
        
        const detailsHtml = `
            <div style="margin-bottom: 12px; font-family: var(--font-mono); font-size: 0.85rem; word-break: break-all;">
                <strong>Cipher Suite:</strong> <span style="color: var(--vermilion); font-weight: bold;">${escSuite}</span>
            </div>
            <table style="width: 100%; border-collapse: collapse; text-align: left; margin: 10px 0; font-size: 0.85rem;">
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);"><th style="padding: 6px 0; color: var(--cyber-yellow); font-weight: bold; width: 45%;">KEX</th><td style="padding: 6px 0; font-family: var(--font-mono);">${escKex}</td></tr>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);"><th style="padding: 6px 0; color: var(--cyber-yellow); font-weight: bold;">Method</th><td style="padding: 6px 0; font-family: var(--font-mono);">${escMethod}</td></tr>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.08);"><th style="padding: 6px 0; color: var(--cyber-yellow); font-weight: bold;">Encryption</th><td style="padding: 6px 0; font-family: var(--font-mono);">${escEnc}</td></tr>
            </table>
        `;
        
        const safeDetails = detailsHtml.replace(/'/g, "\\'").replace(/"/g, "&quot;");
        return `<span class="cipher-link-ssl" onclick="showCipherDetailsModal('${escapeHtml(verText)} Diagnostics', '${safeDetails}')" style="color: var(--vermilion); font-weight: bold; cursor: pointer; text-decoration: underline;">SSL</span>`;
    }
    
    // Otherwise treat as TLS
    let versionText = "TLS v1.2";
    
    const tlsMatch = str.match(/TLS[v\s_-]?(1\.[0-3]|1)/i);
    if (tlsMatch) {
        const verNum = tlsMatch[1];
        if (verNum === "1.3") versionText = "TLS v1.3";
        else if (verNum === "1.2") versionText = "TLS v1.2";
        else if (verNum === "1.1") versionText = "TLS v1.1";
        else if (verNum === "1.0" || verNum === "1") versionText = "TLS v1.0";
        else versionText = `TLS v${verNum}`;
    } else {
        // Autodetect version from cipherName
        if (strLower.includes("tls_aes_") || strLower.includes("tls_chacha20_") || strLower.includes("tls_aes_128")) {
            versionText = "TLS v1.3";
        }
    }
    
    const escVersion = escapeHtml(versionText);
    const escCipher = escapeHtml(cipherName);
    
    const detailsHtml = `
        <div style="margin: 10px 0; font-family: var(--font-mono); font-size: 0.95rem; word-break: break-all; color: var(--vermilion); font-weight: bold; text-align: center;">
            ${escCipher}
        </div>
        <p style="margin: 0; margin-top: 15px; opacity: 0.8; font-size: 0.8rem; text-align: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 10px;">
            Ciphersuite được sử dụng cho kết nối bảo mật ${escVersion}.<br/>
            <span style="font-size: 0.72rem; opacity: 0.6;">(Active ciphersuite for secure ${escVersion} connection)</span>
        </p>
    `;
    
    const safeDetails = detailsHtml.replace(/'/g, "\\'").replace(/"/g, "&quot;");
    return `<span class="cipher-link-tls" onclick="showCipherDetailsModal('${escVersion} Diagnostics', '${safeDetails}')" style="color: var(--vermilion); font-weight: bold; cursor: pointer; text-decoration: underline;">${escVersion}</span>`;
}

// Helper to escape HTML characters
function escapeHtml(str) {
    if (typeof str !== 'string') return String(str);
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Handle Nmap-style Port Scan
async function handlePortScan(event) {
    event.preventDefault();
    
    const ip = document.getElementById('cameraIp').value.trim();
    if (!ip) {
        alert(t('log_alert_ip'));
        return;
    }
    
    const portScanBtn = document.getElementById('portScanBtn');
    const nmapOutput = document.getElementById('nmapOutput');
    const portsBody = document.getElementById('portsTableBody');
    const servicesList = document.getElementById('servicesList');
    const emptyState = document.getElementById('emptyState');
    const coreSpecsContent = document.getElementById('coreSpecsContent');
    
    // Toggle Loading State
    portScanBtn.disabled = true;
    portScanBtn.classList.add('loading');
    portScanBtn.querySelector('span').textContent = t('btn_scanning_status');
    
    switchTab('coreSpecs');
    emptyState.style.display = 'none';
    coreSpecsContent.style.display = 'block';
    nmapOutput.textContent = t('log_starting_nmap', ip) + '\n' + t('log_scanning_range') + '\n';
    
    portsBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--ink-gray);">${t('ports_table_scanning')}</td></tr>`;
    servicesList.innerHTML = `<li>${t('log_analyzing_services')}</li>`;
    
    try {
        const response = await fetch('/api/nmap-scan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ ip })
        });
        
        if (!response.ok) {
            throw new Error(`Server error code: ${response.status}`);
        }
        
        const res = await response.json();
        
        if (res.success) {
            nmapOutput.textContent = res.nmap_report;
            
            // Parse Nmap report lines to populate visual list
            const lines = res.nmap_report.split('\n');
            const openPorts = [];
            const enabledServices = [];
            
            lines.forEach(line => {
                if (line.includes('open') && !line.includes('PORT')) {
                    // Extract via fixed width indices
                    const portProto = line.substring(0, 10).trim();
                    const state = line.substring(11, 21).trim();
                    const serviceName = line.substring(22, 37).trim();
                    const cipherSuite = line.substring(38).trim();
                    
                    const portNum = parseInt(portProto.split('/')[0], 10);
                    
                    openPorts.push({
                        port: portNum,
                        name: serviceName,
                        status: "OPEN // 開放",
                        cipher: cipherSuite
                    });
                    
                    if (portNum === 80 || portNum === 443) {
                        enabledServices.push(t('service_web_gui', portNum, cipherSuite));
                    } else if (portNum === 554) {
                        enabledServices.push(t('service_rtsp', portNum, cipherSuite));
                    } else if (portNum === 8000) {
                        enabledServices.push(t('service_hik_sdk', portNum, cipherSuite));
                    } else if (portNum === 37777 || portNum === 37778) {
                        enabledServices.push(t('service_dahua_sdk', portNum, cipherSuite));
                    } else {
                        enabledServices.push(t('service_active_proto', portNum, serviceName, cipherSuite));
                    }
                }
            });
            
            // Render Ports Table
            portsBody.innerHTML = '';
            if (openPorts.length > 0) {
                openPorts.forEach(p => {
                    const tr = document.createElement('tr');
                    const statusClass = 'style="color: var(--jade-green); font-weight: bold;"';
                    
                    let localStatus = p.status;
                    if (p.status.includes('OPEN') || p.status.includes('開放')) {
                        localStatus = t('port_status_open');
                    } else if (p.status.includes('CLOSED') || p.status.includes('閉鎖')) {
                        localStatus = t('port_status_closed');
                    }

                    tr.innerHTML = `
                        <td style="font-weight: bold;">${p.port}</td>
                        <td style="color: var(--ink-gray);">${escapeHtml(p.name)}</td>
                        <td ${statusClass}>${escapeHtml(localStatus)}</td>
                        <td>${formatCipherCell(p.cipher)}</td>
                    `;
                    portsBody.appendChild(tr);
                });
                
                // Populate Core Specs
                const openPortsStr = openPorts.map(p => p.port).join(', ');
                document.getElementById('resOpenPorts').textContent = openPortsStr;
            } else {
                portsBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--ink-gray);">${t('ports_table_no_ports')}</td></tr>`;
                document.getElementById('resOpenPorts').textContent = 'None';
            }
            
            // Render Services List
            servicesList.innerHTML = '';
            if (enabledServices.length > 0) {
                enabledServices.forEach(s => {
                    const li = document.createElement('li');
                    li.textContent = s;
                    servicesList.appendChild(li);
                });
            } else {
                const li = document.createElement('li');
                li.className = 'empty';
                li.textContent = t('no_services_detected');
                servicesList.appendChild(li);
            }
        } else {
            nmapOutput.textContent = t('log_scan_failed', res.error);
        }
    } catch (err) {
        nmapOutput.textContent = t('log_scan_error', err.message);
    } finally {
        portScanBtn.disabled = false;
        portScanBtn.classList.remove('loading');
        portScanBtn.querySelector('span').textContent = t('btn_port_scan');
    }
}

// SMTP Receiver UI Controls
let smtpPollInterval = null;

async function handleSmtpToggle(checkbox) {
    const portInput = document.getElementById('smtpPort');
    const port = parseInt(portInput.value, 10);
    const statusText = document.getElementById('smtpStatusText');
    const indicator = document.getElementById('smtpStatusIndicator');
    
    if (isNaN(port) || port < 1 || port > 65535) {
        alert(t('alert_invalid_port'));
        checkbox.checked = false;
        return;
    }
    
    // Disable inputs during transition
    checkbox.disabled = true;
    portInput.disabled = true;
    
    try {
        const action = checkbox.checked ? 'start' : 'stop';
        const response = await fetch('/api/smtp/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, port })
        });
        
        if (!response.ok) {
            throw new Error(`Server returned HTTP ${response.status}`);
        }
        
        const res = await response.json();
        if (res.success) {
            if (res.running) {
                indicator.classList.add('online');
                statusText.textContent = t('status_online_port', res.port);
                checkbox.checked = true;
                startSmtpPolling();
            } else {
                indicator.classList.remove('online');
                statusText.textContent = t('status_offline');
                checkbox.checked = false;
                stopSmtpPolling();
            }
        } else {
            alert(`SMTP Error: ${res.error}`);
            checkbox.checked = !checkbox.checked;
            updateSmtpUIState(checkbox.checked, port);
        }
    } catch (err) {
        alert(`SMTP Connection error: ${err.message}`);
        checkbox.checked = !checkbox.checked;
        updateSmtpUIState(checkbox.checked, port);
    } finally {
        checkbox.disabled = false;
        portInput.disabled = checkbox.checked;
    }
}

function updateSmtpUIState(running, port) {
    const checkbox = document.getElementById('smtpToggle');
    const statusText = document.getElementById('smtpStatusText');
    const indicator = document.getElementById('smtpStatusIndicator');
    const portInput = document.getElementById('smtpPort');
    
    if (checkbox) checkbox.checked = running;
    if (portInput) portInput.disabled = running;
    if (indicator) {
        if (running) {
            indicator.classList.add('online');
        } else {
            indicator.classList.remove('online');
        }
    }
    if (statusText) {
        statusText.textContent = running ? t('status_online_port', port) : t('status_offline');
    }
}

function startSmtpPolling() {
    if (smtpPollInterval) clearInterval(smtpPollInterval);
    fetchSmtpStatus();
    smtpPollInterval = setInterval(fetchSmtpStatus, 2000);
}

function stopSmtpPolling() {
    if (smtpPollInterval) {
        clearInterval(smtpPollInterval);
        smtpPollInterval = null;
    }
    fetchSmtpStatus();
}

async function fetchSmtpStatus() {
    try {
        const response = await fetch('/api/smtp/status');
        if (!response.ok) return;
        
        const res = await response.json();
        if (res.success) {
            updateSmtpUIState(res.running, res.port);
            if (res.running && !smtpPollInterval) {
                startSmtpPolling();
            }
            renderSmtpMails(res.mails || []);
        }
    } catch (err) {
        console.error("Error polling SMTP status:", err);
    }
}

function renderSmtpMails(mails) {
    const tableBody = document.getElementById('smtpMailsTableBody');
    if (!tableBody) return;
    
    if (mails.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--ink-gray);">${t('smtp_waiting_mails')}</td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = '';
    const sortedMails = [...mails].reverse();
    
    sortedMails.forEach(mail => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td style="color: var(--ink-gray); font-size: 0.75rem;">${escapeHtml(mail.timestamp)}</td>
            <td style="font-weight: 500; color: var(--vermilion);">${escapeHtml(mail.from || '<unknown>')}</td>
            <td style="color: var(--ink-gray);">${escapeHtml(mail.to || '<unknown>')}</td>
            <td style="font-weight: bold; color: var(--ink-black);">${escapeHtml(mail.subject || '(No Subject)')}</td>
            <td>${formatCipherCell(mail.cipher)}</td>
            <td style="white-space: pre-wrap; font-family: var(--font-mono); font-size: 0.75rem; background: rgba(246, 241, 230, 0.4); padding: 0.5rem; max-width: 300px; max-height: 100px; overflow-y: auto; word-break: break-all;">${escapeHtml(mail.body || '')}</td>
        `;
        tableBody.appendChild(tr);
    });
}

async function clearSmtpMails() {
    if (!confirm(t('confirm_clear_mails'))) {
        return;
    }
    
    try {
        const response = await fetch('/api/smtp/clear', { method: 'POST' });
        if (response.ok) {
            fetchSmtpStatus();
        }
    } catch (err) {
        console.error("Error clearing SMTP mails:", err);
    }
}

// Initial initialization check
window.addEventListener('DOMContentLoaded', () => {
    // Load and initialize theme on startup
    const savedTheme = localStorage.getItem('cjerome_theme') || 'cyberpunk';
    changeTheme(savedTheme);

    // Load and initialize language on startup
    const savedLang = localStorage.getItem('cjerome_lang') || 'ja';
    changeLanguage(savedLang);

    fetchSmtpStatus();
    fetchRtmpStatus();
    fetchSftpStatus();
    setTimeout(() => {
        fetchSmtpStatus();
        fetchRtmpStatus();
        fetchSftpStatus();
    }, 500);
});

// Theme Switcher Logic
function changeTheme(themeName) {
    // Remove all theme classes from body
    document.body.classList.remove('theme-cyberpunk', 'theme-razer', 'theme-japanese', 'theme-minimal', 'theme-minimal-black');
    // Add selected theme class
    document.body.classList.add('theme-' + themeName);
    
    // Save to localStorage
    localStorage.setItem('cjerome_theme', themeName);
    
    // Sync select dropdown if not already synced
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect && themeSelect.value !== themeName) {
        themeSelect.value = themeName;
    }
    
    addLogLine(`UIスタイル変更: ${themeName.toUpperCase()}`, 'status');
}

// RTMP & RTMPS Receivers UI Controls
let rtmpPollInterval = null;

async function handleRtmpToggle(checkbox) {
    const portRtmpInput = document.getElementById('rtmpPort');
    const portRtmpsInput = document.getElementById('rtmpsPort');
    
    const rtmp_port = parseInt(portRtmpInput.value, 10);
    const rtmps_port = parseInt(portRtmpsInput.value, 10);
    
    const statusText = document.getElementById('rtmpStatusText');
    const indicator = document.getElementById('rtmpStatusIndicator');
    
    if (isNaN(rtmp_port) || rtmp_port < 1 || rtmp_port > 65535 ||
        isNaN(rtmps_port) || rtmps_port < 1 || rtmps_port > 65535) {
        alert(t('alert_invalid_port'));
        checkbox.checked = false;
        return;
    }
    
    checkbox.disabled = true;
    portRtmpInput.disabled = true;
    portRtmpsInput.disabled = true;
    
    try {
        const action = checkbox.checked ? 'start' : 'stop';
        const response = await fetch('/api/rtmp/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, rtmp_port, rtmps_port })
        });
        
        if (!response.ok) {
            throw new Error(`Server returned HTTP ${response.status}`);
        }
        
        const res = await response.json();
        if (res.success) {
            if (res.running) {
                indicator.classList.add('online');
                statusText.textContent = t('status_online_rtmp', res.rtmp_port, res.rtmps_port);
                checkbox.checked = true;
                startRtmpPolling();
            } else {
                indicator.classList.remove('online');
                statusText.textContent = t('status_offline');
                checkbox.checked = false;
                stopRtmpPolling();
            }
        } else {
            alert(`RTMP Error: ${res.error}`);
            checkbox.checked = !checkbox.checked;
            updateRtmpUIState(checkbox.checked, rtmp_port, rtmps_port);
        }
    } catch (err) {
        alert(`RTMP Connection error: ${err.message}`);
        checkbox.checked = !checkbox.checked;
        updateRtmpUIState(checkbox.checked, rtmp_port, rtmps_port);
    } finally {
        checkbox.disabled = false;
        portRtmpInput.disabled = checkbox.checked;
        portRtmpsInput.disabled = checkbox.checked;
    }
}

function updateRtmpUIState(running, rtmp_port, rtmps_port) {
    const checkbox = document.getElementById('rtmpToggle');
    const statusText = document.getElementById('rtmpStatusText');
    const indicator = document.getElementById('rtmpStatusIndicator');
    const portRtmpInput = document.getElementById('rtmpPort');
    const portRtmpsInput = document.getElementById('rtmpsPort');
    
    if (checkbox) checkbox.checked = running;
    if (portRtmpInput) portRtmpInput.disabled = running;
    if (portRtmpsInput) portRtmpsInput.disabled = running;
    
    if (indicator) {
        if (running) {
            indicator.classList.add('online');
        } else {
            indicator.classList.remove('online');
        }
    }
    if (statusText) {
        statusText.textContent = running ? t('status_online_rtmp', rtmp_port, rtmps_port) : t('status_offline');
    }
}

function startRtmpPolling() {
    if (rtmpPollInterval) clearInterval(rtmpPollInterval);
    fetchRtmpStatus();
    rtmpPollInterval = setInterval(fetchRtmpStatus, 2000);
}

function stopRtmpPolling() {
    if (rtmpPollInterval) {
        clearInterval(rtmpPollInterval);
        rtmpPollInterval = null;
    }
    fetchRtmpStatus();
}

async function fetchRtmpStatus() {
    try {
        const response = await fetch('/api/rtmp/status');
        if (!response.ok) return;
        
        const res = await response.json();
        if (res.success) {
            updateRtmpUIState(res.running, res.rtmp_port, res.rtmps_port);
            if (res.running && !rtmpPollInterval) {
                startRtmpPolling();
            }
            renderRtmpStreams(res.connections || []);
        }
    } catch (err) {
        console.error("Error polling RTMP status:", err);
    }
}

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function renderRtmpStreams(streams) {
    const tableBody = document.getElementById('rtmpStreamsTableBody');
    if (!tableBody) return;
    
    if (streams.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--ink-gray);">${t('stream_waiting_connections')}</td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = '';
    const sortedStreams = [...streams].reverse();
    
    sortedStreams.forEach(stream => {
        const tr = document.createElement('tr');
        
        const isStreaming = stream.status === "Streaming";
        const statusStyle = isStreaming 
            ? 'style="color: var(--jade-green); font-weight: bold; animation: pulse 2s infinite;"' 
            : 'style="color: var(--ink-gray);"';
            
        tr.innerHTML = `
            <td style="color: var(--ink-gray); font-size: 0.75rem;">${escapeHtml(stream.timestamp)}</td>
            <td style="font-weight: bold; color: ${isStreaming ? 'var(--vermilion)' : 'var(--ink-black)'};">${escapeHtml(stream.type)}</td>
            <td style="font-weight: 500;">${escapeHtml(stream.client)}</td>
            <td>${formatCipherCell(stream.cipher)}</td>
            <td style="font-family: var(--font-mono); font-weight: 500;">${formatBytes(stream.bytes_received)}</td>
            <td ${statusStyle}>${isStreaming ? t('stream_type_streaming') : t('stream_type_completed')}</td>
        `;
        tableBody.appendChild(tr);
    });
}

async function clearRtmpStreams() {
    if (!confirm(t('confirm_clear_streams'))) {
        return;
    }
    
    try {
        const response = await fetch('/api/rtmp/clear', { method: 'POST' });
        if (response.ok) {
            fetchRtmpStatus();
        }
    } catch (err) {
        console.error("Error clearing RTMP streams:", err);
    }
}

// SFTP Receiver UI Controls
let sftpPollInterval = null;

async function handleSftpToggle(checkbox) {
    const portInput = document.getElementById('sftpPort');
    const userInput = document.getElementById('sftpUser');
    const passInput = document.getElementById('sftpPass');
    const dirInput = document.getElementById('sftpDir');
    
    const port = parseInt(portInput.value, 10);
    const username = userInput.value.trim();
    const password = passInput.value.trim();
    const storage_dir = dirInput.value.trim();
    
    const statusText = document.getElementById('sftpStatusText');
    const indicator = document.getElementById('sftpStatusIndicator');
    
    if (isNaN(port) || port < 1 || port > 65535) {
        alert(t('alert_invalid_port'));
        checkbox.checked = false;
        return;
    }
    
    checkbox.disabled = true;
    portInput.disabled = true;
    userInput.disabled = true;
    passInput.disabled = true;
    dirInput.disabled = true;
    
    try {
        const action = checkbox.checked ? 'start' : 'stop';
        const response = await fetch('/api/sftp/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, port, username, password, storage_dir })
        });
        
        if (!response.ok) {
            throw new Error(`Server returned HTTP ${response.status}`);
        }
        
        const res = await response.json();
        if (res.success) {
            if (res.running) {
                indicator.classList.add('online');
                statusText.textContent = t('status_online_port', res.port);
                checkbox.checked = true;
                startSftpPolling();
            } else {
                indicator.classList.remove('online');
                statusText.textContent = t('status_offline');
                checkbox.checked = false;
                stopSftpPolling();
            }
        } else {
            alert(`SFTP Error: ${res.error}`);
            checkbox.checked = !checkbox.checked;
            updateSftpUIState(checkbox.checked, port);
        }
    } catch (err) {
        alert(`SFTP Connection error: ${err.message}`);
        checkbox.checked = !checkbox.checked;
        updateSftpUIState(checkbox.checked, port);
    } finally {
        checkbox.disabled = false;
        portInput.disabled = checkbox.checked;
        userInput.disabled = checkbox.checked;
        passInput.disabled = checkbox.checked;
        dirInput.disabled = checkbox.checked;
    }
}

function updateSftpUIState(running, port) {
    const checkbox = document.getElementById('sftpToggle');
    const statusText = document.getElementById('sftpStatusText');
    const indicator = document.getElementById('sftpStatusIndicator');
    const portInput = document.getElementById('sftpPort');
    const userInput = document.getElementById('sftpUser');
    const passInput = document.getElementById('sftpPass');
    const dirInput = document.getElementById('sftpDir');
    
    if (checkbox) checkbox.checked = running;
    if (portInput) portInput.disabled = running;
    if (userInput) userInput.disabled = running;
    if (passInput) passInput.disabled = running;
    if (dirInput) dirInput.disabled = running;
    
    if (indicator) {
        if (running) {
            indicator.classList.add('online');
        } else {
            indicator.classList.remove('online');
        }
    }
    if (statusText) {
        statusText.textContent = running ? t('status_online_port', port) : t('status_offline');
    }
}

function startSftpPolling() {
    if (sftpPollInterval) clearInterval(sftpPollInterval);
    fetchSftpStatus();
    sftpPollInterval = setInterval(fetchSftpStatus, 2000);
}

function stopSftpPolling() {
    if (sftpPollInterval) {
        clearInterval(sftpPollInterval);
        sftpPollInterval = null;
    }
    fetchSftpStatus();
}

async function fetchSftpStatus() {
    try {
        const response = await fetch('/api/sftp/status');
        if (!response.ok) return;
        
        const res = await response.json();
        if (res.success) {
            updateSftpUIState(res.running, res.port);
            if (res.running && !sftpPollInterval) {
                startSftpPolling();
            }
            renderSftpUploads(res.uploads || []);
        }
    } catch (err) {
        console.error("Error polling SFTP status:", err);
    }
}

function renderSftpUploads(uploads) {
    const tableBody = document.getElementById('sftpUploadsTableBody');
    if (!tableBody) return;
    
    if (uploads.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: var(--ink-gray);">${t('sftp_placeholder_row')}</td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = '';
    uploads.forEach(upload => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: bold; color: var(--neon-cyan);">${escapeHtml(upload.name)}</td>
            <td style="font-family: var(--font-mono); font-weight: 500;">${formatBytes(upload.size)}</td>
            <td style="color: var(--ink-gray); font-size: 0.75rem;">${escapeHtml(upload.time)}</td>
        `;
        tableBody.appendChild(tr);
    });
}
