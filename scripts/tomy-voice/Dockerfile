FROM python@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 ffmpeg time libespeak-ng1 && apt-get clean
COPY audiocpp_cli /usr/local/bin/
COPY LICENSE /licenses/audio.cpp
ENV OMP_NUM_THREADS=3 OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
COPY requirements.txt /requirements.txt
RUN pip install --disable-pip-version-check --no-cache-dir -r /requirements.txt && pip freeze >/versions.txt
USER 10001:10001
