#!/usr/bin/env python3
"""Restore STILLWORLD GitHub release assets in a clean clone, or check an existing library."""
import argparse, contextlib
import hashlib
import json
import os
from pathlib import Path
import shutil
import tempfile
import time
import urllib.parse
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BASE = 'https://github.com/d5dtgpt59z-cell/STILLWORLD/releases/download/'
BLOCK = 1024 * 1024

def load(name):
    return json.loads((HERE / name).read_text(encoding='utf-8'))

def inside(name):
    p = ROOT / name
    if Path(name).is_absolute() or p.resolve() != p or ROOT not in p.parents or '..' in p.parts or '.git' in p.parts:
        raise ValueError('Unexpected archive path ' + name)
    return p

def check(p, size, digest):
    if not p.is_file() or p.stat().st_size != size:
        raise ValueError('Missing file or wrong size for ' + str(p))
    h = hashlib.sha256()
    with p.open('rb') as src:
        for block in iter(lambda: src.read(BLOCK), b''):
            h.update(block)
    if h.hexdigest() != digest:
        raise ValueError('SHA-256 mismatch for ' + str(p))

def write_once(p, size, digest, write):
    if p.exists() or args.check:
        check(p, size, digest)
        return
    p.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(dir=p.parent)
    tmp = Path(name)
    try:
        with os.fdopen(fd, 'wb') as dst:
            write(dst)
        check(tmp, size, digest)
        if p.exists():
            check(p, size, digest)
        else:
            os.link(tmp, p)
    finally:
        tmp.unlink(missing_ok=True)

def fetch(tag, name, p, size, digest):
    url = BASE + tag + '/' + urllib.parse.quote(name, safe='')
    def download(out):
        print('Downloading', name, flush=True)
        for attempt in range(4):
            try:
                out.seek(0)
                out.truncate()
                with urllib.request.urlopen(url, timeout=120) as src:
                    shutil.copyfileobj(src, out, BLOCK)
                if out.tell() != size:
                    raise OSError('Short download ' + name)
                return
            except OSError:
                if attempt == 3:
                    raise
                time.sleep(3 * 2**attempt)
    write_once(p, size, digest, download)

def copy_file(dst, src, size, digest):
    def emit(out):
        with inside(src).open('rb') as f:
            shutil.copyfileobj(f, out, BLOCK)
    write_once(inside(dst), size, digest, emit)

def packages(tag):
    for name, (p, size, digest) in index[tag].items():
        fetch(tag, name, inside(p), size, digest)
    if tag == 'connected-10':
        path, size, digest = index['standalone']
        def standalone(out):
            with zipfile.ZipFile(inside('outputs/STILLWORLD-First-Light.zip')) as z:
                with z.open('STILLWORLD-First-Light.html') as src:
                    shutil.copyfileobj(src, out, BLOCK)
        write_once(inside(path), size, digest, standalone)
        copy_file('work/hosted-10/site/stillworld/STILLWORLD-First-Light.zip',
                  *index[tag]['STILLWORLD-First-Light.zip'])

def production(cache):
    for name, (size, digest, items) in index['production'].items():
        if args.check or all(inside(p).is_file() for p, n, h in items):
            for p, n, h in items:
                check(inside(p), n, h)
            continue
        pack = cache / name
        fetch('production', name, pack, size, digest)
        with zipfile.ZipFile(pack) as z:
            for p, n, h in items:
                def extract(dst):
                    with z.open(p) as src:
                        shutil.copyfileobj(src, dst, BLOCK)
                write_once(inside(p), n, h, extract)
        pack.unlink()
    for p, record in index['copies'].items():
        copy_file(p, *record)

def editions(cache):
    archive = load('editions.json')
    parts = []
    if not args.check:
        for name, size, digest in archive['parts']:
            part = cache / name
            fetch('editions', name, part, size, digest)
            parts.append(part)
    for p, (size, digest, chunks) in archive['files'].items():
        def reconstruct(dst):
            with contextlib.ExitStack() as stack:
                streams = [stack.enter_context(file.open('rb')) for file in parts]
                for i, start, length in chunks:
                    src = streams[i]
                    src.seek(start)
                    while length:
                        data = src.read(min(length, BLOCK))
                        if not data:
                            raise IOError('Truncated edition part')
                        dst.write(data)
                        length -= len(data)
        write_once(inside(p), size, digest, reconstruct)

def sources():
    for p, (size, digest) in index['git'].items():
        check(inside(p), size, digest)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('group', nargs='?', default='all',
                        choices=['all','sources','connected-10','films','packs','production','editions'])
    parser.add_argument('--check', action='store_true', help='Verify existing files locally, without downloading')
    args = parser.parse_args()
    index = load('catalog.json')
    groups = ['sources','connected-10','packs','films','production','editions'] if args.group == 'all' else [args.group]
    with tempfile.TemporaryDirectory(dir=ROOT) as temp:
        for group in groups:
            print('Checking' if args.check else 'Processing', group, flush=True)
            if group == 'sources':
                sources()
            elif group == 'production':
                production(Path(temp))
            elif group == 'editions':
                editions(Path(temp))
            else:
                packages(group)
            print('Verified', group, flush=True)
