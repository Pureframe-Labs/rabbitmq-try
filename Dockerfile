FROM rabbitmq:3.13-management

# Copy our custom config into the container
COPY rabbitmq.conf /etc/rabbitmq/rabbitmq.conf

# Enable the Management UI and Monitoring tools
RUN rabbitmq-plugins enable --offline rabbitmq_management rabbitmq_prometheus

# Expose the ports: 5672 (Data) and 15672 (Dashboard)
EXPOSE 5672 15672