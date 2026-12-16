# Infrastructure — pulse-ai-guard on Azure VM

## Architecture
```
Internet → Azure NSG (:21001 SSH, :21009 app) → Azure Linux VM (Ubuntu 24.04)
                                                  ├── /data (persistent disk)
                                                  │     ├── /data/<user>      ← per-user private dir + venv
                                                  │     ├── /data/postgresql  ← PG cluster on :7060
                                                  │     └── /data/mysql       ← MySQL datadir
                                                  └── OS users + RSA SSH keys + fail2ban
                                                       └── ~/nclarity/pulse-ai-guard  ← git clone
```

Terraform provisions the VM + persistent data disk. Ansible hardens the host, creates users, installs databases, then (after SSH keys are registered on GitHub) clones the repo and sets up Python virtualenvs.

## Project Structure
```
infra/
├── ansible/
│   ├── ansible.cfg
│   ├── inventory.example                    ← copy to inventory, fill in VM IP
│   ├── requirements.yml
│   ├── group_vars/all/
│   │   ├── vars.yml                         ← non-secret variables
│   │   └── vault.yml.example                ← copy to vault.yml + ansible-vault encrypt
│   ├── playbooks/
│   │   ├── site.yml                         ← common + users + security + databases (phase 1)
│   │   └── app_setup.yml                    ← git clone + venv (phase 2)
│   └── roles/
│       ├── common/                          ← packages, timezone, UFW
│       ├── security/                        ← SSH hardening, fail2ban, kernel sysctl
│       ├── users/                           ← creates users, RSA keys, /data/<user>
│       ├── postgresql/                      ← installs PG on /data, port 7060
│       ├── mysql/                           ← installs MySQL on /data
│       └── app_setup/                       ← clones repo, creates venv, pip install -e
└── terraform/
    ├── main.tf
    ├── variables.tf
    ├── cloud-init.tpl                       ← first-boot SSH pre-hardening + /data mount
    └── terraform.tfvars                     ← your values (gitignored)
```

## What Ansible Does

### `common` role
- Updates apt cache and upgrades packages.
- Installs base packages (`curl`, `git`, `ufw`, `python3-pip`, etc.).
- Sets system timezone.
- Enables UFW (deny incoming by default, allows SSH on custom port `21001`).

### `security` role
- Deploys SSH hardening to `/etc/ssh/sshd_config.d/99-hardening.conf` (custom port, no root/password login, pubkey only).
- Sets `AllowUsers` to bootstrap admin **`yash`** plus all `app_users`.
- Locks down `.ssh` permissions for the bootstrap admin.
- Installs and configures **fail2ban** (sshd jail on port `21001`).
- Applies kernel sysctl hardening (disable IP forwarding, SYN cookies, etc.).

### `users` role
- Creates **`mradul`** (sudoer), **`prakhar`**, **`ayushi`**, **`staging`** — each with a password from the vault.
- Generates a **4096-bit RSA SSH keypair** for every user (`~/.ssh/id_rsa` + `id_rsa.pub`).
- Sets SSH file permissions (`.ssh` `0700`, private keys `0600`, `authorized_keys` `0600`).
- Creates `/data/<user>` for every user, **mode `0700`** so only the owner can read/write.

> **`yash` is not created by Ansible.** Terraform/Azure creates `yash` as the VM bootstrap admin. Ansible only allows `yash` in `AllowUsers` and hardens their `.ssh` directory.

### `postgresql` role
- Installs the distro PostgreSQL (16 on Ubuntu 24.04).
- Drops the default cluster and rebuilds it under `/data/postgresql/<major>/main`.
- Sets `port = 7060` and `listen_addresses = 'localhost'`.

### `mysql` role
- Installs `mysql-server`.
- Relocates the datadir to `/data/mysql` (rsync from `/var/lib/mysql`), updates AppArmor.
- Sets `port = 3306`, `bind-address = 127.0.0.1`.
- Optionally sets a root password if `mysql_root_password` is provided in the vault; otherwise root keeps `auth_socket` (`sudo mysql`).

### `app_setup` role (phase 2 — run after GitHub SSH keys are added)
- Creates `~/nclarity/` for each user.
- Clones `git@github.com:nClarityAI/pulse-ai-guard.git` into `~/nclarity/pulse-ai-guard` using that user's SSH key.
- Creates a Python virtualenv at `/data/<user>/venv` on the data disk.
- Runs `pip install -e ~/nclarity/pulse-ai-guard` inside each user's venv.

---

## Full Setup on a New VM (step by step)

### Prerequisites

- VM is running and `terraform apply` has finished.
- You can SSH manually (replace `VM_IP` with the public IP from `terraform output`):

```bash
ssh -p 21001 yash@VM_IP
```

- Your local machine has the same SSH public key that was used in `terraform.tfvars` (`ssh_public_key_path`).
- Wait **~2 minutes** after `terraform apply` for cloud-init to finish (SSH hardening + `/data` disk mount).

---

### Phase 1 — Provision infrastructure and base software

#### 1. Provision the VM (Terraform)

```bash
cd infra/terraform
# Edit terraform.tfvars (project name, NSG rules, SSH CIDR)
terraform init
terraform plan
terraform apply
# Note the vm_public_ip output
```

#### 2. Configure Ansible inventory and vault

**Option A — Run from your laptop (recommended)**

```bash
cd infra/ansible

# Install Ansible (one-time)
# Ubuntu/Debian:  sudo apt update && sudo apt install -y ansible-core python3-pip
# macOS:          brew install ansible

cp inventory.example inventory
```

Edit `inventory` and replace `VM_IP` with the VM public IP:

```ini
[web]
vm ansible_host=203.0.113.10 ansible_user=yash ansible_ssh_private_key_file=~/.ssh/id_rsa
```

> `ansible_port` (`21001`) is read automatically from `group_vars/all/vars.yml` — do not set it in inventory unless you need to override.

```bash
cp group_vars/all/vault.yml.example group_vars/all/vault.yml
```

Edit `group_vars/all/vault.yml` and set real passwords for each user:

```yaml
app_user_passwords:
  mradul:   "your-secure-password"
  prakhar:  "your-secure-password"
  ayushi:   "your-secure-password"
  staging:  "your-secure-password"
```

Encrypt the vault (you will be prompted for a vault password — remember it):

```bash
ansible-vault encrypt group_vars/all/vault.yml
```

To edit later:

```bash
ansible-vault edit group_vars/all/vault.yml
```

**Option B — Run from the VM itself**

If you copied `infra/ansible` onto the VM:

```bash
ssh -p 21001 yash@VM_IP
sudo apt update && sudo apt install -y ansible-core python3-pip
cd ~/pulse-ai-guard/infra/ansible   # or wherever you copied the ansible folder

cp inventory.example inventory
```

Edit `inventory` to target the VM itself:

```ini
[web]
vm ansible_host=127.0.0.1 ansible_user=yash ansible_connection=local
```

Then create and encrypt the vault the same way as Option A above.

#### 3. Install Ansible collections

```bash
ansible-galaxy collection install -r requirements.yml
```

#### 4. Test SSH connectivity

```bash
ansible -i inventory web -m ping
```

Expected output:

```
vm | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
```

If this fails, check: VM IP, port `21001`, your SSH key path, and NSG `allowed_ssh_cidr` in `terraform.tfvars`.

#### 5. Run the base provisioning playbook

Creates packages, users, SSH keys, security hardening, PostgreSQL, and MySQL:

```bash
ansible-playbook -i inventory playbooks/site.yml --ask-vault-pass
```

Roles run in this order:

1. `common` — packages, UFW
2. `users` — create accounts and SSH keys
3. `security` — SSH hardening, fail2ban (updates `AllowUsers` to include all app users)
4. `postgresql` — database on `/data`
5. `mysql` — database on `/data`

#### 6. Distribute public keys — each user adds theirs to GitHub

Every user must add their VM public key to their GitHub account before phase 2.

On the VM (or via Ansible ad-hoc):

```bash
# Example for one user — repeat for mradul, prakhar, ayushi, staging
ansible -i inventory web -m command \
  -a "cat /home/mradul/.ssh/id_rsa.pub" --become
```

Each user:

1. Copies their `id_rsa.pub` output.
2. Opens [GitHub → Settings → SSH and GPG keys](https://github.com/settings/keys).
3. Clicks **New SSH key**, pastes the public key, and saves.

Confirm every user can reach GitHub from the VM before continuing:

```bash
# Run on the VM as each user (or ask them to verify after ssh login)
ssh -T git@github.com
# Expected: "Hi <username>! You've successfully authenticated..."
```

**Do not run phase 2 until all users confirm their keys work.**

---

### Phase 2 — Clone repository and set up Python environments

#### 7. Run the application setup playbook

```bash
cd infra/ansible
ansible-playbook -i inventory playbooks/app_setup.yml
```

This playbook does not need the vault password (no secrets).

#### 8. Verify the setup

On the VM, as any user:

```bash
# Repo cloned
ls ~/nclarity/pulse-ai-guard

# Venv on data disk
ls /data/$USER/venv/bin/python

# Package installed in editable mode
/data/$USER/venv/bin/pip show pulse-ai-guard
```

To activate the venv in a shell session:

```bash
source /data/$USER/venv/bin/activate
```

---

## Run Individual Roles / Playbooks

Base provisioning (`site.yml`):

```bash
ansible-playbook -i inventory playbooks/site.yml --tags common     --ask-vault-pass
ansible-playbook -i inventory playbooks/site.yml --tags users      --ask-vault-pass
ansible-playbook -i inventory playbooks/site.yml --tags security   --ask-vault-pass
ansible-playbook -i inventory playbooks/site.yml --tags postgresql --ask-vault-pass
ansible-playbook -i inventory playbooks/site.yml --tags mysql      --ask-vault-pass
ansible-playbook -i inventory playbooks/site.yml --tags db         --ask-vault-pass
```

Application setup (`app_setup.yml`):

```bash
ansible-playbook -i inventory playbooks/app_setup.yml
ansible-playbook -i inventory playbooks/app_setup.yml --tags git
ansible-playbook -i inventory playbooks/app_setup.yml --tags venv
```

---

## Verifying After Phase 1

SSH into the VM, then:

```bash
# Users + sudo
id mradul && id prakhar && id ayushi && id staging
sudo -lU mradul

# Bootstrap admin (created by Terraform, not Ansible users role)
id yash

# SSH hardening — allowed users
grep AllowUsers /etc/ssh/sshd_config.d/99-hardening.conf

# SSH key permissions
ls -la /home/mradul/.ssh/
ls -la /home/yash/.ssh/

# UFW
sudo ufw status verbose

# fail2ban
sudo systemctl status fail2ban
sudo fail2ban-client status sshd

# Per-user data dirs (only owner can enter)
ls -la /data/

# PostgreSQL on 7060, on /data
sudo -u postgres psql -p 7060 -c "SHOW data_directory; SHOW port;"

# MySQL on /data
sudo mysql -e "SELECT @@datadir, @@port, @@bind_address;"
```

---

## Quick Start (summary)

### 1. Provision VM (Terraform)

```bash
cd infra/terraform
terraform init && terraform apply
```

### 2. Phase 1 — base provisioning

```bash
cd ../ansible
cp inventory.example inventory               # fill in VM IP
cp group_vars/all/vault.yml.example group_vars/all/vault.yml
ansible-vault encrypt group_vars/all/vault.yml
ansible-galaxy collection install -r requirements.yml
ansible -i inventory web -m ping
ansible-playbook -i inventory playbooks/site.yml --ask-vault-pass
```

### 3. Phase 2 — app setup (after GitHub SSH keys are added)

```bash
ansible-playbook -i inventory playbooks/app_setup.yml
```

---

## Key Variables

| File | Variable | Purpose |
|------|----------|---------|
| `group_vars/all/vars.yml` | `ansible_port` | SSH port (`21001`, must match terraform `ssh_port`) |
| `group_vars/all/vars.yml` | `ssh_admin_user` | Bootstrap admin (`yash`, must match terraform `admin_username`) |
| `group_vars/all/vars.yml` | `ssh_allowed_users` | Who may SSH (auto: `yash` + all `app_users`) |
| `group_vars/all/vars.yml` | `fail2ban_*` | fail2ban ban times and retry limits |
| `group_vars/all/vars.yml` | `app_users` | List of users to create (with `sudo` flag) |
| `group_vars/all/vars.yml` | `data_root` | Data disk mount (`/data`) |
| `group_vars/all/vars.yml` | `app_git_repo` | Git SSH URL for pulse-ai-guard |
| `group_vars/all/vars.yml` | `app_git_branch` | Branch to clone (`master`) |
| `group_vars/all/vars.yml` | `postgresql_port` | PG port (`7060`) |
| `group_vars/all/vars.yml` | `postgresql_data_dir` | PG cluster location |
| `group_vars/all/vars.yml` | `mysql_port` / `mysql_data_dir` | MySQL config |
| `group_vars/all/vault.yml` | `app_user_passwords` | Per-user Linux passwords (encrypted) |
| `group_vars/all/vault.yml` | `mysql_root_password` | Optional MySQL root password |

## Per-User Layout After Full Setup

| Path | Purpose |
|------|---------|
| `/home/<user>/nclarity/pulse-ai-guard` | Git clone of the application |
| `/data/<user>/venv` | Python virtualenv (on persistent disk) |
| `/data/<user>/` | Private data directory for runtime artifacts |
| `/home/<user>/.ssh/id_rsa` | SSH private key (used for `git@github.com`) |
