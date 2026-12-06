"""Fetch footage from a public Google Drive folder without downloading everything.

usage:
  drive.py list  <folder-url>     # write data/drive_files.json (names + file ids)
  drive.py probe                  # size + duration + codec of every clip, from head/tail byte ranges only
  drive.py get   IMG_0242 [...]   # segmented parallel download into footage/drive/
"""
import json, os, re, subprocess, sys, threading, time

from paths import DRIVE_FILES, FFMPEG, ROOT

DEST = ROOT / "footage" / "drive"
URL = "https://drive.usercontent.google.com/download?id={}&export=download&confirm=t"
CHUNK = 32 * 1024 * 1024


def files():
    return {x["path"]: x["url"].split("id=")[1] for x in json.loads(DRIVE_FILES.read_text())}


def curl_range(fid, a, b, out=None):
    cmd = ["curl", "-sS", "-L", "-r", f"{a}-{b}", URL.format(fid)] + (["-o", out] if out else [])
    return subprocess.run(cmd, capture_output=True).stdout


def size_of(fid):
    h = subprocess.run(["curl", "-sS", "-L", "-o", "/dev/null", "-D", "-", "-r", "0-0", URL.format(fid)],
                       capture_output=True, text=True).stdout
    m = re.search(r"content-range: bytes 0-0/(\d+)", h, re.I)
    return int(m.group(1)) if m else None


def cmd_list(folder_url):
    out = subprocess.run([sys.executable, "-m", "gdown", "--json", folder_url], capture_output=True, text=True).stdout
    DRIVE_FILES.write_text(out)
    print(len(json.loads(out)), "files ->", DRIVE_FILES)


def cmd_probe():
    """MOV headers (moov) sit at the end of iPhone files: a sparse file with head+tail is enough for ffmpeg."""
    tmp = ROOT / ".cache" / "probe.mov"
    for name, fid in files().items():
        if not name.endswith(".MOV"):
            continue
        size = size_of(fid)
        if not size:
            print(name, "no size")
            continue
        with open(tmp, "wb") as f:
            f.truncate(size)
            f.write(curl_range(fid, 0, 262143))
            t0 = max(0, size - 6_000_000)
            f.seek(t0)
            f.write(curl_range(fid, t0, size - 1))
        info = subprocess.run([str(FFMPEG), "-hide_banner", "-i", str(tmp)], capture_output=True, text=True).stderr
        d = re.search(r"Duration: ([\d:.]+)", info)
        v = re.search(r"Video: (\w+).*?, (\d+x\d+)", info)
        print(f"{name:14} {size / 1e6:7.0f} MB  {d.group(1) if d else '?':12} {' '.join(v.groups()) if v else '?'}", flush=True)
    tmp.unlink(missing_ok=True)


def fetch_parts(fid, seg_dir, parts, conns):
    queue, lock = list(range(len(parts))), threading.Lock()

    def worker():
        while True:
            with lock:
                if not queue:
                    return
                i = queue.pop(0)
            a, b = parts[i]
            p = f"{seg_dir}/{i:05d}"
            for _ in range(8):
                if os.path.exists(p) and os.path.getsize(p) == b - a + 1:
                    break
                curl_range(fid, a, b, p)
                time.sleep(0.5)

    ts = [threading.Thread(target=worker) for _ in range(conns)]
    [t.start() for t in ts]
    [t.join() for t in ts]


def cmd_get(name, conns=12):
    """Parallel 32 MB range requests; resumable (finished segments are kept)."""
    fid = files()[name]
    out = DEST / name
    if out.exists():
        print("have", name)
        return
    size = size_of(fid)
    parts = [(a, min(size, a + CHUNK) - 1) for a in range(0, size, CHUNK)]
    seg_dir = f"{out}.seg"
    os.makedirs(seg_dir, exist_ok=True)
    fetch_parts(fid, seg_dir, parts, conns)
    with open(f"{out}.tmp", "wb") as f:
        for i, (a, b) in enumerate(parts):
            p = f"{seg_dir}/{i:05d}"
            if not os.path.exists(p) or os.path.getsize(p) != b - a + 1:
                sys.exit(f"segment {i} incomplete; re-run to resume")
            with open(p, "rb") as s:
                f.write(s.read())
    os.rename(f"{out}.tmp", out)
    for i in range(len(parts)):
        os.remove(f"{seg_dir}/{i:05d}")
    os.rmdir(seg_dir)
    print("got", name, f"{size / 1e6:.0f} MB")


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == "list":
        cmd_list(args[0])
    elif cmd == "probe":
        cmd_probe()
    elif cmd == "get":
        for n in args:
            cmd_get(n if n.endswith(".MOV") else f"{n}.MOV")
