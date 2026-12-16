#!/bin/bash
set -euo pipefail

MOUNT_PATH="${data_mount_path}"

find_data_disk() {
  if [ -b /dev/disk/azure/scsi1/lun0 ]; then
    echo /dev/disk/azure/scsi1/lun0
    return 0
  fi
  for dev in /dev/nvme*n1; do
    [ -b "$dev" ] || continue
    [ "$dev" = "/dev/nvme0n1" ] && continue
    echo "$dev"
    return 0
  done
  return 1
}

DISK=""
for _ in $(seq 1 60); do
  DISK="$(find_data_disk || true)"
  [ -n "$DISK" ] && break
  sleep 5
done

if [ -z "$DISK" ]; then
  echo "Data disk not found" >&2
  exit 1
fi

if ! blkid "$DISK" >/dev/null 2>&1; then
  mkfs.ext4 -F "$DISK"
fi

mkdir -p "$MOUNT_PATH"
UUID="$(blkid -s UUID -o value "$DISK")"
if ! grep -q "$UUID" /etc/fstab; then
  echo "UUID=$UUID $MOUNT_PATH ext4 defaults,nofail 0 2" >> /etc/fstab
fi
mount "$MOUNT_PATH"
chown "${admin_username}:${admin_username}" "$MOUNT_PATH"
