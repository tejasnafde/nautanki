# noexif.py IN OUT: copy a PNG without its eXIf and text chunks (a stale orientation tag makes stores turn the picture).
import struct, sys
d = open(sys.argv[1], 'rb').read(); out = [d[:8]]; i = 8
while i < len(d):
    n, t = struct.unpack('>I4s', d[i:i + 8])
    if t not in (b'eXIf', b'iTXt', b'tEXt', b'zTXt'): out.append(d[i:i + 12 + n])
    i += 12 + n
open(sys.argv[2], 'wb').write(b''.join(out))
