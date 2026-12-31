"""CSS·JS 주소 뒤의 ?v= 를 파일 내용에 맞춰 새로 적는다. CSS 나 JS 를 고친 뒤 커밋하기 전에 돌린다.

GitHub Pages 는 파일을 10분 동안 브라우저에 남겨 둔다. 그사이에 다시 들어온 사람은 새 HTML 과
옛 CSS 를 함께 보게 되어 화면이 깨진다. 내용이 바뀔 때마다 주소가 달라지면 섞이지 않는다.

사용: python tools/stamp.py          새로 적기
      python tools/stamp.py --check  맞는지만 보기(다르면 1 로 끝난다)
"""
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ("index.html", "404.html")
LINK = re.compile(r'((?:href|src)="/?)([\w-]+\.(?:css|js))(?:\?v=\w+)?"')
LENGTH = 8


def version(name: str) -> str:
    # 줄바꿈 방식은 컴퓨터마다 달라 하나로 맞춘 뒤 계산한다
    content = (ROOT / name).read_bytes().replace(b"\r\n", b"\n")
    return hashlib.sha256(content).hexdigest()[:LENGTH]


def main() -> int:
    stale = []
    for page in PAGES:
        path = ROOT / page
        old = path.read_bytes().decode("utf-8")
        new = LINK.sub(lambda m: f'{m[1]}{m[2]}?v={version(m[2])}"', old)
        if new == old:
            continue
        stale.append(page)
        if "--check" not in sys.argv:
            path.write_bytes(new.encode("utf-8"))
    sys.stdout.reconfigure(encoding="utf-8")
    print("바뀐 곳: " + ", ".join(stale) if stale else "모두 맞음")
    return 1 if stale and "--check" in sys.argv else 0


if __name__ == "__main__":
    sys.exit(main())
