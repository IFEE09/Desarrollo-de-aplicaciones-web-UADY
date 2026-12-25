"""Servidor local para las pruebas: como `python3 -m http.server`, pero admite muchas conexiones a la vez."""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Servidor(ThreadingHTTPServer):
    request_queue_size = 128  # De fábrica son 5: con varios navegadores a la vez se pierden archivos.


class Archivos(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


Servidor(('localhost', int(sys.argv[1])), Archivos).serve_forever()
