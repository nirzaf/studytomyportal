from datetime import datetime, timezone
import json
from pathlib import Path
import re

from flask import abort
from psycopg.types.json import Jsonb

daily = json.loads(Path(__file__).with_name("daily.json").read_text())
catalogue = daily["questions"]
points = daily["rewards"]
numbers = set("seed count index lastBaseTimeMs correct eligible earnedMarks hintsUsed currentIndex contentVersion assessmentVersion audioMs videoMs wrong gradeLevel bestXp finishes".split())
arrays = set("visitedSceneIds completedGateIds evidenceAttemptIds attemptIds submittedQuestionIds revealedQuestionIds exploredQuestionIds correctRequiredCheckIds objectiveCodes badges revise lessonIds".split())
flags = set("solutionViewed firstSubmission exploredModel captions soundEffects active".split())
required = {"attempt":"outcome","practice":"state lessonId","lesson":"contentVersion","assessment":"state","library":"state",
            "game":"bestXp finishes","bookmark":"active","objective":"status","check":"last questionId lessonId",
            "mastery":"state board","continuation":"path","preferences":"voice","daily":"day choices"}
states = {"practice":["answering","feedback","completed"],"assessment":["in-progress","submitted"],
          "library":["not_started","in_progress","completed"],"mastery":["not_started","in_progress","completed"]}
enums = {"outcome":["correct","incorrect","invalid"],"last":["correct","incorrect"],
         "status":["not-started","learning","practising","mastered","review"],
         "mode":["read","watch","listen","practise","guided","independent","mastery","assessment"],
         "difficulty":["foundation","standard","challenge"],"demand":["reasoning","fluency","application"]}


def question_id(value):
    if not isinstance(value, str):
        return False
    if re.fullmatch(r"[\w.-]{1,128}", value):
        return True
    if not value.startswith("q:[") or len(value)>256:
        return False
    try:
        generator, seed, index, version, mode, difficulty, demand = json.loads(value[2:])
        return (isinstance(generator,str) and bool(re.fullmatch(r"L[0-9]{2}-[A-Z]\.v[0-9]+",generator))
                and type(seed) is int and type(index) is int
                and isinstance(version,str) and bool(re.fullmatch(r"[\w.-]{1,64}",version))
                and mode in enums["mode"] and difficulty in enums["difficulty"] and demand in enums["demand"])
    except (ValueError,TypeError):
        return False


def valid(kind, key, data):
    if any(field not in data for field in required[kind].split()):
        return False
    if not re.fullmatch(r"[\w:./-]{1,256}", key):
        return False
    for k, v in data.items():
        if v is None and k in ("earnedMarks","completedAt","submittedAt","lastAttemptAt"):
            continue
        if k=="questionId":
            if not question_id(v):
                return False
        elif k in ("revealedQuestionIds","exploredQuestionIds","submittedQuestionIds"):
            if not isinstance(v,list) or len(v)>4096 or not all(question_id(x) for x in v):
                return False
        elif k in flags:
            if type(v) is not bool:
                return False
        elif k == "choices" or k in arrays:
            if not isinstance(v, list) or len(v)>4096 or any(not isinstance(x,str) or not re.fullmatch(r"[\w .’'+:/&()-]{1,256}",x) for x in v):
                return False
        elif k == "speed":
            if v not in (0.95,1):
                return False
        elif k=="contentVersion" and isinstance(v,str):
            if not re.fullmatch(r"[\w.-]{1,64}",v):
                return False
        elif k in numbers:
            if type(v) is not int or not 0 <= v <= 2**53-1:
                return False
        elif not isinstance(v,str) or not re.fullmatch(r"[\w.:/-]{1,256}",v):
            return False
        elif k in enums and v not in enums[k]:
            return False
        elif k=="state" and v not in states[kind]:
            return False
        elif k=="path" and not re.fullmatch(r"/learn/[a-zA-Z0-9/-]+",v):
            return False
        elif k.endswith("At"):
            try:
                datetime.fromisoformat(v)
            except ValueError:
                return False
    return True


def persist(db, owner, rows):
    for row in rows:
        key, data = row["id"], row["data"]
        if row["kind"] == "attempt":
            inserted = db.execute("INSERT INTO attempt_history(owner,id,data) VALUES(%s,%s,%s) ON CONFLICT DO NOTHING",
                                  (owner,key,Jsonb(data)))
            if not inserted.rowcount and db.execute("SELECT data FROM attempt_history WHERE id=%s",(key,)).fetchone()[0] != data:
                abort(409)
        if row["kind"] != "daily":
            continue
        day=data["day"]
        if key!=day or len(data["choices"])!=5:
            abort(400)
        previous=db.execute("SELECT data FROM records WHERE kind='daily' AND id=%s",(day,)).fetchone()
        if previous:
            if previous[0] != data:
                abort(409)
            continue
        now=datetime.now(timezone.utc)
        if day!=now.date().isoformat():
            abort(400)
        start=(int(now.timestamp())//86400*5)%len(catalogue)
        score=0
        for i, choice in enumerate(data["choices"]):
            q=catalogue[(start+i)%len(catalogue)]
            if choice not in q["options"]:
                abort(400)
            if choice==q["answer"]:
                score+=1
                db.execute("INSERT INTO rewards(owner,id,points) VALUES (%s,%s,%s) ON CONFLICT DO NOTHING",
                           (owner,"question:"+q["lesson"]+":"+q["id"],points["guided"]))
        db.execute("INSERT INTO rewards(owner,id,points,badge) VALUES(%s,%s,%s,%s) ON CONFLICT DO NOTHING",
                   (owner,"daily:"+str(start),points["complete"]+points["daily"],"Perfect five" if score==5 else "Daily explorer"))


def history(db):
    rows=db.execute("""
      SELECT kind,id,data,updated_at FROM (
        SELECT DISTINCT ON(kind,id) kind,id,data,updated_at FROM records
        WHERE kind NOT IN ('attempt','daily') ORDER BY kind,id,updated_at DESC,device
      ) current_rows
      UNION ALL SELECT 'attempt',id,data,created_at FROM attempt_history
      UNION ALL SELECT 'daily',id,data-'choices',min(updated_at) FROM records WHERE kind='daily' GROUP BY id,data
      ORDER BY updated_at DESC LIMIT 12001
    """).fetchall()
    ledger=db.execute("SELECT id,points,badge,created_at FROM rewards ORDER BY created_at DESC").fetchall()
    return dict(version=2, truncated=len(rows)>12000,
                rows=[dict(kind=k,id=i,data=d,updatedAt=t.isoformat()) for k,i,d,t in rows[:12000]],
                xp=sum(r[1] for r in ledger),badges=sorted({r[2] for r in ledger if r[2]}))
