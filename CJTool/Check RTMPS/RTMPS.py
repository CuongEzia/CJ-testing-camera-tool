import socket
import ssl
import threading
import sys

def handle_camera(ssl_socket, client_address):
    print(f"\n[+] Secure connection established from: {client_address}")
    try:
        # Check which protocol and cipher suite the camera negotiated with the server
        cipher_used = ssl_socket.cipher()
        print(f"[*] Active Cipher Suite: {cipher_used}")

        # Continuously receive raw decrypted RTMP data from the camera
        while True:
            data = ssl_socket.recv(4096)
            if not data:
                print(f"[-] Camera {client_address} closed the stream connection.")
                break
            
            # Print data throughput for monitoring purposes
            print(f"[*] Received {len(data)} bytes from {client_address}")
            
            # --- CUSTOM PROCESSING AREA ---
            # Data here is raw RTMP streams already stripped of the TLS layer.
            # You can forward these bytes to a local RTMP server (port 1935),
            # or parse/write them directly into a video file storage.
            # ------------------------------

    except ssl.SSLError as se:
        print(f"[-] TLS/SSL error with {client_address}: {se}")
    except Exception as e:
        print(f"[-] Network error with {client_address}: {e}")
    finally:
        ssl_socket.close()
        print(f"[-] Closed all connections with camera: {client_address}")

def start_rtmps_server():
    bind_ip = "0.0.0.0"  # Listen on all available network interfaces
    bind_port = 1936

    # Initialize standard TCP network socket
    server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        server_socket.bind((bind_ip, bind_port))
        server_socket.listen(10)
        print(f"[INFO] RTMPS server is listening on port {bind_port}...")
    except Exception as e:
        print(f"[-] Failed to bind to port {bind_port}: {e}")
        sys.exit(1)

    # Configure SSL/TLS context for server-side operations
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    
    # -------------------------------------------------------------------------
    # DUAL CIPHER SUITE STRATEGY (ECDHE & RSA Support):
    # - 'ECDHE-RSA-...': For modern cameras (ECDHE key exchange, RSA signature).
    # - 'AES128-SHA' / 'AES256-SHA': For legacy cameras (Pure RSA key exchange).
    # - TLS 1.3 is enabled by default to optimize handshake for newer devices.
    # -------------------------------------------------------------------------
    ciphers = (
        'ECDHE-RSA-AES128-GCM-SHA256:'
        'ECDHE-RSA-AES256-GCM-SHA384:'
        'AES128-SHA:'
        'AES256-SHA'
    )
    
    try:
        context.set_ciphers(ciphers)
        print("[CIPHER] Dual cipher policy loaded: both ECDHE and RSA are accepted.")
    except Exception as e:
        print(f"[-] Failed to configure cipher suites: {e}")
        return

    # Load the SSL/TLS certificate chain generated via OpenSSL
    try:
        context.load_cert_chain(certfile="server.crt", keyfile="server.key")
        print("[CERT] Successfully loaded 'server.crt' and 'server.key'.")
    except Exception as e:
        print(f"[-] Error loading certificate files: {e}")
        print("[!] Please ensure that certificates exist in the server script directory.")
        return

    # Main server loop to intercept incoming camera connections
    while True:
        try:
            client_sock, client_addr = server_socket.accept()
            
            # Wrap the raw TCP socket into a secure TLS socket (Perform TLS handshake)
            ssl_socket = context.wrap_socket(client_sock, server_side=True)
            
            # Spawn a dedicated thread to handle the camera stream concurrently
            camera_handler = threading.Thread(target=handle_camera, args=(ssl_socket, client_addr))
            camera_handler.daemon = True
            camera_handler.start()
            
        except ssl.SSLError as handshake_error:
            print(f"[-] TLS Handshake failed with {client_addr}: {handshake_error}")
        except Exception as e:
            print(f"[-] Error accepting connection: {e}")

if __name__ == "__main__":
    try:
        start_rtmps_server()
    except KeyboardInterrupt:
        print("\n[SHUTDOWN] RTMPS server stopped by user signal.")