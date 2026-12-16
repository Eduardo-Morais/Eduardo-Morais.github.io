---
title: 'Atualizando o OpenStack com Kolla-Ansible: 2024.1 (Caracal) para 2025.1 (Epoxy)'
description: 'Passo a passo prático do upgrade do OpenStack de Caracal (2024.1) para Epoxy (2025.1) com Kolla-Ansible: migração para filas quorum no RabbitMQ, Valkey, ajustes de configuração e troubleshooting.'
pubDate: 2026-12-16
tags:
  - openstack
  - kolla
  - upgrade
  - cloud
  - epoxy
draft: false
---

Este guia documenta o passo a passo que utilizei para fazer o upgrade do OpenStack da release **2024.1 (Caracal)** para a **2025.1 (Epoxy)** utilizando **Kolla-Ansible** na minha cloud privada, incluindo a preparação prévia do RabbitMQ, os ajustes de configuração e os problemas reais enfrentados durante a migração.

O ambiente utilizado neste upgrade é composto por **3 nós de infraestrutura (infra)**, **3 nós de computação (compute)** e um **cluster Ceph com 3 máquinas**.

## Referências oficiais

- [Operating Kolla — kolla-ansible 2025.1](https://docs.openstack.org/kolla-ansible/2025.1/user/operating-kolla.html)
- [RabbitMQ High Availability — kolla-ansible 2025.1](https://docs.openstack.org/kolla-ansible/2025.1/reference/message-queues/rabbitmq.html#high-availability)
- [Kolla-Ansible 2025.1 Release Notes](https://docs.openstack.org/releasenotes/kolla-ansible/2025.1.html)

## 1. Preparação das filas do RabbitMQ

Antes de atualizar os pacotes do Kolla-Ansible, é necessário adequar o RabbitMQ para trabalhar com filas do tipo **quorum**.

Adicione as seguintes variáveis no arquivo `/etc/kolla/globals.yml`:

```yaml
om_enable_queue_manager: true
om_enable_rabbitmq_quorum_queues: true
om_enable_rabbitmq_transient_quorum_queue: true
om_enable_rabbitmq_stream_fanout: true
```

Em seguida, gere as configurações, pare os serviços consumidores, reconfigure o RabbitMQ, redefina o estado das filas e suba os serviços novamente:

```bash
kolla-ansible -i multinode genconfig
kolla-ansible -i multinode stop --tags nova,neutron,cinder,glance,heat,octavia --yes-i-really-really-mean-it
kolla-ansible -i multinode reconfigure -t rabbitmq
kolla-ansible -i multinode rabbitmq-reset-state
kolla-ansible -i multinode deploy --tags nova,neutron,cinder,glance,heat,octavia
```

Valide a integridade das filas no RabbitMQ. Todas devem aparecer com o tipo `quorum` e `durable` ativo (`true`):

```bash
docker exec rabbitmq rabbitmqctl list_queues name type durable
```

## 2. Pacotes e ambiente Python

Crie e ative um ambiente virtual dedicado com **Python 3.12**:

```bash
python3.12 -m venv epoxy
source epoxy/bin/activate
```

Atualize o `ansible-core`, instale o `kolla-ansible` na branch `unmaintained/2025.1` e baixe as dependências do Ansible:

```bash
pip3 install --upgrade 'ansible-core>=2.17,<2.18.99'
pip3 install --upgrade git+https://opendev.org/openstack/kolla-ansible@unmaintained/2025.1
kolla-ansible install-deps
```

Compare o inventário atual com o modelo da nova versão para verificar novos grupos ou mudanças de estrutura, e faça a mesclagem de senhas no `/etc/kolla/passwords.yml`:

```bash
diff -u /etc/kolla/multinode epoxy/share/kolla-ansible/ansible/inventory/multinode

cp /etc/kolla/passwords.yml ./passwords.yml.old
cp epoxy/share/kolla-ansible/etc_examples/kolla/passwords.yml ./passwords.yml.new
kolla-genpwd -p ./passwords.yml.new
kolla-mergepwd --old ./passwords.yml.old --new ./passwords.yml.new --final /etc/kolla/passwords.yml
```

## 3. Configuração (`globals.yml`)

No arquivo `/etc/kolla/globals.yml`:

1. **Comente a linha `openstack_release`** (por exemplo `# openstack_release:`) e remova qualquer valor atribuído a ela. Assim o Kolla-Ansible assume automaticamente a release correspondente ao pacote instalado (`2025.1`).
2. **Habilite o Valkey** e defina o nome do cluster do Cinder:

```yaml
enable_valkey: "yes"
cinder_cluster_name: "cinder-cluster"
```

> **Notas sobre Valkey e Cinder HA:** Na versão `2025.1`, ao utilizar múltiplos nós de `cinder-volume` em alta disponibilidade (Active/Active) com backend compartilhado como **Ceph**, o `cinder_cluster_name` evita que volumes fiquem vinculados ao namespace de um único host, enquanto o coordenador distribuído baseado em **Valkey** (sucessor do Redis) previne condições de corrida (*race conditions*) entre os serviços. Veja mais detalhes nas [Release Notes do Kolla-Ansible 2025.1](https://docs.openstack.org/releasenotes/kolla-ansible/2025.1.html).

## 4. Pull, Prechecks e Upgrade

Baixe as imagens da versão `2025.1`, execute os `prechecks` e inicie o upgrade:

```bash
kolla-ansible pull -i multinode
kolla-ansible prechecks -i multinode
kolla-ansible upgrade -i multinode
```

## 5. Problemas enfrentados e soluções

Durante a execução do upgrade e das verificações pós-upgrade, ocorreram quatro pontos de atenção que exigiram intervenção manual.

### Erro no stop do container `nova_metadata`

Durante o upgrade, a task `TASK [nova : Stopping top level nova services]` falhou com:

```text
No such container: nova_metadata to stop
```

- **Causa:** Na versão `2025.1`, o serviço `nova-metadata` passou a rodar em um container dedicado (`nova_metadata`), separado do `nova_api`. Como esse container não existia no deploy `2024.1`, a task que tenta pará-lo antes da atualização falha.
- **Solução:** Crie um container vazio com esse nome nos hosts do grupo `nova-metadata` para destravar a task do Ansible; na etapa seguinte o próprio Kolla irá substituí-lo pelo container definitivo:

```bash
ansible -i multinode nova-metadata -b -m shell -a "docker create --name nova_metadata quay.io/openstack.kolla/nova-api:2025.1-ubuntu-noble"
```

### Containers do Valkey ausentes no pós-upgrade

A task `TASK [service-check : valkey | Fail if containers are missing or not running]` reportou ausência dos containers `valkey_server` e `valkey_sentinel`.

- **Solução:** Faça o deploy explícito do Valkey e reconfigure o Cinder em seguida:

```bash
kolla-ansible deploy -i multinode -t valkey
kolla-ansible reconfigure -i multinode -t cinder
```

### Container `nova_metadata` ausente durante o `check`

A task `TASK [service-check : nova | Fail if containers are missing or not running]` acusou a ausência do container `nova_metadata` em execução.

- **Solução:** Execute o deploy direcionado para a tag `nova` para provisionar o container definitivo:

```bash
kolla-ansible deploy -i multinode -t nova
```

### Agente `neutron_l3_agent` em estado `Unhealthy`

A verificação indicou `TASK [service-check : neutron | Fail if containers are unhealthy]` no `neutron_l3_agent`. Nos logs, havia falhas pontuais de conexão (`ECONNREFUSED` / *maintenance mode*) com o RabbitMQ e o OVSDB ocorridas durante a janela de migração.

- **Solução:** Reinicie o container do agente nos nós afetados:

```bash
docker restart neutron_l3_agent
```

## 6. Validação final

Depois de aplicar os ajustes acima, execute novamente o `check` completo do Kolla-Ansible para confirmar que todos os serviços e containers da release `2025.1 (Epoxy)` estão saudáveis:

```bash
kolla-ansible check -i multinode
```
