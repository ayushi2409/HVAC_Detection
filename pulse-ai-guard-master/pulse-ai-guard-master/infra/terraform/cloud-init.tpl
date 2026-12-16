#cloud-config
# Runs once on first VM boot before Ansible connects.
# Hardens SSH: custom port, no password, no root, pubkey only.
# Formats and mounts the attached Azure data disk at ${data_mount_path}.

package_update: true
package_upgrade: true

packages:
  - ufw

write_files:
  - path: /etc/ssh/sshd_config.d/99-hardening.conf
    content: |
      Port ${ssh_port}
      PermitRootLogin no
      PasswordAuthentication no
      PubkeyAuthentication yes
      AuthorizedKeysFile .ssh/authorized_keys
      X11Forwarding no
      MaxAuthTries 3
      LoginGraceTime 30
      AllowUsers ${admin_username}

  - path: /usr/local/sbin/mount-data-disk.sh
    permissions: "0755"
    content: |
      ${indent(6, mount_script)}

runcmd:
  - systemctl restart ssh
  - ufw default deny incoming
  - ufw default allow outgoing
  - ufw allow ${ssh_port}/tcp comment 'SSH custom port'
  - ufw --force enable
  - /usr/local/sbin/mount-data-disk.sh
