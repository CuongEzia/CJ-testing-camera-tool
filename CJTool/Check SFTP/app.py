import argparse
import json
import logging
import os
import posixpath
import socket
import threading
from pathlib import Path

import paramiko
from paramiko.message import Message
from paramiko import SFTPAttributes, SFTPHandle, SFTP_OK, SFTPServerInterface


DEFAULT_CONFIG = {
    "listen_host": "192.168.68.143",
    "listen_port": 22,
    "username": "admin",
    "password": "psitest135",
    "storage_dir": "received",
    "host_key_path": "host_key.pem",
    "log_dir": "logs",
}


def _format_algorithm_list(values: list[str], limit: int = 8) -> str:
    if not values:
        return "<none>"
    shown = values[:limit]
    suffix = "" if len(values) <= limit else f", ... (+{len(values) - limit})"
    return ", ".join(shown) + suffix


def load_config(path: Path) -> dict:
    config = DEFAULT_CONFIG.copy()
    if path.exists():
        with path.open("r", encoding="utf-8") as f:
            config.update(json.load(f))
    else:
        path.write_text(json.dumps(config, indent=2), encoding="utf-8")
        print(f"Created default config at {path}. Edit it before production use.")
    return config


def setup_logging(log_dir: Path) -> None:
    log_dir.mkdir(parents=True, exist_ok=True)
    log_file = log_dir / "sftp-listener.log"
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[
            logging.FileHandler(log_file, encoding="utf-8"),
            logging.StreamHandler(),
        ],
    )


def load_or_create_host_key(path: Path) -> paramiko.RSAKey:
    if path.exists():
        return paramiko.RSAKey.from_private_key_file(str(path))

    key = paramiko.RSAKey.generate(bits=2048)
    key.write_private_key_file(str(path))
    logging.info("Generated SFTP host key: %s", path)
    return key


class CameraSFTPHandle(SFTPHandle):
    def __init__(self, flags: int, local_path: Path, file_obj):
        super().__init__(flags)
        self.local_path = local_path
        self.file_obj = file_obj
        self.bytes_written = 0

    def read(self, offset, length):
        try:
            self.file_obj.seek(offset)
            return self.file_obj.read(length)
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def write(self, offset, data):
        try:
            self.file_obj.seek(offset)
            self.file_obj.write(data)
            self.file_obj.flush()
            self.bytes_written += len(data)
            return SFTP_OK
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def close(self):
        try:
            self.file_obj.close()
            if self.bytes_written:
                logging.info("Received upload: %s (%d bytes)", self.local_path, self.bytes_written)
            return SFTP_OK
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)


class CameraSFTPServer(SFTPServerInterface):
    def __init__(self, server, *args, root: Path, **kwargs):
        super().__init__(server, *args, **kwargs)
        self.root = root.resolve()

    def _to_local_path(self, sftp_path: str) -> Path:
        clean_path = posixpath.normpath("/" + sftp_path.lstrip("/"))
        parts = [part for part in clean_path.split("/") if part and part != "."]
        local_path = self.root.joinpath(*parts).resolve()

        if local_path != self.root and self.root not in local_path.parents:
            raise PermissionError("Path escapes storage root")
        return local_path

    def _attrs_for(self, path: Path, filename: str | None = None):
        attrs = SFTPAttributes.from_stat(path.stat())
        if filename is not None:
            attrs.filename = filename
        return attrs

    def list_folder(self, path):
        try:
            local_path = self._to_local_path(path)
            return [self._attrs_for(item, item.name) for item in local_path.iterdir()]
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def stat(self, path):
        try:
            return self._attrs_for(self._to_local_path(path))
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    lstat = stat

    def open(self, path, flags, attr):
        try:
            local_path = self._to_local_path(path)
            local_path.parent.mkdir(parents=True, exist_ok=True)
            fd = os.open(local_path, flags, 0o666)
            mode = "r+b" if flags & os.O_RDWR else "wb" if flags & os.O_WRONLY else "rb"
            file_obj = os.fdopen(fd, mode)
            return CameraSFTPHandle(flags, local_path, file_obj)
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def mkdir(self, path, attr):
        try:
            self._to_local_path(path).mkdir(parents=True, exist_ok=True)
            return SFTP_OK
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def remove(self, path):
        try:
            self._to_local_path(path).unlink()
            return SFTP_OK
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def rmdir(self, path):
        try:
            self._to_local_path(path).rmdir()
            return SFTP_OK
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)

    def rename(self, oldpath, newpath):
        try:
            old_local = self._to_local_path(oldpath)
            new_local = self._to_local_path(newpath)
            new_local.parent.mkdir(parents=True, exist_ok=True)
            old_local.replace(new_local)
            return SFTP_OK
        except PermissionError:
            return paramiko.SFTP_PERMISSION_DENIED
        except OSError as exc:
            return paramiko.SFTPServer.convert_errno(exc.errno)


class CameraSSHServer(paramiko.ServerInterface):
    def __init__(self, username: str, password: str):
        self.username = username
        self.password = password

    def check_auth_password(self, username, password):
        if username == self.username and password == self.password:
            logging.info("Accepted login for user '%s'", username)
            return paramiko.AUTH_SUCCESSFUL

        logging.warning("Rejected login for user '%s'", username)
        return paramiko.AUTH_FAILED

    def get_allowed_auths(self, username):
        return "password"

    def check_channel_request(self, kind, chanid):
        if kind == "session":
            return paramiko.OPEN_SUCCEEDED
        return paramiko.OPEN_FAILED_ADMINISTRATIVELY_PROHIBITED

    def check_channel_subsystem_request(self, channel, name):
        if name == "sftp":
            logging.info("Accepted SFTP subsystem request")
        return super().check_channel_subsystem_request(channel, name)


class ObservedTransport(paramiko.Transport):
    def __init__(self, sock: socket.socket, peer_address):
        super().__init__(sock)
        self.peer_address = peer_address
        self.client_kex_init = None

    def _parse_kex_init(self, message):
        if self.server_mode:
            message_copy = Message(message.asbytes())
            self.client_kex_init = self._really_parse_kex_init(message_copy)
            logging.info(
                "Client KEXINIT from %s:%s | cipher client->server proposals: %s",
                *self.peer_address,
                _format_algorithm_list(self.client_kex_init["client_encrypt_algo_list"]),
            )
            logging.info(
                "Client KEXINIT from %s:%s | cipher server->client proposals: %s",
                *self.peer_address,
                _format_algorithm_list(self.client_kex_init["server_encrypt_algo_list"]),
            )

        super()._parse_kex_init(message)

        if self.server_mode:
            kex_name = getattr(self.kex_engine, "name", type(self.kex_engine).__name__)
            logging.info(
                "SSH negotiated with %s:%s | kex=%s | hostkey=%s",
                *self.peer_address,
                kex_name,
                self.host_key_type,
            )
            logging.info(
                "SSH negotiated with %s:%s | Client Hello cipher client->server=%s | Server Hello cipher server->client=%s",
                *self.peer_address,
                self.remote_cipher,
                self.local_cipher,
            )
            logging.info(
                "SSH negotiated with %s:%s | client->server mac=%s compression=%s | server->client mac=%s compression=%s",
                *self.peer_address,
                self.remote_mac,
                self.remote_compression,
                self.local_mac,
                self.local_compression,
            )


def handle_client(client: socket.socket, address, host_key, config, storage_dir: Path):
    transport = ObservedTransport(client, address)
    transport.add_server_key(host_key)
    transport.set_subsystem_handler(
        "sftp",
        paramiko.SFTPServer,
        CameraSFTPServer,
        root=storage_dir,
    )

    try:
        server = CameraSSHServer(config["username"], config["password"])
        transport.start_server(server=server)
        channels = []
        while transport.is_active():
            channel = transport.accept(1)
            if channel is not None:
                channels.append(channel)
            channels = [channel for channel in channels if not channel.closed]
    except Exception:
        logging.exception("Connection error from %s:%s", *address)
    finally:
        transport.close()
        client.close()


sftp_running = True


def serve(config: dict) -> None:
    global sftp_running
    sftp_running = True
    storage_dir = Path(config["storage_dir"]).resolve()
    storage_dir.mkdir(parents=True, exist_ok=True)

    host_key = load_or_create_host_key(Path(config["host_key_path"]))
    listen_host = config["listen_host"]
    listen_port = int(config["listen_port"])

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        sock.bind((listen_host, listen_port))
        sock.listen(100)
        logging.info("SFTP listener running on %s:%d", listen_host, listen_port)
        logging.info("Saving uploads to %s", storage_dir)

        sock.settimeout(1.0)
        while sftp_running:
            try:
                client, address = sock.accept()
                logging.info("Incoming connection from %s:%s", *address)
                thread = threading.Thread(
                    target=handle_client,
                    args=(client, address, host_key, config, storage_dir),
                    daemon=True,
                )
                thread.start()
            except socket.timeout:
                continue
            except Exception as e:
                if sftp_running:
                    logging.error("SFTP Accept error: %s", e)
                break


def parse_args():
    parser = argparse.ArgumentParser(description="LAN SFTP listener for camera uploads")
    parser.add_argument("--config", default="config.json", help="Path to JSON config file")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    config = load_config(Path(args.config))
    setup_logging(Path(config["log_dir"]))

    if config["password"] == DEFAULT_CONFIG["password"]:
        logging.warning("Change the default SFTP password in %s before using this on a real LAN.", args.config)

    serve(config)


if __name__ == "__main__":
    main()
