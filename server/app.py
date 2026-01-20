import math
import os
import random
import time
from pathlib import Path
from urllib.parse import quote

from flask import Flask, g, jsonify, make_response, redirect, render_template, request

try:
    from .constants import (
        ADMIN_PASSWORD,
        CHAR_COUNT,
        CLASSES,
        HOME_ROW_RATIO,
        OTHER_KEYS,
        PRACTICE_KEYS,
    )
    from .db import DB_PATH, get_db, get_setting, now_timestamp, set_setting
except ImportError:  # Allow running as a script from the server/ directory.
    from constants import (
        ADMIN_PASSWORD,
        CHAR_COUNT,
        CLASSES,
        HOME_ROW_RATIO,
        OTHER_KEYS,
        PRACTICE_KEYS,
    )
    from db import DB_PATH, get_db, get_setting, now_timestamp, set_setting

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
TEMPLATE_DIR = BASE_DIR / "templates"

app = Flask(
    __name__,
    static_folder=str(STATIC_DIR),
    static_url_path="/static",
    template_folder=str(TEMPLATE_DIR),
)
app.json.ensure_ascii = False

MAX_RETRIES = 10
RETRY_BASE_DELAY_MS = 50


def json_error(message, status):
    return jsonify({"success": False, "message": message}), status


def is_busy_error(error):
    if error is None:
        return False
    message = str(error).lower()
    return "database is locked" in message or "database is busy" in message


def is_admin_verified():
    return request.cookies.get("admin_verified") == "true"


def parse_home_ratio(value, default_value):
    try:
        ratio = int(value)
    except (TypeError, ValueError):
        ratio = default_value

    if not math.isfinite(ratio):
        ratio = default_value

    return max(50, min(100, ratio))


@app.route("/api/question", methods=["GET"])
def api_question():
    char_count_raw = get_setting("char_count", CHAR_COUNT)
    try:
        char_count = int(char_count_raw)
    except (TypeError, ValueError):
        char_count = CHAR_COUNT

    if not math.isfinite(char_count):
        char_count = CHAR_COUNT

    home_ratio_raw = get_setting("home_ratio", HOME_ROW_RATIO)
    home_ratio = parse_home_ratio(home_ratio_raw, HOME_ROW_RATIO)
    home_ratio_value = home_ratio / 100

    chars = []
    for _ in range(char_count):
        if random.random() < home_ratio_value:
            chars.append(random.choice(PRACTICE_KEYS))
        else:
            chars.append(random.choice(OTHER_KEYS))

    result = "".join(chars)
    return jsonify({"chars": result, "count": len(result)})


@app.route("/api/submit", methods=["POST"])
def api_submit():
    class_name = request.cookies.get("class_name")
    student_name = request.cookies.get("student_name")

    if not class_name or not student_name:
        return json_error("请先登录", 401)

    data = request.get_json(silent=True)
    if data is None:
        return json_error("数据格式错误", 400)

    try:
        time_spent = float(data.get("time"))
    except (TypeError, ValueError):
        return json_error("数据格式错误", 400)

    if not math.isfinite(time_spent):
        return json_error("数据格式错误", 400)

    if time_spent <= 0:
        return json_error("无效的时间", 400)

    try:
        accuracy_input = int(data.get("accuracy"))
        accuracy = max(0, min(100, accuracy_input))
    except (TypeError, ValueError):
        accuracy = 100

    db = get_db()
    now = now_timestamp()

    def submit_transaction():
        cursor = db.cursor()
        cursor.execute("BEGIN IMMEDIATE")
        existing = cursor.execute(
            "SELECT id, best_time, best_accuracy, attempts FROM scores WHERE class_name = ? AND student_name = ?",
            (class_name, student_name),
        ).fetchone()

        is_best = False
        best_time = None
        best_accuracy = None

        if existing:
            new_attempts = existing["attempts"] + 1
            if time_spent < existing["best_time"]:
                cursor.execute(
                    "UPDATE scores SET best_time = ?, best_accuracy = ?, attempts = ?, updated_at = ? WHERE id = ?",
                    (time_spent, accuracy, new_attempts, now, existing["id"]),
                )
                is_best = True
                best_time = time_spent
                best_accuracy = accuracy
            else:
                cursor.execute(
                    "UPDATE scores SET attempts = ? WHERE id = ?",
                    (new_attempts, existing["id"]),
                )
                best_time = existing["best_time"]
                best_accuracy = (
                    existing["best_accuracy"]
                    if existing["best_accuracy"] is not None
                    else 100
                )
        else:
            cursor.execute(
                "INSERT INTO scores (class_name, student_name, best_time, best_accuracy, attempts, created_at, updated_at) "
                "VALUES (?, ?, ?, ?, 1, ?, ?)",
                (class_name, student_name, time_spent, accuracy, now, now),
            )
            is_best = True
            best_time = time_spent
            best_accuracy = accuracy

        rank_row = cursor.execute(
            "SELECT COUNT(*) + 1 as rank FROM scores WHERE class_name = ? AND best_time < ?",
            (class_name, best_time),
        ).fetchone()
        total_row = cursor.execute(
            "SELECT COUNT(*) as total FROM scores WHERE class_name = ?", (class_name,)
        ).fetchone()

        db.commit()

        return {
            "is_best": is_best,
            "best_time": best_time,
            "best_accuracy": best_accuracy,
            "rank": rank_row["rank"] if rank_row else 1,
            "total": total_row["total"] if total_row else 0,
        }

    result = None
    for attempt in range(MAX_RETRIES):
        try:
            result = submit_transaction()
            break
        except Exception as error:
            try:
                db.rollback()
            except Exception:
                pass
            if not is_busy_error(error) or attempt == MAX_RETRIES - 1:
                app.logger.exception("提交成绩失败")
                return json_error("提交失败，请重试", 503)

            # Exponential backoff with jitter: base * 2^attempt + random jitter
            delay = RETRY_BASE_DELAY_MS * (2**attempt)
            jitter = random.uniform(0, RETRY_BASE_DELAY_MS)
            total_delay = min(delay + jitter, 5000)  # Cap at 5 seconds
            time.sleep(total_delay / 1000)

    message = (
        "恭喜！刷新个人最佳记录！"
        if result["is_best"]
        else f"完成！当前最佳: {result['best_time']:.1f}秒"
    )

    return jsonify(
        {
            "success": True,
            "is_best": result["is_best"],
            "best_time": result["best_time"],
            "best_accuracy": result["best_accuracy"],
            "rank": result["rank"],
            "total": result["total"],
            "message": message,
        }
    )


@app.route("/api/rank/<class_name>", methods=["GET"])
def api_rank(class_name):
    decoded = class_name
    if decoded not in CLASSES:
        return json_error("班级不存在", 400)

    limit_param = request.args.get("limit")
    if limit_param is None:
        limit = 20
    else:
        try:
            limit = int(limit_param)
        except (TypeError, ValueError):
            limit = None

    db = get_db()
    if isinstance(limit, int) and limit > 0:
        rows = db.execute(
            "SELECT student_name as name, best_time, best_accuracy, attempts, created_at, updated_at "
            "FROM scores WHERE class_name = ? ORDER BY best_time ASC LIMIT ?",
            (decoded, limit),
        ).fetchall()
    else:
        rows = db.execute(
            "SELECT student_name as name, best_time, best_accuracy, attempts, created_at, updated_at "
            "FROM scores WHERE class_name = ? ORDER BY best_time ASC",
            (decoded,),
        ).fetchall()

    total_row = db.execute(
        "SELECT COUNT(*) as total FROM scores WHERE class_name = ?", (decoded,)
    ).fetchone()
    total = total_row["total"] if total_row else 0

    students = [dict(row) for row in rows]

    return jsonify(
        {"success": True, "class_name": decoded, "students": students, "total": total}
    )


@app.route("/api/settings", methods=["GET"])
def api_settings_get():
    char_count_raw = get_setting("char_count", CHAR_COUNT)
    try:
        char_count = int(char_count_raw)
    except (TypeError, ValueError):
        char_count = CHAR_COUNT

    if not math.isfinite(char_count):
        char_count = CHAR_COUNT

    home_ratio_raw = get_setting("home_ratio", HOME_ROW_RATIO)
    home_ratio = parse_home_ratio(home_ratio_raw, HOME_ROW_RATIO)

    return jsonify(
        {"success": True, "char_count": char_count, "home_ratio": home_ratio}
    )


@app.route("/api/settings", methods=["POST"])
def api_settings_post():
    data = request.get_json(silent=True)
    if data is None:
        return json_error("数据格式错误", 400)

    char_count_value = data.get("char_count")
    home_ratio_value = data.get("home_ratio")

    password = data.get("password") or ""
    if not is_admin_verified() and password != ADMIN_PASSWORD:
        return json_error("密码错误", 401)

    try:
        char_count = int(char_count_value)
    except (TypeError, ValueError):
        return json_error("无效的字符数", 400)

    if char_count < 10 or char_count > 200:
        return json_error("字符数必须在 10-200 之间", 400)

    if home_ratio_value is None:
        home_ratio = parse_home_ratio(
            get_setting("home_ratio", HOME_ROW_RATIO), HOME_ROW_RATIO
        )
    else:
        try:
            home_ratio = int(home_ratio_value)
        except (TypeError, ValueError):
            return json_error("无效的主键位比例", 400)

        if home_ratio < 50 or home_ratio > 100:
            return json_error("主键位比例必须在 50-100 之间", 400)

    set_setting("char_count", char_count)
    set_setting("home_ratio", home_ratio)

    return jsonify(
        {"success": True, "message": f"设置已更新：每局字符数 = {char_count}"}
    )


@app.route("/api/admin-login", methods=["POST"])
def api_admin_login():
    data = request.get_json(silent=True)
    if data is None:
        return json_error("数据格式错误", 400)

    password = data.get("password") or ""
    if password != ADMIN_PASSWORD:
        return json_error("密码错误", 401)

    response = jsonify({"success": True, "message": "登录成功"})
    response.set_cookie(
        "admin_verified",
        "true",
        httponly=True,
        secure=app.config.get("ENV") == "production",
        samesite="Lax",
        max_age=60 * 60 * 24,
    )
    return response


@app.route("/api/verify-admin", methods=["POST"])
def api_verify_admin():
    data = request.get_json(silent=True)
    if data is None:
        return json_error("数据格式错误", 400)

    password = data.get("password") or ""
    if password == ADMIN_PASSWORD:
        return jsonify({"success": True})

    return json_error("密码错误", 401)


@app.route("/api/clear-class", methods=["POST"])
def api_clear_class():
    data = request.get_json(silent=True)
    if data is None:
        return json_error("数据格式错误", 400)

    class_name = data.get("class_name") or ""
    password = data.get("password") or ""
    if not is_admin_verified() and password != ADMIN_PASSWORD:
        return json_error("密码错误", 401)

    if class_name not in CLASSES:
        return json_error("班级不存在", 400)

    db = get_db()
    row = db.execute(
        "SELECT COUNT(*) as cnt FROM scores WHERE class_name = ?", (class_name,)
    ).fetchone()
    old_count = row["cnt"] if row else 0
    db.execute("DELETE FROM scores WHERE class_name = ?", (class_name,))
    db.commit()

    return jsonify(
        {
            "success": True,
            "message": f"已清空 {class_name} 的所有数据（共 {old_count} 条记录）",
        }
    )


def csv_escape(value):
    if value is None:
        return ""
    string_value = str(value)
    if any(ch in string_value for ch in ['"', ",", "\n", "\r"]):
        return '"' + string_value.replace('"', '""') + '"'
    return string_value


def build_csv(rows):
    if not rows:
        return ""
    headers = list(rows[0].keys())
    lines = [",".join(csv_escape(header) for header in headers)]
    for row in rows:
        lines.append(",".join(csv_escape(row.get(header)) for header in headers))
    return "\n".join(lines)


@app.route("/api/export/<class_name>", methods=["GET"])
def api_export_class(class_name):
    db = get_db()

    rows = []
    filename = ""

    if class_name == "all":
        rows = [
            dict(row)
            for row in db.execute(
                "SELECT class_name as 班级, student_name as 姓名, best_time as 最佳成绩秒, attempts as 尝试次数, "
                "created_at as 首次参赛, updated_at as 最佳成绩时间 FROM scores "
                "ORDER BY class_name, best_time ASC"
            ).fetchall()
        ]
        filename = "全部班级成绩.csv"
    else:
        if class_name not in CLASSES:
            return json_error("班级不存在", 400)

        rows = [
            dict(row)
            for row in db.execute(
                "SELECT student_name as 姓名, best_time as 最佳成绩秒, attempts as 尝试次数, "
                "created_at as 首次参赛, updated_at as 最佳成绩时间 FROM scores WHERE class_name = ? "
                "ORDER BY best_time ASC",
                (class_name,),
            ).fetchall()
        ]
        filename = f"{class_name}成绩.csv"

    csv_content = build_csv(rows)
    utf8_bom = "\ufeff"
    body = (utf8_bom + csv_content) if rows else ""

    response = make_response(body)
    response.headers["Content-Type"] = "text/csv; charset=utf-8-sig"
    response.headers["Content-Disposition"] = f"attachment; filename={filename}"
    return response


@app.route("/api/classes", methods=["GET"])
def api_classes():
    return jsonify({"success": True, "classes": CLASSES})


@app.route("/api/session", methods=["GET"])
def api_session():
    class_name = request.cookies.get("class_name")
    student_name = request.cookies.get("student_name")

    if not class_name or not student_name:
        return json_error("请先登录", 401)

    return jsonify(
        {"success": True, "class_name": class_name, "student_name": student_name}
    )


@app.route("/login", methods=["POST"])
def login():
    class_name = request.form.get("class_name")
    student_name = (request.form.get("student_name") or "").strip()

    if not class_name or class_name not in CLASSES or not student_name:
        return redirect("/")

    response = make_response(redirect("/play"))
    response.set_cookie(
        "class_name", class_name, httponly=True, samesite="Lax", path="/"
    )
    response.set_cookie(
        "student_name", student_name, httponly=True, samesite="Lax", path="/"
    )
    return response


@app.route("/logout", methods=["GET"])
def logout():
    response = make_response(redirect("/"))
    response.set_cookie("class_name", "", expires=0, path="/")
    response.set_cookie("student_name", "", expires=0, path="/")
    return response


@app.route("/play", methods=["GET"])
def play():
    class_name = request.cookies.get("class_name")
    student_name = request.cookies.get("student_name")
    if not class_name or not student_name or class_name not in CLASSES:
        return redirect("/")
    return render_template(
        "play.html", class_name=class_name, student_name=student_name
    )


@app.route("/admin", methods=["GET"])
def admin():
    if request.cookies.get("admin_verified") != "true":
        return redirect("/admin/login")
    default_class = CLASSES[0] if CLASSES else ""
    return render_template("admin.html", classes=CLASSES, default_class=default_class)


@app.route("/admin/login", methods=["GET"])
def admin_login_page():
    return render_template("admin_login.html")


@app.route("/rank", methods=["GET"])
def rank_root():
    if not CLASSES:
        return redirect("/")
    return redirect(f"/rank/{quote(CLASSES[0])}")


@app.route("/rank/<class_name>", methods=["GET"])
def rank_page(class_name):
    if class_name not in CLASSES:
        if not CLASSES:
            return redirect("/")
        return redirect(f"/rank/{quote(CLASSES[0])}")
    return render_template("rank.html", classes=CLASSES, class_name=class_name)


@app.route("/", methods=["GET"])
def home():
    return render_template("home.html", classes=CLASSES)


@app.teardown_appcontext
def close_db(exception):
    db = g.pop("db", None)
    if db is not None:
        db.close()


if __name__ == "__main__":
    if not DB_PATH.exists():
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    port = int(os.environ.get("PORT", "8080"))

    app.run(host="0.0.0.0", port=port, debug=True)
