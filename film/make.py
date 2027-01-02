#!/usr/bin/env python3
"""Make one episode: film/make.py film/ep1 <estimate|stills|clips|voice|cut> [--only 03,05] [--redo] [--yes]

Nothing is generated (or paid for) without --yes. Files land in <episode>/out (not committed).
Keys are never read here: the cloud environment adds them to requests on the way out.
"""
import argparse, json, os, subprocess, sys, time, urllib.error, urllib.request, uuid
from pathlib import Path

API = os.environ.get("HIGGSFIELD_URL", "https://api.higgsfield.ai")
STILL, CLIP = "xai/grok-imagine-image-2.0", "kling-video/v3.0/pro/image-to-video"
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


AUTH = {"Authorization": "Key placeholder:placeholder"}  # replaced by the environment's proxy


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

    def still_body(self, prompt, refs=()):
        body = {"prompt": prompt, "aspect_ratio": "9:16", "resolution": "2k", "quality": "medium"}
        return {**body, "image_urls": list(refs)} if refs else body

    def jobs(self, kind, only):
        """(key, model, body, file ending). Cast portraits come first: every shot refers back to them."""
        ep = self.ep
        if kind == "cast":
            for name, look in ep["cast"].items():
                yield f"cast-{name}", STILL, self.still_body(
                    f"{look}. Neutral expression, facing camera, chest up, plain grey wall, soft even light. {ep['style']}"), "png"
        for s in ep["shots"] if kind in ("still", "clip") else []:
            if only and s["id"] not in only:
                continue
            if kind == "still":
                refs = [self.url(f"cast-{c}") for c in s["cast"]]
                who = " ".join(f"Person {i + 1}, same face as reference image {i + 1}: {ep['cast'][c]}." for i, c in enumerate(s["cast"]))
                yield f"still-{s['id']}", STILL, self.still_body(
                    f"{who} Scene: {s['still']}. {ep['grade'][s['grade']]} {ep['style']}", refs), "png"
            else:
                yield f"clip-{s['id']}", CLIP, {"prompt": s["move"], "image_url": self.url(f"still-{s['id']}"),
                                                "duration": s["sec"], "sound": "off"}, "mp4"

    def url(self, key):
        return self.state.get(key, {}).get("url") or "https://example.com/not-made-yet.png"

    def run(self, kind, only, redo, yes):
        todo = [j for j in self.jobs(kind, only) if redo or not (self.out / f"{j[0]}.{j[3]}").exists()]
        if not todo:
            return print(f"{kind}: nothing to make")
        total = sum(float(json.loads(call(f"{API}/estimate/{m}", b, AUTH))["usd"]) for _, m, b, _ in todo)
        print(f"{kind}: {len(todo)} to make, ${total:.2f}")
        if not yes:
            return
        for key, _, body, _ in todo:
            if "not-made-yet" in json.dumps(body):
                sys.exit(f"{key} needs an earlier picture that has not been made")
        for key, model, body, _ in todo:
            old = self.state.get(key, {})
            # A request already sent but not yet downloaded is picked up again, never paid for twice.
            if old.get("pending") and old.get("body") == body:
                if old.get("status_url"):
                    continue
            else:
                old = {"pending": True, "body": body, "idem": str(uuid.uuid4())}
                self.state[key] = old
                self.save()
            r = json.loads(call(f"{API}/{model}", body, {**AUTH, "Idempotency-Key": old["idem"]}))
            old["status_url"] = f"{API}/requests/{r['request_id']}/status"
            self.save()
        for key, _, _, ext in todo:
            self.fetch(key, ext)

    def fetch(self, key, ext):
        job = self.state[key]
        for _ in range(240):
            r = json.loads(call(job["status_url"], headers=AUTH))
            if r["status"] in ("completed", "failed", "nsfw", "canceled"):
                break
            time.sleep(5)
        else:
            return print(f"{key}: still running, run the same command again later")
        if r["status"] != "completed":
            job["pending"] = False
            self.save()
            return print(f"{key}: {r['status']} (not charged)")
        job["url"] = r["video"]["url"] if ext == "mp4" else r["images"][0]["url"]
        self.save()
        tmp = self.out / f"{key}.part"
        tmp.write_bytes(call(job["url"]))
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
