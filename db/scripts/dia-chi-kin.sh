#!/usr/bin/env bash
# Sourced by sao-luu.sh, khoi-phuc-thu.sh and cach-ly-dich.sh: reach Postgres without the password of the connection
# address on any command line, where everybody who can list the processes of the machine would read it.
#
#   kin_kiem <command> <variable>   — stop (return 2) with one line when the address of <variable> holds a password this
#                                     file cannot take out. The address itself is never printed.
#   kin <address> <command…>        — run <command…> -d <address without the password>, the password in PGPASSWORD.
#   kin_exec <address> <command…>   — the same in place of the current shell, for a command left running (`kin_exec … &`).
#
# A command that reaches its tool through a container (`docker exec …`, `docker run …`) does not take this shell's
# variables along, so `-e PGPASSWORD` — the name alone, no value — is added to it. Any other wrapper that drops the
# variable makes the server refuse the connection: red, never a password in sight.
#
# Everything here is done by the shell itself: a password handed to sed or awk would be on a command line again.

# Sets KIN_DIA_CHI (the address without the password) and KIN_MAT_KHAU (the password, percent-decoded, or empty).
# Reads the address as libpq does: `user:password@` is what stands before the first `@`, when no `/` comes earlier.
kin_tach() {
  local dau="" con="$1" nguoi="" ma
  KIN_DIA_CHI="$1" KIN_MAT_KHAU=""
  if [[ "$1" =~ ^([a-zA-Z][a-zA-Z0-9+.-]*://)(.*)$ ]]; then
    dau="${BASH_REMATCH[1]}" con="${BASH_REMATCH[2]}"
  fi
  if [[ "$con" == *@* ]]; then nguoi="${con%%@*}" con="${con#*@}"; fi
  # A password anywhere else (`?password=`, `host=… password=…`) is not taken out: refuse it.
  case "$con" in *[Pp][Aa][Ss][Ss][Ww][Oo][Rr][Dd]*=*) return 1 ;; esac
  [ -n "$nguoi" ] || return 0
  # A `/` or a second `@`: a sign of the password that was not percent-encoded, so its end cannot be told.
  if [[ -z "$dau" || "$nguoi" == */* || "$con" == *@* ]]; then return 1; fi
  [[ "$nguoi" == *:* ]] || return 0
  ma="${nguoi#*:}"
  if [[ "$ma" =~ %([^0-9a-fA-F]|.[^0-9a-fA-F]|.?$) || "$ma" == *%00* ]]; then return 1; fi
  ma="${ma//\\/\\\\}"
  # bash 3.2 (macOS) leaves the variable as it was when there is nothing to print.
  if [ -n "$ma" ]; then printf -v KIN_MAT_KHAU '%b' "${ma//%/\\x}"; fi
  KIN_DIA_CHI="$dau${nguoi%%:*}@$con"
}

kin_kiem() {
  kin_tach "${!2}" && return 0
  echo "$1: mật khẩu trong $2 không tách ra được — viết chuỗi dạng postgresql://vai:mật-khẩu@máy:cổng/cơ-sở, ký tự lạ trong mật khẩu đổi sang mã %" >&2
  return 2
}

kin_exec() {
  local lenh=() tu them=0 dung=0
  kin_tach "$1" || exit 2
  shift
  case "${1##*/}" in docker | podman) dung=1 ;; esac
  for tu in "$@"; do
    lenh+=("$tu")
    if [ "$dung" -eq 1 ] && [ "$them" -eq 0 ] && { [ "$tu" = exec ] || [ "$tu" = run ]; }; then
      [ -n "$KIN_MAT_KHAU" ] && lenh+=(-e PGPASSWORD)
      them=1
    fi
  done
  if [ -n "$KIN_MAT_KHAU" ]; then export PGPASSWORD="$KIN_MAT_KHAU"; fi
  exec "${lenh[@]}" -d "$KIN_DIA_CHI"
}

kin() { (kin_exec "$@"); }
