FROM debian:bookworm-slim
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
    php-cli php-mysql php-gd php-xml php-mbstring php-curl php-zip mariadb-server mariadb-client \
    chromium fonts-liberation python3 ca-certificates && rm -rf /var/lib/apt/lists/* && \
    useradd -u 10001 -M -d /tmp preview
COPY render.py /render.py
USER 10001
ENV HOME=/tmp
WORKDIR /tmp
ENTRYPOINT ["python3","/render.py"]
