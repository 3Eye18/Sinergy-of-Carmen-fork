FROM mongo:7.0

COPY custom-entrypoint.sh /custom-entrypoint.sh
RUN sed -i 's/\r$//' /custom-entrypoint.sh && chmod +x /custom-entrypoint.sh

COPY mongorestore.sh /docker-entrypoint-initdb.d/mongorestore.sh
RUN sed -i 's/\r$//' /docker-entrypoint-initdb.d/mongorestore.sh && \
    chmod +x /docker-entrypoint-initdb.d/mongorestore.sh

ENTRYPOINT ["/bin/bash", "/custom-entrypoint.sh"]

