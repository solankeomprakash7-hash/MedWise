#!/usr/bin/env python3
"""Make one episode: film/make.py film/ep1 <estimate|stills|clips|voice|cut> [--only 03,05] [--redo] [--yes]

Pictures and clips go through the Open-Higgsfield studio, so start film/studio.sh first.
Nothing is generated (or paid for) without --yes. Files land in <episode>/out (not committed).
Keys are never read here: the cloud environment adds them to requests on the way out.
"""
import argparse, json, os, subprocess, sys, time, urllib.error, urllib.request, uuid
from pathlib import Path

STUDIO = os.environ.get("STUDIO_URL", "http://127.0.0.1:3111")  # started by film/studio.sh
STILL, CLIP = "google-ai-studio__gemini-3-pro-image", "google-ai-studio__gemini-omni-1.1-flash"
# Google's list prices, January 2027. The studio cannot set a clip's length, so a clip is counted at the 15 s maximum.
STILL_USD, CLIP_USD = 0.134, 15 * 0.07
FONTS = Path(__file__).resolve().parent / "fonts"
W, H, FPS = 1080, 1920, 30


def call(url, body=None, headers=None):
    req = urllib.request.Request(url, json.dumps(body).encode() if body is not None else None,
                                 {"Content-Type": "application/json", **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"{url} answered {e.code}: {e.read().decode(errors='replace')[:400]}")


def form(url, fields, files):
    """Send a form with pictures attached, the way the studio's own page does."""
    mark = uuid.uuid4().hex
    parts = [f'--{mark}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()]
    for name, path in files:
        parts.append(f'--{mark}\r\nContent-Disposition: form-data; name="{name}"; filename="{path.name}"\r\nContent-Type: image/png\r\n\r\n'.encode()
                     + path.read_bytes() + b"\r\n")
    req = urllib.request.Request(url, b"".join(parts) + f"--{mark}--\r\n".encode(), {"Content-Type": f"multipart/form-data; boundary={mark}", "Origin": STUDIO})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        return json.loads(e.read() or b"{}")


class Episode:
    def __init__(self, folder):
        self.dir = Path(folder)
        self.ep = json.loads((self.dir / "episode.json").read_text())
        self.out = self.dir / "out"
        self.out.mkdir(exist_ok=True)
        self.state_file = self.out / "state.json"
        self.state = json.loads(self.state_file.read_text()) if self.state_file.exists() else {}

    def save(self):
        self.state_file.write_text(json.dumps(self.state, indent=1))

    def jobs(self, kind, only):
        """(key, prompt, pictures it needs). Cast portraits come first: every shot refers back to them."""
        ep = self.ep
        if kind == "cast":
            for name, look in ep["cast"].items():
                yield f"cast-{name}", f"{look}. Neutral expression, facing camera, chest up, plain grey wall, soft even light. {ep['style']}", []
            return
        for s in ep["shots"]:
            if only and s["id"] not in only:
                continue
            if kind == "still":
                who = " ".join(f"Person {i + 1}, same face as reference image {i + 1}: {ep['cast'][c]}." for i, c in enumerate(s["cast"]))
                yield (f"still-{s['id']}", f"{who} Scene: {s['still']}. {ep['grade'][s['grade']]} {ep['style']}".strip(),
                       [self.out / f"cast-{c}.png" for c in s["cast"]])
            else:
                yield (f"clip-{s['id']}", f"{s['move']} One continuous shot, no cuts. The main action happens in the first {s['sec']} seconds. "
                       "No speech, no music, no text on screen.", [self.out / f"still-{s['id']}.png"])

    def run(self, kind, only, redo, yes):
        ext = "mp4" if kind == "clip" else "png"
        todo = [j for j in self.jobs(kind, only) if redo or not (self.out / f"{j[0]}.{ext}").exists()]
        if not todo:
            return print(f"{kind}: nothing to make")
        print(f"{kind}: {len(todo)} to make, at most ${len(todo) * (CLIP_USD if kind == 'clip' else STILL_USD):.2f}")
        if not yes:
            return
        for key, _, needs in todo:
            for p in needs:
                if not p.exists():
                    sys.exit(f"{key} needs {p.name}, which has not been made yet")
        for key, prompt, needs in todo:
            if self.state.get(key, {}).get("pending"):  # already sent: collect it, never pay twice
                continue
            if kind == "clip":
                fields = {"model_id": CLIP, "prompt": prompt, "variant_id": "720p",
                          "settings": json.dumps({"aspectRatio": "9:16", "fieldValues": {"task": "image_to_video"}})}
                r = form(f"{STUDIO}/api/generate", fields, [("file_start_image", p) for p in needs])
            else:
                fields = {"model_id": STILL, "prompt": prompt, "size_aspect": "9:16", "size_resolution": "2K", "field_values": "{}"}
                r = form(f"{STUDIO}/api/generate-image", fields, [("slot_reference_images", p) for p in needs])
            if not r.get("task_id") or not (r.get("accepted") or r.get("recovery_required")):
                sys.exit(f"{key}: the studio refused it ({r.get('error')})")
            self.state[key] = {"pending": True, "task": r["task_id"], "prompt": prompt}
            self.save()
        for key, _, _ in todo:
            self.fetch(key, ext)

    def fetch(self, key, ext):
        job = self.state[key]
        kind = "tasks" if ext == "mp4" else "image-tasks"
        for _ in range(240):
            r = json.loads(call(f"{STUDIO}/api/{kind}/{job['task']}"))
            if r.get("_done") or r["status"] == "COMPLETED":
                break
            time.sleep(3)
        else:
            return print(f"{key}: still running, run the same command again later")
        if r["status"] != "COMPLETED":
            if r.get("recovery_required"):
                return print(f"{key}: unclear whether Google made it ({r.get('error_message')}); check before sending it again")
            job["pending"] = False
            self.save()
            return print(f"{key}: failed ({r.get('error_message')})")
        tmp = self.out / f"{key}.part"
        tmp.write_bytes(call(f"{STUDIO}/api/download/{job['task']}?index=0"))
        tmp.rename(self.out / f"{key}.{ext}")
        job["pending"] = False
        self.save()
        print(f"{key}: done")

    def voice(self, only, redo, yes):
        todo = [s for s in self.ep["shots"] if (not only or s["id"] in only)
                and (redo or not (self.out / f"vo-{s['id']}.mp3").exists())]
        print(f"voice: {len(todo)} lines, {sum(len(s['vo']) for s in todo)} characters")
        if not yes:
            return
        if not self.ep["voice_id"]:
            sys.exit("choose a voice first (voice_id in episode.json)")
        for s in todo:
            (self.out / f"vo-{s['id']}.mp3").write_bytes(call(
                f"https://api.elevenlabs.io/v1/text-to-speech/{self.ep['voice_id']}",
                {"text": s["vo"], "model_id": "eleven_multilingual_v2"}, {"xi-api-key": "placeholder"}))

    def overlay(self, s, slate):
        from PIL import Image, ImageDraw, ImageFont
        bold, body = FONTS / "bricolage-grotesque-latin-700-normal.woff", FONTS / "bricolage-grotesque-latin-500-normal.woff"
        im = Image.new("RGBA", (W, H), (19, 16, 31, 255) if slate else (0, 0, 0, 0))
        d = ImageDraw.Draw(im)

        def block(text, font, size, y, fill, up=False):
            f = ImageFont.truetype(str(font), size)
            lines = []
            for para in text.split("\n"):
                line = ""
                for w in para.split():
                    if d.textlength(f"{line} {w}".strip(), f) > W - 200:
                        lines.append(line)
                        line = w
                    else:
                        line = f"{line} {w}".strip()
                lines.append(line)
            y -= len(lines) * size * 1.3 if up else 0
            for i, line in enumerate(lines):
                d.text((W / 2, y + i * size * 1.3), line, font=f, fill=fill, anchor="ma", stroke_width=0 if slate else 3, stroke_fill=(0, 0, 0, 170))
            return y + len(lines) * size * 1.3

        # Instagram covers the top 250 px and bottom 400 px of a Reel, so text stays between them.
        if s.get("card"):
            head, *rest = s["card"].split("\n")
            y = block(head, bold, 64, 300, "#ffffff")
            if rest:
                block("\n".join(rest), body, 34, y + 16, "#cfc6ff")
        if slate:
            block(f"Shot {s['id']}", bold, 40, 760, "#a796ff")
            block(s["still"], body, 38, 830, "#d8d4e6")
        y = 1460
        if s is self.ep["shots"][-1]:
            block(self.ep["footer"], body, 28, y, "#ffffff", up=True)
            y -= 110
        block(s["vo"], body, 46, y, "#ffffff", up=True)
        path = self.out / f"text-{s['id']}.png"
        im.save(path)
        return path

    def cut(self):
        parts, missing = [], []
        for s in self.ep["shots"]:
            clip, still, vo = (self.out / f"{k}-{s['id']}.{e}" for k, e in (("clip", "mp4"), ("still", "png"), ("vo", "mp3")))
            pic = clip if clip.exists() else still if still.exists() else None
            if pic is not clip:
                missing.append(s["id"])
            text = self.overlay(s, pic is None)
            src = ["-i", clip] if pic is clip else ["-loop", "1", "-i", still] if pic else ["-f", "lavfi", "-i", f"color=black:s={W}x{H}"]
            sound = ["-i", vo] if vo.exists() else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            if vo.exists():
                n = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo]))
                if n > s["sec"]:
                    sys.exit(f"shot {s['id']}: the spoken line lasts {n:.1f} s but the shot is {s['sec']} s")
            part = self.out / f"part-{s['id']}.mp4"
            subprocess.run(["ffmpeg", "-y", "-v", "error", *src, "-i", text, *sound, "-filter_complex",
                            f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},tpad=stop_mode=clone:stop_duration=2[v];"
                            f"[v][1:v]overlay,format=yuv420p[o];[2:a]aresample=48000,aformat=channel_layouts=stereo,apad[a]",
                            "-map", "[o]", "-map", "[a]", "-t", str(s["sec"]), "-c:v", "libx264", "-crf", "18", "-c:a", "aac", part], check=True)
            parts.append(part)
        (self.out / "parts.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
        final = self.out / f"{self.dir.name}.mp4"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", self.out / "parts.txt", "-c", "copy", "-movflags", "+faststart", final], check=True)
        print(f"{final}: {sum(s['sec'] for s in self.ep['shots'])} s" + (f"; no moving picture yet for shots {', '.join(missing)}" if missing else ""))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("episode")
    p.add_argument("step", choices=["estimate", "stills", "clips", "voice", "cut"])
    p.add_argument("--only", default="")
    p.add_argument("--redo", action="store_true")
    p.add_argument("--yes", action="store_true")
    a = p.parse_args()
    e, only = Episode(a.episode), set(filter(None, a.only.split(",")))
    if a.step == "cut":
        e.cut()
    elif a.step == "voice":
        e.voice(only, a.redo, a.yes)
    else:
        if a.step in ("estimate", "stills"):
            e.run("cast", only, a.redo and not only, a.yes and a.step == "stills")
            e.run("still", only, a.redo, a.yes and a.step == "stills")
        if a.step in ("estimate", "clips"):
            e.run("clip", only, a.redo, a.yes and a.step == "clips")
