---
title: "Upgrading OpenStack with Kolla-Ansible: 2024.1 (Caracal) to 2025.1 (Epoxy)"
description: "Step-by-step guide to upgrading OpenStack from Caracal (2024.1) to Epoxy (2025.1) with Kolla-Ansible: RabbitMQ quorum queues, Valkey, configuration updates, and real-world troubleshooting."
pubDate: 2026-12-16
tags:
  - "openstack"
  - "kolla"
  - "upgrade"
  - "cloud"
  - "epoxy"
draft: false
autoTranslated: true
sourceHash: "5879abfec50d556b"
---

This guide documents the step-by-step process I used to upgrade OpenStack from **2024.1 (Caracal)** to **2025.1 (Epoxy)** using **Kolla-Ansible** on my private cloud, including RabbitMQ preparation, configuration adjustments, and the real issues encountered during migration.

The environment used for this upgrade consists of **3 infrastructure nodes**, **3 compute nodes**, and a **3-node Ceph cluster**.

## Official references

- [Operating Kolla — kolla-ansible 2025.1](https://docs.openstack.org/kolla-ansible/2025.1/user/operating-kolla.html)
- [RabbitMQ High Availability — kolla-ansible 2025.1](https://docs.openstack.org/kolla-ansible/2025.1/reference/message-queues/rabbitmq.html#high-availability)
- [Kolla-Ansible 2025.1 Release Notes](https://docs.openstack.org/releasenotes/kolla-ansible/2025.1.html)

## 1. Preparing RabbitMQ queues

Before upgrading Kolla-Ansible packages, RabbitMQ must be configured to use **quorum** queues.

Add the following variables to `/etc/kolla/globals.yml`:

```yaml
om_enable_queue_manager: true
om_enable_rabbitmq_quorum_queues: true
om_enable_rabbitmq_transient_quorum_queue: true
om_enable_rabbitmq_stream_fanout: true
```

Next, regenerate configurations, stop consumer services, reconfigure RabbitMQ, reset queue state, and redeploy the services:

```bash
kolla-ansible -i multinode genconfig
kolla-ansible -i multinode stop --tags nova,neutron,cinder,glance,heat,octavia --yes-i-really-really-mean-it
kolla-ansible -i multinode reconfigure -t rabbitmq
kolla-ansible -i multinode rabbitmq-reset-state
kolla-ansible -i multinode deploy --tags nova,neutron,cinder,glance,heat,octavia
```

Verify queue integrity in RabbitMQ. All queues should show `quorum` as the type and `durable` enabled (`true`):

```bash
docker exec rabbitmq rabbitmqctl list_queues name type durable
```

## 2. Packages and Python environment

Create and activate a dedicated **Python 3.12** virtual environment:

```bash
python3.12 -m venv epoxy
source epoxy/bin/activate
```

Upgrade `ansible-core`, install `kolla-ansible` from the `unmaintained/2025.1` branch, and install Ansible dependencies:

```bash
pip3 install --upgrade 'ansible-core>=2.17,<2.18.99'
pip3 install --upgrade git+https://opendev.org/openstack/kolla-ansible@unmaintained/2025.1
kolla-ansible install-deps
```

Compare your current inventory with the new version's template to catch any new groups or layout changes, and merge passwords into `/etc/kolla/passwords.yml`:

```bash
diff -u /etc/kolla/multinode epoxy/share/kolla-ansible/ansible/inventory/multinode

cp /etc/kolla/passwords.yml ./passwords.yml.old
cp epoxy/share/kolla-ansible/etc_examples/kolla/passwords.yml ./passwords.yml.new
kolla-genpwd -p ./passwords.yml.new
kolla-mergepwd --old ./passwords.yml.old --new ./passwords.yml.new --final /etc/kolla/passwords.yml
```

## 3. Configuration (`globals.yml`)

In `/etc/kolla/globals.yml`:

1. **Comment out the `openstack_release` line** (for example `# openstack_release:`) and remove any assigned value so Kolla-Ansible automatically uses the release matching the installed package (`2025.1`).
2. **Enable Valkey** and set the Cinder HA cluster name:

```yaml
enable_valkey: "yes"
cinder_cluster_name: "cinder-cluster"
```

> **Notes on Valkey and Cinder HA:** In `2025.1`, when running multiple `cinder-volume` hosts in Active/Active high availability with a shared backend such as **Ceph**, setting `cinder_cluster_name` prevents volumes from being pinned to a single host namespace, while distributed coordination backed by **Valkey** (Redis successor) prevents race conditions across services. See the [Kolla-Ansible 2025.1 Release Notes](https://docs.openstack.org/releasenotes/kolla-ansible/2025.1.html) for more details.

## 4. Pull, Prechecks, and Upgrade

Pull the `2025.1` container images, run prechecks, and perform the upgrade:

```bash
kolla-ansible pull -i multinode
kolla-ansible prechecks -i multinode
kolla-ansible upgrade -i multinode
```

## 5. Issues encountered and solutions

During the upgrade and post-upgrade checks, four issues required manual intervention.

### Error stopping the `nova_metadata` container

During the upgrade, `TASK [nova : Stopping top level nova services]` failed with:

```text
No such container: nova_metadata to stop
```

- **Cause:** In `2025.1`, the `nova-metadata` service was split out of `nova_api` into its own container (`nova_metadata`). Because this container did not exist in `2024.1`, the pre-upgrade stop task fails.
- **Solution:** Create an empty container with that name on the `nova-metadata` inventory hosts so the Ansible task can proceed; Kolla will replace it with the real container in the next step:

```bash
ansible -i multinode nova-metadata -b -m shell -a "docker create --name nova_metadata quay.io/openstack.kolla/nova-api:2025.1-ubuntu-noble"
```

### Missing Valkey containers in post-upgrade checks

`TASK [service-check : valkey | Fail if containers are missing or not running]` reported that `valkey_server` and `valkey_sentinel` were missing.

- **Solution:** Explicitly deploy Valkey and reconfigure Cinder afterwards:

```bash
kolla-ansible deploy -i multinode -t valkey
kolla-ansible reconfigure -i multinode -t cinder
```

### Missing `nova_metadata` container during `check`

`TASK [service-check : nova | Fail if containers are missing or not running]` reported that `nova_metadata` was not running.

- **Solution:** Run a targeted deploy with the `nova` tag to provision the final container:

```bash
kolla-ansible deploy -i multinode -t nova
```

### `neutron_l3_agent` marked as `Unhealthy`

The health check reported `TASK [service-check : neutron | Fail if containers are unhealthy]` on `neutron_l3_agent`. Container logs showed transient connection errors (`ECONNREFUSED` / maintenance mode) to RabbitMQ and OVSDB during the migration window.

- **Solution:** Restart the agent container on the affected nodes:

```bash
docker restart neutron_l3_agent
```

## 6. Final validation

After applying the fixes above, run the full Kolla-Ansible check again to confirm all `2025.1 (Epoxy)` services and containers are healthy:

```bash
kolla-ansible check -i multinode
```
