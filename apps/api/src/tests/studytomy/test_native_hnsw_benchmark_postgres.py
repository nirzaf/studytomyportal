"""Synthetic filtered ANN comparison on a disposable PostgreSQL database."""

from statistics import median

import pytest
from sqlalchemy import text


@pytest.mark.studytomy_postgres
async def test_iterative_hnsw_comparison(postgres_session_factory):
    # Synthetic directions isolate index behavior from provider quality.
    # Each topic has many closer cross-tenant/unreadable/wrong-space rows.
    async with postgres_session_factory.begin() as db:
        await db.execute(text("""
            CREATE TEMP TABLE synthetic_native_ann (
                id integer GENERATED ALWAYS AS IDENTITY,
                topic integer NOT NULL, org_id integer NOT NULL, readable boolean NOT NULL,
                space varchar NOT NULL, locator varchar NOT NULL,
                embedding vector(768) NOT NULL
            ) ON COMMIT DROP
        """))
        await db.execute(text("""
            INSERT INTO synthetic_native_ann (topic, org_id, readable, space, locator, embedding)
            SELECT topic, CASE WHEN i % 3 = 0 AND i <= 900 THEN 2 ELSE 1 END,
                   i > 900 OR i % 3 <> 1,
                   CASE WHEN i % 3 = 2 AND i <= 900 THEN 'other' ELSE 'current' END,
                   concat('topic-', topic, '-page-', i),
                   (ARRAY[
                       CASE WHEN topic = 0 THEN 1 ELSE distance END,
                       CASE WHEN topic = 1 THEN 1 ELSE distance END,
                       CASE WHEN topic = 2 THEN 1 ELSE distance END,
                       CASE WHEN topic = 3 THEN 1 ELSE distance END
                    ] || array_fill(0::real, ARRAY[764]))::vector
            FROM generate_series(0, 3) AS topic
            CROSS JOIN generate_series(1, 940) AS i
            CROSS JOIN LATERAL (SELECT (i / 2000.0)::real AS distance) AS distributed
        """))
        # Give each topic its own graph. HNSW construction is random, and four
        # isolated clusters sharing one graph occasionally leave a topic that no
        # scan can reach, which would measure the fixture instead of the filter.
        for topic in range(4):
            await db.execute(text(f"""
                CREATE INDEX ON synthetic_native_ann USING hnsw (embedding vector_cosine_ops)
                WHERE topic = {topic}
            """))
        await db.execute(text("ANALYZE synthetic_native_ann"))
        await db.execute(text("SET LOCAL enable_seqscan = off"))

        candidate_sql = """
            SELECT locator FROM synthetic_native_ann
            WHERE topic = {topic} AND org_id = 1 AND readable AND space = 'current'
            ORDER BY embedding <=> CAST(:query AS vector)
            LIMIT :limit
        """
        exact_sql = """
            WITH authorized AS MATERIALIZED (
                SELECT locator, embedding FROM synthetic_native_ann
                WHERE topic = {topic} AND org_id = 1 AND readable AND space = 'current'
            )
            SELECT locator FROM authorized ORDER BY embedding <=> CAST(:query AS vector) LIMIT 5
        """
        results = {"off": [], "strict_order": []}
        for topic in range(4):
            query = "[" + ",".join("1" if i == topic else "0" for i in range(768)) + "]"
            expected = set((await db.execute(text(exact_sql.format(topic=topic)), {"query": query})).scalars())
            assert len(expected) == 5
            for mode in results:
                await db.execute(text(f"SET LOCAL hnsw.iterative_scan = {mode}"))
                params = {"query": query, "limit": 20}
                for _ in range(5):
                    rows = (await db.execute(text(candidate_sql.format(topic=topic)), params)).scalars().all()[:5]
                    plan = (await db.execute(text(
                        "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + candidate_sql.format(topic=topic)
                    ), params)).scalar_one()[0]
                    assert plan["Plan"]["Plans"][0]["Node Type"] == "Index Scan"
                    assert all(locator.startswith(f"topic-{topic}-") for locator in rows)
                    results[mode].append((
                        len(set(rows) & expected) / len(expected),
                        plan["Execution Time"],
                        plan["Plan"]["Local Hit Blocks"],
                    ))

        for mode, measurements in results.items():
            print(
                f"{mode}: Recall@5={median(item[0] for item in measurements):.2f}, "
                f"median execution={median(item[1] for item in measurements):.3f} ms, "
                f"median local hit blocks={median(item[2] for item in measurements):.0f}"
            )
        assert all(item[0] == 1 for item in results["strict_order"])
