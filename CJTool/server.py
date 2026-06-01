import http.server
import socketserver
import json
import urllib.request
import urllib.error
import urllib.parse
import xml.etree.ElementTree as ET
import os
import ssl
import datetime
import hashlib
import base64
import sys
import webbrowser
import threading
import time
import subprocess
import socket
import concurrent.futures

# SMTP Server configuration and state
smtp_server_running = False
smtp_port = 1025
smtp_mails = []
smtp_socket = None
smtp_thread = None

# SFTP Server configuration and state
sftp_server_running = False
sftp_port = 2222
sftp_uploads = []
sftp_server_thread = None
sftp_app_module = None

def get_sftp_uploads(storage_dir):
    uploads = []
    if os.path.exists(storage_dir) and os.path.isdir(storage_dir):
        try:
            for item in os.listdir(storage_dir):
                item_path = os.path.join(storage_dir, item)
                if os.path.isfile(item_path):
                    stat_info = os.stat(item_path)
                    import datetime
                    uploads.append({
                        "name": item,
                        "size": stat_info.st_size,
                        "time": datetime.datetime.fromtimestamp(stat_info.st_mtime).strftime("%Y-%m-%d %H:%M:%S")
                    })
            uploads.sort(key=lambda x: x["time"], reverse=True)
        except Exception as e:
            print(f"Error scanning SFTP storage dir: {e}")
    return uploads

def generate_self_signed_cert():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    cert_file = os.path.join(base_dir, "cert.pem")
    key_file = os.path.join(base_dir, "key.pem")
    if os.path.exists(cert_file) and os.path.exists(key_file):
        return cert_file, key_file
        
    try:
        cmd = [
            "openssl", "req", "-new", "-newkey", "rsa:2048", "-days", "365",
            "-nodes", "-x509", "-keyout", key_file, "-out", cert_file,
            "-subj", "/CN=localhost"
        ]
        startupinfo = None
        if sys.platform == "win32":
            startupinfo = subprocess.STARTUPINFO()
            startupinfo.dwFlags |= subprocess.STARTF_USESHOWWINDOW
            
        res = subprocess.run(cmd, capture_output=True, timeout=5.0, startupinfo=startupinfo)
        if res.returncode == 0 and os.path.exists(cert_file) and os.path.exists(key_file):
            print("Successfully generated self-signed SSL/TLS certificate for SMTP STARTTLS.")
            return cert_file, key_file
    except Exception as e:
        print(f"Warning: Failed to generate certificate via OpenSSL: {str(e)}")
        
    return None, None

def handle_smtp_client(conn, addr):
    global smtp_mails
    conn.settimeout(10.0)
    cipher_suite = "plaintext"
    conn.sendall(b"220 C-Jerome SMTP Service Ready\r\n")
        
    mail_from = ""
    rcpt_to = []
    data_mode = False
    mail_data = []
    is_tls = False
    
    try:
        while True:
            if data_mode:
                line = b""
                while not line.endswith(b"\n"):
                    chunk = conn.recv(1)
                    if not chunk:
                        return
                    line += chunk
                
                line_str = line.decode('utf-8', errors='ignore')
                if line_str.rstrip('\r\n') == '.':
                    raw_body = "".join(mail_data)
                    subject = "No Subject"
                    body = raw_body
                    
                    headers_part, _, body_part = raw_body.partition('\n\n')
                    if not body_part and '\r\n\r\n' in raw_body:
                        headers_part, _, body_part = raw_body.partition('\r\n\r\n')
                    
                    if body_part:
                        body = body_part
                        for h_line in headers_part.splitlines():
                            if h_line.lower().startswith('subject:'):
                                subject = h_line[8:].strip()
                                break
                    else:
                        for h_line in headers_part.splitlines():
                            if h_line.lower().startswith('subject:'):
                                subject = h_line[8:].strip()
                                break
                                
                    mail_entry = {
                        "id": len(smtp_mails) + 1,
                        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                        "from": mail_from,
                        "to": ", ".join(rcpt_to),
                        "subject": subject,
                        "body": body.strip(),
                        "cipher": cipher_suite
                    }
                    smtp_mails.append(mail_entry)
                    conn.sendall(b"250 2.0.0 OK : queued as C-Jerome\r\n")
                    data_mode = False
                    mail_data = []
                else:
                    mail_data.append(line_str)
                continue
                
            line = b""
            while not line.endswith(b"\n"):
                chunk = conn.recv(1)
                if not chunk:
                    return
                line += chunk
                
            cmd_line = line.decode('utf-8', errors='ignore').strip()
            if not cmd_line:
                continue
                
            parts = cmd_line.split(' ', 1)
            cmd = parts[0].upper()
            arg = parts[1] if len(parts) > 1 else ""
            
            if cmd == "EHLO" or cmd == "HELO":
                if not is_tls:
                    conn.sendall(b"250-C-Jerome SMTP greets you\r\n250-STARTTLS\r\n250 HELP\r\n")
                else:
                    conn.sendall(b"250-C-Jerome SMTP greets you\r\n250 HELP\r\n")
            elif cmd == "STARTTLS":
                if is_tls:
                    conn.sendall(b"503 5.5.1 Duplicate STARTTLS\r\n")
                    continue
                    
                cert_file, key_file = generate_self_signed_cert()
                if not cert_file or not key_file:
                    conn.sendall(b"454 4.7.0 TLS not available due to missing certificate\r\n")
                    continue
                    
                conn.sendall(b"220 2.0.0 Ready to start TLS\r\n")
                
                context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
                context.load_cert_chain(certfile=cert_file, keyfile=key_file)
                
                try:
                    ssl_conn = context.wrap_socket(conn, server_side=True)
                    conn = ssl_conn
                    is_tls = True
                    cipher_info = conn.cipher()
                    version = conn.version()
                    if cipher_info:
                        cipher_suite = f"{version} ({cipher_info[0]})"
                    else:
                        cipher_suite = "Encrypted (Unknown)"
                except Exception as ex:
                    print(f"SMTP TLS Handshake failed: {str(ex)}")
                    return
            elif cmd == "MAIL":
                addr = ""
                if ':' in arg:
                    addr = arg.split(':', 1)[1].strip('<>')
                else:
                    addr = arg.strip('<>')
                mail_from = addr
                conn.sendall(b"250 2.1.0 OK\r\n")
            elif cmd == "RCPT":
                addr = ""
                if ':' in arg:
                    addr = arg.split(':', 1)[1].strip('<>')
                else:
                    addr = arg.strip('<>')
                rcpt_to.append(addr)
                conn.sendall(b"250 2.1.5 OK\r\n")
            elif cmd == "DATA":
                data_mode = True
                conn.sendall(b"354 Start mail input; end with <CR><LF>.<CR><LF>\r\n")
            elif cmd == "QUIT":
                conn.sendall(b"221 2.0.0 Bye\r\n")
                return
            elif cmd == "RSET":
                mail_from = ""
                rcpt_to = []
                data_mode = False
                mail_data = []
                conn.sendall(b"250 2.0.0 OK\r\n")
            elif cmd == "NOOP":
                conn.sendall(b"250 2.0.0 OK\r\n")
            else:
                conn.sendall(b"500 5.5.1 Command not recognized\r\n")
    except Exception as e:
        print(f"SMTP connection error: {str(e)}")
    finally:
        try:
            conn.close()
        except:
            pass

def smtp_server_loop(port):
    global smtp_socket, smtp_server_running
    
    smtp_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    smtp_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        smtp_socket.bind(('', port))
        smtp_socket.listen(10)
        print(f"SMTP Receiver Server started on port {port}")
    except Exception as e:
        print(f"Failed to start SMTP Server on port {port}: {str(e)}")
        smtp_server_running = False
        return
        
    while smtp_server_running:
        try:
            smtp_socket.settimeout(1.0)
            conn, addr = smtp_socket.accept()
            client_thread = threading.Thread(target=handle_smtp_client, args=(conn, addr), daemon=True)
            client_thread.start()
        except socket.timeout:
            continue
        except Exception as e:
            if smtp_server_running:
                print(f"SMTP Accept error: {str(e)}")
            break
            
    try:
        smtp_socket.close()
    except:
        pass
    print("SMTP Receiver Server stopped.")

# RTMP / RTMPS Server configuration and state
rtmp_servers_running = False
rtmp_port = 1935
rtmps_port = 1936
rtmp_socket = None
rtmps_socket = None
rtmp_thread = None
rtmps_thread = None
rtmp_connections = []

def handle_rtmp_client(conn, addr, is_secure):
    global rtmp_connections
    conn.settimeout(15.0)
    client_address_str = f"{addr[0]}:{addr[1]}"
    
    cipher_used = "Plaintext"
    
    if is_secure:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        cert_file = os.path.join(base_dir, "Check RTMPS", "server.crt")
        key_file = os.path.join(base_dir, "Check RTMPS", "server.key")
        
        if not os.path.exists(cert_file) or not os.path.exists(key_file):
            cert_file = os.path.join(base_dir, "cert.pem")
            key_file = os.path.join(base_dir, "key.pem")
            
        if not os.path.exists(cert_file) or not os.path.exists(key_file):
            cert_file, key_file = generate_self_signed_cert()
            
        if not cert_file or not key_file or not os.path.exists(cert_file) or not os.path.exists(key_file):
            print("[-] RTMPS connection failed: certificates not found.")
            try:
                conn.close()
            except:
                pass
            return
            
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ciphers = (
            'ECDHE-RSA-AES128-GCM-SHA256:'
            'ECDHE-RSA-AES256-GCM-SHA384:'
            'AES128-SHA:'
            'AES256-SHA'
        )
        try:
            context.set_ciphers(ciphers)
            context.load_cert_chain(certfile=cert_file, keyfile=key_file)
        except Exception as e:
            print(f"[-] RTMPS Context error: {e}")
            try:
                conn.close()
            except:
                pass
            return
            
        try:
            ssl_socket = context.wrap_socket(conn, server_side=True)
            conn = ssl_socket
            cipher_info = conn.cipher()
            version = conn.version()
            if cipher_info:
                cipher_used = f"{version} ({cipher_info[0]})"
            else:
                cipher_used = "Encrypted (Unknown)"
        except Exception as e:
            print(f"[-] RTMPS TLS Handshake failed: {e}")
            try:
                conn.close()
            except:
                pass
            return

    conn_entry = {
        "id": len(rtmp_connections) + 1,
        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "type": "RTMPS" if is_secure else "RTMP",
        "client": client_address_str,
        "cipher": cipher_used,
        "bytes_received": 0,
        "status": "Streaming"
    }
    rtmp_connections.append(conn_entry)
    
    print(f"[+] {conn_entry['type']} connection established from {client_address_str} using {cipher_used}")
    
    try:
        while rtmp_servers_running:
            data = conn.recv(4096)
            if not data:
                break
            conn_entry["bytes_received"] += len(data)
    except Exception as e:
        print(f"[-] Network error with {conn_entry['type']} client {client_address_str}: {e}")
    finally:
        conn_entry["status"] = "Completed"
        try:
            conn.close()
        except:
            pass
        print(f"[-] Closed {conn_entry['type']} connection with {client_address_str}. Total bytes received: {conn_entry['bytes_received']}")

def rtmp_server_loop(port):
    global rtmp_socket, rtmp_servers_running
    rtmp_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    rtmp_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        rtmp_socket.bind(('', port))
        rtmp_socket.listen(10)
        print(f"[INFO] RTMP server is listening on port {port}...")
    except Exception as e:
        print(f"[-] Failed to bind RTMP to port {port}: {e}")
        rtmp_servers_running = False
        return
        
    while rtmp_servers_running:
        try:
            rtmp_socket.settimeout(1.0)
            conn, addr = rtmp_socket.accept()
            client_thread = threading.Thread(target=handle_rtmp_client, args=(conn, addr, False), daemon=True)
            client_thread.start()
        except socket.timeout:
            continue
        except Exception as e:
            if rtmp_servers_running:
                print(f"RTMP Accept error: {e}")
            break
            
    try:
        rtmp_socket.close()
    except:
        pass
    print("RTMP Server stopped.")

def rtmps_server_loop(port):
    global rtmps_socket, rtmp_servers_running
    rtmps_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    rtmps_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        rtmps_socket.bind(('', port))
        rtmps_socket.listen(10)
        print(f"[INFO] RTMPS server is listening on port {port}...")
    except Exception as e:
        print(f"[-] Failed to bind RTMPS to port {port}: {e}")
        rtmp_servers_running = False
        return
        
    while rtmp_servers_running:
        try:
            rtmps_socket.settimeout(1.0)
            conn, addr = rtmps_socket.accept()
            client_thread = threading.Thread(target=handle_rtmp_client, args=(conn, addr, True), daemon=True)
            client_thread.start()
        except socket.timeout:
            continue
        except Exception as e:
            if rtmp_servers_running:
                print(f"RTMPS Accept error: {e}")
            break
            
    try:
        rtmps_socket.close()
    except:
        pass
    print("RTMPS Server stopped.")

# Flattening Utility Functions

def flatten_json(data, prefix=""):
    """
    Recursively flattens a nested JSON dictionary into a single-level dictionary
    with dot-separated keys.
    """
    result = {}
    if isinstance(data, dict):
        for k, v in data.items():
            p = f"{prefix}.{k}" if prefix else k
            result.update(flatten_json(v, p))
    elif isinstance(data, list):
        for i, v in enumerate(data):
            p = f"{prefix}[{i}]"
            result.update(flatten_json(v, p))
    else:
        result[prefix] = str(data)
    return result

def xml_to_dict(element):
    """
    Converts a nested XML ElementTree Element into a dictionary format.
    """
    res = {}
    # Parse element attributes
    for k, v in element.attrib.items():
        res[f"@{k}"] = v
    
    # Parse element children
    has_children = False
    for child in element:
        has_children = True
        child_res = xml_to_dict(child)
        child_tag = child.tag.split('}')[-1]  # Strip XML namespace
        if child_tag in res:
            if not isinstance(res[child_tag], list):
                res[child_tag] = [res[child_tag]]
            res[child_tag].append(child_res)
        else:
            res[child_tag] = child_res
            
    # Parse element text content
    if element.text and element.text.strip():
        text_val = element.text.strip()
        if not has_children and not element.attrib:
            return text_val
        res["#text"] = text_val
    return res

def parse_xml_to_flat_dict(body_bytes):
    """
    Parses XML bytes and returns a flattened key-value dictionary.
    """
    try:
        root = ET.fromstring(body_bytes)
        dict_repr = xml_to_dict(root)
        root_tag = root.tag.split('}')[-1]
        return flatten_json({root_tag: dict_repr})
    except Exception as e:
        return {"xml_parse_error": str(e)}

def parse_json_to_flat_dict(body_bytes):
    """
    Parses JSON bytes and returns a flattened key-value dictionary.
    """
    try:
        data = json.loads(body_bytes.decode('utf-8', errors='ignore'))
        return flatten_json(data)
    except Exception as e:
        return {"json_parse_error": str(e)}

def parse_dahua_text_to_flat_dict(body_bytes):
    """
    Parses Dahua's key=value config string response into a flat dictionary.
    """
    flat = {}
    try:
        text = body_bytes.decode('utf-8', errors='ignore')
        for line in text.splitlines():
            if '=' in line:
                k, v = line.split('=', 1)
                flat[k.strip()] = v.strip().replace('"', '')
    except Exception as e:
        flat["text_parse_error"] = str(e)
    return flat


# Camera HTTP Handlers

def make_authenticated_request(url, username, password, method="GET", data=None, headers=None):
    password_mgr = urllib.request.HTTPPasswordMgrWithDefaultRealm()
    password_mgr.add_password(None, url, username, password)
    
    digest_handler = urllib.request.HTTPDigestAuthHandler(password_mgr)
    basic_handler = urllib.request.HTTPBasicAuthHandler(password_mgr)
    
    context = ssl._create_unverified_context()
    https_handler = urllib.request.HTTPSHandler(context=context)
    
    opener = urllib.request.build_opener(digest_handler, basic_handler, https_handler)
    
    req = urllib.request.Request(url, data=data, method=method)
    if headers:
        for k, v in headers.items():
            req.add_header(k, v)
            
    try:
        with opener.open(req, timeout=6) as response:
            return response.read(), response.status
    except urllib.error.HTTPError as e:
        try:
            err_body = e.read()
        except:
            err_body = b""
        body_snip = err_body.decode('utf-8', errors='ignore')[:200]
        raise Exception(f"HTTP {e.code} ({e.reason}): {body_snip}")
    except Exception as e:
        raise Exception(f"Connection failed: {str(e)}")

def make_onvif_soap_request(url, username, password, action, body_xml):
    header_xml = ""
    if username:
        nonce_raw = os.urandom(16)
        nonce_b64 = base64.b64encode(nonce_raw).decode('utf-8')
        created = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        
        hasher = hashlib.sha1()
        hasher.update(nonce_raw)
        hasher.update(created.encode('utf-8'))
        hasher.update(password.encode('utf-8'))
        digest_b64 = base64.b64encode(hasher.digest()).decode('utf-8')
        
        header_xml = f"""
        <soap:Header>
          <Security s:mustUnderstand="1" xmlns="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd"
                    xmlns:wsu="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-utility-1.0.xsd"
                    xmlns:s="http://www.w3.org/2003/05/soap-envelope">
            <UsernameToken>
              <Username>{username}</Username>
              <Password Type="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-username-token-profile-1.0#PasswordDigest">{digest_b64}</Password>
              <Nonce EncodingType="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-soap-message-security-1.0#Base64Binary">{nonce_b64}</Nonce>
              <wsu:Created>{created}</wsu:Created>
            </UsernameToken>
          </Security>
        </soap:Header>
        """
        
    soap_envelope = f"""<?xml version="1.0" encoding="utf-8"?>
    <soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"
                   xmlns:tds="http://www.onvif.org/ver10/device/wsdl">
      {header_xml}
      <soap:Body>
        {body_xml}
      </soap:Body>
    </soap:Envelope>
    """
    
    headers = {
        "Content-Type": "application/soap+xml; charset=utf-8; action=\"" + action + "\"",
        "SOAPAction": action
    }
    
    context = ssl._create_unverified_context()
    req = urllib.request.Request(url, data=soap_envelope.encode('utf-8'), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, context=context, timeout=6) as response:
            return response.read(), response.status
    except urllib.error.HTTPError as e:
        try:
            err_body = e.read()
        except:
            err_body = b""
        body_snip = err_body.decode('utf-8', errors='ignore')[:200]
        raise Exception(f"SOAP HTTP {e.code}: {body_snip}")
    except Exception as e:
        raise Exception(f"SOAP Connection failed: {str(e)}")


# Brand Drivers

def try_milesight(base_url, username, password):
    """
    Queries Milesight HTTP APIs. Falls back to ONVIF if HTTP endpoints fail.
    """
    errors = []
    all_fields = {}
    
    # 1. Try /api/sys
    try:
        url = f"{base_url}/api/sys"
        body, _ = make_authenticated_request(url, username, password)
        all_fields.update(parse_json_to_flat_dict(body))
        
        data = json.loads(body.decode('utf-8', errors='ignore'))
        model = data.get("deviceModel") or data.get("model") or "Milesight Camera"
        serial = data.get("sn") or data.get("serialNumber") or "Unknown"
        mac = data.get("mac") or "Unknown"
        firmware = data.get("firmwareVersion") or "Unknown"
        
        if mac != "Unknown":
            mac = mac.strip().replace("-", ":").upper()
            
        return {
            "brand": "Milesight",
            "model": model,
            "serialNumber": serial,
            "macAddress": mac,
            "uid": serial,
            "firmware": firmware,
            "all_fields": all_fields
        }
    except Exception as e:
        errors.append(f"/api/sys endpoint failed: {str(e)}")
        
    # 2. Try /api/v1/system/getSystemInfo
    try:
        url = f"{base_url}/api/v1/system/getSystemInfo"
        body, _ = make_authenticated_request(url, username, password)
        all_fields.update(parse_json_to_flat_dict(body))
        
        data = json.loads(body.decode('utf-8', errors='ignore'))
        sys_info = data.get("systemInfo", data)
        model = sys_info.get("model") or sys_info.get("deviceModel") or "Milesight Camera"
        serial = sys_info.get("sn") or sys_info.get("serialNumber") or "Unknown"
        mac = sys_info.get("mac") or "Unknown"
        firmware = sys_info.get("firmwareVersion") or "Unknown"
        
        if mac != "Unknown":
            mac = mac.strip().replace("-", ":").upper()
            
        return {
            "brand": "Milesight",
            "model": model,
            "serialNumber": serial,
            "macAddress": mac,
            "uid": serial,
            "firmware": firmware,
            "all_fields": all_fields
        }
    except Exception as e:
        errors.append(f"/api/v1/system/getSystemInfo failed: {str(e)}")
        
    # 3. ONVIF Fallback
    try:
        onvif_res = try_onvif(base_url, username, password)
        onvif_res["brand"] = "Milesight (ONVIF)"
        return onvif_res
    except Exception as e:
        errors.append(f"ONVIF fallback failed: {str(e)}")
        
    raise Exception("Milesight scan failed:\n" + "\n".join(errors))

def try_unv(base_url, username, password):
    """
    Queries Uniview (UNV) LAPI.
    """
    url = f"{base_url}/LAPI/V1.0/System/DeviceBasicInfo"
    body, _ = make_authenticated_request(url, username, password)
    
    all_fields = parse_json_to_flat_dict(body)
    data = json.loads(body.decode('utf-8', errors='ignore'))
    
    device_info = data.get("DeviceInfo", {})
    model = device_info.get("Model") or "UNV Camera"
    serial = device_info.get("SerialNumber") or "Unknown"
    mac = device_info.get("MacAddress") or "Unknown"
    firmware = device_info.get("FirmwareVersion") or "Unknown"
    
    if mac != "Unknown":
        mac = mac.strip().replace("-", ":").upper()
        
    return {
        "brand": "Uniview (UNV)",
        "model": model,
        "serialNumber": serial,
        "macAddress": mac,
        "uid": serial,
        "firmware": firmware,
        "all_fields": all_fields
    }

def try_hikvision(base_url, username, password):
    all_fields = {}
    
    # 1. Device Info
    info_url = f"{base_url}/ISAPI/System/deviceInfo"
    body, _ = make_authenticated_request(info_url, username, password)
    all_fields.update(parse_xml_to_flat_dict(body))
    
    root = ET.fromstring(body)
    
    def get_tag_value(xml_root, tag_name):
        for elem in xml_root.iter():
            if elem.tag.split('}')[-1] == tag_name:
                return elem.text
        return None
        
    model = get_tag_value(root, "model")
    serial = get_tag_value(root, "serialNumber")
    mac = get_tag_value(root, "macAddress")
    device_id = get_tag_value(root, "deviceID")
    firmware = get_tag_value(root, "firmwareVersion")
    firmware_date = get_tag_value(root, "firmwareReleasedDate")
    
    if firmware and firmware_date:
        firmware = f"{firmware} ({firmware_date})"
        
    uid = device_id or serial
    
    # 2. Network interfaces
    if not mac:
        try:
            net_url = f"{base_url}/ISAPI/System/Network/interfaces"
            net_body, _ = make_authenticated_request(net_url, username, password)
            all_fields.update(parse_xml_to_flat_dict(net_body))
            
            net_root = ET.fromstring(net_body)
            mac = get_tag_value(net_root, "physicalAddress")
        except:
            pass
            
    if mac:
        mac = mac.strip().replace("-", ":").upper()
        
    return {
        "brand": "Hikvision",
        "model": model or "Unknown",
        "serialNumber": serial or "Unknown",
        "macAddress": mac or "Unknown",
        "uid": uid or "Unknown",
        "firmware": firmware or "Unknown",
        "all_fields": all_fields
    }

def try_dahua(base_url, username, password):
    all_fields = {}
    
    # 1. Device info
    info_url = f"{base_url}/cgi-bin/magicBox.cgi?action=getSystemInfo"
    body, _ = make_authenticated_request(info_url, username, password)
    all_fields.update(parse_dahua_text_to_flat_dict(body))
    
    info_text = body.decode('utf-8', errors='ignore')
    info = {}
    for line in info_text.splitlines():
        if '=' in line:
            k, v = line.split('=', 1)
            info[k.strip()] = v.strip()
            
    model = info.get("deviceType") or info.get("processor")
    serial = info.get("serialNumber")
    
    # 2. Network config
    mac = "Unknown"
    try:
        net_url = f"{base_url}/cgi-bin/configManager.cgi?action=getConfig&name=Network"
        net_body, _ = make_authenticated_request(net_url, username, password)
        all_fields.update(parse_dahua_text_to_flat_dict(net_body))
        
        net_text = net_body.decode('utf-8', errors='ignore')
        for line in net_text.splitlines():
            if 'PhysicalAddress' in line and '=' in line:
                _, v = line.split('=', 1)
                mac = v.strip().replace('"', '')
                break
    except:
        pass
        
    if mac != "Unknown":
        mac = mac.strip().replace("-", ":").upper()
        
    # 3. Version info
    firmware = "Unknown"
    try:
        ver_url = f"{base_url}/cgi-bin/magicBox.cgi?action=getSoftwareVersion"
        ver_body, _ = make_authenticated_request(ver_url, username, password)
        all_fields.update(parse_dahua_text_to_flat_dict(ver_body))
        
        ver_text = ver_body.decode('utf-8', errors='ignore')
        ver_info = {}
        for line in ver_text.splitlines():
            if '=' in line:
                k, v = line.split('=', 1)
                ver_info[k.strip()] = v.strip()
        version = ver_info.get("version")
        build_date = ver_info.get("buildDate")
        if version:
            firmware = f"{version} (Build {build_date})" if build_date else version
    except:
        pass
        
    return {
        "brand": "Dahua",
        "model": model or "Unknown",
        "serialNumber": serial or "Unknown",
        "macAddress": mac,
        "uid": serial or "Unknown",
        "firmware": firmware,
        "all_fields": all_fields
    }

def try_onvif(base_url, username, password):
    all_fields = {}
    url = f"{base_url}/onvif/device_service"
    
    # 1. Device Info
    body_xml = "<tds:GetDeviceInformation/>"
    action = "http://www.onvif.org/ver10/device/wsdl/GetDeviceInformation"
    body, _ = make_onvif_soap_request(url, username, password, action, body_xml)
    all_fields.update(parse_xml_to_flat_dict(body))
    
    root = ET.fromstring(body)
    
    def get_tag_value(xml_root, tag_name):
        for elem in xml_root.iter():
            if elem.tag.split('}')[-1] == tag_name:
                return elem.text
        return None
        
    manufacturer = get_tag_value(root, "Manufacturer") or "ONVIF Device"
    model = get_tag_value(root, "Model") or "Unknown"
    serial = get_tag_value(root, "SerialNumber") or "Unknown"
    firmware = get_tag_value(root, "FirmwareVersion") or "Unknown"
    hardware_id = get_tag_value(root, "HardwareId") or "Unknown"
    
    # 2. Network interfaces
    mac = "Unknown"
    try:
        net_body_xml = "<tds:GetNetworkInterfaces/>"
        net_action = "http://www.onvif.org/ver10/device/wsdl/GetNetworkInterfaces"
        net_body, _ = make_onvif_soap_request(url, username, password, net_action, net_body_xml)
        all_fields.update(parse_xml_to_flat_dict(net_body))
        
        net_root = ET.fromstring(net_body)
        mac = get_tag_value(net_root, "HardwareAddress")
    except:
        pass
        
    if mac != "Unknown" and mac:
        mac = mac.strip().replace("-", ":").upper()
        
    uid = hardware_id if hardware_id != "Unknown" else serial
    
    return {
        "brand": manufacturer,
        "model": model,
        "serialNumber": serial,
        "macAddress": mac or "Unknown",
        "uid": uid,
        "firmware": firmware,
        "all_fields": all_fields
    }

def check_port_cipher(ip, port):
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(0.8)
    try:
        sock.connect((ip, port))
    except Exception:
        return "closed"
        
    context = ssl.create_default_context()
    context.check_hostname = False
    context.verify_mode = ssl.CERT_NONE
    
    try:
        ssl_sock = context.wrap_socket(sock, server_hostname=ip)
        cipher_info = ssl_sock.cipher()
        version = ssl_sock.version()
        ssl_sock.close()
        if cipher_info:
            return f"{version} ({cipher_info[0]})"
        return "Encrypted (Unknown Cipher)"
    except ssl.SSLError:
        sock.close()
        return "plaintext / không mã hoá"
    except Exception:
        sock.close()
        return "plaintext / không mã hoá"

def check_cipher_suite(ip, port):
    # Directly use SSL socket to determine cipher suite without external OpenSSL dependency.
    # Returns a string like "TLSv1.2 (AES256-GCM-SHA384)" or "plaintext / không mã hoá" for non‑TLS services.
    return check_port_cipher(ip, port)

def check_ports(ip):
    ports_to_check = {
        80: "HTTP Web / ONVIF / CGI",
        443: "HTTPS Web / ONVIF Secure",
        554: "RTSP (Streaming Video)",
        1935: "RTMP (Flash Streaming)",
        8000: "Hikvision SDK / Control",
        37777: "Dahua SDK / Control (TCP)",
        37778: "Dahua SDK / Control (UDP)"
    }
    
    scanned_ports = []
    enabled_services = []
    
    for port, name in ports_to_check.items():
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(0.6)
        result = sock.connect_ex((ip, port))
        is_open = (result == 0)
        sock.close()
        
        cipher_str = "closed"
        if is_open:
            cipher_str = check_cipher_suite(ip, port)
            
        scanned_ports.append({
            "port": port,
            "name": name,
            "status": "OPEN // 開放" if is_open else "CLOSED // 閉鎖",
            "cipher": cipher_str
        })
        
        if is_open:
            if port in [80, 443]:
                enabled_services.extend([
                    "HTTP/HTTPS Web Management Interface (ウェブ管理画面)",
                    "ONVIF Device Web Services (ONVIFデバイスウェブサービス)",
                    "Vendor-Specific HTTP API / CGI (各社独自HTTP API/CGI)"
                ])
            elif port == 554:
                enabled_services.append("RTSP Real-time Video/Audio Streaming (RTSPリアルタイム動画ストリーミング)")
            elif port == 8000:
                enabled_services.append("Hikvision SDK integration connection (Hikvision SDK統合接続)")
            elif port in [37777, 37778]:
                enabled_services.append("Dahua Private SDK protocol (DahuaプライベートSDKプロトコル)")
                
    return scanned_ports, enabled_services

def fetch_camera_info(ip, port, username, password, protocol, use_https):
    scheme = "https" if use_https else "http"
    base_url = f"{scheme}://{ip}:{port}"
    
    errors = []
    result = None
    
    # 1. Single Protocol Selection
    try:
        if protocol == "milesight":
            result = try_milesight(base_url, username, password)
        elif protocol == "unv":
            result = try_unv(base_url, username, password)
        elif protocol == "hikvision":
            result = try_hikvision(base_url, username, password)
        elif protocol == "dahua":
            result = try_dahua(base_url, username, password)
        elif protocol == "onvif":
            result = try_onvif(base_url, username, password)
    except Exception as e:
        errors.append(f"Protocol selection {protocol} failed: {str(e)}")
        
    if result is None and protocol == "auto":
        # 2. Auto-Detect Sequence
        # Priority 1: Milesight
        try:
            result = try_milesight(base_url, username, password)
        except Exception as e:
            errors.append(f"Milesight attempt failed: {str(e)}")
            
        # Priority 2: UNV
        if result is None:
            try:
                result = try_unv(base_url, username, password)
            except Exception as e:
                errors.append(f"Uniview (UNV) attempt failed: {str(e)}")
                
        # Priority 3: Hikvision
        if result is None:
            try:
                result = try_hikvision(base_url, username, password)
            except Exception as e:
                errors.append(f"Hikvision attempt failed: {str(e)}")
                
        # Priority 4: Dahua
        if result is None:
            try:
                result = try_dahua(base_url, username, password)
            except Exception as e:
                errors.append(f"Dahua attempt failed: {str(e)}")
                
        # Priority 5: Standard ONVIF SOAP
        if result is None:
            try:
                result = try_onvif(base_url, username, password)
            except Exception as e:
                errors.append(f"ONVIF attempt failed: {str(e)}")
                
    if result is None:
        details = "\n".join([f"- {err}" for err in errors])
        raise Exception(f"Authentication or connection failed across all protocols.\nDetails:\n{details}")
        
    # Ensure macAddress is populated by searching all_fields if it is missing or "Unknown"
    mac = result.get("macAddress")
    
    import re
    def find_mac_address(val, allow_raw=False):
        if not val:
            return None
        val_str = str(val).strip()
        
        # 1. Standard MAC with colons or hyphens: e.g. 00:1A:2B:3C:4D:5E or 00-1A-2B-3C-4D-5E
        match = re.search(r'([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})', val_str)
        if match:
            return match.group(0).replace("-", ":").upper()
            
        # 2. Cisco format: e.g. 001a.2b3c.4d5e
        match = re.search(r'([0-9A-Fa-f]{4}\.){2}([0-9A-Fa-f]{4})', val_str)
        if match:
            clean = match.group(0).replace(".", "")
            return ":".join(clean[i:i+2] for i in range(0, 12, 2)).upper()
            
        # 3. Raw hex string of length 12: e.g. 001A2B3C4D5E
        if allow_raw:
            stripped = val_str.replace('"', '').replace("'", "").replace('[', '').replace(']', '').strip()
            clean = re.sub(r'[^0-9A-Fa-f]', '', stripped)
            if len(clean) == 12 and len(stripped) == 12:
                return ":".join(clean[i:i+2] for i in range(0, 12, 2)).upper()
                
        return None

    extracted = find_mac_address(mac, allow_raw=True)
    if extracted:
        result["macAddress"] = extracted
    else:
        all_fields = result.get("all_fields", {})
        found_mac = None
        mac_key_terms = ["mac", "physical", "hardware", "phys", "hw", "ethernet", "eth"]
        
        # Try keys first (with normalization)
        for k, v in all_fields.items():
            k_low = k.lower()
            k_normalized = re.sub(r'[^a-z0-9]', '', k_low)
            if any(term in k_normalized for term in mac_key_terms):
                extracted = find_mac_address(v, allow_raw=True)
                if extracted:
                    found_mac = extracted
                    break
                    
        # Try values next
        if not found_mac:
            for k, v in all_fields.items():
                extracted = find_mac_address(v, allow_raw=False)
                if extracted:
                    found_mac = extracted
                    break
                    
        if found_mac:
            result["macAddress"] = found_mac
        else:
            result["macAddress"] = "Unknown"

    # Inject scanned ports and services analysis
    ports_info, services_info = check_ports(ip)
    result["ports"] = ports_info
    result["services"] = services_info
    
    return result


def scan_single_port(ip, port):
    common_ports = {
        21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "dns",
        80: "http", 110: "pop3", 135: "msrpc", 139: "netbios-ssn",
        143: "imap", 443: "https", 445: "microsoft-ds", 554: "rtsp",
        993: "imaps", 995: "pop3s", 1935: "rtmp", 3306: "mysql",
        3389: "ms-wbt-server", 5000: "upnp / synology", 8000: "hikvision-sdk / http-alt",
        8080: "http-proxy / onvif", 8081: "http-alt", 8082: "http-alt",
        8090: "onvif", 8899: "onvif-device", 9000: "camera-sdk",
        34567: "dvr-control", 37777: "dahua-sdk", 37778: "dahua-udp"
    }
    
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(0.5)
    result = sock.connect_ex((ip, port))
    sock.close()
    
    if result == 0:
        service_name = common_ports.get(port, "unknown")
        cipher_str = check_cipher_suite(ip, port)
        return port, "open", service_name, cipher_str
    return None

def run_nmap_style_scan(ip):
    start_time = time.time()
    
    # Generate list of ports to scan: 1 to 1024 + specific high ports
    ports_to_scan = list(range(1, 1025))
    high_ports = [1935, 3306, 3389, 5000, 8000, 8080, 8081, 8082, 8090, 8899, 9000, 34567, 37777, 37778]
    for hp in high_ports:
        if hp not in ports_to_scan:
            ports_to_scan.append(hp)
            
    ports_to_scan.sort()
    
    open_ports = []
    
    # Multi-threaded execution with ThreadPoolExecutor
    with concurrent.futures.ThreadPoolExecutor(max_workers=120) as executor:
        futures = {executor.submit(scan_single_port, ip, p): p for p in ports_to_scan}
        for future in concurrent.futures.as_completed(futures):
            res = future.result()
            if res:
                open_ports.append(res)
                
    open_ports.sort(key=lambda x: x[0])
    
    # Formulate Nmap-style output string
    scan_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    elapsed = time.time() - start_time
    
    report = []
    report.append(f"Starting Nmap-style scan at {scan_date}")
    report.append(f"Nmap scan report for {ip}")
    report.append("Host is up.")
    report.append("")
    report.append(f"{'PORT':<10} {'STATE':<10} {'SERVICE':<15} {'CIPHER/ENCRYPTION':<30}")
    
    if open_ports:
        for port, state, service, cipher in open_ports:
            port_proto = f"{port}/tcp"
            report.append(f"{port_proto:<10} {state:<10} {service:<15} {cipher:<30}")
    else:
        report.append("No open ports detected in the scanned range.")
        
    report.append("")
    report.append(f"Nmap done: 1 IP address scanned in {elapsed:.2f} seconds")
    
    return "\n".join(report)


# HTTP Server Implementation

class CameraToolRequestHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        sys.stdout.write("%s - - [%s] %s\n" %
                         (self.address_string(),
                          self.log_date_time_string(),
                          format%args))
                          
    def do_GET(self):
        path = self.path
        if path == "/" or path == "":
            path = "/index.html"
            
        path = path.split('?')[0]
        
        # Intercept SMTP status API
        if path == "/api/smtp/status" or path == "/api/smtp-status":
            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({
                "success": True,
                "running": smtp_server_running,
                "port": smtp_port,
                "mails": smtp_mails
            }).encode('utf-8'))
            return
            
        # Intercept RTMP status API
        if path == "/api/rtmp/status" or path == "/api/rtmp-status":
            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({
                "success": True,
                "running": rtmp_servers_running,
                "rtmp_port": rtmp_port,
                "rtmps_port": rtmps_port,
                "connections": rtmp_connections
            }).encode('utf-8'))
            return
        # New SFTP status endpoint
        if path == "/api/sftp/status" or path == "/api/sftp-status":
            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            
            sftp_storage_dir = "Check SFTP/received"
            try:
                from pathlib import Path as _Path
                cfg_path = _Path('Check SFTP/config.json')
                if cfg_path.exists():
                    with open(cfg_path, 'r', encoding='utf-8') as f:
                        cfg = json.load(f)
                        sftp_storage_dir = cfg.get("storage_dir", "Check SFTP/received")
            except:
                pass
                
            uploads = get_sftp_uploads(sftp_storage_dir)
            
            self.wfile.write(json.dumps({
                "success": True,
                "running": sftp_server_running,
                "port": sftp_port,
                "uploads": uploads
            }).encode('utf-8'))
            return
            
        # Prevent Directory Traversal
        safe_path = os.path.normpath(path.lstrip("/"))
        if safe_path.startswith("..") or os.path.isabs(safe_path):
            self.send_error(403, "Access Denied")
            return
            
        filename = os.path.join("public", safe_path)
        
        if os.path.exists(filename) and os.path.isfile(filename):
            self.send_response(200)
            
            # Content Type mappings
            if filename.endswith(".html"):
                self.send_header("Content-type", "text/html; charset=utf-8")
            elif filename.endswith(".css"):
                self.send_header("Content-type", "text/css; charset=utf-8")
            elif filename.endswith(".js"):
                self.send_header("Content-type", "application/javascript; charset=utf-8")
            elif filename.endswith(".png"):
                self.send_header("Content-type", "image/png")
            elif filename.endswith(".svg"):
                self.send_header("Content-type", "image/svg+xml")
            elif filename.endswith(".ico"):
                self.send_header("Content-type", "image/x-icon")
            else:
                self.send_header("Content-type", "application/octet-stream")
                
            self.end_headers()
            with open(filename, "rb") as f:
                self.wfile.write(f.read())
        else:
            self.send_error(404, "File Not Found")
            
    def do_POST(self):
        if self.path == "/api/fetch-camera-info":
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            try:
                params = json.loads(post_data.decode('utf-8'))
                ip = params.get("ip")
                port = int(params.get("port", 80))
                username = params.get("username", "")
                password = params.get("password", "")
                protocol = params.get("protocol", "auto")
                use_https = params.get("useHttps", False)
                
                if not ip:
                    raise ValueError("IP address is required.")
                    
                result = fetch_camera_info(ip, port, username, password, protocol, use_https)
                
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                
                self.wfile.write(json.dumps({
                    "success": True, 
                    "data": result
                }).encode('utf-8'))
                
            except Exception as e:
                # Retrieve diagnostic ports/services info even if camera query failed
                ports_info = []
                services_info = []
                try:
                    ports_info, services_info = check_ports(ip)
                except Exception:
                    pass
                
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                
                self.wfile.write(json.dumps({
                    "success": False, 
                    "error": str(e),
                    "ports": ports_info,
                    "services": services_info
                }).encode('utf-8'))
        elif self.path == "/api/nmap-scan":
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            try:
                params = json.loads(post_data.decode('utf-8'))
                ip = params.get("ip")
                
                if not ip:
                    raise ValueError("IP address is required.")
                    
                result = run_nmap_style_scan(ip)
                
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                
                self.wfile.write(json.dumps({
                    "success": True, 
                    "nmap_report": result
                }).encode('utf-8'))
                
            except Exception as e:
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                
                self.wfile.write(json.dumps({
                    "success": False, 
                    "error": str(e)
                }).encode('utf-8'))
        elif self.path == "/api/smtp/toggle" or self.path == "/api/smtp-toggle":
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                params = json.loads(post_data.decode('utf-8'))
                action = params.get("action")
                port = int(params.get("port", 1025))
                
                global smtp_server_running, smtp_port, smtp_thread
                
                if action == "start":
                    if smtp_server_running:
                        raise Exception("SMTP Server is already running.")
                    smtp_port = port
                    smtp_server_running = True
                    smtp_thread = threading.Thread(target=smtp_server_loop, args=(port,), daemon=True)
                    smtp_thread.start()
                    time.sleep(0.5)
                    if not smtp_server_running:
                        raise Exception(f"Failed to start SMTP server on port {port}. Port might be in use or requires admin rights.")
                    msg = f"SMTP Server successfully started on port {port}."
                else:
                    if not smtp_server_running:
                        raise Exception("SMTP Server is not running.")
                    smtp_server_running = False
                    try:
                        if smtp_socket:
                            smtp_socket.close()
                    except:
                        pass
                    msg = "SMTP Server stopped."
                    
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": True,
                    "message": msg,
                    "running": smtp_server_running,
                    "port": smtp_port
                }).encode('utf-8'))
            except Exception as e:
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": False,
                    "error": str(e)
                }).encode('utf-8'))
                
        elif self.path == "/api/smtp/clear" or self.path == "/api/smtp-clear":
            global smtp_mails
            smtp_mails = []
            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({
                "success": True,
                "message": "SMTP received emails cleared."
            }).encode('utf-8'))
            
        elif self.path == "/api/rtmp/toggle" or self.path == "/api/rtmp-toggle":
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                params = json.loads(post_data.decode('utf-8'))
                action = params.get("action")
                port_rtmp = int(params.get("rtmp_port", 1935))
                port_rtmps = int(params.get("rtmps_port", 1936))
                
                global rtmp_servers_running, rtmp_port, rtmps_port, rtmp_thread, rtmps_thread
                
                if action == "start":
                    if rtmp_servers_running:
                        raise Exception("RTMP/RTMPS Servers are already running.")
                    
                    rtmp_port = port_rtmp
                    rtmps_port = port_rtmps
                    rtmp_servers_running = True
                    
                    # Start RTMP
                    rtmp_thread = threading.Thread(target=rtmp_server_loop, args=(port_rtmp,), daemon=True)
                    rtmp_thread.start()
                    
                    # Start RTMPS
                    rtmps_thread = threading.Thread(target=rtmps_server_loop, args=(port_rtmps,), daemon=True)
                    rtmps_thread.start()
                    
                    time.sleep(0.5)
                    if not rtmp_servers_running:
                        raise Exception("Failed to start RTMP/RTMPS servers. Ports might be in use or require admin rights.")
                    msg = f"RTMP server (port {port_rtmp}) and RTMPS server (port {port_rtmps}) successfully started."
                else:
                    if not rtmp_servers_running:
                        raise Exception("RTMP/RTMPS Servers are not running.")
                    rtmp_servers_running = False
                    
                    try:
                        if rtmp_socket:
                            rtmp_socket.close()
                    except:
                        pass
                    try:
                        if rtmps_socket:
                            rtmps_socket.close()
                    except:
                        pass
                        
                    msg = "RTMP/RTMPS Servers stopped."
                    
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": True,
                    "message": msg,
                    "running": rtmp_servers_running,
                    "rtmp_port": rtmp_port,
                    "rtmps_port": rtmps_port
                }).encode('utf-8'))
            except Exception as e:
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": False,
                    "error": str(e)
                }).encode('utf-8'))
                
        elif self.path == "/api/rtmp/clear" or self.path == "/api/rtmp-clear":
            global rtmp_connections
            rtmp_connections = [c for c in rtmp_connections if c["status"] == "Streaming"]
            self.send_response(200)
            self.send_header("Content-type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({
                "success": True,
                "message": "Cleared completed streams."
            }).encode('utf-8'))
        elif self.path == "/api/sftp/toggle" or self.path == "/api/sftp-toggle":
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                params = json.loads(post_data.decode('utf-8'))
                action = params.get("action")  # 'start' or 'stop'
                port = params.get("port")
                username = params.get("username")
                password = params.get("password")
                storage_dir = params.get("storage_dir")
                listen_host = params.get("listen_host", "0.0.0.0")
                
                global sftp_server_running, sftp_port, sftp_server_thread, sftp_app_module
                
                if action == "start":
                    if sftp_server_running:
                        raise Exception("SFTP Server is already running.")
                    
                    sftp_port = int(port) if port else 2222
                    
                    # Load module in main thread to avoid race conditions
                    import importlib.util
                    from pathlib import Path as _Path
                    _module_path = _Path('Check SFTP/app.py')
                    _spec = importlib.util.spec_from_file_location('sftp_app', _module_path)
                    sftp_app_module = importlib.util.module_from_spec(_spec)
                    _spec.loader.exec_module(sftp_app_module)
                    
                    sftp_server_running = True
                    
                    def sftp_thread_func():
                        serve = sftp_app_module.serve
                        load_config = sftp_app_module.load_config
                        
                        cfg = load_config(_Path('Check SFTP/config.json'))
                        cfg['listen_port'] = sftp_port
                        cfg['listen_host'] = listen_host
                        if username:
                            cfg['username'] = username
                        if password:
                            cfg['password'] = password
                        if storage_dir:
                            cfg['storage_dir'] = storage_dir
                            
                        sftp_app_module.sftp_running = True
                        serve(cfg)
                        
                    sftp_server_thread = threading.Thread(target=sftp_thread_func, daemon=True)
                    sftp_server_thread.start()
                    time.sleep(0.5)
                    if not sftp_server_running:
                        raise Exception("Failed to start SFTP server. Port might be in use or requires admin rights.")
                    msg = f"SFTP Server successfully started on port {sftp_port}."
                else:
                    if not sftp_server_running:
                        raise Exception("SFTP Server is not running.")
                    sftp_server_running = False
                    if sftp_app_module:
                        sftp_app_module.sftp_running = False
                    msg = "SFTP Server stopped."
                    
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": True,
                    "message": msg,
                    "running": sftp_server_running,
                    "port": sftp_port
                }).encode('utf-8'))
            except Exception as e:
                self.send_response(200)
                self.send_header("Content-type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "success": False,
                    "error": str(e)
                }).encode('utf-8'))
        else:
            self.send_error(404, "Endpoint Not Found")

def open_browser(port):
    time.sleep(0.8)
    url = f"http://localhost:{port}"
    
    # Check for Edge/Chrome paths on Windows to open in native borderless app window mode
    if sys.platform == "win32":
        edge_paths = [
            os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
        ]
        chrome_paths = [
            os.path.expandvars(r"%ProgramFiles%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%LocalAppData%\Google\Chrome\Application\chrome.exe"),
        ]
        
        for path in edge_paths + chrome_paths:
            if os.path.exists(path):
                try:
                    subprocess.Popen([path, f"--app={url}"])
                    return
                except Exception:
                    pass
                    
    # Fallback to standard web browser tab
    webbrowser.open(url)

def run(port=8080):
    socketserver.TCPServer.allow_reuse_address = True
    httpd = None
    actual_port = port
    
    while actual_port < port + 100:
        try:
            server_address = ('', actual_port)
            httpd = socketserver.TCPServer(server_address, CameraToolRequestHandler)
            break
        except OSError:
            print(f"Port {actual_port} is already in use. Trying port {actual_port + 1}...")
            actual_port += 1
            
    if httpd is None:
        print("Error: Could not bind to any free ports.")
        sys.exit(1)
        
    with httpd:
        print(f"====================================================")
        print(f" C-Jerome Tool running on Port {actual_port}")
        print(f" Access URL: http://localhost:{actual_port}")
        print(f"====================================================")
        
        # Open the default web browser automatically to show the GUI HUD
        threading.Thread(target=open_browser, args=(actual_port,), daemon=True).start()
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server...")
            sys.exit(0)

if __name__ == '__main__':
    port_to_run = 8080
    if len(sys.argv) > 1:
        try:
            port_to_run = int(sys.argv[1])
        except ValueError:
            pass
    run(port_to_run)
