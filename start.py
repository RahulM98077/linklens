"""Serve the included LinkLens app locally using the Python standard library."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def main():
    parser = ArgumentParser(description='Run the LinkLens local demo')
    parser.add_argument('--port', type=int, default=8765)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent / 'docs'
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), handler)
    except OSError as error:
        parser.exit(1, f'Could not start server: {error}\nTry another port with --port 8766.\n')
    print(f'LinkLens is ready at http://127.0.0.1:{args.port}', flush=True)
    print('Open that address in your browser. Press Ctrl+C to stop.', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nLinkLens stopped.')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
